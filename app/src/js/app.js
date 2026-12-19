/* Agent Atlas shell: sidebar, router, search palette, theme. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    A.store.set('theme', t);
  }
  applyTheme(A.store.get('theme', 'dark'));

  /* ---------- logo ---------- */
  function logo(size) {
    const z = size || 34;
    const svg = s('svg', { viewBox: '0 0 40 40', width: z, height: z, 'aria-hidden': 'true' });
    const orbit = s('g');
    orbit.appendChild(s('animateTransform', { attributeName: 'transform', type: 'rotate', from: '0 20 20', to: '360 20 20', dur: '14s', repeatCount: 'indefinite' }));
    [0, 120, 240].forEach((a) => {
      const r = (a * Math.PI) / 180;
      orbit.appendChild(s('line', { x1: 20, y1: 20, x2: 20 + Math.cos(r) * 14, y2: 20 + Math.sin(r) * 14, style: 'stroke:var(--line2)', 'stroke-width': 1 }));
      orbit.appendChild(s('circle', { cx: 20 + Math.cos(r) * 14, cy: 20 + Math.sin(r) * 14, r: 3.6, style: 'fill:var(--c-work)', opacity: 0.9 }));
    });
    svg.append(
      s('circle', { cx: 20, cy: 20, r: 17.5, fill: 'none', style: 'stroke:var(--line2)', 'stroke-dasharray': '2 3' }),
      orbit,
      s('circle', { cx: 20, cy: 20, r: 7, style: 'fill:var(--c-orch);filter:drop-shadow(0 0 6px var(--c-orch))' }));
    return svg;
  }

  /* ---------- sidebar ---------- */
  const side = document.getElementById('side');
  const main = document.getElementById('main');

  // Skip link: jumps over the sidebar without touching the hash (the hash is the router).
  const skip = document.getElementById('skip');
  if (skip) skip.addEventListener('click', (e) => { e.preventDefault(); main.focus(); main.scrollIntoView(); });

  function renderSide() {
    if (skip) skip.textContent = A.t('skip.main');
    side.innerHTML = '';
    const list = A.sortedChapters();
    const t = A.totals();
    const nav = h('nav', { class: 'nav' },
      h('div', { class: 'nav-top' },
        h('a', { href: '#/', dataset: { route: 'home' } }, h('span', { class: 'nav-ico' }, '◎'), A.t('nav.home')),
        // Temporary: the experimental landscape home, side by side with the current one until one is chosen.
        h('a', { href: '#/home-v2', dataset: { route: 'home-v2' } }, h('span', { class: 'nav-ico' }, '◎'), A.t('nav.homeV2')),
        h('a', { href: '#/home-v3', dataset: { route: 'home-v3' } }, h('span', { class: 'nav-ico' }, '◎'), A.t('nav.homeV3')),
        h('a', { href: '#/labs', dataset: { route: 'labs' } }, h('span', { class: 'nav-ico' }, '◈'), A.t('nav.labs'), h('span', { class: 'nav-count', style: { color: 'var(--c-work)', background: 'color-mix(in srgb, var(--c-work) 15%, transparent)' } }, t.labs)),
        (() => { const e = A.examStats(); return h('a', { href: '#/exam', dataset: { route: 'exam' } }, h('span', { class: 'nav-ico' }, '✎'), A.t('nav.exam'), h('span', { class: 'nav-count', style: { color: 'var(--c-eval)', background: 'color-mix(in srgb, var(--c-eval) 15%, transparent)' } }, String(e.total))); })()));
    A.PARTS.forEach((p) => {
      const chs = list.filter((c) => c.part === p.id);
      if (!chs.length) return;
      nav.appendChild(h('div', { class: 'nav-part' }, p.title));
      chs.forEach((c) => {
        nav.appendChild(h('a', { class: 'nav-ch', href: `#/ch/${c.id}`, dataset: { route: `ch:${c.id}` }, title: c.title },
          h('span', { class: 'nav-num' }, A.pad2(c.num)), h('span', { class: 't' }, c.title)));
        const secs = A.sectionsOf(c);
        // Sections unfold under the open chapter (CSS shows .nav-secs after an active .nav-ch).
        if (secs) nav.appendChild(h('div', { class: 'nav-secs' }, secs.map((sx) => h('a', { class: 'nav-sec', href: A.sectionHref(c, sx), dataset: { route: `sec:${c.id}:${sx.idx}` }, title: sx.title },
          h('span', { class: 'nav-num' }, sx.num), h('span', { class: 't' }, sx.title)))));
      });
    });
    const themeBtn = h('button', { class: 'icon-btn', title: A.t('theme.title'), 'aria-label': A.t('theme.title') }, document.documentElement.dataset.theme === 'light' ? '☾' : '☀');
    themeBtn.onclick = () => { applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'); renderSide(); markActive(); };
    side.append(
      h('a', { class: 'brand', href: '#/' }, logo(34), h('div', null, h('b', null, 'Agent Atlas'), h('small', null, A.t('brand.sub')))),
      h('button', { class: 'search-btn', onclick: openPalette }, '⌕', h('span', null, A.t('search.button')), h('kbd', null, 'Ctrl K')),
      nav,
      h('div', { class: 'side-foot' },
        langSwitch(), themeBtn));
  }

  function markActive() {
    const r = currentRoute();
    const key = r.name === 'ch' ? `ch:${r.id}` : r.name;
    const c = r.name === 'ch' ? A.chapterById(r.id) : null;
    const sec = c ? A.resolveSection(c, r.focus) : null;
    const secKey = sec ? `sec:${r.id}:${sec.idx}` : null;
    side.querySelectorAll('[data-route]').forEach((a) => a.classList.toggle('active', a.dataset.route === key || a.dataset.route === secKey));
    const act = side.querySelector('.nav-sec.active') || side.querySelector('.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- router ---------- */
  function currentRoute() {
    const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return p; } });
    if (!parts.length) return { name: 'home' };
    if (parts[0] === 'ch') return { name: 'ch', id: parts[1], focus: parts[2] };
    if (parts[0] === 'lab') return { name: 'lab', id: parts[1], sub: parts[2] };
    if (parts[0] === 'labs') return { name: 'labs' };
    if (parts[0] === 'exam') return { name: 'exam' };
    if (parts[0] === 'home-v2') return { name: 'home-v2' };
    if (parts[0] === 'home-v3') return { name: 'home-v3' };
    // The old Map v2 page is the home page now: keep old links working without an extra history entry.
    if (parts[0] === 'map-v2') { history.replaceState(null, '', '#/'); return { name: 'home' }; }
    return { name: 'home' };
  }

  let lastKey = null;
  function route() {
    const r = currentRoute();
    // A sectioned chapter is one page per section: the section is part of the page key.
    const chObj = r.name === 'ch' ? A.chapterById(r.id) : null;
    const sec = chObj ? A.resolveSection(chObj, r.focus) : null;
    const key = `${r.name}:${r.id || ''}${sec ? `:${sec.idx}` : ''}`;
    // Same page, different anchor: just scroll.
    if (key === lastKey && r.name === 'ch' && r.focus) {
      if (sec && sec.top) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const t = document.getElementById(A.focusTargetId(chObj || { id: r.id }, r.focus));
      if (t) { A.reveal(t); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1700); return; }
    }
    lastKey = key;
    A.cleanup();
    document.body.classList.remove('nav-open');
    let page = null, title = 'Agent Atlas', docTitle = null;
    // Keyboard users keep their place: focus moves to the new page instead of staying on a removed link.
    const hadFocus = document.activeElement && document.activeElement !== document.body && main.contains(document.activeElement);
    if (r.name === 'ch') {
      const ch = A.chapterById(r.id);
      if (ch) { page = A.renderChapter(ch, r.focus); title = `${ch.title} · Agent Atlas`; }
      const sx = sec && A.sectionsOf(ch)[sec.idx];
      if (sx) docTitle = `${sx.num} ${sx.title} · ${ch.title} · Agent Atlas`;
    } else if (r.name === 'lab') {
      page = A.renderLab(r.id, r.sub);
      if (page) title = `${A.labs[r.id].title} · Agent Atlas`;
    } else if (r.name === 'labs') { page = A.renderLabs(); title = `${A.t('nav.labs')} · Agent Atlas`; }
    else if (r.name === 'exam') { page = A.renderExam(); title = `${A.t('nav.exam')} · Agent Atlas`; }
    else if (r.name === 'home-v2') { page = A.renderHomeV2(); title = `${A.t('nav.homeV2')} · Agent Atlas`; }
    else if (r.name === 'home-v3') { page = A.renderHomeV3(); title = `${A.t('nav.homeV3')} · Agent Atlas`; }
    if (!page) page = A.renderHome();
    document.title = docTitle || title;
    main.innerHTML = '';
    main.append(topbar(title.replace(' · Agent Atlas', '')), page);
    if (!r.focus || (sec && sec.top)) window.scrollTo(0, 0);
    if (hadFocus) main.focus({ preventScroll: true });
    A.flushMounts();
    markActive();
  }

  function topbar(title) {
    return h('div', { class: 'topbar' },
      h('button', { class: 'icon-btn', 'aria-label': A.t('top.menu'), onclick: () => document.body.classList.toggle('nav-open') }, '☰'),
      logo(24),
      h('span', { class: 't' }, title),
      h('button', { class: 'icon-btn', 'aria-label': A.t('search.button'), onclick: openPalette }, '⌕'));
  }

  /* ---------- search palette ---------- */
  let index = null;
  /** Plain text of a block's fields for search; skips links and bookkeeping fields. */
  const SKIP = new Set(['sources', 'source', 'url', 'href', 'id', 'type', 'status', 'since', 'delta', 'tone', 'lang']);
  function textOf(v) {
    const out = [];
    const add = (x, k) => {
      if (x == null || SKIP.has(k)) return;
      if (Array.isArray(x)) x.forEach((y) => add(y));
      else if (typeof x === 'object') Object.keys(x).forEach((kk) => add(x[kk], kk));
      else if (typeof x === 'string') out.push(A.strip(x));
    };
    add(v);
    return out.join(' ');
  }
  function buildIndex() {
    index = [];
    A.sortedChapters().forEach((c) => {
      const secs = A.sectionsOf(c);
      // Text, tables and callouts are found through their section (or the chapter when it has no sections).
      const pages = secs ? secs.map((sx) => ({ sx, items: sx.items.map((it) => it.b) })) : [{ sx: null, items: c.blocks }];
      const loose = (items) => items.filter((b) => !['concept', 'quiz', 'lab', 'section'].includes(b.type)).map(textOf).join(' ');
      index.push({ type: 'ch', kind: A.t('search.kindChapter'), title: `${A.pad2(c.num)} · ${c.title}`, sub: c.subtitle, href: `#/ch/${c.id}`, hay: `${c.title} ${c.subtitle} ${A.strip(c.lead)} ${secs ? '' : loose(c.blocks)}`.toLowerCase(), boost: 3 });
      pages.forEach(({ sx, items }) => {
        const where = sx ? `${sx.num} · ${c.title}` : `${A.pad2(c.num)} · ${c.title}`;
        if (sx) index.push({ type: 'sec', kind: A.t('search.kindSection'), title: `${sx.num} · ${sx.title}`, sub: c.title, href: A.sectionHref(c, sx), hay: `${sx.title} ${c.title} ${loose(items)}`.toLowerCase(), boost: 2.5 });
        items.forEach((b) => {
          if (b.type === 'concept') {
            index.push({ type: 'concept', kind: A.t('search.kindConcept'), title: b.title, sub: `${where} — ${A.strip(b.essence)}`, href: `#/ch/${c.id}/${b.id}`, hay: textOf(b).toLowerCase(), boost: 2 });
          } else if (b.type === 'quiz') {
            index.push({ type: 'quiz', kind: A.t('search.kindQuiz'), title: A.strip(b.q), sub: where, href: `#/ch/${c.id}/${b.id}`, hay: textOf(b).toLowerCase(), boost: 1 });
          }
        });
      });
    });
    Object.values(A.labs).forEach((l) => index.push({ type: 'lab', kind: A.t('search.kindLab'), title: l.title, sub: A.strip(l.blurb || l.desc || ''), href: `#/lab/${l.id}`, hay: `${l.title} ${A.strip(l.desc)} ${A.strip(l.blurb)}`.toLowerCase(), boost: 2 }));
  }
  function search(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return index.filter((x) => x.type === 'ch' || x.type === 'lab').slice(0, 30);
    return index
      .map((x) => {
        if (!words.every((w) => x.hay.includes(w))) return null;
        const tl = x.title.toLowerCase();
        let score = x.boost;
        words.forEach((w) => { if (tl.includes(w)) score += 5; if (tl.startsWith(w)) score += 3; });
        return { x, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 40)
      .map((r) => r.x);
  }
  /** Highlights the query words: one combined regex over the raw text, escaping the parts between matches. */
  function mark(text, q) {
    const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!words.length) return A.esc(text);
    return String(text).split(new RegExp(`(${words.join('|')})`, 'ig')).map((part, i) => (i % 2 ? `<mark>${A.esc(part)}</mark>` : A.esc(part))).join('');
  }
  function openPalette() {
    if (document.querySelector('.palette-back')) return;
    if (!index) buildIndex();
    let sel = 0, results = [];
    const input = h('input', { type: 'search', placeholder: A.t('search.placeholder'), 'aria-label': A.t('search.button') });
    const ul = h('ul');
    const opener = document.activeElement;
    const back = h('div', { class: 'palette-back' }, h('div', { class: 'palette', role: 'dialog', 'aria-modal': 'true', 'aria-label': A.t('search.button') }, input, ul));
    const close = () => {
      back.remove(); document.removeEventListener('keydown', onKey, true); window.removeEventListener('hashchange', close);
      if (opener && opener.isConnected && opener.focus) opener.focus();
    };
    window.addEventListener('hashchange', close); // Back/forward while the palette is open closes it
    const go = (r) => { if (!r) return; close(); location.hash = r.href; };
    function draw() {
      results = search(input.value);
      sel = Math.min(sel, Math.max(0, results.length - 1));
      ul.innerHTML = '';
      if (!results.length) { ul.appendChild(h('li', { class: 'empty' }, A.t('search.empty'))); return; }
      results.forEach((r, i) => {
        const li = h('li', { class: i === sel ? 'on' : '' },
          h('span', { class: 'k' }, r.kind),
          h('div', null, h('b', { html: mark(r.title, input.value) }), h('span', { html: mark(r.sub || '', input.value) })));
        li.onmouseenter = () => { sel = i; ul.querySelectorAll('li').forEach((x, j) => x.classList.toggle('on', j === i)); };
        li.onclick = () => go(r);
        ul.appendChild(li);
      });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); draw(); scrollSel(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); scrollSel(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(results[sel]); }
    }
    const scrollSel = () => { const li = ul.children[sel]; if (li) li.scrollIntoView({ block: 'nearest' }); };
    back.addEventListener('mousedown', (e) => { if (e.target === back) close(); });
    input.addEventListener('input', () => { sel = 0; draw(); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(back);
    draw();
    input.focus();
  }

  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); openPalette(); }
  });

  /* ---------- language ---------- */
  function langSwitch() {
    return h('div', { class: 'lang-sw', role: 'group', 'aria-label': A.t('lang.title') },
      A.LANGS.map((l) => h('button', { type: 'button', class: l === A.lang ? 'on' : '', title: A.LANG_NAMES[l], lang: l, 'aria-pressed': l === A.lang ? 'true' : 'false', onclick: () => A.setLang(l) }, l.toUpperCase())));
  }
  A.setLang = function (l) {
    if (!A.LANGS.includes(l) || l === A.lang) return;
    A.lang = l;
    A.store.set('lang', l);
    document.documentElement.lang = l;
    index = null;
    const y = window.scrollY;
    renderSide();
    lastKey = null;
    route();
    window.scrollTo(0, y);
  };

  /* ---------- boot ---------- */
  renderSide();
  window.addEventListener('hashchange', route);
  route();
})();
