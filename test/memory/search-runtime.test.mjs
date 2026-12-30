import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LocalD1,writer} from './testkit.mjs';
import {memorySearch,indexMemoryTick,MEMORY_DIMENSIONS,MEMORY_FINGERPRINT} from '../../src/memory/search-runtime.mjs';
import {proposeFact,approveProposal,commitProposal} from '../../src/memory/ledger.mjs';
import {embeddingProvider} from '../../src/memory/vectors.mjs';
import {callMemoryTool} from '../../src/memory/mcp.mjs';
import {rebuildIndex} from '../../src/memory/indexer.mjs';
function bindings(){const calls=[];return {calls,MEMORY_SEARCH_ENABLED:'true',MEMORY_MIN_SIMILARITY:'0.6',MEMORY_REVIEW_ENABLED:'true',GITHUB_OWNER_ID:'12345',MEMORY_REVIEW_COLLECTIONS:'synthetic,shared',MEMORY_SEARCH_COLLECTIONS:'shared',
 AI:{async run(model,{text}){calls.push({model,count:text.length});return {data:text.map(()=>Array(MEMORY_DIMENSIONS).fill(0.01))};}},
 MEMORY_VECTORS:{async upsert(rows){calls.push({vectors:rows.length,owner:rows[0].metadata.owner_id});},async query(){return {matches:[]};},async deleteByIds(){}}};}
test('disabled runtime never invokes AI and preserves explicit semantic-unavailable behavior',async()=>{
 const env=bindings();env.MEMORY_SEARCH_ENABLED='false';const runtime=memorySearch(env);assert.equal(runtime.defaultSearchMode,'lexical');await assert.rejects(runtime.embedding.embed('fictional'));
 assert.deepEqual(await indexMemoryTick(env),{status:'disabled'});assert.equal(env.calls.length,0);
});
test('opt-in requires a model-specific threshold and a dedicated vector binding; invalid config remains lexical-capable',async()=>{
 for(const tweak of [{MEMORY_MIN_SIMILARITY:undefined},{MEMORY_MIN_SIMILARITY:'NaN'},{MEMORY_MIN_SIMILARITY:'1.2'},{MEMORY_VECTORS:undefined}]){
  const env={...bindings(),...tweak};assert.equal(memorySearch(env).defaultSearchMode,'hybrid');assert.equal((await indexMemoryTick(env)).status,'configuration_unavailable');assert.equal(env.calls.length,0);
 }
 const env=bindings();env.VECTORIZE=env.MEMORY_VECTORS;assert.equal((await indexMemoryTick(env)).status,'configuration_unavailable');
 const runtime=memorySearch(bindings());assert.equal(runtime.embedding.dimensions,1024);assert.equal(runtime.embedding.fingerprint,MEMORY_FINGERPRINT);assert.equal(runtime.minSimilarity,0.6);
});
test('scheduled runtime processes only one committed job for its configured owner/collection',async()=>{
 const db=await new LocalD1().init(),env={...bindings(),DB:db};
 try{
  for(const [owner,id]of[['other-owner','foreign'],['github-12345','one'],['github-12345','two']]){
   const actor=writer(owner),p=await proposeFact(db,actor,{collection:'shared',fact_id:id,operation:'put',expected_version:0,content:'Fatto inventato per il runtime.',source:'fixture'});
   await approveProposal(db,{...actor,scopes:['memory:approve']},{collection:'shared',proposal_id:p.proposal_id,expected_digest:p.digest});await commitProposal(db,actor,{collection:'shared',proposal_id:p.proposal_id},'put');
  }
  assert.equal((await indexMemoryTick(env)).status,'indexed');assert.equal(env.calls.filter(c=>c.vectors).length,1);assert.equal(env.calls.find(c=>c.vectors).owner,'github-12345');
  assert.equal(db.raw.prepare("SELECT COUNT(*) n FROM memory_index_jobs WHERE state='pending'").get().n,2);
  env.MEMORY_SEARCH_COLLECTIONS='private';assert.equal((await indexMemoryTick(env)).status,'configuration_unavailable');
 }finally{db.close();}
});
test('embedding batches reject wrong row counts, dimensions and non-finite values',async()=>{
 for(const data of [[],[[0,0]],[[NaN]],[[0]],[[0],[0]]]){
  const provider=embeddingProvider({async run(){return {data};}},{model:'fictional',dimensions:1,fingerprint:'test'});await assert.rejects(provider.embedMany(['input']));
 }
 const provider=embeddingProvider({async run(_m,{text}){return {data:text.map(()=>new Float32Array([1]))};}},{model:'fictional',dimensions:1,fingerprint:'test'});assert.deepEqual(await provider.embedMany(['a','b']),[[1],[1]]);
});

test('cloud defaults, scope and durable status are independent of vector visibility',async t=>{
 const db=await new LocalD1().init(),env={...bindings(),DB:db},principal=writer('github-12345');
 t.after(()=>db.close());
 const collection='shared',id='demo.fact',content='Aurora chooses blue.';
 const p=await proposeFact(db,principal,{collection,fact_id:id,operation:'put',expected_version:0,content,source:'fixture'});
 await approveProposal(db,{...principal,scopes:['memory:approve']},{collection,proposal_id:p.proposal_id,expected_digest:p.digest});
 await commitProposal(db,principal,{collection,proposal_id:p.proposal_id},'put');
 const call=(name,args,changes={})=>callMemoryTool(name,{collection,...args},{db,principal,...memorySearch({...env,...changes})});
 const find=(mode,changes)=>call('search_facts',{query:'Aurora',...(mode&&{mode})},changes);
 const read=()=>call('get_fact',{id});
 for(const [changes,scope] of [
  [{MEMORY_SEARCH_ENABLED:'false'},'disabled'],
  [{MEMORY_SEARCH_COLLECTIONS:'synthetic'},'excluded'],
  [{MEMORY_MIN_SIMILARITY:''},'configuration_unavailable'],
  [{MEMORY_SEARCH_ENABLED:'typo'},'configuration_unavailable']
 ]){
  const result=await find(undefined,changes);
  assert.equal(result.method,'lexical');
  assert.equal(result.degraded,scope!=='disabled');
  assert.equal(result.semantic_indexing,scope);
  assert.equal(result.pending_current_facts,0);
  assert.equal(result.candidates[0].index_status,scope);
  assert.equal((await call('list_facts',{},changes)).facts[0].semantic_index_status,scope);
  await assert.rejects(find('semantic',changes),e=>e.code==='SEMANTIC_UNAVAILABLE');
 }
 assert.equal((await find('lexical')).method,'lexical');
 assert.equal((await call('search_facts',{query:id,mode:'exact'})).method,'exact');
 assert.equal((await read()).semantic_index_status,'pending');
 assert.equal(env.calls.length,0);
 assert.equal((await find()).method,'hybrid');
 db.raw.exec("UPDATE memory_index_jobs SET state='running',lease_until_ms=9000000000000,attempts=1");
 assert.equal((await read()).semantic_index_status,'in_progress');
 db.raw.exec('UPDATE memory_index_jobs SET lease_until_ms=0');
 assert.equal((await read()).semantic_index_status,'retry_pending');
 const ai=env.AI;
 env.AI={async run(){throw new Error('fictional outage');}};
 assert.equal((await find()).degraded,true);
 assert.equal((await indexMemoryTick(env)).status,'retry_pending');
 assert.equal((await read()).semantic_index_status,'retry_pending');
 env.AI=ai;
 db.raw.exec('UPDATE memory_index_jobs SET available_at_ms=0');
 assert.equal((await indexMemoryTick(env)).status,'indexed');
 const fact=await read();
 assert.equal(fact.content,content);
 assert.equal(fact.index_status,'indexed');
 assert.equal(fact.semantic_index_status,'indexed');
 assert.equal(fact.vector_visibility_verified,false);
 const empty=await find('semantic');
 assert.equal(empty.pending_current_facts,0);
 assert.equal(empty.vector_visibility_verified,false);
 assert.deepEqual(empty.candidates,[]);
 db.raw.exec("UPDATE memory_facts SET indexed_fingerprint='obsolete'");
 assert.equal((await read()).semantic_index_status,'reindex_required');
 await assert.rejects(callMemoryTool('get_fact',{collection,id},{db,principal:writer('github-12345','other',[]),...memorySearch(env)}),e=>e.code==='FORBIDDEN');
});

test('a rebuild starts pending and its first outage uses the initial retry delay',async t=>{
 const db=await new LocalD1().init(),env={...bindings(),DB:db},principal=writer('github-12345');
 t.after(()=>db.close());
 const collection='shared',id='demo.rebuild';
 const p=await proposeFact(db,principal,{collection,fact_id:id,operation:'put',expected_version:0,content:'Fictional note',source:'fixture'});
 const args={collection,proposal_id:p.proposal_id};
 await approveProposal(db,{...principal,scopes:['memory:approve']},{...args,expected_digest:p.digest});
 await commitProposal(db,principal,args,'put');
 const status=async()=>(await callMemoryTool('get_fact',{collection,id},{db,principal,...memorySearch(env)})).semantic_index_status;
 db.raw.exec("UPDATE memory_index_jobs SET attempts=8,available_at_ms=9000000000000,last_error_code='EMBEDDING_UNAVAILABLE'");
 assert.equal(await status(),'retry_pending');
 await rebuildIndex(db,{owner_id:principal.owner_id,collection_id:collection});
 assert.equal(await status(),'pending');
 env.AI.run=async()=>{throw new Error('fictional outage');};
 // Freeze the SQLite clock used by SQL_NOW at an exact Julian day.
 const now=Date.UTC(2030,0,1);
 db.raw.function('julianday',_=>2440587.5+now/86400000);
 assert.equal((await indexMemoryTick(env)).status,'retry_pending');
 const job=db.raw.prepare('SELECT attempts,available_at_ms FROM memory_index_jobs').get();
 assert.equal(job.attempts,1);
 assert.equal(job.available_at_ms,now+60000);
 assert.equal(await status(),'retry_pending');
});
