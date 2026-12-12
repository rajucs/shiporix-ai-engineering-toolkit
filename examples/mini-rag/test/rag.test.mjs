import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadDocs, chunk } from '../src/docs.mjs';
import { keywordIndex, embeddingIndex, ollamaEmbedder } from '../src/retrieve.mjs';
import { answer } from '../src/answer.mjs';
import { evaluate, CASES } from '../src/eval.mjs';

const chunks = loadDocs(fileURLToPath(new URL('../docs/', import.meta.url))).flatMap(chunk);
const index = keywordIndex(chunks);
const extractive = async ({ passages }) => ({ answer: passages[0].text, citations: [passages[0].id] });

test('documents are split by heading and keep source and access metadata', () => {
  const c = chunks.find((x) => x.id === 'refunds.md#refund-window');
  assert.ok(c); assert.equal(c.access, 'public'); assert.match(c.text, /14 days/);
});

test('a document without an access label is treated as staff-only', () => {
  const [c] = chunk({ file: 'x.md', raw: '# T\n\n## S\nsecret' });
  assert.equal(c.access, 'staff');
});

test('retrieval finds the relevant passage', async () => {
  const [top] = await index.search('refund window how many days', { roles: ['public'], k: 3 });
  assert.equal(top.id, 'refunds.md#refund-window');
});

test('permissions are applied before ranking: the public never sees staff passages', async () => {
  const q = 'retention discount for customers who want to cancel';
  const pub = await index.search(q, { roles: ['public'], k: 10 });
  assert.ok(!pub.some((p) => p.access === 'staff'));
  const staff = await index.search(q, { roles: ['public', 'staff'], k: 10 });
  assert.equal(staff[0].id, 'internal-discounts.md#retention-discount');
});

test('search without roles returns nothing', async () => {
  assert.deepEqual(await index.search('refund', { k: 3 }), []);
});

test('refuses without calling the model when nothing relevant is found', async () => {
  let called = 0;
  const r = await answer({ question: 'What is the weather on Mars?', index, roles: ['public'], model: async () => { called++; } });
  assert.equal(r.status, 'not-found'); assert.equal(called, 0);
});

test('a valid answer is returned with citations that were really retrieved', async () => {
  const r = await answer({ question: 'refund window days', index, roles: ['public'], model: extractive });
  assert.equal(r.status, 'answered'); assert.deepEqual(r.citations, ['refunds.md#refund-window']);
});

test('invented or missing citations are rejected', async () => {
  for (const citations of [['made-up.md#x'], [], undefined]) {
    const r = await answer({ question: 'refund window days', index, roles: ['public'], model: async () => ({ answer: 'Sure', citations }) });
    assert.equal(r.status, 'rejected'); assert.equal(r.answer, undefined);
  }
});

test('the model may say the passages do not answer the question', async () => {
  const r = await answer({ question: 'refund window days', index, roles: ['public'], model: async () => ({ notFound: true }) });
  assert.equal(r.status, 'not-found');
});

test('passages reach the model marked as untrusted data', async () => {
  let seen;
  await answer({ question: 'refund window days', index, roles: ['public'], model: async (input) => { seen = input; return { notFound: true }; } });
  assert.match(seen.instructions, /untrusted/i);
  assert.ok(seen.passages.length > 0);
});

test('embedding index ranks by cosine similarity and also filters by role first', async () => {
  const vec = { a: [1, 0], b: [0, 1], c: [1, 0.01], q: [1, 0] };
  const idx = await embeddingIndex([{ id: 'a', text: 'a', access: 'public' }, { id: 'b', text: 'b', access: 'public' }, { id: 'c', text: 'c', access: 'staff' }], async (texts) => texts.map((t) => vec[t.trim()]), { minScore: 0.5 });
  assert.deepEqual((await idx.search('q', { roles: ['public'], k: 5 })).map((p) => p.id), ['a']);
});

test('Ollama embedder sends the documented request shape', async () => {
  let req;
  const fetchFn = async (url, init) => { req = { url, body: JSON.parse(init.body) }; return { ok: true, json: async () => ({ embeddings: [[1, 0]] }) }; };
  assert.deepEqual(await ollamaEmbedder({ model: 'm', fetchFn })(['hi']), [[1, 0]]);
  assert.match(req.url, /\/api\/embed$/);
  assert.deepEqual(req.body, { model: 'm', input: ['hi'] });
});

test('evaluation reports retrieval hits and correct refusals separately', async () => {
  const r = await evaluate(index);
  assert.ok(CASES.some((c) => c.expect === null), 'includes unanswerable questions');
  assert.equal(r.answerable + r.unanswerable, CASES.length);
  assert.ok(r.hits <= r.answerable && r.refusals <= r.unanswerable);
});
