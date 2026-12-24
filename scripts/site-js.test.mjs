import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { buildSite } from './build-site.mjs';

const out = mkdtempSync(join(tmpdir(), 'shiporix-js-'));
buildSite({ out, siteUrl: 'https://example.org/site/' });
const js = readFileSync(join(out, 'assets/site.js'), 'utf8');
const index = readFileSync(join(out, 'assets/search-index.json'), 'utf8');

function open(page, { searchIndex = index, favs } = {}) {
  const url = `http://local/${page}`;
  const dom = new JSDOM(readFileSync(join(out, page, 'index.html'), 'utf8'), { url, runScripts: 'outside-only', pretendToBeVisual: true, beforeParse(win) { if (favs) win.localStorage.setItem('shiporix:favs', JSON.stringify(favs)); } });
  const w = dom.window;
  w.document.documentElement.classList.add('js');
  w.fetch = async () => ({ json: async () => JSON.parse(searchIndex) });
  w.navigator.clipboard = { writeText: async (t) => { w.__copied = t; } };
  w.eval(js);
  return w;
}
const type = (w, el, value) => { el.value = value; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
const visible = (w) => [...w.document.querySelectorAll('article.card')].filter((c) => !c.hidden);
const tick = () => new Promise((r) => setTimeout(r, 10));

test('tools: text, category, level, open-source and free filters work and the count updates', () => {
  const w = open('tools/'), d = w.document, total = d.querySelectorAll('article.card').length;
  assert.equal(visible(w).length, total);
  type(w, d.getElementById('f-q'), 'ollama');
  assert.ok(visible(w).length >= 1 && visible(w).length < total);
  assert.ok(visible(w).every((c) => c.dataset.text.includes('ollama')));
  assert.match(d.getElementById('count').textContent, new RegExp(`Showing ${visible(w).length} of ${total}`));
  type(w, d.getElementById('f-q'), '');
  type(w, d.getElementById('f-cat'), 'mcp');
  assert.ok(visible(w).length > 0 && visible(w).every((c) => c.dataset.cat === 'mcp'));
  assert.ok([...d.querySelectorAll('.group')].filter((g) => !g.hidden).every((g) => g.dataset.group === 'mcp'), 'empty groups are hidden');
  type(w, d.getElementById('f-cat'), '');
  const oss = d.getElementById('f-oss'); oss.checked = true; oss.dispatchEvent(new w.Event('input'));
  assert.ok(visible(w).every((c) => c.dataset.oss === 'true'));
  assert.ok(visible(w).length < total, 'non-open-source tools are filtered out');
  oss.checked = false;
  type(w, d.getElementById('f-lvl'), 'beginner');
  assert.ok(visible(w).every((c) => c.dataset.level.split(' ').includes('beginner')));
});

test('tools: no matches shows the empty message; reset restores everything', async () => {
  const w = open('tools/'), d = w.document;
  type(w, d.getElementById('f-q'), 'zzzz-no-such-tool');
  assert.equal(visible(w).length, 0);
  assert.equal(d.getElementById('empty').hidden, false);
  d.getElementById('f-q').value = '';
  d.getElementById('f-reset').dispatchEvent(new w.Event('click', { bubbles: true }));
  await tick();
  assert.equal(d.getElementById('empty').hidden, true);
  assert.equal(visible(w).length, d.querySelectorAll('article.card').length);
});

test('favorites: toggle sets aria-pressed, persists in localStorage, and the favorites filter uses it', () => {
  const w = open('tools/'), d = w.document;
  const btn = d.querySelector('#r-ollama .fav');
  assert.equal(btn.getAttribute('aria-pressed'), 'false');
  btn.click();
  assert.equal(btn.getAttribute('aria-pressed'), 'true');
  assert.deepEqual(JSON.parse(w.localStorage.getItem('shiporix:favs')), ['ollama']);
  const fav = d.getElementById('f-fav'); fav.checked = true; fav.dispatchEvent(new w.Event('input'));
  assert.deepEqual(visible(w).map((c) => c.dataset.id), ['ollama']);
  btn.click();
  assert.deepEqual(JSON.parse(w.localStorage.getItem('shiporix:favs')), []);
  // a later page load reads the stored favorites back
  const w2 = open('tools/', { favs: ['aider'] });
  assert.equal(w2.document.querySelector('#r-aider .fav').getAttribute('aria-pressed'), 'true');
  assert.equal(w2.document.querySelector('#r-ollama .fav').getAttribute('aria-pressed'), 'false');
});

const openPalette = (w) => { w.document.querySelector('.tools .search-btn').click(); return w.document.getElementById('q'); };
const key = (w, target, k, extra = {}) => target.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra }));

test('search palette: opens from button, groups and highlights results, links to real pages', async () => {
  const w = open('tools/'), d = w.document, pal = d.getElementById('palette');
  await tick();
  assert.equal(pal.hidden, true, 'closed by default');
  const q = openPalette(w);
  assert.equal(pal.hidden, false);
  assert.equal(q.disabled, false, 'search is enabled once the index loads');
  assert.ok(d.querySelectorAll('#results a[role="option"]').length >= 5, 'quick links shown before typing');
  type(w, q, 'debugging');
  const links = [...d.querySelectorAll('#results a[role="option"]')];
  assert.ok(links.some((a) => a.getAttribute('href') === '../prompts/debugging/'), 'finds the debugging prompt');
  assert.ok(d.querySelectorAll('#results [role="group"]').length >= 1, 'results are grouped');
  assert.ok(d.querySelector('#results mark'), 'matches are highlighted');
  type(w, q, 'zzzzzz');
  assert.match(d.getElementById('results').textContent, /No results/);
});

test('search palette: keyboard (arrows, Enter, Esc, Ctrl+K, "/") and focus return', async () => {
  const w = open('tools/'), d = w.document, pal = d.getElementById('palette'), btn = d.querySelector('.tools .search-btn');
  await tick();
  key(w, d, '/'); assert.equal(pal.hidden, false, '"/" opens');
  key(w, pal, 'Escape'); assert.equal(pal.hidden, true, 'Esc closes');
  key(w, d, 'k', { ctrlKey: true }); assert.equal(pal.hidden, false, 'Ctrl+K opens');
  const q = d.getElementById('q'); type(w, q, 'prompt');
  const opts = [...d.querySelectorAll('#results a[role="option"]')];
  assert.ok(opts.length > 1);
  assert.equal(opts[0].getAttribute('aria-selected'), 'true');
  assert.equal(q.getAttribute('aria-activedescendant'), opts[0].id);
  key(w, pal, 'ArrowDown');
  assert.equal(opts[1].getAttribute('aria-selected'), 'true');
  assert.equal(q.getAttribute('aria-activedescendant'), opts[1].id);
  key(w, pal, 'ArrowUp'); key(w, pal, 'ArrowUp');
  assert.equal([...d.querySelectorAll('#results a[role="option"]')].at(-1).getAttribute('aria-selected'), 'true', 'wraps to the last result');
  d.getElementById('palette').querySelector('[data-close]').click();
  assert.equal(pal.hidden, true); assert.equal(q.value, '', 'query cleared on close');
  assert.equal(d.activeElement, btn, 'focus returns to the trigger');
  const field = d.querySelector('#f-q'); field.focus(); key(w, field, '/'); // typing "/" in a field must not open the palette
  assert.equal(pal.hidden, true);
});

test('search finds an article by its Bangla words', async () => {
  const w = open('bn/'), d = w.document;
  await tick();
  type(w, openPalette(w), 'ডিবাগিং');
  assert.ok([...d.querySelectorAll('#results a[role="option"]')].some((a) => a.getAttribute('href') === '../bn/prompts/debugging/'), 'Bangla search opens the Bangla page');
  type(w, d.getElementById('q'), 'zzzzzz');
  assert.match(d.getElementById('results').textContent, /[\u0980-\u09FF]/);
});

test('search output escapes HTML from index entries (no injection)', async () => {
  const evil = JSON.stringify([{ t: '<img src=x onerror=alert(1)>', s: '<b>bold</b>', u: 'a/', k: '<i>k</i>' }]);
  const w = open('tools/', { searchIndex: evil }), d = w.document;
  await tick();
  type(w, openPalette(w), 'img');
  assert.equal(d.querySelectorAll('#results img, #results b, #results i').length, 0, 'no elements were injected');
  assert.match(d.getElementById('results').textContent, /<img src=x onerror=alert\(1\)>/, 'shown as literal text');
  type(w, d.getElementById('q'), '<b>(');
  assert.doesNotThrow(() => d.getElementById('results').innerHTML, 'regex metacharacters in the query do not break search');
});

test('prompt pages get a Copy button that copies the prompt text', async () => {
  const w = open('prompts/debugging/'), d = w.document;
  const btn = d.querySelector('pre .copy');
  assert.ok(btn);
  btn.click(); await tick();
  assert.match(w.__copied, /Symptom: \{\{SYMPTOM\}\}/);
  assert.match(btn.textContent, /^Copied/);
});

test('theme toggle flips data-theme, aria-pressed and persists the choice', () => {
  const w = open('tools/'), d = w.document, b = d.querySelector('.theme-btn');
  d.documentElement.dataset.theme = 'light'; b.setAttribute('aria-pressed', 'false');
  b.click();
  assert.equal(d.documentElement.dataset.theme, 'dark');
  assert.equal(b.getAttribute('aria-pressed'), 'true');
  assert.equal(w.localStorage.getItem('shiporix:theme'), 'dark');
  b.click();
  assert.equal(d.documentElement.dataset.theme, 'light');
});

test('header menus: Escape closes and returns focus, outside click closes', () => {
  const w = open('tools/'), d = w.document, [a, b] = d.querySelectorAll('.menu');
  a.open = true; key(w, d, 'Escape');
  assert.equal(a.open, false); assert.equal(d.activeElement, a.querySelector('summary'));
  b.open = true; d.querySelector('h1').dispatchEvent(new w.Event('click', { bubbles: true }));
  assert.equal(b.open, false);
});

test('home: topics become keyboard-friendly tabs; the page is complete without motion support', () => {
  const dom = new JSDOM(readFileSync(join(out, 'index.html'), 'utf8'), { url: 'http://local/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document; w.fetch = async () => ({ json: async () => [] }); w.eval(js);
  const tabs = [...d.querySelectorAll('[role="tab"]')], panels = [...d.querySelectorAll('.topic')];
  assert.equal(tabs.length, panels.length);
  assert.deepEqual(panels.map((p) => p.hidden), panels.map((_, i) => i !== 0));
  tabs[2].click();
  assert.equal(panels[2].hidden, false); assert.equal(panels[0].hidden, true); assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
  key(w, tabs[2], 'ArrowRight'); assert.equal(d.activeElement, tabs[3]); assert.equal(panels[3].hidden, false);
  assert.equal(d.querySelectorAll('.reveal.wait').length, 0, 'nothing is hidden when scroll cannot be observed');
  const shown = () => [...d.querySelectorAll('.term-body')].filter((t) => !t.hidden);
  assert.equal(shown().length, 1); assert.match(shown()[0].textContent, /checklist done/);
  const vibe = d.getElementById('vibe'); vibe.value = '0'; vibe.dispatchEvent(new w.Event('input'));
  assert.equal(shown().length, 1); assert.match(shown()[0].textContent, /works on my machine/);
  assert.equal(vibe.getAttribute('aria-valuetext'), 'Vibe coding');
});

test('dock menu: one key per step, each panel links to its sections, only one stays open', () => {
  const w = open('tools/'), d = w.document, menus = [...d.querySelectorAll('nav.dock .menu')];
  assert.equal(menus.length, 3);
  assert.equal(d.querySelector('nav.dock a.key.s0').getAttribute('href'), '../', 'Home is in the dock');
  assert.equal(d.querySelectorAll('nav.dock .panel li a').length, 8, 'every section is reachable from the dock');
  assert.ok(menus[1].querySelector('summary').classList.contains('on'), 'the current step is marked');
  menus[0].open = true; menus[2].open = true; menus[2].dispatchEvent(new w.Event('toggle'));
  assert.equal(menus[0].open, false);
});

test('tools: GitHub numbers can filter by minimum stars and sort within a category', () => {
  const w = open('tools/'), d = w.document;
  const set = (id, v) => { const el = d.getElementById(id); el.value = v; el.dispatchEvent(new w.Event('input')); };
  set('f-stars', '10000');
  assert.ok(visible(w).length > 0 && visible(w).every((c) => Number(c.dataset.stars) >= 10000));
  set('f-stars', '');
  set('f-sort', 'stars');
  for (const g of d.querySelectorAll('.group')) {
    const nums = [...g.querySelectorAll('article.card')].map((c) => Number(c.dataset.stars || -1));
    assert.deepEqual(nums, [...nums].sort((a, b) => b - a), g.dataset.group);
  }
  set('f-sort', '');
  const names = [...d.querySelector('.group').querySelectorAll('article.card')].map((c) => c.dataset.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
});
