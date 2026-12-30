import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { LocalD1, writer } from './memory/testkit.mjs';
import { proposeFact, approveProposal, commitProposal } from '../src/memory/ledger.mjs';
import entry from '../src/worker.mjs';

const origin = 'https://memory.example';
const limiter = { async limit() { return { success: true }; } };
const config = db => ({ DB: db, MEMORY_ENABLED: 'true', MEMORY_REVIEW_ENABLED: 'true',
  AUTH_GUARDS_REQUIRED: 'true', AUTH_LOGIN_LIMIT: limiter, AUTH_API_LIMIT: limiter,
  MEMORY_PUBLIC_ORIGIN: origin, GITHUB_OWNER_ID: '12345', GITHUB_CLIENT_ID: 'fictional-app',
  GITHUB_CLIENT_SECRET: 'fictional-secret', MEMORY_REVIEW_COLLECTIONS: 'shared' });

test('scheduled warnings expose only fixed statuses, successful and idle ticks stay quiet', async t => {
  const db = await new LocalD1().init();
  t.after(() => db.close());
  const warnings = [];
  t.mock.method(console, 'warn', (...args) => warnings.push(args));
  const env = { ...config(db), MEMORY_SEARCH_ENABLED: 'true', MEMORY_SEARCH_COLLECTIONS: 'shared',
    MEMORY_MIN_SIMILARITY: '0.5', AI: { async run() { throw new Error('private fixture'); } },
    MEMORY_VECTORS: { async upsert() {}, async deleteByIds() {}, async query() {} } };
  await entry.scheduled({}, env);
  await entry.scheduled({}, { ...env, AI: undefined });
  const actor = writer('github-12345'), collection = 'shared';
  const proposal = await proposeFact(db, actor, { collection, fact_id: 'sample', operation: 'put',
    expected_version: 0, content: 'Fictional note', source: 'fixture' });
  const args = { collection, proposal_id: proposal.proposal_id };
  await approveProposal(db, { ...actor, scopes: ['memory:approve'] }, { ...args, expected_digest: proposal.digest });
  await commitProposal(db, actor, args, 'put');
  await entry.scheduled({}, env);
  db.raw.exec('UPDATE memory_index_jobs SET available_at_ms=0');
  env.AI.run = async () => ({ data: [Array(1024).fill(1)] });
  await entry.scheduled({}, env);
  assert.equal(db.raw.prepare('SELECT state FROM memory_index_jobs').get().state, 'done');
  assert.deepEqual(warnings, [
    ['memory_index_pending', 'configuration_unavailable'],
    ['memory_index_pending', 'retry_pending']
  ]);
});

test('fresh schema and standalone entry refuse disabled configuration, foreign hosts and private test routes', async () => {
  const db = new LocalD1();
  try {
    const sql = await readFile(new URL('../migrations/0001_bootstrap.sql', import.meta.url), 'utf8');
    db.raw.exec(sql);
    assert.throws(() => db.raw.exec(sql), /already exists/);
    const env = config(db);
    assert.equal((await entry.fetch(new Request(origin + '/review'), env)).status, 200);
    assert.equal((await entry.fetch(new Request(origin + '/memory/mcp', { method: 'POST' }), env)).status, 401);
    for (const tweak of [{ MEMORY_ENABLED: 'false' }, { AUTH_GUARDS_REQUIRED: 'false' },
      { AUTH_API_LIMIT: undefined }, { GITHUB_CLIENT_SECRET: undefined }]) {
      assert.equal((await entry.fetch(new Request(origin + '/review'), { ...env, ...tweak })).status, 503);
    }
    assert.equal((await entry.fetch(new Request('https://foreign.example/review'), env)).status, 400);
    for (const path of ['/operator', '/test', '/mcp', '/health']) {
      assert.equal((await entry.fetch(new Request(origin + path), env)).status, 404);
    }
    assert.deepEqual(await entry.scheduled({}, { ...env, MEMORY_SEARCH_ENABLED: 'false' }), undefined);
  } finally { db.close(); }
});
