import { readFileSync, existsSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

export const ROOT = new URL('..', import.meta.url).pathname;
export const load = (p) => JSON.parse(readFileSync(ROOT + p, 'utf8'));

export function schemaErrors(data, schema) {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(schema);
  return validate(data) ? [] : validate.errors.map((e) => `${e.instancePath || '/'} ${e.message}`);
}

const norm = (u) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[#?].*$/, '').replace(/\/+$/, '');

/** Returns human-readable duplicate problems (ids, names, urls, repos). */
export function duplicates(resources) {
  const seen = { id: new Map(), name: new Map(), url: new Map(), repo: new Map() };
  const out = [];
  for (const r of resources) {
    const keys = { id: r.id, name: r.name.toLowerCase(), url: norm(r.url), repo: r.repo && norm(r.repo) };
    for (const [k, v] of Object.entries(keys)) {
      if (!v) continue;
      if (seen[k].has(v)) out.push(`duplicate ${k} "${v}": ${seen[k].get(v)} and ${r.id}`);
      else seen[k].set(v, r.id);
    }
  }
  return out;
}

/** Content-quality rules beyond the JSON schema. */
export function qualityProblems(resources, today = new Date()) {
  const out = [];
  for (const r of resources) {
    if (new Date(r.lastVerified) > today) out.push(`${r.id}: lastVerified is in the future`);
    if (r.openSource === true && !r.license && !/NOASSERTION|LICENSE/.test(r.notes || ''))
      out.push(`${r.id}: openSource=true needs a license or a note explaining why it is unknown`);
    if (r.cost === 'free-software' && r.openSource !== true) out.push(`${r.id}: cost=free-software requires openSource=true`);
    if (/\b(\$|USD|per month|\/mo)\b/i.test(r.summary + (r.notes || ''))) out.push(`${r.id}: do not state prices; link costUrl instead`);
  }
  return out;
}

// GitHub numbers snapshot (scripts/fetch-stats.mjs), keyed by repository URL
export function loadStats() {
  const file = new URL('../data/github-stats.json', import.meta.url);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).repos : {};
}
export const shortNum = (n) => (n < 1000 ? String(n) : `${(n / 1000).toFixed(n < 100000 ? 1 : 0).replace(/\.0$/, '')}k`);
