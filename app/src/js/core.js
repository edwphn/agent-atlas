/* Agent Atlas core: namespace, registries, DOM/SVG helpers, persistent store. */
(function () {
  'use strict';
  const A = (window.ATLAS = window.ATLAS || {});

  A.labs = {};
  /** Chapters are registered per language; `lang` defaults to 'ru' (the source of truth). */
  A.content = { ru: [], en: [], cs: [] };
  let chCache = null;
  A.addChapter = (c) => { const l = c.lang || 'ru'; (A.content[l] = A.content[l] || []).push(c); chCache = null; };
  /** Chapters in the current language. A chapter without a translation falls back to RU and is flagged `_fallback`. */
  Object.defineProperty(A, 'chapters', {
    get() {
      if (chCache && chCache.lang === A.lang) return chCache.list;
      const tr = A.content[A.lang] || [];
      const list = A.content.ru.map((rc) => {
        if (A.lang === 'ru') return rc;
        const t = tr.find((x) => x.id === rc.id);
        return t || Object.assign({}, rc, { _fallback: true });
      }).sort((a, b) => a.num - b.num);
      chCache = { lang: A.lang, list };
      return list;
    },
  });
  /** Labs with a `T` dictionary ({ru:{title, blurb, desc, …}, en:{…}}) get language-aware text getters. */
  A.addLab = (l) => {
    if (l.T) ['title', 'blurb', 'desc'].forEach((k) => Object.defineProperty(l, k, { get: () => A.tr(l.T, k), configurable: true }));
    A.labs[l.id] = l;
  };

  function append(el, kids) {
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false || k === true) continue;
      el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
    }
  }

  function setAttrs(el, attrs, isSvg) {
    if (!attrs) return;
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
  }

  /** HTML element builder: h('div', {class: 'x'}, child, 'text') */
  A.h = function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    setAttrs(el, attrs, false);
    append(el, kids);
    return el;
  };

  const SVGNS = 'http://www.w3.org/2000/svg';
  /** SVG element builder */
  A.s = function s(tag, attrs, ...kids) {
    const el = document.createElementNS(SVGNS, tag);
    setAttrs(el, attrs, true);
    append(el, kids);
    return el;
  };

  /** Makes a non-button element (svg <g>, table row) work like a button: focusable, Enter/Space activate it. */
  A.clickable = (el, fn) => {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.addEventListener('click', fn);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
    return el;
  };
  A.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.strip = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  // Persistent per-browser store (theme, language). Never required for rendering.
  const KEY = 'agent-atlas.v1';
  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { state = {}; }
  A.store = {
    get(k, d) { return Object.prototype.hasOwnProperty.call(state, k) ? state[k] : d; },
    set(k, v) { state[k] = v; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ } },
  };
  // Reading progress and quiz answers are no longer kept (13.12.2026): drop what older versions stored.
  ['quiz', 'quizIds', 'read', 'readSec', 'last'].forEach((k) => { delete state[k]; });
  // The Map v2 perspectives and their scenarios were retired (18.12.2026): drop the saved choice.
  ['mapv2', 'mapv2ctx', 'mapv2co'].forEach((k) => { delete state[k]; });
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }

  A.reducedMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- i18n ---------- */
  A.LANGS = ['ru', 'en', 'cs'];
  A.LANG_NAMES = { ru: 'Русский', en: 'English', cs: 'Čeština' };
  A.i18n = { ru: {}, en: {}, cs: {} };
  A.addStrings = (lang, obj) => { Object.assign(A.i18n[lang] = A.i18n[lang] || {}, obj); };
  function detectLang() {
    const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
    for (const l of list) {
      const p = String(l).toLowerCase().slice(0, 2);
      if (p === 'ru') return 'ru';
      if (p === 'cs' || p === 'sk') return 'cs';
      if (p === 'en') return 'en';
    }
    return 'en';
  }
  A.lang = A.LANGS.includes(A.store.get('lang')) ? A.store.get('lang') : detectLang();
  document.documentElement.lang = A.lang;
  const fill = (str, p) => (p ? String(str).replace(/\{(\w+)\}/g, (m, k) => (p[k] != null ? p[k] : m)) : str);
  const pick = (dicts, key) => {
    let v = dicts[A.lang] && dicts[A.lang][key];
    if (v === undefined) v = dicts.ru && dicts.ru[key];
    return v;
  };
  const rules = {};
  const plCat = (n) => (rules[A.lang] = rules[A.lang] || new Intl.PluralRules(A.lang)).select(n);
  /** Translate `key` from a {ru:{…}, en:{…}, cs:{…}} dictionary; RU is the fallback. Values may be strings, functions or plural objects. */
  A.tr = (dicts, key, p) => {
    const v = pick(dicts, key);
    if (v === undefined) return key;
    if (typeof v === 'function') return v(p || {});
    if (typeof v === 'object') return A.trn(dicts, key, (p && p.n) || 0, p);
    return fill(v, p);
  };
  /** Plural form: value is {one, few, many, other}; `{n}` is substituted. */
  A.trn = (dicts, key, n, p) => {
    const v = pick(dicts, key);
    if (v === undefined) return key;
    if (typeof v !== 'object') return fill(v, Object.assign({ n }, p));
    const s = v[plCat(n)] || v.other || v.many || v.one;
    return fill(s, Object.assign({ n }, p));
  };
  A.t = (key, p) => A.tr(A.i18n, key, p);
  A.tn = (key, n, p) => A.trn(A.i18n, key, n, p);
  /** Per-lab dictionary: const t = A.makeT(T); t('key'), t.n('key', 3) */
  A.makeT = (T) => { const t = (k, p) => A.tr(T, k, p); t.n = (k, n, p) => A.trn(T, k, n, p); return t; };
  /** Localised long date from 'YYYY-MM-DD'. */
  A.fmtDate = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return iso || '';
    try { return new Intl.DateTimeFormat(A.lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(+m[1], +m[2] - 1, +m[3])); } catch (e) { return iso; }
  };

  const lazy = (keys, prefix) => {
    const o = {};
    keys.forEach((k) => Object.defineProperty(o, k, { get: () => A.t(prefix + k), enumerable: true }));
    return o;
  };
  A.STATUS = lazy(['stable', 'preview', 'beta', 'experimental', 'removed', 'principle', 'outdated'], 'status.');
  A.PARTS = ['base', 'design', 'cc', 'practice', 'beyond', 'other'].map((id) => ({ id, get title() { return A.t(`part.${id}`); } }));

  A.chapterById = (id) => A.chapters.find((c) => c.id === id);
  A.sortedChapters = () => A.chapters.slice().sort((a, b) => a.num - b.num);
  A.conceptsOf = (c) => (c.blocks || []).filter((b) => b.type === 'concept');
  A.pad2 = (n) => String(n).padStart(2, '0');

  /**
   * Sections: a chapter may split its blocks with { type: 'section', id, title } markers.
   * Each section is its own page. Returns null for a chapter without sections.
   */
  const secCache = new WeakMap();
  A.sectionsOf = (ch) => {
    if (!ch || !ch.blocks) return null;
    if (secCache.has(ch)) return secCache.get(ch);
    let out = null;
    if (ch.blocks.some((b) => b.type === 'section')) {
      out = [];
      ch.blocks.forEach((b) => {
        if (b.type === 'section') { out.push({ id: b.id, title: b.title, num: `${ch.num}.${out.length + 1}`, idx: out.length, items: [] }); return; }
        if (!out.length) out.push({ id: '', title: ch.title, num: `${ch.num}.1`, idx: 0, items: [] });
        out[out.length - 1].items.push({ b });
      });
    }
    secCache.set(ch, out);
    return out;
  };
  /** Which section a route focus (section id, concept id, quiz id, `lab-<id>`, `quiz` = the first quiz) lands in; `top` = the focus is the section itself. */
  A.resolveSection = (ch, focus) => {
    const secs = A.sectionsOf(ch);
    if (!secs) return null;
    if (!focus) return { idx: 0, top: true };
    const bySec = secs.findIndex((s) => s.id === focus);
    if (bySec >= 0) return { idx: bySec, top: true };
    const hit = (it) => (focus === 'quiz' ? it.b.type === 'quiz'
      : focus.startsWith('lab-') ? it.b.type === 'lab' && `lab-${it.b.id}` === focus
        : (it.b.type === 'concept' || it.b.type === 'quiz') && it.b.id === focus);
    const idx = secs.findIndex((s) => s.items.some(hit));
    return idx >= 0 ? { idx, top: false } : { idx: 0, top: true };
  };
  /** Href of a section page. */
  A.sectionHref = (ch, sec) => (sec.idx === 0 && !sec.id ? `#/ch/${ch.id}` : `#/ch/${ch.id}/${sec.id}`);


  /** Run fn when el first becomes visible (or immediately without IntersectionObserver). */
  A.onVisible = function (el, fn, threshold) {
    if (!('IntersectionObserver' in window)) { fn(); return () => {}; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
    }, { threshold: threshold || 0.2 });
    io.observe(el);
    return () => io.disconnect();
  };
})();
