import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';
import { buildSite } from './build-site.mjs';
import { load, ROOT } from './lib.mjs';
import { BN_ITEMS } from './i18n-bn.mjs';

const SITE = 'https://example.org/site/';
const out = mkdtempSync(join(tmpdir(), 'shiporix-site-'));
const built = buildSite({ out, siteUrl: SITE });
const walk = (d, o = []) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p, o) : o.push(p); } return o; };
const htmlFiles = walk(out).filter((f) => f.endsWith('.html'));
const rel = (f) => f.slice(out.length + 1);
// jsdom windows that are never closed stay in memory, so every page parsed by a test is closed when that test ends
const opened = [];
const dom = (f) => { const d = new JSDOM(readFileSync(f, 'utf8')); opened.push(d); return d; };
afterEach(() => { for (const d of opened.splice(0)) d.window.close(); });
const data = load('data/resources.json').resources;

test('site builds the expected pages', () => {
  assert.ok(built.pages >= 30, `only ${built.pages} pages`);
  for (const p of ['index.html', 'tools/index.html', 'resources/index.html', 'prompts/index.html', 'workflows/index.html', 'templates/index.html', 'learning-paths/index.html', 'examples/index.html', '404.html', 'sitemap.xml', 'robots.txt', '.nojekyll', 'assets/site.css', 'assets/site.js', 'assets/social-preview.png']) assert.ok(existsSync(join(out, p)), `${p} missing`);
});

test('every page has SEO and social metadata, one h1, lang, viewport', () => {
  for (const f of htmlFiles) {
    const d = dom(f).window.document, name = rel(f);
    assert.ok(d.title.length > 5, `${name}: title`);
    assert.equal(d.documentElement.lang, name.startsWith('bn/') ? 'bn' : 'en', name);
    assert.ok(d.querySelector('meta[name=viewport]'), `${name}: viewport`);
    assert.ok((d.querySelector('meta[name=description]')?.content || '').length >= 20, `${name}: description`);
    for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) assert.ok(d.querySelector(`meta[property="${p}"]`), `${name}: ${p}`);
    assert.equal(d.querySelectorAll('h1').length, 1, `${name}: exactly one h1`);
    if (name !== '404.html') assert.ok(d.querySelector('link[rel=canonical]')?.href.startsWith(SITE), `${name}: canonical`);
    assert.match(d.querySelector('meta[property="og:image"]').content, new RegExp('^' + SITE.replace(/[.]/g, '\\.') + 'assets/social-preview\\.png$'));
  }
  const titles = htmlFiles.filter((f) => !f.endsWith('404.html')).map((f) => dom(f).window.document.title);
  assert.equal(new Set(titles).size, titles.length, 'duplicate page titles');
});

test('Bangla pages: paired with English by hreflang, in Bangla, and no item is left untranslated', () => {
  const home = dom(join(out, 'index.html')).window.document;
  assert.equal(home.querySelector('link[hreflang="bn"]').href, `${SITE}bn/`);
  for (const f of htmlFiles.filter((f) => rel(f).startsWith('bn/'))) {
    const d = dom(f).window.document, path = rel(f).replace(/index\.html$/, '');
    assert.equal(d.querySelector('link[hreflang="bn"]').href, SITE + path, path);
    assert.equal(d.querySelector('link[hreflang="en"]').href, SITE + path.slice(3), path);
    assert.match(d.querySelector('h1').textContent, /[\u0980-\u09FF]/, `${path}: heading is Bangla`);
    const en = dom(join(out, path.slice(3), 'index.html')).window.document;
    assert.equal(en.querySelector('link[hreflang="bn"]').href, SITE + path, `${path}: English page links back`);
  }
  const dirs = { 'prompts/': 'prompts', 'workflows/': 'workflows', 'learning-paths/': 'learning-paths', 'ai-applications/': 'ai-applications', 'templates/': 'templates' };
  for (const [key, dir] of Object.entries(dirs)) assert.deepEqual(Object.keys(BN_ITEMS[key]).sort(), readdirSync(join(ROOT, dir)).filter((f) => f !== 'README.md').sort(), `${key}: Bangla entries match the files`);
  assert.deepEqual(Object.keys(BN_ITEMS['examples/']).sort(), readdirSync(join(ROOT, 'examples'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort());
});

test('every article is linked into a topic and offers related pages from other modules', () => {
  const home = dom(join(out, 'index.html')).window.document;
  for (const f of htmlFiles.map(rel).filter((p) => /^(prompts|workflows|ai-applications|learning-paths|templates)\/[^/]+\/index\.html$/.test(p))) {
    const d = dom(join(out, f)).window.document, dir = f.split('/')[0];
    assert.ok([...d.querySelectorAll('.related li a')].some((a) => !a.getAttribute('href').includes(`/${dir}/`)), `${f}: no related page from another module (add it to scripts/topics.mjs)`);
    assert.ok([...home.querySelectorAll('.topic a')].some((a) => a.getAttribute('href') === './' + f.replace('index.html', '')), `${f}: not in a home topic`);
  }
});

test('404 page works at any depth: every local address starts at the site root', () => {
  const d = dom(join(out, '404.html')).window.document;
  const local = [...d.querySelectorAll('a[href], link[rel="stylesheet"], link[rel="icon"], script[src]')].map((el) => el.getAttribute('href') ?? el.getAttribute('src')).filter((h) => !/^(https?:|#)/.test(h));
  assert.ok(local.length > 10);
  assert.deepEqual(local.filter((h) => !h.startsWith('/site/')), []);
  assert.equal(d.body.dataset.root, '/site/');
});

test('structured data on every page is valid JSON', () => {
  for (const f of htmlFiles) for (const el of dom(f).window.document.querySelectorAll('script[type="application/ld+json"]')) assert.equal(JSON.parse(el.textContent)['@context'], 'https://schema.org', rel(f));
});

test('sitemap lists every indexable page and robots.txt points to it', () => {
  const sm = readFileSync(join(out, 'sitemap.xml'), 'utf8');
  for (const f of htmlFiles.filter((f) => !f.endsWith('404.html'))) {
    const p = rel(f).replace(/index\.html$/, '');
    assert.ok(sm.includes(`<loc>${SITE}${p}</loc>`), `sitemap missing ${p}`);
  }
  assert.match(readFileSync(join(out, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/example\.org\/site\/sitemap\.xml/);
});

test('all internal links, anchors, downloads and search-index targets resolve', () => {
  const bad = [];
  // Parse each target page once. Parsing it again for every anchor link made memory grow with the number of pages and links.
  const idCache = new Map();
  const hasId = (file, id) => {
    if (!idCache.has(file)) { const w = dom(file).window; idCache.set(file, new Set([...w.document.querySelectorAll('[id]')].map((e) => e.id))); w.close(); }
    return idCache.get(file).has(id);
  };
  const target = (fromFile, href) => {
    const base = new URL(rel(fromFile).replace(/index\.html$/, ''), 'http://local/');
    const u = new URL(href, base);
    let p = decodeURIComponent(u.pathname.slice(1)); if (p === '' || p.endsWith('/')) p += 'index.html';
    return { file: join(out, p), hash: u.hash.slice(1), p };
  };
  for (const f of htmlFiles) {
    const d = dom(f).window.document;
    for (const el of d.querySelectorAll('a[href], link[href], script[src], img[src]')) {
      const href = el.getAttribute('href') ?? el.getAttribute('src');
      if (/^(https?:|mailto:)/.test(href) || href === '#main') continue;
      if (href.startsWith('#')) { if (!d.getElementById(href.slice(1))) bad.push(`${rel(f)} -> ${href}`); continue; }
      const t = target(f, href);
      if (f.endsWith('404.html')) continue;
      if (!existsSync(t.file)) { bad.push(`${rel(f)} -> ${href}`); continue; }
      if (t.hash && t.file.endsWith('.html') && !hasId(t.file, t.hash)) bad.push(`${rel(f)} -> ${href} (anchor)`);
    }
  }
  for (const e of JSON.parse(readFileSync(join(out, 'assets/search-index.json'), 'utf8'))) {
    const t = target(join(out, 'index.html'), e.u);
    if (!existsSync(t.file) || (t.hash && !hasId(t.file, t.hash))) bad.push(`search index -> ${e.u}`);
  }
  assert.deepEqual(bad, []);
});

test('privacy: no external scripts, styles, fonts or trackers; all scripts are local', () => {
  for (const f of htmlFiles) {
    const html = readFileSync(f, 'utf8');
    assert.doesNotMatch(html, /<script[^>]+src="https?:/i, rel(f));
    assert.doesNotMatch(html, /<link[^>]+href="https?:\/\/[^"]*(font|css)/i, rel(f));
    assert.doesNotMatch(html, /(?:src|href)="[^"]*(google-analytics|googletagmanager|plausible\.io|hotjar|facebook\.net|doubleclick)/i, rel(f));
  }
  const js = readFileSync(join(out, 'assets/site.js'), 'utf8');
  assert.doesNotMatch(js, /https?:\/\//, 'site.js must not contain absolute URLs');
  assert.doesNotMatch(js, /\b(document\.cookie|sendBeacon|XMLHttpRequest)\b/);
});

test('directories render every resource once, with caveats for restricted/archived entries', () => {
  const tools = dom(join(out, 'tools/index.html')).window.document, learn = dom(join(out, 'resources/index.html')).window.document;
  assert.equal(tools.querySelectorAll('article.card').length, data.filter((r) => r.type !== 'learning').length);
  assert.equal(learn.querySelectorAll('article.card').length, data.filter((r) => r.type === 'learning').length);
  for (const r of data.filter((r) => r.status !== 'active')) {
    const card = tools.getElementById(`r-${r.id}`);
    assert.ok(card, r.id);
    assert.match(card.textContent, new RegExp(r.status, 'i'));
    assert.ok(card.textContent.includes(r.notes.slice(0, 30)), `${r.id}: caveat not visible`);
  }
  for (const c of tools.querySelectorAll('article.card')) assert.match(c.textContent, /Verified \d{4}-\d{2}-\d{2}/);
});

test('content pages: prompts have a copyable prompt block; templates ship raw text and a download', () => {
  const p = dom(join(out, 'prompts/debugging/index.html')).window.document;
  assert.ok([...p.querySelectorAll('h2')].some((h) => h.textContent === 'Prompt'));
  assert.ok(p.querySelector('pre code')?.textContent.includes('{{SYMPTOM}}'));
  assert.match(p.body.textContent, /Untested/);
  for (const f of readdirSync(join(ROOT, 'templates')).filter((f) => f !== 'README.md')) assert.ok(existsSync(join(out, 'downloads', f)), `download ${f}`);
  const t = dom(join(out, 'templates/agents-md/index.html')).window.document;
  assert.ok(t.querySelector('pre.raw code').textContent.includes('{{INSTALL_COMMAND}}'));
});

test('repository Markdown cannot inject raw HTML/script into the site', () => {
  for (const f of htmlFiles) assert.doesNotMatch(readFileSync(f, 'utf8').replace(/<script>try\{var t=[^<]*<\/script>/g, '').replace(/<script type="application\/ld\+json">[^<]*<\/script>/g, ''), /<script>/i, rel(f));
});

// ---- WCAG AA contrast of the design tokens, light and dark ----
const css = readFileSync(join(ROOT, 'site/assets/site.css'), 'utf8');
const vars = (block) => Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const light = vars(css.match(/:root\s*\{([\s\S]*?)\}/)[1]);
const dark = vars(css.match(/\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)[1]);
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const PAIRS = [['text', 'bg'], ['text', 'surface'], ['text', 'surface-2'], ['text', 'accent-soft'], ['muted', 'bg'], ['muted', 'surface'], ['muted', 'surface-2'], ['accent-text', 'bg'], ['accent-text', 'surface'], ['accent-text', 'accent-soft'], ['accent-text', 'surface-2'], ['btn-text', 'btn-bg'], ['warn-text', 'warn-bg']];
for (const [name, v] of [['light', light], ['dark', dark]]) {
  test(`contrast (${name} theme): all text pairs meet WCAG AA 4.5:1`, () => {
    for (const [fg, bg] of PAIRS) assert.ok(v[fg] && v[bg], `${fg}/${bg} defined`), assert.ok(ratio(v[fg], v[bg]) >= 4.5, `${name}: ${fg} on ${bg} = ${ratio(v[fg], v[bg]).toFixed(2)}`);
    assert.ok(ratio(v.accent, v.bg) >= 3, `${name}: accent vs bg (non-text, 3:1)`);
  });
}

// ---- axe-core structural accessibility on every page (colour contrast is covered above; jsdom cannot compute it) ----
test('axe-core finds no accessibility violations on any page', async () => {
  const problems = [];
  for (const f of htmlFiles) {
    const d = new JSDOM(readFileSync(f, 'utf8'), { runScripts: 'outside-only' });
    d.window.eval(axe.source);
    const r = await d.window.axe.run(d.window.document, { rules: { 'color-contrast': { enabled: false } } });
    for (const v of r.violations) problems.push(`${rel(f)}: ${v.id} (${v.impact}) ${v.nodes[0]?.html.slice(0, 90)}`);
    d.window.close(); // free this page and its copy of axe before the next one
  }
  assert.deepEqual(problems, []);
});
