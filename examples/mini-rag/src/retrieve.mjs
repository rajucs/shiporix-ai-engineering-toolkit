// Two interchangeable indexes. Both filter by role BEFORE ranking, so restricted text never leaves the index.
const STOP = new Set('a an and are as at be by can do does for from how i in is it many may of on or the to what when who with you your'.split(' '));
const words = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !STOP.has(w)).map((w) => w.replace(/(ing|s)$/, ''));
const allowed = (chunks, roles = []) => chunks.filter((c) => roles.includes(c.access));
const top = (scored, k, min) => scored.filter((x) => x.score >= min).sort((a, b) => b.score - a.score).slice(0, k).map((x) => ({ ...x.c, score: x.score }));

// Offline keyword scoring (share of the question's rarer words found in the passage). This is NOT semantic search.
export function keywordIndex(chunks, { minScore = 0.34 } = {}) {
  return {
    async search(query, { roles, k = 3 } = {}) {
      const pool = allowed(chunks, roles);
      const sets = pool.map((c) => new Set(words(c.text)));
      const q = [...new Set(words(query))];
      // weights come only from passages this user may read, so hidden documents cannot influence the ranking
      const weight = (w) => Math.log(1 + pool.length / (1 + sets.filter((s) => s.has(w)).length));
      const total = q.reduce((n, w) => n + weight(w), 0) || 1;
      return top(pool.map((c, i) => ({ c, score: q.filter((w) => sets[i].has(w)).reduce((n, w) => n + weight(w), 0) / total })), k, minScore);
    },
  };
}

const cosine = (a, b) => {
  let dot = 0, x = 0, y = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2; }
  return dot / (Math.sqrt(x * y) || 1);
};

// embed: async (texts) => vectors. The same function embeds documents and queries, so the model always matches.
export async function embeddingIndex(chunks, embed, { minScore = 0.5 } = {}) {
  const vectors = await embed(chunks.map((c) => c.text));
  return {
    async search(query, { roles, k = 3 } = {}) {
      const [q] = await embed([query]);
      const ok = new Set(allowed(chunks, roles));
      return top(chunks.map((c, i) => ({ c, score: ok.has(c) ? cosine(q, vectors[i]) : -Infinity })), k, minScore);
    },
  };
}

export const ollamaEmbedder = ({ model, baseUrl = 'http://localhost:11434', fetchFn = fetch }) => async (input) => {
  const res = await fetchFn(`${baseUrl}/api/embed`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model, input }) });
  if (!res.ok) throw new Error(`Ollama embed failed: HTTP ${res.status}`);
  return (await res.json()).embeddings;
};
