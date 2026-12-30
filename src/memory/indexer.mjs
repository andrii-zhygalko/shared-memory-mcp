/** Durable outbox: canonical facts commit before any model/index call. */
import { SQL_NOW } from './schema.mjs';
import {writeLexicalDocument} from './lexical-index.mjs';
import { identifier } from './ledger.mjs';
import {vectorId,namespace} from './vectors.mjs';
import {chunkCount,chunkText,MAX_CHUNKS} from './chunks.mjs';
export {vectorId,namespace,embeddingProvider} from './vectors.mjs';
export {searchFacts} from './search.mjs';
const jobWhere = 'owner_id=? AND collection_id=? AND fact_id=? AND version=? AND lease_token=?';
const key = job => [job.owner_id,job.collection_id,job.fact_id,job.version,job.lease_token];
const headFor = (db,j) => db.prepare('SELECT * FROM memory_facts WHERE owner_id=? AND collection_id=? AND id=?').bind(j.owner_id,j.collection_id,j.fact_id).first();
const owned = async (db,j) => !!await db.prepare(`SELECT 1 FROM memory_index_jobs WHERE ${jobWhere} AND state='running'`).bind(...key(j)).first();
async function finishCleanup(db,j,status){
 const result=await db.prepare(`UPDATE memory_index_jobs SET state='done',lease_token=NULL,lease_until_ms=NULL,
  last_error_code=? WHERE ${jobWhere} AND state='running'`).bind(status==='superseded'?'SUPERSEDED':null,...key(j)).run();
 return {status:result.meta.changes?status:'lease_lost'};
}
async function removeVersion(vectors,owner,collection,id,version,count=MAX_CHUNKS){
 const ids=await Promise.all(Array.from({length:count},(_,i)=>vectorId(owner,collection,id,version,i)));
 await vectors.deleteByIds(ids);
}
function cleanupCount(payload){
 // A malformed old version must not block cleanup after an approved correction.
 try{return chunkCount(JSON.parse(payload).content)||MAX_CHUNKS;}
 catch{return MAX_CHUNKS;}
}
export async function runIndexJob(db,{embedding,vectors,owner_id,collections,lexicalIndex=false,localRetry=false}) {
 let scoped='',scopeArgs=[];
 if(owner_id!==undefined||collections!==undefined){
  identifier(owner_id);if(!Array.isArray(collections)||!collections.length||collections.length>8)throw new Error('Invalid index scope');collections.forEach(identifier);
  scoped=` AND owner_id=? AND collection_id IN (${collections.map(()=>'?').join(',')})`;scopeArgs=[owner_id,...collections];
 }
 const token=crypto.randomUUID();
 // Reserve the next eligible time in the claim itself. CPU termination can skip catch.
 // SQLite evaluates SET expressions against the old row (attempts before this claim).
 const rows=await db.prepare(`UPDATE memory_index_jobs SET state='running',attempts=attempts+1,
 lease_token=?,lease_until_ms=${SQL_NOW}+30000,
 available_at_ms=${SQL_NOW}+CASE WHEN attempts=0 OR ?=1 THEN 0 ELSE min(900000,60000 << min(attempts,4)) END
 WHERE rowid=(SELECT rowid FROM memory_index_jobs q WHERE available_at_ms<=${SQL_NOW} AND
 (state='pending' OR (state='running' AND lease_until_ms<=${SQL_NOW}))${scoped}
 ORDER BY coalesce(nullif(available_at_ms,0),
  (SELECT updated_at_ms FROM memory_facts f WHERE f.owner_id=q.owner_id AND f.collection_id=q.collection_id AND f.id=q.fact_id),0),
  version DESC,rowid LIMIT 1) RETURNING *`).bind(token,Number(localRetry),...scopeArgs).all();
 const j=rows.results?.[0];if(!j)return {status:'idle'};
 let code='STORAGE_UNAVAILABLE',publicationStarted=false;
 try {
  let head=await headFor(db,j);
  if(j.operation==='purge'){
   // Version rows are gone; vector IDs are derived, so every version up to the current head is removed.
   code='VECTOR_UNAVAILABLE';for(let version=1;version<=Math.max(head?.version??0,j.version);version++)await removeVersion(vectors,j.owner_id,j.collection_id,j.fact_id,version);
   code='STORAGE_UNAVAILABLE';return await finishCleanup(db,j,'purged');
  }
  if(!head||head.version!==j.version){
   code='VECTOR_UNAVAILABLE';await removeVersion(vectors,j.owner_id,j.collection_id,j.fact_id,j.version);
   code='STORAGE_UNAVAILABLE';return await finishCleanup(db,j,'superseded');
  }
  if(j.operation==='put') {
   const row=await db.prepare('SELECT payload_json FROM memory_versions WHERE owner_id=? AND collection_id=? AND fact_id=? AND version=?').bind(j.owner_id,j.collection_id,j.fact_id,j.version).first();
   code='INVALID_INDEX_INPUT';
   const content=JSON.parse(row.payload_json).content;
   if(typeof content!=='string'||!content.trim())throw new Error('Empty index input');
   const chunks=chunkText(content);
   code='STORAGE_UNAVAILABLE';
   if(lexicalIndex)await writeLexicalDocument(db,{...j,id:j.fact_id,payload_json:row.payload_json});
   code='EMBEDDING_UNAVAILABLE';
   const values=chunks.length===1?[await embedding.embed(chunks[0])]:embedding.embedMany?await embedding.embedMany(chunks):await Promise.all(chunks.map(t=>embedding.embed(t)));
   if(values.length!==chunks.length)throw new Error('Invalid embedding response');
   code='STORAGE_UNAVAILABLE';
   if(!await owned(db,j))return {status:'lease_lost'};
   code='VECTOR_UNAVAILABLE';const space=await namespace(j.owner_id,j.collection_id);
   const entries=await Promise.all(values.map(async(value,chunk)=>({id:await vectorId(j.owner_id,j.collection_id,j.fact_id,j.version,chunk),values:value,
    namespace:space,metadata:{kind:'fact',owner_id:j.owner_id,collection_id:j.collection_id,fact_id:j.fact_id,version:j.version,chunk,embedding_version:embedding.fingerprint}})));
   publicationStarted=true;
   await vectors.upsert(entries);
   code='STORAGE_UNAVAILABLE';head=await headFor(db,j);
   if(!head||head.deleted||head.version!==j.version){
    code='VECTOR_UNAVAILABLE';await removeVersion(vectors,j.owner_id,j.collection_id,j.fact_id,j.version);
    code='STORAGE_UNAVAILABLE';return await finishCleanup(db,j,'superseded');
   }
  }
  const previous=await db.prepare('SELECT version,payload_json FROM memory_versions WHERE owner_id=? AND collection_id=? AND fact_id=? AND version<?')
   .bind(j.owner_id,j.collection_id,j.fact_id,j.version).all();
  code='VECTOR_UNAVAILABLE';
  for(const v of previous.results){
   await removeVersion(vectors,j.owner_id,j.collection_id,j.fact_id,v.version,cleanupCount(v.payload_json));
  }
  code='STORAGE_UNAVAILABLE';
  const [marked,finished]=await db.batch([
   db.prepare(`UPDATE memory_facts SET indexed_version=?,indexed_fingerprint=? WHERE owner_id=? AND collection_id=? AND id=? AND version=?
    AND EXISTS(SELECT 1 FROM memory_index_jobs WHERE ${jobWhere} AND state='running')`).bind(j.version,embedding.fingerprint,j.owner_id,j.collection_id,j.fact_id,j.version,...key(j)),
   db.prepare(`UPDATE memory_index_jobs SET state='done',lease_token=NULL,lease_until_ms=NULL,last_error_code=NULL WHERE ${jobWhere} AND state='running'`).bind(...key(j)),
  ]);
  if(!finished.meta.changes)return {status:'lease_lost'};
  if(!marked.meta.changes)return {status:'superseded'};
  return {status:j.operation==='delete'?'deleted':'indexed'};
 } catch {
  // Local indexing runs on demand, without the cloud scheduler's minute cadence.
  const delay=localRetry?1000*2**Math.min(j.attempts,5):60000;
  const retry=await db.prepare(`UPDATE memory_index_jobs SET state='pending',lease_token=NULL,lease_until_ms=NULL,
   last_error_code=?,available_at_ms=max(available_at_ms,${SQL_NOW}+?)
   WHERE ${jobWhere} AND state='running'`).bind(code,delay,...key(j)).run();
  if(!retry.meta.changes){
   // A purge replaces the put job. Its cleanup may have finished before an
   // in-flight write landed, even if the provider lost the response. Only
   // reopen a finished purge for this ID. Never reset a successor's lease.
   if(publicationStarted)await db.prepare(`UPDATE memory_index_jobs
    SET state='pending',attempts=0,available_at_ms=0,last_error_code='LATE_UPSERT'
    WHERE owner_id=? AND collection_id=? AND fact_id=? AND version>=?
     AND operation='purge' AND state='done'`).bind(j.owner_id,j.collection_id,j.fact_id,j.version).run();
   return {status:'lease_lost'};
  }
  return {status:'retry_pending',error_code:code};
 }
}
export async function rebuildIndex(db,{owner_id,collection_id}) {
 identifier(owner_id);identifier(collection_id);
 await db.batch([
  db.prepare(`INSERT INTO memory_index_jobs(owner_id,collection_id,fact_id,version,operation)
   SELECT owner_id,collection_id,id,version,CASE WHEN deleted=1 AND NOT EXISTS(SELECT 1 FROM memory_versions v WHERE v.owner_id=memory_facts.owner_id AND v.collection_id=memory_facts.collection_id AND v.fact_id=memory_facts.id) THEN 'purge' WHEN deleted=1 THEN 'delete' ELSE 'put' END FROM memory_facts WHERE owner_id=? AND collection_id=?
   ON CONFLICT(owner_id,collection_id,fact_id,version) DO UPDATE SET operation=excluded.operation,state='pending',attempts=0,available_at_ms=0,lease_token=NULL,lease_until_ms=NULL,last_error_code=NULL`).bind(owner_id,collection_id),
  db.prepare('UPDATE memory_facts SET indexed_version=0,indexed_fingerprint=NULL WHERE owner_id=? AND collection_id=?').bind(owner_id,collection_id),
 ]);
}
