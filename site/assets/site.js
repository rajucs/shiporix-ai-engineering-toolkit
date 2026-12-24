/* Shiporix site: progressive enhancement only. Every page works without this script. No tracking, no network calls except the local search index. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.body.dataset.root || './';
  const isBn = document.documentElement.lang === 'bn'; // Bangla pages send results to the Bangla twins
  const lp = isBn ? 'bn/' : '';
  const T = document.body.dataset; // Bangla labels, set by the page
  const num = (n) => (isBn ? String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : String(n));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable: ignore */ } },
  };

  // theme
  const tb = $('.theme-btn');
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; tb.setAttribute('aria-pressed', String(t === 'dark')); };
  applyTheme(document.documentElement.dataset.theme || 'light');
  tb.addEventListener('click', () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(t); try { localStorage.setItem('shiporix:theme', t); } catch { /* ignore */ } });

  // dock menus: native <details>; here we add Esc, outside click and one-open-at-a-time
  const menus = $$('.menu');
  const closeMenus = (except) => menus.forEach((m) => { if (m !== except) m.open = false; });
  menus.forEach((m) => m.addEventListener('toggle', () => { if (m.open) closeMenus(m); }));
  document.addEventListener('click', (e) => { closeMenus(e.target.closest('.menu')); });
  document.addEventListener('keydown', (e) => { const m = menus.find((x) => x.open); if (e.key === 'Escape' && m) { m.open = false; $('summary', m).focus(); } });

  // copy buttons
  $$('pre').forEach((pre) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'copy'; b.textContent = T.copy || 'Copy';
    b.addEventListener('click', async () => {
      const text = pre.querySelector('code').textContent;
      try { await navigator.clipboard.writeText(text); b.textContent = T.copied || 'Copied. Read before pasting.'; } catch { b.textContent = T.press || 'Press Ctrl+C'; const r = document.createRange(); r.selectNodeContents(pre.querySelector('code')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      setTimeout(() => { b.textContent = T.copy || 'Copy'; }, 1800);
    });
    pre.append(b);
  });

  // vibe meter: slide between four illustrated sessions
  let typingOff = false, stopTyping = () => {};
  const vibe = $('#vibe');
  if (vibe) vibe.addEventListener('input', () => { stopTyping(); const n = +vibe.value; $$('.term-body').forEach((t) => { t.hidden = +t.dataset.level !== n; }); vibe.setAttribute('aria-valuetext', vibe.dataset.names.split('|')[n]); });

  // motion: only where the browser can watch scrolling and the reader has not asked for less of it
  const calm = !('IntersectionObserver' in window) || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!calm) {
    const countUp = (el) => { const end = +el.dataset.count, t0 = performance.now(); const tick = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
    $$('[data-count]').forEach(countUp);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach((el) => { el.classList.add('wait'); io.observe(el); });

    // the illustrated session types itself once
    const lines = $$('.term-body:not([hidden]) > div');
    if (lines.length) {
      const texts = lines.map((l) => l.textContent);
      $('.term-body').style.minHeight = `${$('.term-body').offsetHeight}px`;
      lines.forEach((l) => { l.textContent = '\u00a0'; });
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      (async () => { for (let i = 0; i < lines.length && !typingOff; i++) { if (lines[i].className === 'cmd') { lines[i].textContent = ''; for (const ch of texts[i]) { if (typingOff) break; lines[i].textContent += ch; await wait(24); } } else lines[i].textContent = texts[i]; await wait(320); } })();
      stopTyping = () => { typingOff = true; lines.forEach((l, i) => { l.textContent = texts[i]; }); };
    }

    // cards light up under the mouse
    document.addEventListener('pointermove', (e) => { const c = e.target.closest?.('.tile, .start, .stage'); if (!c || e.pointerType !== 'mouse') return; const r = c.getBoundingClientRect(); c.style.setProperty('--x', `${e.clientX - r.left}px`); c.style.setProperty('--y', `${e.clientY - r.top}px`); }, { passive: true });
  }

  // the Learn, Build, Ship line fills as you scroll
  const journey = $('.journey');
  if (journey) {
    const fill = $('.fill', journey), steps = $$('.stage', journey);
    const paint = () => { const r = journey.getBoundingClientRect(), mark = innerHeight * 0.7; fill.style.transform = `scaleY(${calm ? 1 : Math.max(0, Math.min(1, (mark - r.top) / r.height))})`; steps.forEach((s) => s.classList.toggle('on', calm || s.getBoundingClientRect().top < mark)); };
    addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();
  }

  // topics: without script every topic is listed; with it they become tabs
  const topics = $('.topics');
  if (topics) {
    const panels = $$('.topic', topics), list = document.createElement('div');
    list.className = 'tabs'; list.setAttribute('role', 'tablist');
    const tabs = panels.map((p, i) => { const h = $('h3', p), b = document.createElement('button'); b.type = 'button'; b.id = `tab-${i}`; b.textContent = h.textContent; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', `panel-${i}`); p.id = `panel-${i}`; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id); list.append(b); return b; });
    const select = (n, focus) => { tabs.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; panels[i].hidden = i !== n; }); if (focus) tabs[n].focus(); };
    tabs.forEach((b, i) => { b.addEventListener('click', () => select(i)); b.addEventListener('keydown', (e) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (step) { e.preventDefault(); select((i + step + tabs.length) % tabs.length, true); } }); });
    topics.before(list); topics.classList.add('tabbed');
    // links elsewhere point at #t-<topic>: open that tab
    const fromHash = () => { const n = panels.findIndex((p) => location.hash && p.querySelector(location.hash.replace(/[^#\w-]/g, ''))); if (n >= 0) { select(n); list.scrollIntoView?.({ block: 'center' }); } return n >= 0; };
    if (!fromHash()) select(0);
    addEventListener('hashchange', fromHash);
  }

  // site search: command palette (Ctrl/Cmd+K or "/")
  const pal = $('#palette'), q = $('#q'), box = $('#results'), status = $('#pal-status');
  const triggers = $$('.search-btn');
  const quickHtml = box ? box.innerHTML : '';
  let index = null, items = [], active = -1, opener = null;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hl = (text, words) => {
    if (!words.length) return esc(text);
    const re = new RegExp('(' + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig');
    return String(text).split(re).map((p, i) => (i % 2 ? `<mark>${esc(p)}</mark>` : esc(p))).join('');
  };
  const KIND_ORDER = ['Tool', 'Prompts', 'Workflows', 'AI apps', 'Template', 'Learning paths', 'Resource'];
  const setActive = (i) => {
    items.forEach((el, n) => el.setAttribute('aria-selected', String(n === i)));
    active = i;
    if (items[i]) { q.setAttribute('aria-activedescendant', items[i].id); items[i].scrollIntoView?.({ block: 'nearest' }); } else q.removeAttribute('aria-activedescendant');
  };
  const collect = () => { items = $$('a[role="option"]', box); setActive(items.length ? 0 : -1); };
  const showQuick = () => { box.innerHTML = quickHtml; collect(); status.textContent = ''; };
  const run = () => {
    const term = q.value.trim().toLowerCase();
    if (!term) return showQuick();
    if (!index) return;
    const words = term.split(/\s+/);
    const scored = index.map((e) => {
      const t = e.t.toLowerCase(), hay = (e.t + ' ' + e.s + ' ' + e.k + ' ' + (e.b || '')).toLowerCase();
      if (!words.every((w) => hay.includes(w))) return null;
      return { e, score: (t === term ? 6 : 0) + (t.startsWith(term) ? 4 : 0) + words.filter((w) => t.includes(w)).length * 2 + (e.k.toLowerCase().includes(term) ? 1 : 0) };
    }).filter(Boolean).sort((x, y) => y.score - x.score);
    if (!scored.length) { box.innerHTML = pal.dataset.empty ? `<p class="pal-empty">${esc(pal.dataset.empty)}</p>` : `<p class="pal-empty">No results for <strong>${esc(q.value.trim())}</strong>. grep came back empty-handed. Try a tool name, a task such as "debugging", or a topic such as "MCP".</p>`; items = []; setActive(-1); status.textContent = 'No results'; return; }
    const groups = new Map();
    for (const { e } of scored) { if (!groups.has(e.k)) groups.set(e.k, []); if (groups.get(e.k).length < 5) groups.get(e.k).push(e); }
    const kinds = [...groups.keys()].sort((a, b) => (KIND_ORDER.indexOf(a) + 99) % 99 - (KIND_ORDER.indexOf(b) + 99) % 99);
    let n = 0;
    box.innerHTML = kinds.map((k) => `<div role="group" aria-label="${esc(k)}"><p class="pal-grp" aria-hidden="true">${esc(k)}</p>${groups.get(k).map((e) => `<a role="option" id="o${n++}" href="${root}${lp}${esc(e.u)}"><span class="o-main"><strong>${hl(e.t, words)}</strong><span class="o-sum">${hl(e.s.slice(0, 110), words)}</span></span><span class="o-kind">${esc(e.k)}</span></a>`).join('')}</div>`).join('');
    collect();
    status.textContent = isBn ? `${num(n)}টি ফলাফল` : `${n} result${n === 1 ? '' : 's'}`;
  };
  const open = (from) => { if (!pal) return; opener = from || (document.activeElement && document.activeElement !== document.body ? document.activeElement : triggers[0]); pal.hidden = false; document.body.classList.add('pal-open'); q.focus(); q.select(); run(); };
  const close = () => { if (pal.hidden) return; pal.hidden = true; document.body.classList.remove('pal-open'); q.value = ''; showQuick(); if (opener && opener.focus) opener.focus(); };
  if (pal && q) {
    fetch(root + 'assets/search-index.json').then((r) => r.json()).then((d) => { index = d; q.disabled = false; if (!pal.hidden) { q.focus(); run(); } }).catch(() => { triggers.forEach((t) => { t.hidden = true; }); });
    triggers.forEach((t) => t.addEventListener('click', () => open(t)));
    pal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
    q.addEventListener('input', run);
    pal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) setActive((active + 1) % items.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) setActive((active - 1 + items.length) % items.length); }
      else if (e.key === 'Enter' && items[active] && e.target === q) { e.preventDefault(); location.href = items[active].href; }
      else if (e.key === 'Tab') { e.preventDefault(); q.focus(); } // keep focus inside the dialog; options are reached with the arrow keys
    });
    document.addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) || e.target.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); pal.hidden ? open() : close(); }
      else if (e.key === '/' && !typing && pal.hidden && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); open(); }
    });
    if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '')) $$('.sb-kbd').forEach((k) => { k.textContent = 'Ctrl K'; });
    showQuick();
  }

  // directory: filters + favorites
  const dir = $('#dir');
  if (dir) {
    const cards = $$('.card', dir), groups = $$('.group', dir);
    const f = { q: $('#f-q'), cat: $('#f-cat'), lvl: $('#f-lvl'), oss: $('#f-oss'), free: $('#f-free'), fav: $('#f-fav'), stars: $('#f-stars'), sort: $('#f-sort') };
    const key = 'shiporix:favs';
    let favs = new Set(store.get(key, []));
    const paintFav = (c) => { const on = favs.has(c.dataset.id), b = $('.fav', c); b.setAttribute('aria-pressed', String(on)); b.firstElementChild.textContent = on ? '♥' : '♡'; };
    cards.forEach((c) => { paintFav(c); $('.fav', c).addEventListener('click', () => { favs.has(c.dataset.id) ? favs.delete(c.dataset.id) : favs.add(c.dataset.id); store.set(key, [...favs]); paintFav(c); apply(); }); });
    const apply = () => {
      const term = f.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach((c) => {
        const ok = term.every((w) => c.dataset.text.includes(w)) && (!f.cat.value || c.dataset.cat === f.cat.value) && (!f.lvl.value || c.dataset.level.split(' ').includes(f.lvl.value))
          && (!f.oss || !f.oss.checked || c.dataset.oss === 'true') && (!f.free.checked || c.dataset.free === 'true') && (!f.fav.checked || favs.has(c.dataset.id))
          && (!f.stars.value || Number(c.dataset.stars) >= Number(f.stars.value));
        c.hidden = !ok; if (ok) shown++;
      });
      // sort inside each category; entries without numbers go last
      const by = f.sort.value;
      const val = (c) => (!c.dataset[by] ? -1 : by === 'pushed' ? Date.parse(c.dataset[by]) : Number(c.dataset[by]));
      groups.forEach((g) => { const grid = $('.grid', g); $$('.card', grid).sort((a, b) => (by ? val(b) - val(a) : 0) || a.dataset.name.localeCompare(b.dataset.name)).forEach((c) => grid.appendChild(c)); });
      groups.forEach((g) => { g.hidden = !$$('.card', g).some((c) => !c.hidden); });
      $('#count').textContent = ($('#count').dataset.fmt || 'Showing {shown} of {total}').replace('{shown}', num(shown)).replace('{total}', num(dir.dataset.total));
      $('#empty').hidden = shown !== 0;
    };
    const ft = $('.favtools');
    if (ft) {
      ft.hidden = false;
      $('#fav-export').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ favorites: [...favs] }, null, 2)], { type: 'application/json' })); a.download = 'shiporix-favorites.json'; a.click(); URL.revokeObjectURL(a.href); });
      $('#fav-import').addEventListener('change', async (e) => {
        try {
          const d = JSON.parse(await e.target.files[0].text()); const ids = new Set(cards.map((c) => c.dataset.id));
          if (!Array.isArray(d.favorites)) throw new Error('bad file');
          favs = new Set(d.favorites.filter((x) => typeof x === 'string' && ids.has(x))); store.set(key, [...favs]); cards.forEach(paintFav); apply();
        } catch { alert('That file is not a valid Shiporix favorites export.'); }
        e.target.value = '';
      });
    }
    Object.values(f).filter(Boolean).forEach((el) => el.addEventListener('input', apply));
    $('#f-reset').addEventListener('click', () => setTimeout(apply));
    apply();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }
})();
