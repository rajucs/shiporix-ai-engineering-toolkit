// Measure retrieval on its own, before any model is involved.
import { fileURLToPath } from 'node:url';
import { loadDocs, chunk } from './docs.mjs';
import { keywordIndex } from './retrieve.mjs';

// expect: the passage that answers the question, or null when the documents do not answer it (for a public user).
export const CASES = [
  { q: 'How many days do I have to ask for a refund?', expect: 'refunds.md#refund-window' },
  { q: 'Where do I send a refund request?', expect: 'refunds.md#how-to-ask' },
  { q: 'Can I cancel my subscription?', expect: 'subscriptions.md#cancelling' },
  { q: 'I want to stop paying every month', expect: 'subscriptions.md#cancelling' }, // same meaning, different words
  { q: 'Do you ship to Canada?', expect: null },
  { q: 'What discount can staff offer?', expect: null }, // staff-only: a public user must not get it
];

export async function evaluate(index, cases = CASES) {
  const r = { answerable: 0, hits: 0, unanswerable: 0, refusals: 0, misses: [] };
  for (const { q, expect } of cases) {
    const got = (await index.search(q, { roles: ['public'], k: 3 })).map((p) => p.id);
    if (expect) { r.answerable++; if (got.includes(expect)) r.hits++; else r.misses.push(q); }
    else { r.unanswerable++; if (!got.length) r.refusals++; else r.misses.push(q); }
  }
  return r;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const chunks = loadDocs(fileURLToPath(new URL('../docs/', import.meta.url))).flatMap(chunk);
  const r = await evaluate(keywordIndex(chunks));
  console.log(`retrieval hit rate: ${r.hits}/${r.answerable}\ncorrect refusals:   ${r.refusals}/${r.unanswerable}`);
  if (r.misses.length) console.log('missed:\n' + r.misses.map((m) => `  - ${m}`).join('\n'));
}
