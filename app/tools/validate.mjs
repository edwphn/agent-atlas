// Validates chapter content against src/content/SCHEMA.md, then checks that translations match RU.
// Usage: node tools/validate.mjs [files...]   (default: src/content/{ru,en,cs}/NN-*.js + UI dictionaries + lab dictionaries)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentRoot = path.join(root, 'src', 'content');
const LANG_DIRS = ['ru', 'en', 'cs'];
const args = process.argv.slice(2);
const listDir = (l) => {
  const d = path.join(contentRoot, l);
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /^\d\d-.+\.js$/.test(f)).sort().map((f) => path.join(d, f)) : [];
};
const files = args.length ? args.map((f) => path.resolve(f)) : LANG_DIRS.flatMap(listDir);
const langOf = (file) => { const d = path.basename(path.dirname(file)); return LANG_DIRS.includes(d) ? d : 'ru'; };
const loaded = { ru: new Map(), en: new Map(), cs: new Map() };

const PARTS = ['base', 'design', 'cc', 'practice', 'beyond', 'other'];
const STATUS = ['stable', 'preview', 'beta', 'experimental', 'removed', 'principle', 'outdated'];
const DELTA = ['new', 'changed', 'stale'];
const TONES = ['tip', 'warn', 'quote', 'new'];
const LANGS = ['yaml', 'bash', 'js', 'json', 'md', 'text'];
const LABS = ['patterns', 'wizard', 'telephone', 'context', 'topologies', 'compare', 'reviewloop', 'harness', 'cost', 'scaling', 'oversight', 'teamflow', 'ctxcost', 'sandbox'];
const TAGS = new Set(['p', 'ul', 'ol', 'li', 'b', 'strong', 'i', 'em', 'code', 'a', 'br', 'kbd', 'small']);

let errors = 0;
let warnings = 0;
const seenChapters = new Map();
const internalLinks = []; // [where, href] — checked against RU chapters at the end

function err(where, msg) { errors++; console.log(`  ✗ ${where}: ${msg}`); }
function warn(where, msg) { warnings++; console.log(`  ! ${where}: ${msg}`); }
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;

function checkHtml(where, html) {
  if (typeof html !== 'string') return;
  for (const m of html.matchAll(/<\/?([a-zA-Z0-9]+)[^>]*>/g)) {
    if (!TAGS.has(m[1].toLowerCase())) err(where, `tag <${m[1]}> not allowed`);
  }
  for (const m of html.matchAll(/<a\s+([^>]*)>/g)) {
    const hm = m[1].match(/href="([^"]+)"/);
    if (hm && /^#\/(ch|lab)\/[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(hm[1])) internalLinks.push([where, hm[1]]);
    else if (!/href="https?:\/\/[^"]+"/.test(m[1])) err(where, 'link must be absolute https://… or internal #/ch/<chapter>[/<concept>] or #/lab/<id>');
  }
  const opens = (html.match(/<(p|ul|ol|li|b|strong|i|em|code|a|kbd|small)[\s>]/g) || []).length;
  const closes = (html.match(/<\/(p|ul|ol|li|b|strong|i|em|code|a|kbd|small)>/g) || []).length;
  if (opens !== closes) warn(where, `unbalanced tags (${opens} open / ${closes} close)`);
}

function checkSources(where, list, required) {
  if (list === undefined) { if (required) err(where, 'sources missing'); return; }
  if (!Array.isArray(list) || (required && list.length === 0)) return err(where, 'sources must be a non-empty array');
  list.forEach((s, i) => {
    if (!isStr(s.title)) err(`${where}.sources[${i}]`, 'title missing');
    if (!/^https?:\/\//.test(s.url || '')) err(`${where}.sources[${i}]`, 'url must be absolute');
  });
}

const checkers = {
  concept(b, w, ids) {
    if (!/^[a-z0-9-]+$/.test(b.id || '')) err(w, 'id must be [a-z0-9-]');
    else if (ids.has(b.id)) err(w, `duplicate id ${b.id}`);
    else ids.add(b.id);
    if (!isStr(b.title)) err(w, 'title missing');
    if (!isStr(b.essence)) err(w, 'essence missing');
    else if (b.essence.length > 200) warn(w, `essence is ${b.essence.length} chars (aim ≤ 160)`);
    checkHtml(`${w}.essence`, b.essence);
    if (!isStr(b.body)) err(w, 'body missing');
    checkHtml(`${w}.body`, b.body);
    for (const k of ['when', 'whenNot']) {
      if (b[k] !== undefined && (!Array.isArray(b[k]) || !b[k].every(isStr))) err(w, `${k} must be an array of strings`);
      if (Array.isArray(b[k])) b[k].forEach((x) => checkHtml(`${w}.${k}`, x));
    }
    if (b.cc !== undefined) checkHtml(`${w}.cc`, b.cc);
    if (b.cost !== undefined) checkHtml(`${w}.cost`, b.cost);
    for (const k of ['instead', 'others']) {
      if (b[k] !== undefined) { if (!isStr(b[k])) err(w, `${k} must be a non-empty string`); checkHtml(`${w}.${k}`, b[k]); }
    }
    if (b.status === 'outdated' && !isStr(b.instead)) err(w, "status 'outdated' requires an 'instead' field");
    if (!STATUS.includes(b.status)) err(w, `status must be one of ${STATUS.join('|')}`);
    if (b.delta !== undefined) {
      if (!DELTA.includes(b.delta)) err(w, `delta must be one of ${DELTA.join('|')}`);
      if (!isStr(b.deltaNote)) err(w, 'deltaNote required when delta is set');
    }
    checkSources(w, b.sources, true);
  },
  lab(b, w) { if (!LABS.includes(b.id)) err(w, `unknown lab id ${b.id}`); },
  section(b, w, ids) {
    if (!/^[a-z0-9-]+$/.test(b.id || '')) err(w, 'id must be [a-z0-9-]');
    else if (ids.has(b.id) || b.id === 'quiz' || b.id.startsWith('lab-')) err(w, `section id ${b.id} clashes with another id or route`);
    else ids.add(b.id);
    if (!isStr(b.title)) err(w, 'title missing');
    else if (/</.test(b.title)) err(w, 'section title is plain text');
  },
  callout(b, w) {
    if (!TONES.includes(b.tone)) err(w, `tone must be one of ${TONES.join('|')}`);
    if (!isStr(b.html)) err(w, 'html missing');
    checkHtml(w, b.html);
  },
  numbers(b, w) {
    if (!Array.isArray(b.items) || b.items.length < 1) return err(w, 'items missing');
    b.items.forEach((it, i) => {
      if (!isStr(it.value)) err(`${w}[${i}]`, 'value missing');
      else if (it.value.length > 12) warn(`${w}[${i}]`, 'value longer than 12 chars');
      if (!isStr(it.label)) err(`${w}[${i}]`, 'label missing');
      checkHtml(`${w}[${i}].label`, it.label);
      checkHtml(`${w}[${i}].note`, it.note);
      if (it.source !== undefined && !/^https:\/\//.test(it.source)) err(`${w}[${i}]`, 'source must be an absolute https:// url');
    });
  },
  versus(b, w) {
    for (const side of ['left', 'right']) {
      const s = b[side];
      if (!s || !isStr(s.title) || !Array.isArray(s.items) || !s.items.length) err(w, `${side} needs title + items`);
      else s.items.forEach((x) => checkHtml(`${w}.${side}`, x));
    }
  },
  table(b, w) {
    if (!Array.isArray(b.head) || !b.head.length) err(w, 'head missing');
    else b.head.forEach((x) => checkHtml(`${w}.head`, String(x)));
    if (!Array.isArray(b.rows) || !b.rows.length) return err(w, 'rows missing');
    b.rows.forEach((r, i) => {
      if (!Array.isArray(r) || r.length !== b.head.length) err(`${w}.rows[${i}]`, 'row length ≠ head length');
      else r.forEach((c) => checkHtml(`${w}.rows[${i}]`, String(c)));
    });
  },
  steps(b, w) {
    if (!Array.isArray(b.items) || !b.items.length) return err(w, 'items missing');
    b.items.forEach((it, i) => {
      if (!isStr(it.title)) err(`${w}[${i}]`, 'title missing');
      checkHtml(`${w}[${i}].title`, it.title);
      checkHtml(`${w}[${i}]`, it.html || '');
    });
  },
  code(b, w) {
    if (!LANGS.includes(b.lang)) err(w, `lang must be one of ${LANGS.join('|')}`);
    if (!isStr(b.code)) err(w, 'code missing');
    else if (b.code.split('\n').length > 18) warn(w, 'code longer than 18 lines');
  },
  quiz(b, w, ids) {
    // a permanent id: links and anchors use it (#/ch/<chapter>/<id>), so never renumber
    if (!/^[a-z0-9-]+$/.test(b.id || '')) err(w, 'quiz id must be [a-z0-9-]');
    else if (ids.has(b.id) || b.id === 'quiz') err(w, `duplicate id ${b.id}`);
    else ids.add(b.id);
    if (!isStr(b.q)) err(w, 'q missing');
    checkHtml(`${w}.q`, b.q);
    if (!Array.isArray(b.options) || b.options.length < 2) return err(w, 'options missing');
    const ok = b.options.filter((o) => o.ok === true).length;
    if (ok !== 1) err(w, `exactly one option must be ok (found ${ok})`);
    b.options.forEach((o, i) => {
      if (!isStr(o.t)) err(`${w}.options[${i}]`, 't missing');
      if (!isStr(o.why)) err(`${w}.options[${i}]`, 'why missing');
      checkHtml(`${w}.options[${i}].t`, o.t);
      checkHtml(`${w}.options[${i}].why`, o.why);
    });
  },
};

for (const file of files) {
  const rel = path.relative(root, file);
  console.log(rel);
  const chapters = [];
  try {
    vm.runInNewContext(fs.readFileSync(file, 'utf8'), { ATLAS: { addChapter: (c) => chapters.push(c) } }, { filename: rel });
  } catch (e) {
    err(rel, `does not run: ${e.message}`);
    continue;
  }
  if (chapters.length !== 1) { err(rel, `expected exactly one addChapter call, got ${chapters.length}`); continue; }
  const c = chapters[0];
  const lang = langOf(file);
  const w = `chapter ${c.id}${lang === 'ru' ? '' : ` [${lang}]`}`;
  if ((c.lang || 'ru') !== lang) err(w, `lang field '${c.lang || 'ru'}' does not match folder '${lang}'`);
  if (!/^[a-z0-9-]+$/.test(c.id || '')) err(w, 'id must be [a-z0-9-]');
  const seenKey = `${lang}:${c.id}`;
  if (seenChapters.has(seenKey)) err(w, `duplicate chapter id (also in ${seenChapters.get(seenKey)})`);
  seenChapters.set(seenKey, rel);
  loaded[lang].set(c.id, { c, rel });
  if (!Number.isInteger(c.num)) err(w, 'num must be an integer');
  if (!PARTS.includes(c.part)) err(w, `part must be one of ${PARTS.join('|')}`);
  for (const k of ['title', 'subtitle', 'lead', 'checked']) if (!isStr(c[k])) err(w, `${k} missing`);
  checkHtml(`${w}.lead`, c.lead);
  if (!Array.isArray(c.blocks) || !c.blocks.length) { err(w, 'blocks missing'); continue; }
  const ids = new Set();
  let concepts = 0;
  let quizzes = 0;
  c.blocks.forEach((b, i) => {
    const bw = `${c.id}.blocks[${i}]${b && b.id ? `(${b.id})` : ''}`;
    const fn = b && checkers[b.type];
    if (!fn) return err(bw, `unknown block type ${b && b.type}`);
    if (b.type === 'concept') concepts++;
    if (b.type === 'quiz') quizzes++;
    fn(b, bw, ids);
  });
  const secIdx = c.blocks.map((b, i) => (b && b.type === 'section' ? i : -1)).filter((i) => i >= 0);
  if (secIdx.length) {
    if (secIdx[0] !== 0) err(w, 'a chapter with sections must start with a section block');
    if (secIdx.length < 2) err(w, 'a chapter with sections needs at least two');
    secIdx.forEach((s, k) => {
      const end = k + 1 < secIdx.length ? secIdx[k + 1] : c.blocks.length;
      const n = c.blocks.slice(s + 1, end).filter((b) => b && b.type === 'concept').length;
      if (n < 1) err(`${c.id}.blocks[${s}](${c.blocks[s].id})`, 'section without concepts');
      else if (n > 6) warn(`${c.id}.blocks[${s}](${c.blocks[s].id})`, `section has ${n} concepts (aim 2–5)`);
    });
  }
  if (concepts < 3) warn(w, `only ${concepts} concept blocks`);
  if (quizzes < 1) warn(w, 'no quiz');
  console.log(`  ${concepts} concepts, ${quizzes} quizzes, ${c.blocks.length} blocks`);
}

/* Internal links (#/ch/<chapter>[/<target>], #/lab/<id>) must point at something that exists.
   Targets are what the router resolves: section, concept and quiz ids, lab-<id> and quiz. Always checked against every chapter file. */
{
  const chapterIds = new Map();
  for (const f of LANG_DIRS.flatMap(listDir)) {
    const cs = [];
    try { vm.runInNewContext(fs.readFileSync(f, 'utf8'), { ATLAS: { addChapter: (c) => cs.push(c) } }); } catch (e) { continue; }
    const c = cs[0];
    if (!c || !Array.isArray(c.blocks) || chapterIds.has(c.id)) continue;
    const t = new Set(['quiz']);
    c.blocks.forEach((b) => { if (!b || !b.id) return; if (b.type === 'lab') t.add(`lab-${b.id}`); else if (['section', 'concept', 'quiz'].includes(b.type)) t.add(b.id); });
    chapterIds.set(c.id, t);
  }
  for (const [where, href] of internalLinks) {
    const [, kind, a, b] = href.match(/^#\/(ch|lab)\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/);
    if (kind === 'lab') { if (!LABS.includes(a)) err(where, `internal link to unknown lab ${a}`); continue; }
    if (!chapterIds.has(a)) err(where, `internal link to unknown chapter ${a}`);
    else if (b && !chapterIds.get(a).has(b)) err(where, `internal link to unknown block ${a}/${b}`);
  }
}

/* ------------------------------------------------------------------ */
/* Parity: every translated chapter must mirror its RU source.         */
/* ------------------------------------------------------------------ */
const CYR = /[А-Яа-яЁё]/;
// Thousands separators do not split a number: commas in EN (1,000), spaces in RU/CS, where a comma is decimal (0,125).
const digits = (v, lang = 'ru') => (String(v ?? '').replace(/<a\s[^>]*>/g, '')
  .replace(lang === 'en' ? /(\d)[,\s\u00a0\u202f](?=\d{3}(?!\d))/g : /(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) || []).sort().join(' ');
const codeList = (v) => String(v ?? '').match(/<(code|kbd)>[\s\S]*?<\/\1>/g) || [];
/** <code>/<kbd> spans must match RU verbatim, except RU placeholders written in Cyrillic (<code>/goal условие</code>): those are translated. */
function codesDiffer(ru, tr) {
  const a = codeList(ru), b = codeList(tr).slice();
  if (a.length !== b.length) return true;
  for (const c of a) {
    if (CYR.test(c)) continue;
    const i = b.indexOf(c);
    if (i < 0) return true;
    b.splice(i, 1);
  }
  return false;
}
const hrefs = (v) => (String(v ?? '').match(/href="[^"]+"/g) || []).sort().join('|');
const FIXED = ['id', 'num', 'part', 'checked', 'status', 'since', 'delta', 'type', 'tone', 'lang', 'ok', 'url', 'source'];

function walk(ru, tr, where, lang) {
  if (Array.isArray(ru)) {
    if (!Array.isArray(tr)) return err(where, 'should be an array');
    if (ru.length !== tr.length) return err(where, `length ${tr.length} ≠ RU ${ru.length}`);
    ru.forEach((x, i) => walk(x, tr[i], `${where}[${i}]`, lang));
    return;
  }
  if (ru && typeof ru === 'object') {
    if (!tr || typeof tr !== 'object') return err(where, 'missing object');
    // A chapter's own `lang` differs by design; a code block's `lang` must match RU.
    const own = (k) => !(k === 'lang' && 'blocks' in ru);
    const kr = Object.keys(ru).filter(own), kt = Object.keys(tr).filter(own);
    kr.filter((k) => !kt.includes(k)).forEach((k) => err(where, `missing field ${k}`));
    kt.filter((k) => !kr.includes(k)).forEach((k) => err(where, `extra field ${k}`));
    kr.forEach((k) => {
      if (!(k in tr)) return;
      const wk = `${where}.${k}`;
      if (FIXED.includes(k) && JSON.stringify(ru[k]) !== JSON.stringify(tr[k])) {
        return err(wk, `must equal RU (${JSON.stringify(ru[k])} vs ${JSON.stringify(tr[k])})`);
      }
      walk(ru[k], tr[k], wk, lang);
    });
    if (ru.type === 'code' && !CYR.test(ru.code) && ru.code !== tr.code) err(`${where}.code`, 'code without Russian text must be identical to RU');
    if ('value' in ru && digits(ru.value) !== digits(tr.value, lang)) err(`${where}.value`, `digits differ: "${ru.value}" vs "${tr.value}"`);
    return;
  }
  if (typeof ru === 'string') {
    if (typeof tr !== 'string') return err(where, 'should be a string');
    if (CYR.test(tr)) err(where, 'Cyrillic left in translation');
    if (codesDiffer(ru, tr)) err(where, '<code>/<kbd> content differs from RU');
    if (hrefs(ru) !== hrefs(tr)) err(where, 'link URLs differ from RU');
    if (digits(ru) !== digits(tr, lang)) warn(where, `numbers differ: [${digits(ru)}] vs [${digits(tr, lang)}]`);
    return;
  }
  if (JSON.stringify(ru) !== JSON.stringify(tr)) err(where, `must equal RU (${JSON.stringify(ru)} vs ${JSON.stringify(tr)})`);
}

if (!args.length) {
  for (const lang of ['en', 'cs']) {
    const have = loaded[lang];
    console.log(`\nparity ${lang}: ${have.size}/${loaded.ru.size} chapters translated`);
    for (const [id, { c, rel }] of have) {
      const src = loaded.ru.get(id);
      if (!src) { err(rel, `no RU chapter with id ${id}`); continue; }
      walk(src.c, c, `${lang}:${id}`, lang);
    }
  }

  /* UI dictionaries */
  const dicts = {};
  const ctx = { ATLAS: { addStrings: (l, o) => { dicts[l] = Object.assign(dicts[l] || {}, o); } } };
  for (const l of LANG_DIRS) {
    const f = path.join(root, 'src', 'js', 'i18n', `${l}.js`);
    try { vm.runInNewContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { err(`i18n/${l}.js`, `does not run: ${e.message}`); }
  }
  const PLURAL = { ru: ['one', 'few', 'many'], en: ['one', 'other'], cs: ['one', 'few', 'other'] };
  const checkDict = (name, d) => {
    const ru = d.ru || {};
    for (const l of ['en', 'cs']) {
      if (!d[l]) { if (name !== 'i18n') console.log(`  ${name}: ${l} not translated yet`); else err(name, `${l} dictionary missing`); continue; }
      const tr = d[l];
      Object.keys(ru).filter((k) => !(k in tr)).forEach((k) => err(`${name} [${l}]`, `missing key ${k}`));
      Object.keys(tr).filter((k) => !(k in ru)).forEach((k) => warn(`${name} [${l}]`, `extra key ${k}`));
      Object.entries(tr).forEach(([k, v]) => {
        if (typeof v === 'string' && CYR.test(v)) err(`${name} [${l}].${k}`, 'Cyrillic left in translation');
        if (v && typeof v === 'object') PLURAL[l].filter((c) => !(c in v)).forEach((c) => err(`${name} [${l}].${k}`, `plural form '${c}' missing`));
        const ph = (x) => (typeof x === 'string' ? (x.match(/\{\w+\}/g) || []).sort().join() : '');
        if (typeof v === 'string' && typeof ru[k] === 'string' && ph(v) !== ph(ru[k])) err(`${name} [${l}].${k}`, 'placeholders differ from RU');
      });
    }
    Object.entries(ru).forEach(([k, v]) => { if (v && typeof v === 'object') PLURAL.ru.filter((c) => !(c in v)).forEach((c) => err(`${name} [ru].${k}`, `plural form '${c}' missing`)); });
  };
  console.log('\nUI dictionaries');
  checkDict('i18n', dicts);
  console.log(`  ${Object.keys(dicts.ru || {}).length} keys`);

  /* Lab dictionaries: labs that declare T must be complete in every language. */
  console.log('\nlab dictionaries');
  const labDir = path.join(root, 'src', 'js', 'labs');
  for (const f of fs.readdirSync(labDir).filter((x) => x.endsWith('.js')).sort()) {
    const labs = [];
    const stub = new Proxy(function () { return stub; }, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : stub), apply: () => stub });
    const A = { addLab: (l) => labs.push(l), h: stub, s: stub, viz: stub, makeT: () => stub, t: stub, tn: stub, store: { get: (k, d) => d, set() {} } };
    try { vm.runInNewContext(fs.readFileSync(path.join(labDir, f), 'utf8'), { window: { ATLAS: A }, ATLAS: A }, { filename: f }); } catch (e) { err(`labs/${f}`, `does not run: ${e.message}`); continue; }
    labs.forEach((l) => {
      if (!l.T) { console.log(`  ${l.id}: RU only (no dictionary yet)`); return; }
      checkDict(`lab ${l.id}`, l.T);
      console.log(`  ${l.id}: ${Object.keys(l.T.ru || {}).length} keys × ${Object.keys(l.T).join('/')}`);
    });
  }

  /* Execution dictionary (the home page). */
  {
    const f = path.join(root, 'src', 'js', 'execution.js');
    const A = { makeT: () => () => '' };
    try { vm.runInNewContext(fs.readFileSync(f, 'utf8'), { window: { ATLAS: A }, ATLAS: A }, { filename: f }); } catch (e) { err('execution.js', `does not run: ${e.message}`); }
    if (A.executionT) { console.log('\nexecution dictionary'); checkDict('execution', A.executionT); console.log(`  ${Object.keys(A.executionT.ru || {}).length} keys`); }
  }
}

console.log(`\n${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
