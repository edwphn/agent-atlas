/* Agent Atlas renderer: chapter pages, content blocks, quizzes, lab frames. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;

  A._cleanups = [];
  A._mounts = [];
  A.cleanup = () => {
    A._cleanups.splice(0).forEach((f) => { try { f(); } catch (e) { console.error(e); } });
    A._mounts = [];
  };
  A.flushMounts = () => { A._mounts.splice(0).forEach((f) => { try { f(); } catch (e) { console.error(e); } }); };

  const externalLinks = (el) => {
    el.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
    return el;
  };
  const html = (tag, cls, markup) => externalLinks(h(tag, { class: cls, html: markup }));

  /* ---------------- lab frame ---------------- */
  A.labFrame = function (id, opts = {}) {
    const lab = A.labs[id];
    if (!lab) return null;
    const body = h('div', { class: 'lab-body' });
    const ch = lab.chapter && A.chapterById(lab.chapter);
    const frame = h('section', { class: 'lab', id: `lab-${id}` },
      h('div', { class: 'lab-in' },
        h('div', { class: 'lab-head' },
          h('div', { class: 'lab-ico' }, lab.icon || '◈'),
          h('div', { class: 'grow' }, h('div', { class: 'kicker' }, A.t('lab.kicker')), h('h3', null, lab.title)),
          opts.full
            ? (ch ? h('a', { class: 'lab-open', href: `#/ch/${ch.id}` }, A.t('lab.chapterLink', { num: A.pad2(ch.num), title: ch.title })) : null)
            : h('a', { class: 'lab-open', href: `#/lab/${id}` }, A.t('lab.fullscreen'))),
        lab.desc ? h('p', { class: 'lab-desc', html: lab.desc }) : null,
        body));
    let inst = null;
    A._mounts.push(() => {
      const setSub = (v) => { if (opts.full) history.replaceState(null, '', `#/lab/${id}${v ? `/${encodeURIComponent(v)}` : ''}`); };
      try { inst = lab.mount(body, { full: !!opts.full, sub: opts.sub || null, setSub }) || null; } catch (e) {
        console.error(e);
        body.appendChild(h('p', { class: 'muted' }, A.t('lab.failed', { msg: e.message })));
      }
    });
    A._cleanups.push(() => { if (inst && inst.destroy) inst.destroy(); });
    return frame;
  };

  /* ---------------- code highlighting ---------------- */
  const RULES = {
    yaml: [[/#[^\n]*/y, 'c'], [/^---$/my, 'c'], [/^(\s*-?\s*)([\w.@/-]+)(?=:)/my, 'k2'], [/"[^"\n]*"|'[^'\n]*'/y, 's'], [/\b(true|false|null|\d+(\.\d+)?)\b/y, 'n']],
    bash: [[/#[^\n]*/y, 'c'], [/"[^"\n]*"|'[^'\n]*'/y, 's'], [/\b[A-Z][A-Z0-9_]{2,}\b/y, 'p'], [/(^|\s)(--?[\w-]+)/y, 'n2'], [/\b(claude|export|cd|npm|node)\b/y, 'k']],
    js: [[/\/\/[^\n]*/y, 'c'], [/`[^`]*`|"[^"\n]*"|'[^'\n]*'/y, 's'], [/\b(const|let|await|async|export|import|function|return|for|of|if|else|new)\b/y, 'k'], [/\b\d+(\.\d+)?\b/y, 'n'], [/\b(agent|parallel|pipeline|phase|log)\b(?=\()/y, 'p']],
  };
  RULES.json = [[/"[^"\n]*"(?=\s*:)/y, 'p'], [/"[^"\n]*"/y, 's'], [/\b(true|false|null|\d+(\.\d+)?)\b/y, 'n']];
  function highlight(code, lang) {
    const rules = RULES[lang];
    if (!rules) return A.esc(code);
    let out = '', i = 0, plain = '';
    const flush = () => { out += A.esc(plain); plain = ''; };
    while (i < code.length) {
      let hit = null;
      for (const [re, cls] of rules) {
        re.lastIndex = i;
        const m = re.exec(code);
        if (m && m.index === i && m[0].length) { hit = [m, cls]; break; }
      }
      if (!hit) { plain += code[i++]; continue; }
      flush();
      const [m, cls] = hit;
      if (cls === 'k2') out += A.esc(m[1]) + `<span class="tk-k">${A.esc(m[2])}</span>`;
      else if (cls === 'n2') out += A.esc(m[1]) + `<span class="tk-n">${A.esc(m[2])}</span>`;
      else out += `<span class="tk-${cls}">${A.esc(m[0])}</span>`;
      i += m[0].length;
    }
    flush();
    return out;
  }

  /* ---------------- count-up numbers ---------------- */
  function countUp(el, value) {
    const m = /^([^\d]*)(\d+(?:[.,]\d+)?)(.*)$/.exec(value);
    if (!m || A.reducedMotion) { el.textContent = value; return; }
    const [, pre, num, post] = m;
    const sep = num.includes(',') ? ',' : '.';
    const target = parseFloat(num.replace(',', '.'));
    const decimals = (num.split(/[.,]/)[1] || '').length;
    el.textContent = pre + (0).toFixed(decimals).replace('.', sep) + post;
    A.onVisible(el, () => {
      const t0 = performance.now(), dur = 1100;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = pre + (target * e).toFixed(decimals).replace('.', sep) + post;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 0.4);
  }
  A.countUp = countUp;

  /* ---------------- quiz ---------------- */
  function seeded(str) {
    let x = 2166136261;
    for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); }
    return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
  }
  /** A quiz always opens unanswered; answers are not stored. */
  function quiz(b, ch, opts) {
    const LETTERS = A.t('quiz.letters').split('');
    const rnd = seeded(b.q);
    const order = b.options.map((o, i) => i).sort(() => rnd() - 0.5);
    const box = h('div', { class: 'quiz', id: `quiz-${ch.id}-${b.id}` });
    const res = h('div', { class: 'quiz-res', 'aria-live': 'polite' });
    const btns = order.map((oi, pos) => {
      const o = b.options[oi];
      const btn = h('button', { class: 'quiz-opt', type: 'button' },
        h('span', { class: 'lt' }, LETTERS[pos]),
        h('span', null, h('span', { html: o.t }), h('span', { class: 'why', html: o.why })));
      btn.onclick = () => answer(oi);
      return btn;
    });
    function answer(oi) {
      box.classList.add('done');
      const correctPos = order.findIndex((i) => b.options[i].ok);
      btns.forEach((btn, pos) => {
        const o = b.options[order[pos]];
        btn.disabled = true;
        btn.classList.toggle('ok', !!o.ok);
        btn.classList.toggle('bad', order[pos] === oi && !o.ok);
        btn.classList.toggle('dim', order[pos] !== oi && !o.ok);
      });
      const good = !!b.options[oi].ok;
      res.innerHTML = '';
      res.append(
        h('b', { style: { color: good ? 'var(--c-ok)' : 'var(--c-bad)' } }, good ? A.t('quiz.right') : A.t('quiz.wrong', { letter: LETTERS[correctPos] })),
        h('button', { class: 'btn small retry', type: 'button', onclick: reset }, A.t('quiz.retry')));
    }
    function reset() {
      box.classList.remove('done');
      btns.forEach((btn) => { btn.disabled = false; btn.classList.remove('ok', 'bad', 'dim'); });
      res.innerHTML = '';
    }
    box.append(h('div', { class: 'kicker' }, A.t('quiz.kicker')), h('div', { class: 'quiz-q', html: b.q }), h('div', { class: 'quiz-opts' }, btns), res);
    return box;
  }

  /* ---------------- blocks ---------------- */
  /** Summary row of a folded card: what is inside on the left, an explicit "More ▾ / Less ▴" button on the right. */
  const foldSummary = (labels) => h('summary', null,
    h('span', { class: 'm-labels' }, labels),
    h('span', { class: 'm-act' }, h('span', { class: 'm-show' }, A.t('concept.more')), h('span', { class: 'm-hide' }, A.t('concept.less'))));

  /** Only "outdated" stays as a card label; status, version and "new/changed" labels were dropped (12.12.2026). */
  function badgesFor(b) {
    if (b.status !== 'outdated') return null;
    return h('div', { class: 'badges' }, h('span', { class: 'badge b-outdated' }, A.STATUS.outdated));
  }

  const R = {
    concept(b, ch) {
      const card = h('section', { class: `card concept${b.status === 'outdated' ? ' is-outdated' : ''}`, id: `${ch.id}--${b.id}` });
      const outdated = b.status === 'outdated';
      const h3 = h('h3', null, h('span', null, b.title), h('a', { class: 'anchor', href: `#/ch/${ch.id}/${b.id}`, title: A.t('concept.anchor') }, '#'));
      card.append(...[badgesFor(b), h3, html('div', 'essence', b.essence)].filter(Boolean));
      const parts = [html('div', 'body', b.body)];
      if (b.instead) parts.push(h('div', { class: 'instead' }, h('b', null, A.t('concept.instead')), html('div', '', b.instead)));
      if ((b.when && b.when.length) || (b.whenNot && b.whenNot.length)) {
        parts.push(h('div', { class: 'when-grid' },
          b.when && b.when.length ? h('div', { class: 'when yes' }, h('h4', null, A.t('concept.when')), h('ul', null, b.when.map((x) => html('li', '', x)))) : null,
          b.whenNot && b.whenNot.length ? h('div', { class: 'when no' }, h('h4', null, A.t('concept.whenNot')), h('ul', null, b.whenNot.map((x) => html('li', '', x)))) : null));
      }
      // Details: Claude Code, others, cost, delta note, sources fold into one line under the card.
      const extra = [];
      if (b.cc || b.others || b.cost) {
        extra.push(h('div', { class: 'meta-rows' },
          b.cc ? h('div', { class: 'meta-row cc' }, h('span', null, A.t('concept.cc')), html('div', '', b.cc)) : null,
          b.others ? h('div', { class: 'meta-row others' }, h('span', null, A.t('concept.others')), html('div', '', b.others)) : null,
          b.cost ? h('div', { class: 'meta-row cost' }, h('span', null, A.t('concept.cost')), html('div', '', b.cost)) : null));
      }
      if (b.sources && b.sources.length) {
        extra.push(h('div', { class: 'sources' }, b.sources.map((s) => h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title))));
      }
      if (outdated) {
        // An outdated card folds to its title and essence; why it was dropped, what to do instead and the sources open on click.
        const fold = h('details', { class: 'more od-more' },
          foldSummary([
            h('span', { class: 'm-why' }, A.t('concept.whyDropped')),
            b.instead ? h('span', { class: 'm-instead' }, A.t('concept.instead')) : null,
            ]),
          h('div', { class: 'od-body' }, parts, extra));
        h3.classList.add('od-toggle');
        h3.addEventListener('click', (e) => { if (!e.target.closest('a')) fold.open = !fold.open; });
        card.append(fold);
        return card;
      }
      // The body, "when" lists and details all fold under one "More" line: a card shows only its title and essence.
      {
        const labels = [
          h('span', null, A.t('concept.explain')),
          b.cc ? h('span', { class: 'm-cc' }, A.t('concept.cc')) : null,
          b.others ? h('span', { class: 'm-others' }, A.t('concept.others')) : null,
          b.cost ? h('span', null, A.t('concept.cost')) : null,
        ].filter(Boolean);
        card.append(h('details', { class: 'more' }, foldSummary(labels), h('div', { class: 'more-body' }, parts, extra)));
      }
      return card;
    },
    lab(b) { return A.labFrame(b.id); },
    callout(b) {
      return h('aside', { class: `callout ${b.tone}` }, b.title ? h('h4', null, b.title) : null, html('div', 'c-body', b.html));
    },
    numbers(b) {
      return h('div', null,
        b.title ? h('div', { class: 'block-title numbers-title' }, b.title) : null,
        h('div', { class: 'numbers' }, b.items.map((it) => {
          const v = h('span', { class: 'num-val' });
          countUp(v, it.value);
          return h('div', { class: 'num-tile' }, v,
            h('div', { class: 'num-label' }, h('span', { html: it.label }), it.source ? h('a', { href: it.source, target: '_blank', rel: 'noopener', title: A.t('concept.source') }, ' ↗') : null),
            it.note ? html('div', 'num-note', it.note) : null);
        })));
    },
    versus(b) {
      return h('div', null,
        b.title ? h('div', { class: 'block-title' }, b.title) : null,
        h('div', { class: 'versus' },
          h('div', { class: 'vs-side l' }, h('h4', null, b.left.title), h('ul', null, b.left.items.map((x) => html('li', '', x)))),
          h('div', { class: 'vs-mid' }, h('span', null, 'VS')),
          h('div', { class: 'vs-side r' }, h('h4', null, b.right.title), h('ul', null, b.right.items.map((x) => html('li', '', x))))));
    },
    table(b) {
      return h('div', null,
        b.title ? h('div', { class: 'block-title' }, b.title) : null,
        h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl' },
          h('thead', null, h('tr', null, b.head.map((x) => html('th', '', x)))),
          h('tbody', null, b.rows.map((r) => h('tr', null, r.map((c) => html('td', '', String(c)))))))));
    },
    steps(b) {
      return h('div', null,
        b.title ? h('div', { class: 'block-title' }, b.title) : null,
        h('ol', { class: 'steps' }, b.items.map((it) => h('li', null, h('b', { class: 'st', html: it.title }), it.html ? html('div', '', it.html) : null))));
    },
    code(b) {
      const pre = h('pre', { html: highlight(b.code, b.lang) });
      const copy = h('button', { type: 'button' }, A.t('code.copy'));
      copy.onclick = () => {
        const done = () => { copy.textContent = A.t('code.copied'); setTimeout(() => (copy.textContent = A.t('code.copy')), 1400); };
        if (navigator.clipboard) navigator.clipboard.writeText(b.code).then(done, () => {}); else done();
      };
      return h('div', { class: 'code' }, h('div', { class: 'code-head' }, h('span', null, b.title || ''), h('span', { class: 'lang' }, b.lang), copy), pre);
    },
    quiz: (b, ch) => quiz(b, ch),
  };
  A.renderQuiz = quiz;

  A.renderBlock = function (b, ch, idx) {
    const fn = R[b.type];
    if (!fn) return null;
    try { return fn(b, ch, idx); } catch (e) { console.error('block', b, e); return null; }
  };

  /* ---------------- chapter page ---------------- */
  function chapterHead(ch, opts) {
    const part = A.PARTS.find((p) => p.id === ch.part);
    const concepts = A.conceptsOf(ch);
    const full = !opts || opts.full;
    return h('header', { class: `ch-head${full ? '' : ' slim'}` },
      h('div', { class: 'kicker' }, h('b', null, A.t('ch.kicker', { num: A.pad2(ch.num) })), ' · ', part ? part.title : ''),
      h('h1', { class: 'grad' }, ch.title),
      full ? h('div', { class: 'ch-sub' }, ch.subtitle) : null,
      full ? html('div', 'ch-lead', ch.lead) : null,
      full ? h('div', { class: 'ch-meta' },
        h('span', { class: 'chip' }, A.tn('n.concepts', concepts.length)),
        h('span', { class: 'chip' }, A.t('ch.checked', { date: A.fmtDate(ch.checked) }))) : null,
      ch._fallback ? h('div', { class: 'fallback-note' }, A.t('ch.fallback')) : null);
  }

  /** Link of a chapter's last page (its last section when it has sections). */
  function lastPageHref(c) {
    const secs = A.sectionsOf(c);
    return secs ? A.sectionHref(c, secs[secs.length - 1]) : `#/ch/${c.id}`;
  }
  const focusTargetId = (ch, focusId) => {
    if (focusId.startsWith('lab-')) return focusId;
    const quizzes = (ch.blocks || []).filter((b) => b.type === 'quiz');
    if (focusId === 'quiz') return quizzes.length ? `quiz-${ch.id}-${quizzes[0].id}` : '';
    if (quizzes.some((b) => b.id === focusId)) return `quiz-${ch.id}-${focusId}`;
    return `${ch.id}--${focusId}`;
  };
  A.focusTargetId = focusTargetId;
  /** Before jumping to a card, unfold it if it is folded (outdated cards). */
  A.reveal = (el) => { if (el) el.querySelectorAll('details.od-more').forEach((d) => { d.open = true; }); };

  /** Scrollspy over TOC links, smooth TOC jumps, initial focus. */
  function mountChapter(ch, toc, focusId) {
    A._mounts.push(() => {
      if ('IntersectionObserver' in window) {
        const links = Array.from(toc.querySelectorAll('a[data-target]'));
        const io = new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            links.forEach((l) => l.classList.toggle('on', l.dataset.target === e.target.id));
          });
        }, { rootMargin: '-20% 0px -70% 0px' });
        links.forEach((l) => { const t = document.getElementById(l.dataset.target); if (t) io.observe(t); });
        A._cleanups.push(() => io.disconnect());
      }
      toc.querySelectorAll('a[data-target]').forEach((a) => {
        a.addEventListener('click', (ev) => {
          const t = document.getElementById(a.dataset.target);
          if (!t) return;
          ev.preventDefault();
          history.replaceState(null, '', a.getAttribute('href'));
          t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
      if (focusId) {
        const t = document.getElementById(focusTargetId(ch, focusId));
        if (t) {
          A.reveal(t);
          requestAnimationFrame(() => {
            t.scrollIntoView({ block: 'start' });
            t.classList.add('flash');
            setTimeout(() => t.classList.remove('flash'), 1700);
          });
        }
      }
    });
  }

  function tocItem(ch, b, href) {
    if (b.type === 'concept') return h('a', { href: `#/ch/${ch.id}/${b.id}`, dataset: { target: `${ch.id}--${b.id}` } }, b.title);
    if (b.type === 'lab' && A.labs[b.id]) return h('a', { class: 'lab-link', href: `#/ch/${ch.id}/lab-${b.id}`, dataset: { target: `lab-${b.id}` } }, `◈ ${A.labs[b.id].title}`);
    if (b.type === 'quiz') return h('a', { href: href || `#/ch/${ch.id}/${b.id}`, dataset: { target: `quiz-${ch.id}-${b.id}` } }, `✎ ${A.t('quiz.kicker')}`);
    return null;
  }

  A.renderChapter = function (ch, focusId) {
    const secs = A.sectionsOf(ch);
    if (secs) return renderSection(ch, secs, focusId);
    const list = A.sortedChapters();
    const i = list.indexOf(ch);
    const prev = list[i - 1], next = list[i + 1];
    const head = chapterHead(ch);

    const body = h('div', { class: 'ch-body' });
    const toc = h('nav', { class: 'toc' }, h('div', { class: 'kicker' }, A.t('ch.toc')));
    let quizLink = false;
    ch.blocks.forEach((b) => {
      const el = A.renderBlock(b, ch);
      if (!el) return;
      body.appendChild(el);
      if (b.type === 'quiz') { if (!quizLink) { quizLink = true; toc.appendChild(tocItem(ch, b, `#/ch/${ch.id}/quiz`)); } return; }
      const t = tocItem(ch, b);
      if (t) toc.appendChild(t);
    });
    // The quiz link always closes the TOC.
    const ql = quizLink && toc.querySelector('a[data-target^="quiz-"]');
    if (ql) toc.appendChild(ql);

    const nav = h('nav', { class: 'ch-nav' },
      prev ? h('a', { href: lastPageHref(prev) }, h('small', null, A.t('ch.prev')), `${A.pad2(prev.num)} · ${prev.title}`) : h('span'),
      next ? h('a', { class: 'next', href: `#/ch/${next.id}` }, h('small', null, A.t('ch.next')), `${A.pad2(next.num)} · ${next.title}`) : h('a', { class: 'next', href: '#/' }, h('small', null, A.t('ch.done')), A.t('ch.toMap')));

    const page = h('article', { class: 'page', lang: ch.lang || 'ru' }, head, h('div', { class: 'ch-layout' }, h('div', null, body, nav), toc));
    mountChapter(ch, toc, focusId);
    return page;
  };

  function renderSection(ch, secs, focusId) {
    const res = A.resolveSection(ch, focusId);
    const sec = secs[res.idx];
    const list = A.sortedChapters();
    const i = list.indexOf(ch);
    const prevCh = list[i - 1], nextCh = list[i + 1];
    const first = sec.idx === 0;

    const steps = h('nav', { class: 'sec-steps', 'aria-label': A.t('ch.toc') }, secs.map((s) => h('a', {
      class: `sec-step${s.idx === sec.idx ? ' on' : ''}`,
      href: A.sectionHref(ch, s), 'aria-current': s.idx === sec.idx ? 'page' : null,
    }, h('span', { class: 'n' }, s.num), h('span', { class: 't' }, s.title))));

    const secHead = h('div', { class: 'sec-head' },
      h('div', { class: 'sec-num' }, sec.num),
      h('h2', null, sec.title));

    const body = h('div', { class: 'ch-body' });
    const toc = h('nav', { class: 'toc' }, h('div', { class: 'kicker' }, A.t('ch.toc')));
    secs.forEach((s) => {
      const cur = s.idx === sec.idx;
      toc.appendChild(h('a', { class: `toc-sec${cur ? ' cur' : ''}`, href: A.sectionHref(ch, s) }, h('span', { class: 'n' }, s.num), h('span', null, s.title)));
      if (!cur) return;
      const sub = h('div', { class: 'toc-sub' });
      let quizLink = null;
      s.items.forEach(({ b }) => {
        if (b.type === 'quiz') { if (!quizLink) quizLink = tocItem(ch, b); return; }
        const t = tocItem(ch, b);
        if (t) sub.appendChild(t);
      });
      if (quizLink) sub.appendChild(quizLink);
      toc.appendChild(sub);
    });
    sec.items.forEach(({ b }) => {
      const el = A.renderBlock(b, ch);
      if (el) body.appendChild(el);
    });

    const prevSec = secs[sec.idx - 1], nextSec = secs[sec.idx + 1];
    const nav = h('nav', { class: 'ch-nav' },
      prevSec ? h('a', { href: A.sectionHref(ch, prevSec) }, h('small', null, A.t('ch.prev')), `${prevSec.num} · ${prevSec.title}`)
        : prevCh ? h('a', { href: lastPageHref(prevCh) }, h('small', null, A.t('ch.prev')), `${A.pad2(prevCh.num)} · ${prevCh.title}`) : h('span'),
      nextSec ? h('a', { class: 'next', href: A.sectionHref(ch, nextSec) }, h('small', null, A.t('ch.next')), `${nextSec.num} · ${nextSec.title}`)
        : nextCh ? h('a', { class: 'next', href: `#/ch/${nextCh.id}` }, h('small', null, A.t('ch.next')), `${A.pad2(nextCh.num)} · ${nextCh.title}`)
          : h('a', { class: 'next', href: '#/' }, h('small', null, A.t('ch.done')), A.t('ch.toMap')));

    const page = h('article', { class: 'page', lang: ch.lang || 'ru' },
      chapterHead(ch, { full: first }), steps,
      h('div', { class: 'ch-layout' }, h('div', null, secHead, body, nav), toc));
    A._mounts.push(() => { const on = steps.querySelector('.on'); if (on && steps.scrollWidth > steps.clientWidth) steps.scrollLeft = on.offsetLeft - 16; });
    mountChapter(ch, toc, res.top ? null : focusId);
    return page;
  }
})();
