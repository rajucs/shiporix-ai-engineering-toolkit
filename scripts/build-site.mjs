#!/usr/bin/env node
// Builds the static website into dist/ from the SAME sources as the repository (data/*.json and Markdown).
// No framework, no runtime dependencies in the output, no external scripts or fonts, no tracking.
//   node scripts/build-site.mjs [--out dist] [--url https://example.github.io/repo/]
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync, statSync } from 'node:fs';
import { join, posix, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import { BN_NAV, BN_UI, BN_HOME, BN_STAGES, BN_GOALS, BN_SECTIONS, BN_ITEMS, BN_FAQ, BN_HEADS, BN_ART, BN_DIR, bnNum } from './i18n-bn.mjs';
import { TOPICS, FEATURED } from './topics.mjs';
import { loadStats, shortNum } from './lib.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const REPO = 'https://github.com/rajucs/shiporix-ai-engineering-toolkit';
const DEFAULT_URL = 'https://rajucs.github.io/shiporix-ai-engineering-toolkit/';
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const NAV = [['tools/', 'Tools'], ['prompts/', 'Prompts'], ['workflows/', 'Workflows'], ['ai-applications/', 'AI apps'], ['templates/', 'Templates'], ['learning-paths/', 'Paths'], ['resources/', 'Resources'], ['examples/', 'Examples']];
const CAT = {
  'terminal-agent': 'Terminal coding agents', 'ai-ide': 'AI-powered IDEs and editors', 'open-source-assistant': 'Open-source coding assistants', 'local-model': 'Local models',
  mcp: 'MCP (Model Context Protocol)', 'agent-framework': 'Agent and AI application frameworks', 'browser-automation': 'Browser automation', 'testing-eval': 'Testing and evaluation',
  security: 'Security', standards: 'Standards and configuration', 'ai-apps': 'Building AI applications', git: 'Git and GitHub', fundamentals: 'Fundamentals', architecture: 'Architecture',
  devops: 'DevOps and operations', accessibility: 'Accessibility', 'web-performance': 'Web and performance',
};
const TOOL_ORDER = ['terminal-agent', 'ai-ide', 'open-source-assistant', 'local-model', 'mcp', 'agent-framework', 'browser-automation', 'testing-eval', 'security', 'standards'];
const LEARN_ORDER = ['ai-apps', 'security', 'git', 'fundamentals', 'architecture', 'devops', 'accessibility', 'web-performance', 'standards'];
const ICONS = {
  tools: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  prompts: '<path d="M4 5h16v11H9l-5 4z"/>',
  apps: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  workflows: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="18" r="2"/><path d="M7 6h6a4 4 0 0 1 4 4M7 18h6a4 4 0 0 0 4-4"/>',
  templates: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  paths: '<path d="M4 20c6 0 4-8 8-8s2-8 8-8"/><circle cx="4" cy="20" r="1.5"/><circle cx="20" cy="4" r="1.5"/>',
  examples: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10l3 2-3 2M12 15h5"/>',
  ship: '<path d="M12 3c4 2 6 6 5 11l-3 3h-4l-3-3C6 9 8 5 12 3z"/><circle cx="12" cy="10" r="1.8"/><path d="M9 17l-2 4M15 17l2 4M12 18v3"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-6h4v6"/>',
  topics: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  resources: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
};
const icon = (k) => `<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">${ICONS[k]}</svg></span>`;
const ICON_KEY = { prompts: 'prompts', workflows: 'workflows', 'ai-applications': 'apps', 'learning-paths': 'paths' };
// English home page content (the Bangla twin lives in i18n-bn.mjs, in the same order)
const STAGES = [
  ['Learn', 'Build the foundations so you can judge what the AI gives you.', [['learning-paths/', 'Learning paths'], ['resources/', 'Official docs and free resources'], ['ai-applications/', 'Guides to building AI apps']]],
  ['Build', 'Pick a tool, give the agent clear instructions, work in small reviewed steps.', [['tools/', 'AI coding tools'], ['prompts/', 'Prompts to copy'], ['templates/', 'AGENTS.md and other templates']]],
  ['Ship', 'Release with review, security checks and a way back.', [['workflows/', 'Step-by-step workflows'], ['templates/production-readiness-checklist-md/', 'Production checklist'], ['examples/', 'Tested examples']]],
];
const GOALS = [
  ['tools/#g-terminal-agent', 'tools', 'Choose an AI coding agent', 'Compare terminal agents by licence and status.'],
  ['tools/#g-local-model', 'apps', 'Run a model on my own computer', 'Tools for local models.'],
  ['prompts/debugging/', 'prompts', 'Fix a bug', 'A prompt that goes from reproduction to a tested fix.'],
  ['prompts/code-review/', 'prompts', 'Get my code reviewed', 'Ask for ranked findings with failing scenarios.'],
  ['workflows/idea-to-mvp/', 'workflows', 'Start a new project', 'From an idea to a first release.'],
  ['templates/agents-md/', 'templates', 'Teach an agent my project rules', 'Copy AGENTS.md and fill it in.'],
  ['ai-applications/retrieval-augmented-generation/', 'apps', 'Answer questions from my own documents', 'RAG with citations and access control.'],
  ['templates/production-readiness-checklist-md/', 'examples', 'Check before I release', 'The production-readiness checklist.'],
];
const FAQ = [
  ['What is Shiporix?', 'An open-source toolkit for building software with AI coding tools and then doing the engineering that makes it trustworthy.'],
  ['Is it free?', 'Yes. Code and templates are MIT, written content is CC BY 4.0. Some listed tools or model APIs can still cost money from their vendors.'],
  ['Can a beginner use it?', 'Yes. Start with a learning path. A Bangla introduction to every section is available from the language switch.'],
  ['How reliable is the information?', 'Every tool entry carries a verification date. Prompts and workflows stay labelled Untested until they have been tried.'],
];
// what each section is, when to use it and how: shown at the top of its index page
const EXPLAIN = {
  'tools/': ['A verified list of coding agents, local models, MCP, frameworks and security tools.', 'You are deciding what to use.', 'Jump to a category, then check the licence, caveats and verification date on each card.'],
  'prompts/': ['Original prompts written for developer tasks.', 'You want an AI to help debug, review, design or secure code.', 'Copy it, replace the {{…}} parts with your own details, and verify the answer yourself.'],
  'workflows/': ['Step-by-step ways of working with an AI agent.', 'Before starting anything bigger than a small fix.', 'Follow the steps and stop at every human approval checkpoint.'],
  'ai-applications/': ['Guides for software that calls a language model.', 'You are adding an AI feature to your own product.', 'Start with AI-assisted vs AI-powered, then structured outputs, tools, safety, RAG and evaluation.'],
  'templates/': ['Files you can copy straight into a project.', 'Setting up a repository or briefing a coding agent.', 'Copy or download, replace every {{PLACEHOLDER}}, and never commit real credentials.'],
  'learning-paths/': ['Ordered roadmaps with exercises and completion criteria.', 'You are not sure where to begin.', 'Pick the path that matches your experience.'],
  'resources/': ['Official documentation and legally free reading.', 'You want to understand a topic properly.', 'Filter by topic or level and keep favorites with ♡ (saved in your browser).'],
  'examples/': ['Small runnable projects with tests.', 'You want to see a guide idea as code.', 'Clone the repository, then run npm ci, npm test and npm run demo in the example folder.'],
};
const explain = (dir, ui = { what: 'What it is', when: 'When to use it', how: 'How to use it' }, row = EXPLAIN[dir]) => `<dl class="explain">${[[ui.what, row[0]], [ui.when, row[1]], [ui.how, row[2]]].map(([t, d]) => `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`;
const EN_UI = { skip: 'Skip to content', search: 'Search', searchLong: 'Search tools, prompts, workflows, guides…', searchLabel: 'Search tools, prompts, workflows and guides', menu: 'Menu', dark: 'Dark theme', navLabel: 'Main', move: 'to move', openKey: 'to open', closeKey: 'to close', empty: '', dlg: 'Search Shiporix', closeSearch: 'Close search', results: 'Results' };
// header menu: the same three steps as the home page route
const GROUPS = [['Learn', ['learning-paths/', 'resources/', 'ai-applications/'], 'resources'], ['Build', ['tools/', 'prompts/', 'templates/'], 'tools'], ['Ship', ['workflows/', 'examples/'], 'ship']];
const SECTION_ICON = { 'tools/': 'tools', 'prompts/': 'prompts', 'workflows/': 'workflows', 'ai-applications/': 'apps', 'templates/': 'templates', 'learning-paths/': 'paths', 'resources/': 'resources', 'examples/': 'examples' };
const BN_PAGES = ['', ...NAV.map(([p]) => p)]; // every English path listed here has a Bangla twin under bn/
const ld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const COST = { 'free-software': 'Free software', 'free-to-read': 'Free to read', 'see-vendor': 'See vendor' };
const DOC_TEMPLATES = new Set(['mcp-config.md']); // guides rendered as documents; every other template is shown raw to copy

// ---------- Markdown ----------
function makeMarkdown(srcPath, links) {
  const m = new Marked({ gfm: true });
  m.use({
    renderer: {
      heading({ tokens, depth, text }) { return `<h${depth} id="${slugify(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`; },
      link({ href, title, tokens }) {
        const t = this.parser.parseInline(tokens);
        const h = links(srcPath, href);
        const ext = /^https?:/.test(h);
        return `<a href="${esc(h)}"${title ? ` title="${esc(title)}"` : ''}${ext ? ' rel="noopener"' : ''}>${t}</a>`;
      },
      checkbox({ checked }) { return `<span class="box" role="img" aria-label="${checked ? 'Done' : 'To do'}">${checked ? '☑' : '☐'}</span> `; },
      html({ text }) { return esc(text); }, // repository Markdown never needs raw HTML on the site
    },
  });
  return m;
}
const stripFirstH1 = (md) => md.replace(/^# .*\n+/, '');
const firstH1 = (md, fallback) => (md.match(/^# (.+)$/m) || [, fallback])[1].replace(/\(template\)/i, '').trim();
function parseTable(md) {
  const lines = md.split('\n'); const start = lines.findIndex((l) => /^\|/.test(l));
  if (start < 0) return { intro: md, rows: [], outro: '' };
  let end = start; while (end < lines.length && /^\|/.test(lines[end])) end++;
  const rows = lines.slice(start + 2, end).map((l) => l.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|')));
  return { intro: lines.slice(0, start).join('\n'), rows, outro: lines.slice(end).join('\n') };
}
const mdLink = (cell) => { const m = cell.match(/\[([^\]]+)\]\(([^)]+)\)/); return m ? { text: m[1], href: m[2] } : null; };
const plain = (cell) => cell.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '');

// ---------- Build ----------
export function buildSite({ out = join(ROOT, 'dist'), siteUrl = DEFAULT_URL } = {}) {
  if (!siteUrl.endsWith('/')) siteUrl += '/';
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  const data = JSON.parse(read('data/resources.json')).resources;
  const meta = JSON.parse(read('data/repo-metadata.json'));
  const stats = loadStats();
  const pages = []; // { path, title, description }
  const search = [];

  // --- collect content ---
  const listMd = (d) => readdirSync(join(ROOT, d)).filter((f) => f.endsWith('.md') && f !== 'README.md').sort();
  const section = (dir) => {
    const idx = read(`${dir}/README.md`); const t = parseTable(idx);
    const byFile = new Map();
    for (const r of t.rows) { const l = mdLink(r[0]); if (l) byFile.set(l.href, r); }
    return { dir, idx, t, byFile, files: listMd(dir) };
  };
  const S = { prompts: section('prompts'), workflows: section('workflows'), paths: section('learning-paths'), apps: section('ai-applications') };
  const tplFiles = readdirSync(join(ROOT, 'templates')).filter((f) => f !== 'README.md').sort();
  const tplIdx = parseTable(read('templates/README.md'));
  const tplDesc = new Map(); for (const r of tplIdx.rows) for (const m of r[0].matchAll(/\]\(([^)]+)\)/g)) tplDesc.set(m[1], plain(r[1]));
  // some templates open with a fill-in heading such as "ADR-{{NUMBER}}"; give those a readable name
  const TPL_NAMES = { 'prd.md': 'Product requirements (PRD)', 'adr.md': 'Architecture decision record (ADR)', 'pull-request-template.md': 'Pull request description' };
  const tplTitle = (f) => TPL_NAMES[f] || (f.endsWith('.md') ? firstH1(read(`templates/${f}`), f) : f);
  const exIdx = section('examples'); // README index only; code lives on GitHub
  // every article and template has a Bangla twin under bn/ (Bangla title, menus and headings; the body is still English)
  const TWINS = new Set([...[S.prompts, S.workflows, S.paths, S.apps].flatMap((sec) => sec.files.map((f) => `${sec.dir}/${slugify(f.replace(/\.md$/, ''))}/`)), ...tplFiles.map((f) => `templates/${slugify(f)}/`)]);

  // --- link rewriting from repo-relative Markdown links to site pages or GitHub ---
  const secMap = { prompts: 'prompts', workflows: 'workflows', 'learning-paths': 'learning-paths', 'ai-applications': 'ai-applications' };
  function links(src, href) {
    if (/^(https?:|mailto:)/.test(href)) return href;
    const [target, hash] = href.split('#'); const h = hash ? `#${hash}` : '';
    if (!target) return href;
    const abs = posix.normalize(posix.join(posix.dirname(src), target));
    const p = abs.replace(/\/$/, '');
    const root = '__ROOT__';
    if (p === 'tools/README.md') return `${root}tools/${h}`;
    if (p === 'resources/README.md') return `${root}resources/${h}`;
    if (p === 'templates/README.md') return `${root}templates/${h}`;
    for (const [d, s] of Object.entries(secMap)) {
      if (p === `${d}/README.md`) return `${root}${s}/${h}`;
      const m = p.match(new RegExp(`^${d}/([^/]+)\\.md$`)); if (m) return `${root}${s}/${slugify(m[1])}/${h}`;
    }
    if (p === 'examples/README.md') return `${root}examples/${h}`;
    const tm = p.match(/^templates\/([^/]+)$/); if (tm && tplFiles.includes(tm[1])) return `${root}templates/${slugify(tm[1])}/${h}`;
    const isDir = !/\.[a-z0-9]+$/i.test(posix.basename(p)) || p === '';
    return `${REPO}/${isDir ? 'tree' : 'blob'}/main/${p}${h}`;
  }

  // --- cross-links between modules ---
  const KIND = { prompts: ['Prompt', 'প্রম্পট', 'prompts'], workflows: ['Workflow', 'ওয়ার্কফ্লো', 'workflows'], 'ai-applications': ['Guide', 'গাইড', 'apps'], templates: ['Template', 'টেমপ্লেট', 'templates'], 'learning-paths': ['Path', 'শেখার পথ', 'paths'], examples: ['Example', 'উদাহরণ', 'examples'], tools: ['Tools', 'টুল', 'tools'] };
  function ref(path, lang = 'en') {
    const bn = lang === 'bn';
    const [dir, rest] = [path.split('/')[0], path.slice(path.indexOf('/') + 1).replace(/\/$/, '')];
    const [en, b, ic] = KIND[dir];
    let title, href = `__ROOT__${bn && dir !== 'examples' ? 'bn/' : ''}${path}`;
    if (dir === 'tools') title = (bn ? BN_DIR.cats : CAT)[rest.replace('#g-', '')];
    else if (dir === 'examples') { title = bn ? BN_ITEMS['examples/'][rest][0] : rest; href = `${REPO}/tree/main/examples/${rest}`; }
    else {
      const file = (dir === 'templates' ? tplFiles : S[{ prompts: 'prompts', workflows: 'workflows', 'ai-applications': 'apps', 'learning-paths': 'paths' }[dir]].files).find((f) => slugify(dir === 'templates' ? f : f.replace(/\.md$/, '')) === rest);
      if (!file) throw new Error(`topics.mjs: no page for ${path}`);
      title = bn ? BN_ITEMS[`${dir}/`][file][0] : dir === 'templates' ? tplTitle(file) : firstH1(read(`${dir}/${file}`), file);
    }
    return { path, title: title.replace(/^(Workflow|Learning path):\s*/, ''), href, kind: bn ? b : en, icon: ic };
  }
  const refLink = (r) => `<a href="${r.href}"><span class="kind">${r.kind}</span>${esc(r.title)}</a>`;
  function related(path, lang = 'en') {
    const bn = lang === 'bn';
    const mine = TOPICS.filter((t) => t.links.includes(path));
    const dir = path.split('/')[0];
    const all = [...new Set(mine.flatMap((t) => t.links))].filter((p) => p !== path);
    all.sort((a, b) => a.startsWith(dir + '/') - b.startsWith(dir + '/')); // other modules first
    if (!all.length) return '';
    return `<aside class="related" aria-labelledby="rel"><h2 id="rel">${bn ? BN_ART.keepGoing : 'Keep going: related pages'}</h2><p class="muted small">${bn ? BN_ART.topic : 'Topic'}: ${mine.map((t) => `<a href="__ROOT__${bn ? 'bn/' : ''}#t-${t.id}">${bn ? t.bn : t.en}</a>`).join(' · ')}</p><ul>${all.slice(0, 6).map((p) => `<li>${refLink(ref(p, lang))}</li>`).join('')}</ul></aside>`;
  }
  const topicCards = (lang) => `<div class="topics">${TOPICS.map((t) => `<section class="topic" aria-labelledby="t-${t.id}"><h3 id="t-${t.id}">${lang === 'bn' ? t.bn : t.en}</h3><ul>${t.links.map((p) => `<li>${refLink(ref(p, lang))}</li>`).join('')}</ul></section>`).join('')}</div>`;

  // --- layout ---
  const root = (depth) => '../'.repeat(depth);
  const fill = (html, depth) => html.replaceAll('__ROOT__', root(depth) || './');
  const mark = `<svg class="mark" viewBox="0 0 40 40" width="28" height="28" aria-hidden="true" focusable="false"><circle cx="8" cy="20" r="5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 3"/><path d="M13 20h8" stroke="currentColor" stroke-width="2.5"/><circle cx="26" cy="20" r="5" fill="none" stroke="var(--accent)" stroke-width="2.5"/><path d="M23.5 20.5l2 2 3.5-4" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function page({ path, title, description, body, depth, h1Visible = true, jsonld = '', noindex = false, lang = 'en', wide = false }) {
    // the 404 page is served at any address, so it cannot use relative paths
    const lost = path === '404.html';
    const r = lost ? new URL(siteUrl).pathname : root(depth) || './';
    const bn = lang === 'bn';
    const ui = bn ? { ...BN_UI, dlg: BN_DIR.dlg, closeSearch: BN_DIR.closeSearch, results: BN_DIR.results } : EN_UI;
    const full = path === '' ? meta.projectTitle : bn && path === 'bn/' ? title : `${title} | Shiporix`;
    const url = siteUrl + path;
    const enPath = bn ? path.slice(3) : path;
    const hasTwin = (BN_PAGES.includes(enPath) || TWINS.has(enPath)) && !noindex;
    const section = NAV.map(([p]) => p).find((p) => enPath.startsWith(p)) || '';
    const base = bn ? `${r}bn/` : r;
    const items = NAV.map(([p, label]) => [p, bn ? BN_NAV[p] : label]);
    // structured data: breadcrumbs for every inner page, plus whatever the page passes in
    const crumbs = noindex || !enPath ? null : [['Shiporix', bn ? 'bn/' : ''], ...(section && section !== enPath ? [[items.find(([p]) => p === section)[1], (bn ? 'bn/' : '') + section]] : []), [title, path]];
    const graph = [jsonld && JSON.parse(jsonld), crumbs && { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: siteUrl + p })) }].filter(Boolean);
    const alternates = hasTwin ? [['en', enPath], ['bn', `bn/${enPath}`], ['x-default', enPath]].map(([h, p]) => `<link rel="alternate" hreflang="${h}" href="${esc(siteUrl + p)}">`).join('\n') : '';
    const switchTo = bn ? r + enPath : `${r}bn/${hasTwin ? enPath : section}`;
    const langLink = `<a class="lang" href="${switchTo || './'}" hreflang="${bn ? 'en' : 'bn'}" lang="${bn ? 'en' : 'bn'}">${bn ? 'English' : 'বাংলা'}</a>`;
    const quick = `<div role="group" aria-label="Browse">${items.map(([p, label]) => `<a role="option" id="qo-${p.replace(/\W/g, '')}" href="${base}${p}"><span class="o-main"><strong>${label}</strong></span></a>`).join('')}</div>`;
    const count = { 'tools/': data.filter((x) => x.type !== 'learning').length, 'resources/': data.filter((x) => x.type === 'learning').length, 'prompts/': S.prompts.files.length, 'workflows/': S.workflows.files.length, 'ai-applications/': S.apps.files.length, 'learning-paths/': S.paths.files.length, 'templates/': tplFiles.filter((f) => f !== 'mcp-config.md').length, 'examples/': exIdx.t.rows.length };
    const home = `<li><a class="key s0" href="${base}"${enPath === '' && !noindex ? ' aria-current="page"' : ''}>${icon('home')}<span>${bn ? 'হোম' : 'Home'}</span></a></li>`;
    const nav = home + GROUPS.map(([en, dirs, ic], i) => { const stage = bn ? BN_STAGES[i] : STAGES[i]; const extra = stage[2].filter(([p]) => !dirs.includes(p)); return `<li><details class="menu s${i + 1}" name="mainnav"><summary class="key${dirs.includes(section) ? ' on' : ''}">${icon(ic)}<span>${bn ? stage[0] : en}</span></summary><div class="panel"><div class="panel-top"><span class="panel-n" aria-hidden="true">${i + 1}</span><p><strong>${bn ? stage[0] : en}</strong>${stage[1]}</p></div><ul>${dirs.map((p) => `<li><a href="${base}${p}"${p === section ? ' aria-current="page"' : ''}>${icon(SECTION_ICON[p])}<span class="txt"><strong>${bn ? BN_SECTIONS[p].title : items.find(([x]) => x === p)[1]}</strong><span class="muted">${bn ? BN_SECTIONS[p].what : EXPLAIN[p][0]}</span></span><span class="num">${count[p]}</span></a></li>`).join('')}</ul>${extra.length ? `<p class="panel-more">${extra.map(([p, label]) => `<a href="${r}${p}">${label} →</a>`).join('')}</p>` : ''}</div></details></li>`; }).join('')
      + `<li><a class="key s4" href="${base}#topics">${icon('topics')}<span>${bn ? 'বিষয়' : 'Topics'}</span></a></li>`;
    const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Shiporix">
<meta property="og:locale" content="${bn ? 'bn_BD' : 'en_US'}">
${alternates}
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(siteUrl)}assets/social-preview.png">
<meta property="og:image:alt" content="Shiporix: Open-Source AI Engineering Toolkit. From Vibe Coding to Production-Ready Software.">
<meta name="twitter:card" content="summary_large_image">
<meta name="author" content="${esc(meta.founder)}">
<meta name="theme-color" content="#0A1628">
${noindex ? '' : '<meta name="robots" content="index,follow,max-image-preview:large">'}
<link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${r}assets/site.css">
<script>try{var t=localStorage.getItem('shiporix:theme')||'light';document.documentElement.dataset.theme=t}catch(e){}document.documentElement.classList.add('js')</script>
${graph.length ? `<script type="application/ld+json">${ld({ '@context': 'https://schema.org', '@graph': graph })}</script>` : ''}
</head>
<body data-root="${r}"${bn ? ` data-copy="${esc(BN_DIR.copy)}" data-copied="${esc(BN_DIR.copied)}" data-press="${esc(BN_DIR.press)}"` : ''}>
<a class="skip" href="#main">${ui.skip}</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="${base}" aria-label="Shiporix home">${mark}<span>Shiporix</span></a>
    <div class="tools">
      <button class="search-btn" type="button" aria-haspopup="dialog" aria-controls="palette"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="sb-text">${ui.search}</span><kbd class="sb-kbd" aria-hidden="true">⌘K</kbd></button>
      <button class="icon-btn theme-btn" type="button" aria-pressed="false" aria-label="${ui.dark}"><span aria-hidden="true">◐</span></button>
      ${langLink}
      <a class="gh" href="${REPO}" rel="noopener">GitHub</a>
    </div>
  </div>
</header>
<nav id="nav" class="dock" aria-label="${ui.navLabel}"><ul>${nav}</ul></nav>
<div id="palette" class="palette"${bn ? ` data-empty="${esc(BN_UI.empty)}"` : ''} hidden>
  <div class="pal-backdrop" data-close></div>
  <div class="pal-box" role="dialog" aria-modal="true" aria-label="${ui.dlg}">
    <div class="pal-top"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
      <label class="sr-only" for="q">${ui.searchLabel}</label>
      <input id="q" type="search" role="combobox" aria-expanded="true" aria-controls="results" aria-autocomplete="list" placeholder="${ui.searchLong}" autocomplete="off" disabled>
      <button class="pal-close" type="button" data-close aria-label="${ui.closeSearch}">Esc</button></div>
    <div id="results" class="pal-results" role="listbox" aria-label="${ui.results}">${quick}</div>
    <p class="pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> ${ui.move}</span><span><kbd>↵</kbd> ${ui.openKey}</span><span><kbd>Esc</kbd> ${ui.closeKey}</span><span id="pal-status" class="sr-only" role="status" aria-live="polite"></span></p>
  </div>
</div>
<main id="main" class="${wide ? 'full' : 'wrap'}">
${lost ? body.replaceAll('__ROOT__', r) : fill(body, depth)}
</main>
<footer class="site-footer"><div class="wrap">
  <div class="foot-cta"><div><p class="foot-big">${bn ? 'ভাইব অনেক হলো। এবার ঠিকমতো রিলিজ করুন।' : 'Enough vibes. Ship it properly.'}</p><p>${bn ? 'যে ধাপে আছেন, সেখান থেকেই শুরু করুন।' : 'Start from whichever step you are on.'}</p></div><p class="foot-actions"><a class="btn" href="${base}#route">${bn ? BN_HOME.start : 'Start here'}</a><a class="btn ghost" href="${REPO}" rel="noopener">${bn ? 'GitHub-এ দেখুন' : 'Star it on GitHub'}</a></p></div>
  <nav class="foot-cols" aria-label="${bn ? 'সব বিভাগ' : 'All sections'}">${GROUPS.map(([en, dirs], i) => `<div class="fc s${i + 1}"><h2><span aria-hidden="true">${i + 1}</span>${bn ? BN_STAGES[i][0] : en}</h2><ul>${dirs.map((p) => `<li><a href="${base}${p}">${bn ? BN_SECTIONS[p].title : items.find(([x]) => x === p)[1]}</a></li>`).join('')}</ul></div>`).join('')}<div class="fc s4"><h2><span aria-hidden="true">#</span>${bn ? 'বিষয়' : 'Topics'}</h2><ul>${TOPICS.map((t) => `<li><a href="${base}#t-${t.id}">${bn ? t.bn : t.en}</a></li>`).join('')}</ul></div></nav>
  <div class="foot-base"><p class="foot-brand">${mark}<strong>Shiporix</strong><span>${esc(meta.brandLine)}</span></p>
  <p>${bn ? `${BN_UI.made} ${esc(meta.founder)}। কোনো ট্র্যাকিং বা কুকি নেই, চকলেটওয়ালাও না।` : `Created and maintained by ${esc(meta.founder)}. No tracking, no cookies. Not even the chocolate ones.`}</p>
  <p>Code: <a href="${REPO}/blob/main/LICENSE" rel="noopener">MIT</a> · Content: <a href="${REPO}/blob/main/LICENSE-CONTENT" rel="noopener">CC BY 4.0</a> · <a href="${REPO}/blob/main/LICENSING.md" rel="noopener">Licensing</a> · <a href="${REPO}/issues/new/choose" rel="noopener">${bn ? BN_UI.suggest : 'Suggest or correct'}</a> · <a href="${REPO}/blob/main/CONTRIBUTING.md" rel="noopener">Contribute</a> · <a href="${REPO}/blob/main/SECURITY.md" rel="noopener">Security</a> · ${langLink} · <a href="#main">${bn ? 'উপরে যান' : 'Back to top'}</a></p></div>
</div></footer>
<script src="${r}assets/site.js" defer></script>
</body>
</html>
`;
    const file = join(out, path, path.endsWith('.html') ? '' : 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(path.endsWith('.html') ? join(out, path) : file, html);
    if (!noindex) pages.push({ path, title: full, description, alternate: hasTwin ? enPath : null });
  }

  const dateFmt = (d) => d;
  // --- components ---
  const badge = (txt, cls = '') => `<span class="badge ${cls}">${esc(txt)}</span>`;
  function card(r, lang = 'en') {
    const bn = lang === 'bn', D = BN_DIR;
    const oss = r.openSource === true ? `${bn ? D.oss1 : 'Open source'}${r.license ? ` · ${r.license}` : ''}` : r.openSource === false ? (bn ? D.oss0 : 'Not open source') : (bn ? D.ossU : 'Licence not verified');
    const links = [[bn ? D.site : 'Site', r.url], r.docs && r.docs !== r.url ? [bn ? D.docs : 'Docs', r.docs] : null, r.repo ? [bn ? D.repo : 'Repo', r.repo] : null, r.costUrl ? [bn ? D.pricing : 'Pricing', r.costUrl] : null].filter(Boolean)
      .map(([t, u]) => `<a href="${esc(u)}" rel="noopener">${t}<span class="sr-only"> ${bn ? `${D.forName}: ${esc(r.name)}` : `for ${esc(r.name)}`}</span></a>`).join('');
    const s = stats[r.repo];
    const nums = s ? `<p class="repo-stats"><span><strong>${shortNum(s.stars)}</strong> ${bn ? D.starsW : 'stars'}</span><span><strong>${shortNum(s.forks)}</strong> ${bn ? D.forksW : 'forks'}</span><span>${bn ? D.lastPush : 'Last push'} ${s.pushedAt}</span></p><p class="muted small">${bn ? D.ghChecked : 'GitHub numbers checked'} ${s.checkedAt}</p>` : '';
    const en = bn ? ' lang="en"' : ''; // card text comes from the data file and is English
    return `<article class="card" id="r-${esc(r.id)}" data-stars="${s ? s.stars : ''}" data-forks="${s ? s.forks : ''}" data-pushed="${s ? s.pushedAt : ''}" data-name="${esc(r.name)}" data-id="${esc(r.id)}" data-cat="${esc(r.category)}" data-level="${esc(r.level.join(' '))}" data-oss="${r.openSource === true}" data-free="${r.cost !== 'see-vendor'}" data-text="${esc((r.name + ' ' + r.summary + ' ' + r.tags.join(' ')).toLowerCase())}">
  <div class="card-head"><span class="mono" aria-hidden="true">${esc(r.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2))}</span><h3${en}>${esc(r.name)}</h3><button class="fav" type="button" aria-pressed="false" aria-label="${bn ? `${D.favLabel}: ${esc(r.name)}` : `Favorite ${esc(r.name)}`}"><span aria-hidden="true">♡</span></button></div>
  ${r.status !== 'active' ? `<p class="status ${r.status}"><strong>${bn ? D.statuses[r.status] : cap(r.status)}.</strong> <span${en}>${esc(r.notes)}</span></p>` : ''}
  <p${en}>${esc(r.summary)}</p>
  <p class="badges">${badge(oss, r.openSource ? 'ok' : '')}${badge(bn ? D.cost[r.cost] : COST[r.cost])}${r.level.map((l) => badge(bn ? D.levels[l] : cap(l), 'lvl')).join('')}</p>
  ${nums}
  <p class="links">${links}</p>
  ${r.status === 'active' && r.notes ? `<details><summary>${bn ? D.notes : 'Notes'}</summary><p${en}>${esc(r.notes)}</p></details>` : ''}
  <p class="muted small">${bn ? D.verified : 'Verified'} ${dateFmt(r.lastVerified)}</p>
</article>`;
  }
  function directory({ types, order, id }, lang = 'en') {
    const bn = lang === 'bn', D = BN_DIR, cn = (c) => (bn ? D.cats[c] : CAT[c]);
    const items = data.filter((r) => types.includes(r.type));
    const cats = order.filter((c) => items.some((r) => r.category === c));
    const groups = cats.map((c) => `<section class="group" data-group="${c}" aria-labelledby="g-${c}"><h2 id="g-${c}">${cn(c)}</h2><div class="grid">${items.filter((r) => r.category === c).sort((a, b) => a.name.localeCompare(b.name)).map((r) => card(r, lang)).join('')}</div></section>`).join('\n');
    const opts = cats.map((c) => `<option value="${c}">${cn(c)}</option>`).join('');
    const hasOss = items.some((r) => r.openSource === true);
    const jump = `<nav class="jump" aria-label="${bn ? D.jump : 'Jump to category'}">${cats.map((c) => `<a href="#g-${c}">${cn(c)}</a>`).join('')}</nav>`;
    const T = bn ? { search: D.search, ph: D.placeholder, cat: D.category, lvl: D.level, all: D.all, stars: D.stars, any: D.any, s1: D.s1k, s2: D.s10k, s3: D.s50k, sort: D.sort, name: D.byName, ms: D.byStars, mf: D.byForks, rp: D.byPushed, oss: D.oss, free: D.free, fav: D.fav, reset: D.reset, ex: D.exportFav, im: D.importFav, fnote: D.favNote, note: D.starsNote, bg: D.levels.beginner, im2: D.levels.intermediate, ad: D.levels.advanced, label: D.filter, empty: D.empty }
      : { search: 'Search', ph: 'Name, topic…', cat: 'Category', lvl: 'Level', all: 'All', stars: 'GitHub stars', any: 'Any', s1: '1k or more', s2: '10k or more', s3: '50k or more', sort: 'Sort within category', name: 'Name', ms: 'Most stars', mf: 'Most forks', rp: 'Recently pushed', oss: 'Open source only', free: 'Free to use or read', fav: 'Favorites only', reset: 'Reset', ex: 'Export favorites', im: 'Import favorites', fnote: 'Favorites are saved in this browser only. Export them to move to another device.', note: 'Stars and forks show popularity, not quality. Entries without a linked GitHub repository have no numbers.', bg: 'beginner', im2: 'intermediate', ad: 'advanced', label: `Filter ${id}`, empty: 'Nothing matches these filters.' };
    const fmt = bn ? D.showing : 'Showing {shown} of {total}';
    return `${jump}<form class="filters" role="search" aria-label="${T.label}" onsubmit="return false">
  <div class="field"><label for="f-q">${T.search}</label><input id="f-q" type="search" placeholder="${T.ph}"></div>
  <div class="field"><label for="f-cat">${T.cat}</label><select id="f-cat"><option value="">${T.all}</option>${opts}</select></div>
  <div class="field"><label for="f-lvl">${T.lvl}</label><select id="f-lvl"><option value="">${T.all}</option><option value="beginner">${T.bg}</option><option value="intermediate">${T.im2}</option><option value="advanced">${T.ad}</option></select></div>
  <div class="field"><label for="f-stars">${T.stars}</label><select id="f-stars"><option value="">${T.any}</option><option value="1000">${T.s1}</option><option value="10000">${T.s2}</option><option value="50000">${T.s3}</option></select></div>
  <div class="field"><label for="f-sort">${T.sort}</label><select id="f-sort"><option value="">${T.name}</option><option value="stars">${T.ms}</option><option value="forks">${T.mf}</option><option value="pushed">${T.rp}</option></select></div>
  ${hasOss ? `<label class="check"><input id="f-oss" type="checkbox"> ${T.oss}</label>` : ''}
  <label class="check"><input id="f-free" type="checkbox"> ${T.free}</label>
  <label class="check"><input id="f-fav" type="checkbox"> ${T.fav}</label>
  <button type="reset" class="btn ghost" id="f-reset">${T.reset}</button>
</form>
<div class="countrow"><p id="count" class="muted" role="status" aria-live="polite" data-fmt="${esc(fmt)}">${esc(fmt.replace('{shown}', bn ? bnNum(items.length) : items.length).replace('{total}', bn ? bnNum(items.length) : items.length))}</p><p class="favtools" hidden><button type="button" class="btn ghost sm" id="fav-export">${T.ex}</button> <label class="btn ghost sm" for="fav-import">${T.im}</label><input id="fav-import" type="file" accept="application/json" class="sr-only"> <span class="muted small">${T.fnote}</span></p></div>
<p class="muted small">${T.note}</p>
<div id="dir" data-total="${items.length}">${groups}</div>
<p id="empty" class="empty" hidden>${T.empty}</p>`;
  }

  // --- landing ---
  const counts = { tools: data.filter((r) => r.type !== 'learning').length, learning: data.filter((r) => r.type === 'learning').length, prompts: S.prompts.files.length, workflows: S.workflows.files.length, templates: tplFiles.filter((f) => f !== 'mcp-config.md').length, paths: S.paths.files.length, apps: S.apps.files.length, examples: exIdx.t.rows.length };
  const flagged = data.filter((r) => r.status !== 'active');
  const sectionInfo = {
    'tools/': ['tools', 'AI tools directory', `${counts.tools} entries`], 'prompts/': ['prompts', 'Prompt library', `${counts.prompts} prompts`],
    'workflows/': ['workflows', 'Workflows', `${counts.workflows} workflows`], 'ai-applications/': ['apps', 'Building AI applications', `${counts.apps} guides`],
    'templates/': ['templates', 'Templates', `${counts.templates} files`], 'learning-paths/': ['paths', 'Learning paths', `${counts.paths} paths`],
    'resources/': ['resources', 'Learning resources', `${counts.learning} references`], 'examples/': ['examples', 'Runnable examples', `${counts.examples} examples`],
  };
  const faqLd = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  function landing(lang) {
    const bn = lang === 'bn';
    const at = (p) => `__ROOT__${bn && BN_PAGES.includes(p) ? 'bn/' : ''}${p}`;
    const t = bn ? BN_HOME : { h1: 'From vibe coding to production\u2011ready software.', lead: 'AI can build a prototype in an afternoon. Shiporix helps you turn it into software you can trust: tools, prompts, workflows, templates and guides. Free, open source, no sign-up.', start: 'Start here', browse: 'Browse AI tools', journey: 'Three steps, one route', journeySub: 'Start from wherever you are today.', goals: 'What do you want to do right now?', goalsSub: 'Pick one and go straight to the right page.', sections: 'Everything in the toolkit', faqTitle: 'Common questions' };
    const stages = (bn ? BN_STAGES : STAGES).map(([name, text, links], i) => `<li class="stage s${i + 1}"><span class="step" aria-hidden="true">${i + 1}</span><h3>${name}</h3><p>${text}</p><ul>${links.map(([p, label]) => `<li><a href="${at(p)}">${label}<span aria-hidden="true"> →</span></a></li>`).join('')}</ul></li>`).join('');
    const goals = GOALS.map(([p, ic, title, desc], i) => { const [g, d] = bn ? BN_GOALS[i] : [title, desc]; return `<li><a class="start" href="__ROOT__${p}">${icon(ic)}<span><strong>${g}</strong><span class="muted">${d}</span></span></a></li>`; }).join('');
    const tiles = NAV.map(([p]) => { const [ic, title, count] = sectionInfo[p]; const b = BN_SECTIONS[p]; return `<a class="tile" href="${at(p)}">${icon(ic)}<h3>${bn ? b.title : title}</h3><p>${bn ? b.what : EXPLAIN[p][0]}</p><p class="use"><strong>${bn ? BN_UI.when : 'Use it when'}:</strong> ${bn ? b.when : EXPLAIN[p][1]}</p><span class="more">${bn ? BN_UI.open : count} <span aria-hidden="true">→</span></span></a>`; }).join('');
    const faq = bn ? BN_FAQ : FAQ;
    const stats = [[counts.tools, bn ? 'টুল ও স্ট্যান্ডার্ড' : 'tools and specs'], [counts.prompts, bn ? 'প্রম্পট' : 'prompts'], [counts.apps, bn ? 'AI গাইড' : 'AI app guides'], [counts.examples, bn ? 'পরীক্ষিত উদাহরণ' : 'tested examples']].map(([n, l]) => `<li><strong data-count="${n}">${n}</strong> <span>${l}</span></li>`).join('');
    const session = [['cmd', '$ plan  "answer questions from our docs"'], ['dim', bn ? '  → রিকোয়ারমেন্ট প্রম্পট · আর্কিটেকচার সিদ্ধান্ত' : '  → requirements prompt · architecture decision'], ['cmd', '$ build --one-slice-at-a-time'], ['dim', bn ? '  → AGENTS.md পড়া হয়েছে · diff আপনি দেখেছেন' : '  → AGENTS.md loaded · diff reviewed by you'], ['cmd', '$ test'], ['ok', bn ? '  ✓ অনুমতি যাচাই, তারপর র‍্যাংকিং' : '  ✓ permissions filtered before ranking'], ['ok', bn ? '  ✓ প্রতিটি উৎস যাচাই' : '  ✓ every citation checked'], ['cmd', '$ ship  --with-rollback'], ['ok', bn ? '  ✓ চেকলিস্ট শেষ। রিলিজ।' : '  ✓ checklist done. Released.']];
    const vibes = [
      { name: bn ? 'ভাইব কোডিং' : 'Vibe coding', lines: [['cmd', '$ ship'], ['warn', bn ? '  "আমার মেশিনে তো চলে।" 🚀' : '  "It works on my machine." 🚀'], ['dim', bn ? '  → টেস্ট? পরে দেখা যাবে।' : '  → tests? later. definitely later.']] },
      { name: bn ? 'একটু চিন্তিত' : 'Slightly worried', lines: [['cmd', '$ test'], ['warn', bn ? '  ০টা টেস্ট পাওয়া গেছে। ০টা fail।' : '  0 tests found. 0 failures.'], ['ok', bn ? '  নিখুঁত স্কোর!' : '  Perfect score!'], ['cmd', '$ git commit -m "final_final_v2"']] },
      { name: bn ? 'প্রায় ইঞ্জিনিয়ার' : 'Almost engineering', lines: [['cmd', '$ test'], ['warn', bn ? '  ✗ ৩টা টেস্ট fail' : '  ✗ 3 tests failing'], ['dim', bn ? '  → ভালো খবর: টেস্টগুলো কাজ করছে' : '  → good news: the tests work'], ['cmd', '$ fix && test'], ['ok', bn ? '  ✓ সব pass। rollback? কাল।' : '  ✓ all pass. rollback plan? tomorrow.']] },
      { name: bn ? 'প্রোডাকশন-রেডি' : 'Production-ready', lines: session },
    ];
    const terminal = `<div class="term-wrap"><figure class="term"><figcaption><i></i><i></i><i></i>${bn ? 'উদাহরণ · আইডিয়া থেকে রিলিজ' : 'Illustration · from idea to release'}</figcaption>${vibes.map((v, i) => `<div class="term-body" data-level="${i}"${i === vibes.length - 1 ? '' : ' hidden'}>${v.lines.map(([c, line]) => `<div class="${c}">${esc(line)}</div>`).join('')}</div>`).join('')}</figure><div class="vibe"><label for="vibe">${bn ? 'ভাইব মিটার: বাঁ দিকে টেনে দেখুন' : 'Vibe meter: drag it left, if you dare'}</label><input id="vibe" type="range" min="0" max="3" step="1" value="3" data-names="${esc(vibes.map((v) => v.name).join('|'))}" aria-valuetext="${esc(vibes[3].name)}"><p class="vibe-ends" aria-hidden="true"><span>${vibes[0].name}</span><span>${vibes[3].name}</span></p></div></div>`;
    const body = `<section class="hero"><div class="blob a"></div><div class="blob b"></div><div class="wrap"><div class="hero-grid"><div>
  <p class="eyebrow">${bn ? 'ওপেন-সোর্স AI ইঞ্জিনিয়ারিং টুলকিট' : 'Open-source AI engineering toolkit'}</p>
  <h1>${t.h1}</h1>
  <p class="lead">${t.lead}</p>
  <button class="hero-search search-btn" type="button" aria-haspopup="dialog" aria-controls="palette"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="sb-text">${bn ? BN_UI.searchLong : EN_UI.searchLong}</span><kbd class="sb-kbd" aria-hidden="true">⌘K</kbd></button>
  <p class="cta"><a class="btn" href="#route">${t.start}</a><a class="btn ghost" href="__ROOT__tools/">${t.browse}</a></p>
</div>${terminal}</div>
  <ul class="stats">${stats}</ul>
</div></section>
<div class="wrap">
<section aria-labelledby="route" class="reveal"><h2 id="route">${t.journey}</h2><p class="sub">${t.journeySub}</p><div class="journey"><div class="rail" aria-hidden="true"><div class="fill"></div></div><ol class="route">${stages}</ol></div></section>
<section aria-labelledby="where" class="reveal"><h2 id="where">${t.goals}</h2><p class="sub">${t.goalsSub}</p><ul class="starts">${goals}</ul></section>
<section aria-labelledby="topics" class="reveal"><h2 id="topics">${bn ? 'বিষয় ধরে খুঁজুন' : 'Explore by topic'}</h2><p class="sub">${bn ? 'একটা কাজের সব প্রম্পট, ওয়ার্কফ্লো, টেমপ্লেট ও গাইড এক জায়গায়।' : 'Everything for one job in one place: prompts, workflows, templates and guides.'}</p>${topicCards(lang)}</section>
<section aria-labelledby="all" class="reveal"><h2 id="all">${t.sections}</h2><div class="grid tiles">${tiles}</div></section>
${bn ? '' : `<section aria-labelledby="trust" class="trust reveal"><div><h2 id="trust">How we keep it honest</h2>
<ul><li>Entries are checked against the official site or repository. Unknowns say <em>Not verified</em>. We never quote prices.</li>
<li>One data file feeds the README, this website and the tests, so they cannot disagree.</li>
<li>Only examples whose tests pass are called verified.</li></ul>
<p><a class="btn ghost" href="${REPO}/issues/new/choose" rel="noopener">Suggest a resource or fix an error</a></p></div>
<div><h2 id="fresh">Recently changed tools</h2><p class="muted">AI tooling moves fast. Check these caveats before you rely on them.</p>
<ul class="flagged">${flagged.map((r) => `<li><a href="__ROOT__tools/#r-${esc(r.id)}"><strong>${esc(r.name)}</strong></a> <span class="badge warn">${esc(r.status)}</span><span class="muted small">${esc(r.notes)}</span></li>`).join('')}</ul></div></section>`}
<section aria-labelledby="faq" class="faq reveal"><h2 id="faq">${t.faqTitle}</h2>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
</div>`;
    const site = { '@type': 'WebSite', name: 'Shiporix', alternateName: meta.projectTitle, url: siteUrl, inLanguage: ['en', 'bn'], description: meta.description, creator: { '@type': 'Person', name: meta.founder }, license: 'https://creativecommons.org/licenses/by/4.0/' };
    page({ path: bn ? 'bn/' : '', title: bn ? BN_HOME.title : 'Shiporix', description: bn ? BN_HOME.description : meta.description, body, depth: bn ? 1 : 0, lang, wide: true, jsonld: JSON.stringify(bn ? faqLd(faq) : site) });
    if (!bn) return;
    // Bangla section pages: explanation in Bangla; every item opens its Bangla twin (examples live on GitHub)
    const list = (dir) => Object.entries(BN_ITEMS[dir]).map(([file, [title, desc]]) => {
      const key = dir === 'templates/' ? slugify(file) : slugify(file.replace(/\.md$/, ''));
      const href = dir === 'examples/' ? `${REPO}/tree/main/examples/${file}` : `__ROOT__bn/${dir}${key}/`;
      const hot = FEATURED.includes(`${dir}${key}/`);
      return `<a class="tile${hot ? ' hot' : ''}" href="${href}">${hot ? '<span class="flag">এখান থেকে শুরু</span>' : ''}${icon(sectionInfo[dir][0])}<h2>${esc(title)}</h2><p>${esc(desc)}</p><span class="more">${BN_UI.open} <span aria-hidden="true">→</span></span></a>`;
    });
    for (const [p] of NAV) {
      const b = BN_SECTIONS[p];
      if (p === 'tools/' || p === 'resources/') {
        const isTools = p === 'tools/';
        page({ path: `bn/${p}`, title: b.title, description: `${b.what} ${b.when}`, depth: 2, lang, body: `<p class="eyebrow">${BN_DIR.eyebrow}</p><h1>${b.title}</h1><p class="lead">${BN_DIR.lead[p]}</p>${explain(p, BN_UI, [b.what, b.when, b.how])}${isTools ? `<p class="note">${BN_DIR.toolsNote}</p>` : ''}<p class="muted small">${BN_DIR.cardsNote}</p>` + directory(isTools ? { types: ['tool', 'spec'], order: TOOL_ORDER, id: 'tools' } : { types: ['learning'], order: LEARN_ORDER, id: 'resources' }, 'bn') });
        continue;
      }
      page({ path: `bn/${p}`, title: b.title, description: `${b.what} ${b.when}`, depth: 2, lang, body: `<p class="eyebrow">Shiporix</p><h1>${b.title}</h1>${explain(p, BN_UI, [b.what, b.when, b.how])}<div class="grid tiles">${list(p).join('')}</div>` });
    }
  }
  landing('en');
  landing('bn');

  // --- directories ---
  const dirIntro = (dir, t, p, more = '') => `<p class="eyebrow">Directory</p><h1>${t}</h1><p class="lead">${p}</p>${explain(dir)}${more}`;
  page({ path: 'tools/', title: 'AI Coding Tools Directory', description: `Verified directory of ${counts.tools} AI coding agents, local models, MCP tools, agent frameworks and security tools, with licence, status and last-verified dates.`, depth: 1,
    body: dirIntro('tools/', 'AI tools directory', 'Coding agents, local models, MCP, agent frameworks, browser automation, testing and security tools. Each entry was checked against its official site or repository on the date shown. Anything we could not verify says so.', '<p class="note">Read the caveats on each card: tools change status quickly. "Free software" means an open-source licence; model or API usage can still cost money. We never quote prices.</p>') + directory({ types: ['tool', 'spec'], order: TOOL_ORDER, id: 'tools' }) });
  page({ path: 'resources/', title: 'Learning Resources for AI and Software Engineering', description: `${counts.learning} official docs and free, reputable resources for AI application engineering, security, Git, DevOps, accessibility and web performance.`, depth: 1,
    body: dirIntro('resources/', 'Learning resources', 'Official documentation and freely readable material. AI speeds up engineering; it does not replace engineering knowledge.') + directory({ types: ['learning'], order: LEARN_ORDER, id: 'resources' }) });
  data.filter((r) => r.type !== 'learning').forEach((r) => search.push({ t: r.name, s: r.summary, u: `tools/#r-${r.id}`, k: 'Tool' }));
  data.filter((r) => r.type === 'learning').forEach((r) => search.push({ t: r.name, s: r.summary, u: `resources/#r-${r.id}`, k: 'Resource' }));

  // --- markdown sections (index + detail pages) ---
  // Pages for the Bangla twin keep the English body (marked lang="en") and translate the surrounding page: title, menus, labels and section headings.
  const toBnLinks = (html) => html.replace(/__ROOT__(?=(?:prompts|workflows|ai-applications|learning-paths|templates|tools|resources)\/)/g, '__ROOT__bn/');
  const toBnHeads = (html) => html.replace(/<h2 id="([^"]+)">(.*?)<\/h2>/g, (m, id, inner) => { const b = BN_HEADS[inner.replace(/<[^>]+>/g, '')]; return b ? `<h2 id="${id}" lang="bn">${b}</h2>` : m; });
  const bnNotice = (tr) => `<p class="note" lang="bn">${tr ? BN_ART.noticeTr : BN_ART.notice} <a href="${REPO}/issues/new/choose" rel="noopener">${BN_ART.noticeLink}</a>।</p>`;
  function mdSection(key, dir, label, indexTitle, indexDesc, cellsToDesc) {
    const sec = S[key]; const cards = [];
    const bnItems = BN_ITEMS[`${dir}/`];
    const order = sec.files.map((f) => ({ f, slug: slugify(f.replace(/\.md$/, '')), title: firstH1(read(`${dir}/${f}`), f), bnTitle: bnItems[f][0] }));
    for (const [i, f] of sec.files.entries()) {
      const src = `${dir}/${f}`; const md = read(src); const slug = slugify(f.replace(/\.md$/, ''));
      const row = sec.byFile.get(f); const title = firstH1(md, slug);
      const desc = row ? cellsToDesc(row) : title;
      const status = (md.match(/Status: \*\*([A-Za-z]+)\*\*/) || [])[1];
      const hot = FEATURED.includes(`${dir}/${slug}/`);
      cards[hot ? 'unshift' : 'push'](`<a class="tile${hot ? ' hot' : ''}" href="__ROOT__${dir}/${slug}/">${hot ? '<span class="flag">Start here</span>' : ''}${icon(ICON_KEY[dir])}<h2>${esc(title)}</h2><p>${esc(desc)}</p>${status ? `<span class="badge ${status === 'Verified' ? 'ok' : ''}">${status}</span>` : ''}</a>`);
      const rawHtml = makeMarkdown(src, links).parse(stripFirstH1(md));
      // Optional Bangla body: i18n/bn/<dir>/<file>. Same section headings and prompt block as the English file (tests enforce it).
      const bnSrc = `i18n/bn/${src}`; const bnRaw = existsSync(join(ROOT, bnSrc)) ? makeMarkdown(src, links).parse(stripFirstH1(read(bnSrc))) : null;
      const mins = Math.max(1, Math.round(md.split(/\s+/).length / 200));
      const prev = order[i - 1], next = order[i + 1];
      for (const lang of ['en', 'bn']) {
        const bn = lang === 'bn', A = BN_ART, pre = bn ? 'bn/' : '';
        const html = bn ? toBnHeads(bnRaw ?? rawHtml) : rawHtml;
        const heads = [...html.matchAll(/<h2 id="([^"]+)"( lang="bn")?>(.*?)<\/h2>/g)].map((m) => [m[1], m[3].replace(/<[^>]+>/g, ''), !!m[2]]);
        const toc = heads.length >= 3 ? `<nav class="toc" aria-label="${bn ? A.onThisPage : 'On this page'}"><p class="toc-h">${bn ? A.onThisPage : 'On this page'}</p><ol>${heads.map(([id, t, isBn]) => `<li><a href="#${id}"${bn && !isBn ? ' lang="en"' : ''}>${t}</a></li>`).join('')}</ol></nav>` : '';
        const tt = (o) => (bn ? o.bnTitle : o.title);
        const pager = prev || next ? `<nav class="pager" aria-label="${bn ? A.more(A.kinds[label]) : `More in ${esc(label)}`}">${prev ? `<a class="pg prev" href="__ROOT__${pre}${dir}/${prev.slug}/"><span class="muted small">${bn ? A.prev : 'Previous'}</span><strong>${esc(tt(prev))}</strong></a>` : '<span></span>'}${next ? `<a class="pg next" href="__ROOT__${pre}${dir}/${next.slug}/"><span class="muted small">${bn ? A.next : 'Next'}</span><strong>${esc(tt(next))}</strong></a>` : '<span></span>'}</nav>` : '';
        const lab = bn ? A.kinds[label] : label;
        const side = `<nav class="side" aria-label="${bn ? A.allOf(lab) : `All ${esc(label)}`}"><p class="toc-h">${bn ? A.allOf(lab) : `All ${esc(label)}`}</p><ul>${order.map((o) => `<li><a href="__ROOT__${pre}${dir}/${o.slug}/"${o.slug === slug ? ' aria-current="page"' : ''}>${esc(tt(o))}</a></li>`).join('')}</ul></nav>`;
        const st = status ? `<span class="badge ${status === 'Verified' ? 'ok' : ''}">${bn ? A.status[status] || status : status}</span> ` : '';
        const bTitle = bn ? bnItems[f][0] : title;
        const content = bn ? (bnRaw ? toBnLinks(html).replace(/<pre>/g, '<pre lang="en">') : `<div lang="en">${toBnLinks(html)}</div>`) : html;
        const body = `<nav class="crumbs" aria-label="${bn ? A.crumbs : 'Breadcrumb'}"><a href="__ROOT__${pre}${dir}/">${lab}</a> <span aria-hidden="true">/</span> <span>${esc(bTitle)}</span></nav>
<div class="doc-layout">${side}<div><article class="doc"><h1>${esc(bTitle)}</h1><p class="meta">${st}<span class="muted">${bn ? A.minRead(mins) : `${mins} min read`}</span> <span class="muted" aria-hidden="true">·</span> <a href="${REPO}/blob/main/${bn && bnRaw ? bnSrc : src}" rel="noopener">${bn ? A.edit : 'Edit on GitHub'}</a></p>${bn ? bnNotice(!!bnRaw) : ''}${content}</article>${related(`${dir}/${slug}/`, lang)}${pager}</div>${toc}</div>`;
        const d = bn ? bnItems[f][1] : (md.match(/## (?:Objective|Purpose|Why it matters)\n+([^\n]+)/) || [, desc])[1].slice(0, 200);
        page({ jsonld: JSON.stringify({ '@type': 'TechArticle', headline: bTitle, inLanguage: lang, url: `${siteUrl}${pre}${dir}/${slug}/`, author: { '@type': 'Person', name: meta.founder } }), path: `${pre}${dir}/${slug}/`, title: bTitle, description: d, body, depth: bn ? 3 : 2, lang });
      }
      search.push({ t: title, s: desc, u: `${dir}/${slug}/`, k: label, b: BN_ITEMS[`${dir}/`]?.[f]?.join(' ') });
    }
    const intro = makeMarkdown(`${dir}/README.md`, links).parse(stripFirstH1(sec.t.intro)); const outro = makeMarkdown(`${dir}/README.md`, links).parse(sec.t.outro);
    page({ path: `${dir}/`, title: indexTitle, description: indexDesc, depth: 1, body: `<p class="eyebrow">${label}</p><h1>${indexTitle}</h1><div class="doc">${intro}</div>${explain(`${dir}/`)}<div class="grid tiles">${cards.join('')}</div><div class="doc">${outro}</div>` });
  }
  mdSection('prompts', 'prompts', 'Prompts', 'Developer Prompt Library', `${counts.prompts} original prompts for requirements, architecture, debugging, code review, security and more. Each with inputs, constraints, validation and safety.`, (r) => `${plain(r[1])}: ${plain(r[2])}`);
  mdSection('workflows', 'workflows', 'Workflows', 'Agentic Development Workflows', `${counts.workflows} step-by-step AI-assisted engineering workflows with human approval checkpoints, failure modes and rollback.`, (r) => plain(r[1]));
  mdSection('apps', 'ai-applications', 'AI apps', 'Building AI Applications: Guides', `${counts.apps} guides for building software that uses language models: structured outputs, tool calling and agents, prompt injection and data safety, and evaluation.`, (r) => plain(r[1]));
  mdSection('paths', 'learning-paths', 'Learning paths', 'Learning Paths', `${counts.paths} practical learning paths from beginner to production engineering with AI, with exercises and completion criteria.`, (r) => `${plain(r[1])}. ${plain(r[2])}`);

  // --- templates ---
  const tcards = [];
  mkdirSync(join(out, 'downloads'), { recursive: true });
  for (const f of tplFiles) {
    const src = `templates/${f}`; const raw = read(src); const slug = slugify(f); const title = tplTitle(f); const desc = tplDesc.get(f) || title;
    cpSync(join(ROOT, src), join(out, 'downloads', f));
    const isDoc = DOC_TEMPLATES.has(f);
    const lang = f.endsWith('.json') ? 'json' : f.endsWith('.md') ? 'markdown' : 'text';
    for (const pl of ['en', 'bn']) {
      const bn = pl === 'bn', pre = bn ? 'bn/' : '', A = BN_ART;
      const [bt, bd] = bn ? BN_ITEMS['templates/'][f] : [title, desc];
      const crumbs = `<nav class="crumbs" aria-label="${bn ? A.crumbs : 'Breadcrumb'}"><a href="__ROOT__${pre}templates/">${bn ? A.kinds.Templates : 'Templates'}</a> <span aria-hidden="true">/</span> <span>${esc(bt)}</span></nav>`;
      const dl = `<a class="btn ghost" href="__ROOT__downloads/${esc(f)}" download>${bn ? `${A.download}: ${esc(f)}` : `Download ${esc(f)}`}</a>`;
      const md = isDoc ? makeMarkdown(src, links).parse(stripFirstH1(raw)) : '';
      const body = isDoc
        ? `${crumbs}<article class="doc"><h1>${esc(bt)}</h1>${bn ? `${bnNotice()}<div lang="en">${toBnLinks(md)}</div>` : md}</article><p>${dl}</p>`
        : `${crumbs}<h1>${esc(bt)}</h1><p class="lead">${esc(bn ? bd : desc)}</p><p class="note"${bn ? ' lang="bn"' : ''}>${bn ? A.replaceNote : 'Replace every <code>{{PLACEHOLDER}}</code> and fake value. Never commit real credentials.'}</p><p class="cta">${dl}</p><pre class="raw" data-lang="${lang}" lang="en"><code>${esc(raw)}</code></pre>`;
      page({ path: `${pre}templates/${slug}/`, wide: false, title: bn ? bt : isDoc ? title : `${title} Template`, description: bn ? bd : (isDoc ? desc : `${desc}. Copy-ready template from the Shiporix toolkit, MIT licensed.`).slice(0, 200), body: body + related(`templates/${slug}/`, pl), depth: bn ? 3 : 2, lang: pl });
    }
    const hot = FEATURED.includes(`templates/${slug}/`);
    if (!isDoc) tcards[hot ? 'unshift' : 'push'](`<a class="tile${hot ? ' hot' : ''}" href="__ROOT__templates/${slug}/">${hot ? '<span class="flag">Start here</span>' : ''}${icon('templates')}<h2>${esc(title)}</h2><p>${esc(desc)}</p><span class="muted">${esc(f)}</span></a>`);
    search.push({ t: title, s: desc, u: `templates/${slug}/`, k: 'Template', b: BN_ITEMS['templates/'][f]?.join(' ') });
  }
  const mcpGuide = `<p>See also the <a href="__ROOT__templates/mcp-config-md/">MCP configuration guide</a>.</p>`;
  page({ path: 'templates/', title: 'AI Coding Templates: AGENTS.md, CLAUDE.md, MCP and Checklists', description: `Copy-ready templates: AGENTS.md, CLAUDE.md, MCP configuration, env example, PRD, ADR, pull request and production-readiness checklists.`, depth: 1,
    body: `<p class="eyebrow">Library</p><h1>Templates</h1><div class="doc">${makeMarkdown('templates/README.md', links).parse(stripFirstH1(tplIdx.intro))}</div>${explain('templates/')}<div class="grid tiles">${tcards.join('')}</div>${mcpGuide}<div class="doc">${makeMarkdown('templates/README.md', links).parse(tplIdx.outro)}</div>` });

  // --- examples (index only; code and READMEs live on GitHub) ---
  const ex = exIdx.t.rows.map((r) => { const l = mdLink(r[0]); return `<a class="tile" href="${REPO}/tree/main/examples/${esc(posix.dirname(l.href))}" rel="noopener">${icon('examples')}<h2>${esc(l.text)}</h2><p>${esc(plain(r[1]))}</p><span class="badge">${esc(plain(r[3]))}</span></a>`; }).join('');
  page({ path: 'examples/', title: 'Runnable AI Engineering Examples', description: 'Small, independently runnable AI engineering examples with tests, environment examples and an explicit status of what was verified.', depth: 1,
    body: `<p class="eyebrow">Runnable</p><h1>Examples</h1><div class="doc">${makeMarkdown('examples/README.md', links).parse(stripFirstH1(exIdx.t.intro))}</div>${explain('examples/')}<div class="grid tiles">${ex}</div><div class="doc">${makeMarkdown('examples/README.md', links).parse(exIdx.t.outro)}</div>` });

  // --- 404, assets, robots, sitemap, search index ---
  page({ path: '404.html', title: 'Page not found', description: 'This page does not exist on the Shiporix site. Use the navigation to find the tools, prompts, workflows or templates.', depth: 0, noindex: true, body: `<div class="lost"><p class="lost-n" aria-hidden="true">404</p><h1>This page was hallucinated.</h1><p class="lead">Our citation check found no source for it. Try the <a href="__ROOT__">home page</a> or the <a href="__ROOT__tools/">tools directory</a>.</p><p class="muted" lang="bn">এই পেজটা আসলে নেই, কেউ বানিয়ে বলেছে। <a href="__ROOT__bn/">বাংলা হোমপেজে যান</a>।</p></div>` });
  cpSync(join(ROOT, 'site/assets'), join(out, 'assets'), { recursive: true });
  cpSync(join(ROOT, 'assets/social-preview.png'), join(out, 'assets/social-preview.png'));
  writeFileSync(join(out, '.nojekyll'), '');
  writeFileSync(join(out, 'assets/search-index.json'), JSON.stringify(search));
  writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`);
  writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.map((p) => `  <url><loc>${esc(siteUrl + p.path)}</loc>${p.alternate === null ? '' : [['en', p.alternate], ['bn', `bn/${p.alternate}`]].map(([h, a]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${esc(siteUrl + a)}"/>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
  return { out, pages: pages.length, search: search.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2); const get = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined);
  const r = buildSite({ out: get('--out') ? join(process.cwd(), get('--out')) : undefined, siteUrl: get('--url') || process.env.SITE_URL || DEFAULT_URL });
  console.log(`built ${r.pages} pages, ${r.search} search entries -> ${r.out}`);
}
