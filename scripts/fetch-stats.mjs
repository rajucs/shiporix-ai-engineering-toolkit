#!/usr/bin/env node
// Snapshots stars, forks and last push date for every resource with a GitHub repo into data/github-stats.json.
// A repo that cannot be fetched keeps its previous numbers and date; nothing is ever estimated.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { load, ROOT } from './lib.mjs';

const FILE = join(ROOT, 'data/github-stats.json');
const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')).repos : {};
const headers = { 'user-agent': 'shiporix-stats', accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const today = new Date().toISOString().slice(0, 10);
const urls = [...new Set(load('data/resources.json').resources.map((r) => r.repo).filter(Boolean))].sort();
let failed = 0;

const results = await Promise.all(urls.map(async (url) => {
  try {
    const res = await fetch(url.replace('https://github.com/', 'https://api.github.com/repos/'), { headers, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    return [url, { stars: j.stargazers_count, forks: j.forks_count, pushedAt: j.pushed_at.slice(0, 10), checkedAt: today }];
  } catch (e) {
    failed++;
    console.warn(`not updated: ${url} (${e.message})`);
    return [url, old[url]];
  }
}));
writeFileSync(FILE, `${JSON.stringify({ source: 'GitHub REST API', repos: Object.fromEntries(results.filter(([, v]) => v)) }, null, 2)}\n`);
console.log(`repos=${urls.length} updated=${urls.length - failed} failed=${failed}`);
