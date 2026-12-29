import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { ROOT } from './lib.mjs';

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const mdIn = (d) => readdirSync(join(ROOT, d)).filter((f) => f.endsWith('.md') && f !== 'README.md');
const heads = (s) => [...s.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());

const PROMPT = ['Objective', 'Required inputs', 'Constraints', 'Prompt', 'Deliverables', 'Validation', 'Safety'];
const FLOW = ['Purpose', 'Prerequisites', 'Steps', 'Human approval checkpoints', 'Commands and examples', 'Expected artifacts', 'Testing and validation', 'Common failure modes', 'Recovery and rollback'];

for (const [dir, required] of [['prompts', PROMPT], ['workflows', FLOW]]) {
  test(`${dir}: every file has required sections, a status label, and is listed in the index`, () => {
    const index = read(`${dir}/README.md`);
    for (const f of mdIn(dir)) {
      const text = read(`${dir}/${f}`);
      for (const h of required) assert.ok(heads(text).includes(h), `${dir}/${f} missing "## ${h}"`);
      assert.match(text, /Status: \*\*Untested\*\*|Status: \*\*Verified\*\*/, `${dir}/${f} needs an explicit Status label`);
      assert.ok(index.includes(`(${f})`), `${dir}/${f} not linked from ${dir}/README.md`);
    }
  });
}

function allFiles(d, out = []) {
  for (const f of readdirSync(d)) {
    if (['.git', 'node_modules'].includes(f)) continue;
    const p = join(d, f);
    statSync(p).isDirectory() ? allFiles(p, out) : out.push(p);
  }
  return out;
}

test('all relative Markdown links resolve to existing files', () => {
  const bad = [];
  for (const f of allFiles(ROOT).filter((f) => f.endsWith('.md'))) {
    const text = readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const m of text.matchAll(/\]\((?!https?:|mailto:|#)([^)\s]+)\)/g)) {
      const target = resolve(dirname(f), m[1].split('#')[0]);
      if (m[1].startsWith('../../issues')) continue; // GitHub UI route used in CONTRIBUTING
      if (!existsSync(target)) bad.push(`${f.replace(ROOT, '')} -> ${m[1]}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('no credential-shaped strings are committed', () => {
  const patterns = [/sk-[A-Za-z0-9_-]{20,}/, /ghp_[A-Za-z0-9]{30,}/, /gho_[A-Za-z0-9]{30,}/, /AKIA[0-9A-Z]{16}/, /AIza[0-9A-Za-z_-]{30,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /xox[baprs]-[A-Za-z0-9-]{10,}/];
  const hits = [];
  for (const f of allFiles(ROOT).filter((f) => !/\.(png|jpg|ico)$/.test(f) && !f.endsWith('package-lock.json'))) {
    const t = readFileSync(f, 'utf8');
    for (const p of patterns) if (p.test(t)) hits.push(`${f.replace(ROOT, '')} matches ${p}`);
  }
  assert.deepEqual(hits, []);
});

test('JSON templates and SVG banner are well-formed', () => {
  JSON.parse(read('templates/mcp.example.json'));
  const svg = read('assets/banner.svg');
  assert.match(svg, /<title[^>]*>.*Shiporix/s);
  assert.match(svg, /<desc/);
});

test('every example has the required README sections, .env.example, tests and an explicit status', () => {
  const need = ['Purpose', 'Requirements', 'Install', 'Environment variables', 'Usage', 'Security considerations', 'Tests', 'Known limitations'];
  const index = read('examples/README.md');
  for (const d of readdirSync(join(ROOT, 'examples')).filter((d) => statSync(join(ROOT, 'examples', d)).isDirectory())) {
    const readme = read(`examples/${d}/README.md`);
    for (const h of need) assert.ok(heads(readme).includes(h), `examples/${d}/README.md missing "## ${h}"`);
    assert.match(readme, /> \*\*Status:\*\*/, `examples/${d} needs a Status line`);
    assert.ok(existsSync(join(ROOT, 'examples', d, '.env.example')), `examples/${d} needs .env.example`);
    assert.ok(readdirSync(join(ROOT, 'examples', d, 'test')).some((f) => f.endsWith('.test.mjs')), `examples/${d} needs tests`);
    assert.ok(index.includes(`(${d}/README.md)`), `examples/${d} not linked from examples/README.md`);
  }
});

test('learning paths: required sections, indexed, and every external link is a verified entry in data/resources.json', () => {
  const need = ['Prerequisites', 'Learning stages', 'Recommended resources', 'Practical exercises', 'Mini-projects', 'Self-assessment questions', 'Completion criteria'];
  const data = JSON.parse(read('data/resources.json')).resources;
  const norm = (u) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[#?].*$/, '').replace(/\/+$/, '');
  const known = new Set(data.flatMap((r) => [r.url, r.docs, r.repo, r.costUrl].filter(Boolean).map(norm)));
  const index = read('learning-paths/README.md');
  for (const f of mdIn('learning-paths')) {
    const text = read(`learning-paths/${f}`);
    for (const h of need) assert.ok(heads(text).includes(h), `learning-paths/${f} missing "## ${h}"`);
    assert.ok(index.includes(`(${f})`), `${f} not linked from learning-paths/README.md`);
    assert.doesNotMatch(text, /in \d+ days|expert in|guaranteed/i, `${f} makes an unrealistic promise`);
    for (const m of text.matchAll(/\]\((https?:[^)\s]+)\)/g)) assert.ok(known.has(norm(m[1])), `${f}: ${m[1]} is not in data/resources.json (add and verify it first)`);
  }
});

test('ai-applications guides: required sections, status label, indexed, and every external link is a verified entry in data/resources.json', () => {
  const need = ['Why it matters', 'Core ideas', 'Practical checklist', 'Common failure modes', 'Try it', 'Sources'];
  const data = JSON.parse(read('data/resources.json')).resources;
  const norm = (u) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[#?].*$/, '').replace(/\/+$/, '');
  const known = new Set(data.flatMap((r) => [r.url, r.docs, r.repo, r.costUrl].filter(Boolean).map(norm)));
  const index = read('ai-applications/README.md');
  const files = mdIn('ai-applications');
  assert.ok(files.length >= 5);
  for (const f of files) {
    const text = read(`ai-applications/${f}`);
    for (const h of need) assert.ok(heads(text).includes(h), `ai-applications/${f} missing "## ${h}"`);
    assert.match(text, /Status: \*\*(Untested|Verified)\*\*/, `${f} needs a Status label`);
    assert.ok(index.includes(`(${f})`), `${f} not linked from ai-applications/README.md`);
    assert.doesNotMatch(text, /guarantee[sd]? (to )?(prevent|stop|block)|completely (safe|secure)|fool-?proof (defen[cs]e|solution)/i, `${f} makes an absolute security claim`);
    for (const m of text.matchAll(/\]\((https?:[^)\s]+)\)/g)) assert.ok(known.has(norm(m[1])), `${f}: ${m[1]} is not in data/resources.json (add and verify it first)`);
  }
});

test('Bangla prompt bodies keep the same sections and the exact English prompt block', () => {
  const dir = 'i18n/bn/prompts';
  if (!existsSync(join(ROOT, dir))) return;
  const code = (s) => [...s.matchAll(/```text\n([\s\S]*?)```/g)].map((m) => m[1]);
  const ph = (s) => [...new Set(s.match(/\{\{[A-Z_]+\}\}/g) || [])].sort().join();
  for (const f of mdIn(dir)) {
    assert.ok(existsSync(join(ROOT, 'prompts', f)), `${dir}/${f} has no English source`);
    const en = read(`prompts/${f}`), bn = read(`${dir}/${f}`);
    assert.deepEqual(heads(bn), heads(en), `${dir}/${f}: section headings must match the English file`);
    assert.deepEqual(code(bn), code(en), `${dir}/${f}: the prompt block must be identical to the English one`);
    assert.equal(ph(bn), ph(en), `${dir}/${f}: placeholders must match`);
    assert.match(bn, /^# .*[\u0980-\u09FF]/, `${dir}/${f}: title should be Bangla`);
  }
});
