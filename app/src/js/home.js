/* Agent Atlas pages: home (staircase hero, route, labs), labs index, exam. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;

  /* ---------- hero: complexity staircase, SMIL ambient animation ---------- */
  const STEPS = [
    { lvl: 'L1', key: 'call', ch: 'basics', art: 'call' },
    { lvl: 'L2', key: 'aug', ch: 'basics', art: 'aug' },
    { lvl: 'L3', key: 'workflow', ch: 'patterns', art: 'chain' },
    { lvl: 'L4', key: 'agent', ch: 'patterns', art: 'agent' },
    { lvl: 'L5', key: 'multi', ch: 'research', art: 'multi' },
    { lvl: 'L6', key: 'harness', ch: 'longrun', art: 'harness' },
  ];

  function motion(path, dur, role, delay, r) {
    const c = s('circle', { r: r || 3, class: `stair-pt role-${role}` });
    c.appendChild(s('animateMotion', { dur: `${dur}s`, repeatCount: 'indefinite', path, begin: `${delay || 0}s`, rotate: 'auto' }));
    return c;
  }
  const node = (x, y, role, r) => s('circle', { cx: x, cy: y, r: r || 7, class: `stair-node role-${role}` });
  const box = (x, y, w, hh, role) => s('rect', { x, y, width: w, height: hh, rx: 4, class: `stair-node role-${role}` });
  const line = (d, dash) => s('path', { d, class: 'stair-line', 'stroke-dasharray': dash ? '3 3' : null });

  function art(kind) {
    const g = s('g');
    const add = (...xs) => xs.forEach((x) => g.appendChild(x));
    switch (kind) {
      case 'call':
        add(line('M10 0 H50'), line('M74 0 H114'), node(62, 0, 'orch', 9), motion('M10 0 H50', 2.2, 'tool'), motion('M74 0 H114', 2.2, 'orch', 1.1));
        break;
      case 'aug':
        add(line('M40 0 L82 -14'), line('M40 0 L86 0'), line('M40 0 L82 14'), node(40, 0, 'orch', 9),
          box(82, -20, 12, 12, 'tool'), box(86, -6, 12, 12, 'state'), box(82, 8, 12, 12, 'code'),
          motion('M48 -3 L82 -14 L48 -3', 2.6, 'tool'), motion('M50 0 L86 0 L50 0', 3, 'state', 0.6), motion('M48 3 L82 14 L48 3', 2.8, 'code', 1.2));
        break;
      case 'chain':
        add(line('M0 0 H120'), node(14, 0, 'orch', 7), box(46, -6, 12, 12, 'code'), node(84, 0, 'orch', 7), node(118, 0, 'orch', 7), motion('M0 0 H124', 2.6, 'orch'));
        break;
      case 'agent':
        add(s('ellipse', { cx: 72, cy: 0, rx: 46, ry: 15, class: 'stair-line' }), node(28, 0, 'orch', 9), box(108, -8, 16, 16, 'tool'),
          motion('M28 0 A46 15 0 1 1 118 0 A46 15 0 1 1 28 0', 2.4, 'orch'));
        break;
      case 'multi':
        add(line('M20 0 L80 -16'), line('M20 0 L86 0'), line('M20 0 L80 16'), line('M86 0 L120 0'), node(20, 0, 'orch', 9),
          node(80, -16, 'work', 5.5), node(86, 0, 'work', 5.5), node(80, 16, 'work', 5.5),
          motion('M28 -2 L80 -16 L28 -2', 2, 'work'), motion('M29 0 L86 0 L29 0', 2.3, 'work', 0.4), motion('M28 2 L80 16 L28 2', 2.6, 'work', 0.8));
        break;
      case 'harness':
        add(line('M6 0 H126', true), box(0, -9, 26, 18, 'orch'), box(40, -9, 26, 18, 'orch'), box(80, -9, 26, 18, 'orch'), box(114, -14, 14, 18, 'state'),
          s('path', { d: 'M13 9 Q53 26 93 9', class: 'stair-line', 'stroke-dasharray': '2 3' }),
          motion('M13 -10 Q33 -26 53 -10 Q73 -26 93 -10', 3, 'eval'));
        break;
      default: break;
    }
    return g;
  }

  function staircase() {
    const W = 700, H = 470;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': A.t('stair.aria') });
    const defs = s('defs');
    const grad = s('linearGradient', { id: 'stairGlow', x1: '0', y1: '1', x2: '1', y2: '0' },
      s('stop', { offset: '0', 'stop-color': 'var(--c-work)', 'stop-opacity': '0.0', style: 'stop-color:var(--c-work)' }),
      s('stop', { offset: '1', 'stop-color': 'var(--c-orch)', 'stop-opacity': '0.5', style: 'stop-color:var(--c-orch)' }));
    defs.appendChild(grad);
    svg.appendChild(defs);
    // rising guide line
    svg.appendChild(s('path', { d: `M20 ${H - 20} L${W - 20} 26`, stroke: 'url(#stairGlow)', 'stroke-width': 1.5, fill: 'none', 'stroke-dasharray': '2 6' }));
    svg.appendChild(s('text', { x: W - 24, y: 18, 'text-anchor': 'end', class: 't-mono t-faint', 'font-size': 10, 'letter-spacing': '0.12em' }, A.t('stair.top')));
    svg.appendChild(s('text', { x: 20, y: H - 4, class: 't-mono t-faint', 'font-size': 10, 'letter-spacing': '0.12em' }, A.t('stair.bottom')));
    STEPS.forEach((st, i) => {
      st.title = A.t(`stair.${st.key}`);
      const x = 16 + i * 72, y = H - 92 - i * 68;
      const g = s('g', { class: 'stair-step', transform: `translate(${x},${y})`, tabindex: 0, role: 'link', 'aria-label': `${st.lvl}: ${st.title}` });
      g.append(
        s('rect', { class: 'plate', x: 0, y: 0, width: 318, height: 58, rx: 13 }),
        s('text', { class: 'lvl', x: 16, y: 22 }, st.lvl),
        s('text', { class: 'ttl', x: 16, y: 41 }, st.title));
      const a = art(st.art);
      a.setAttribute('transform', 'translate(170,29)');
      g.appendChild(a);
      const go = () => { if (A.chapterById(st.ch)) location.hash = `#/ch/${st.ch}`; };
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
      g.style.opacity = '0';
      g.style.transition = `opacity .6s ease ${0.15 + i * 0.12}s`;
      requestAnimationFrame(() => requestAnimationFrame(() => { g.style.opacity = '1'; }));
      svg.appendChild(g);
    });
    return svg;
  }

  function stat(value, label) {
    const v = h('span', { class: 'num-val' });
    A.countUp(v, String(value));
    return h('div', { class: 'num-tile' }, v, h('div', { class: 'num-label' }, label));
  }

  function chapterCard(c) {
    const n = A.conceptsOf(c).length;
    return h('a', { class: 'ch-card', href: `#/ch/${c.id}` },
      h('div', { class: 'num' }, h('span', null, A.t('card.chapter', { num: A.pad2(c.num) }))),
      h('b', null, c.title),
      h('span', { class: 'sub' }, c.subtitle),
      h('div', { class: 'foot' },
        h('span', null, A.tn('n.concepts', n))));
  }

  function labCard(l) {
    return h('a', { class: 'lab-card', href: `#/lab/${l.id}` },
      h('div', { class: 'lab-ico' }, l.icon || '◈'),
      h('div', null, h('b', null, l.title), h('span', null, A.strip(l.blurb || l.desc || ''))));
  }

  function legend() {
    const r = (role, t) => h('span', { class: `role-${role}` }, h('i'), t);
    return h('div', { class: 'card', style: { padding: '16px 18px' } },
      h('div', { class: 'block-title' }, A.t('legend.title')),
      h('div', { class: 'legend' },
        ['orch', 'work', 'eval', 'human', 'code', 'tool', 'state'].map((k) => r(k, A.t(`roleLong.${k}`))),
        h('span', null, h('i', { class: 'line' }), A.t('legend.syncLong')),
        h('span', null, h('i', { class: 'line dash' }), A.t('legend.asyncLong'))));
  }

  A.lastChecked = () => A.sortedChapters().map((c) => c.checked || '').sort().pop() || '';

  A.totals = function () {
    const ch = A.sortedChapters();
    let concepts = 0;
    ch.forEach((c) => { concepts += A.conceptsOf(c).length; });
    return { chapters: ch.length, concepts, labs: Object.keys(A.labs).length };
  };

  A.renderHome = function () {
    const t = A.totals();
    const first = A.sortedChapters()[0];
    const hero = h('section', { class: 'hero' },
      h('div', null,
        h('div', { class: 'kicker' }, h('b', null, A.t('home.kicker')), ` · ${A.t('home.checked', { date: A.fmtDate(A.lastChecked()) })}`),
        h('h1', { class: 'grad' }, 'Agent Atlas'),
        h('p', { class: 'lead' }, A.t('home.lead')),
        h('div', { class: 'cta' },
          first ? h('a', { class: 'btn primary', href: `#/ch/${first.id}` }, A.t('home.start')) : null,
          A.labs.wizard ? h('a', { class: 'btn', href: '#/lab/wizard' }, `🧭 ${A.t('home.wizard')}`) : null)),
      h('div', { class: 'hero-art' }, staircase()));

    const stats = h('div', { class: 'numbers', style: { marginTop: '6px' } },
      stat(t.chapters, A.t('home.statChapters')),
      stat(t.concepts, A.t('home.statConcepts')),
      stat(t.labs, A.t('home.statLabs')));

    const route = h('div');
    A.PARTS.forEach((p) => {
      const list = A.sortedChapters().filter((c) => c.part === p.id);
      if (!list.length) return;
      route.append(h('div', { class: 'kicker part-label' }, p.title), h('div', { class: 'grid-cards' }, list.map(chapterCard)));
    });

    const labs = Object.values(A.labs);
    return h('div', { class: 'page' },
      hero, stats,
      h('div', { class: 'section-h' }, h('h2', null, A.t('home.route')), h('span', { class: 'muted' }, A.t('home.routeSub'))),
      route,
      labs.length ? h('div', { class: 'section-h' }, h('h2', null, A.t('nav.labs')), h('span', { class: 'muted' }, A.t('home.labsSub'))) : null,
      labs.length ? h('div', { class: 'grid-cards' }, labs.map(labCard)) : null,
      h('div', { style: { marginTop: '28px' } }, legend()),
      h('p', { class: 'muted', style: { marginTop: '28px', fontSize: '13px' } },
        A.t('home.footer')));
  };

  /* ---------- labs ---------- */
  A.renderLabs = function () {
    return h('div', { class: 'page' },
      h('header', { class: 'ch-head' },
        h('div', { class: 'kicker' }, h('b', null, A.t('nav.labs'))),
        h('h1', { class: 'grad' }, A.t('labs.title')),
        h('div', { class: 'ch-sub' }, A.t('labs.sub'))),
      h('div', { class: 'grid-cards' }, Object.values(A.labs).map(labCard)),
      h('div', { style: { marginTop: '24px' } }, legend()));
  };

  A.renderLab = function (id, sub) {
    const frame = A.labFrame(id, { full: true, sub });
    if (!frame) return null;
    return h('div', { class: 'page' }, h('div', { style: { margin: '8px 0 18px' } }, h('a', { href: '#/labs', class: 'muted' }, A.t('labs.back'))), frame);
  };
})();

/* ---------- exam: every quiz from every chapter ---------- */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;

  function allQuizzes() {
    const out = [];
    A.sortedChapters().forEach((ch) => {
      ch.blocks.forEach((b) => { if (b.type === 'quiz') out.push({ ch, b }); });
    });
    return out;
  }
  A.examStats = function () { return { total: allQuizzes().length }; };

  A.renderExam = function () {
    const page = h('div', { class: 'page exam' });
    const body = h('div');
    let run = null; // { order, pos }

    function shuffle(a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }

    // Answers are not kept between visits: the page lists the questions, a run counts its own score.
    function overview() {
      run = null;
      const list = allQuizzes();
      const byCh = A.sortedChapters().map((ch) => ({ ch, n: list.filter((q) => q.ch === ch).length })).filter((x) => x.n);
      body.innerHTML = '';
      body.append(
        h('div', { class: 'numbers' }, tile(list.length, A.t('exam.total'))),
        h('div', { class: 'exam-actions' },
          h('button', { type: 'button', class: 'btn primary', onclick: () => start(list) }, A.t('exam.start'))),
        note,
        // Every chapter's quizzes, rendered from the same blocks as in the chapter: nothing is copied.
        // Folded by default: a row per chapter, its quizzes open on click.
        h('div', { class: 'block-title' }, A.t('exam.byChapter')),
        h('div', { class: 'exam-chs' }, byCh.map((x) => h('details', { class: 'exam-group' },
          h('summary', { class: 'exam-ch' },
            h('span', { class: 'nav-num' }, A.pad2(x.ch.num)), h('span', { class: 't' }, x.ch.title), h('em', null, String(x.n))),
          h('div', { class: 'exam-qs' }, list.filter((q) => q.ch === x.ch).map((q) => A.renderQuiz(q.b, q.ch)))))));
    }
    const note = h('div', { class: 'muted exam-note' });
    function tile(v, label) { const el = h('span', { class: 'num-val' }); A.countUp(el, String(v)); return h('div', { class: 'num-tile' }, el, h('div', { class: 'num-label' }, label)); }

    function start(list) { run = { order: shuffle(list), pos: 0, ok: 0 }; note.textContent = ''; question(); }
    function question() {
      const { order, pos } = run;
      if (pos >= order.length) return finish();
      const q = order[pos];
      const quizEl = A.renderQuiz(q.b, q.ch);
      let picked = false, right = false;
      const lastQ = pos + 1 >= order.length;
      const next = h('button', { type: 'button', class: 'btn primary' }, A.t(lastQ ? 'exam.finish' : 'exam.skip'));
      quizEl.addEventListener('click', (e) => {
        if (!e.target.closest('.quiz-opt') || picked) return; // only the first pick counts, a retry does not
        picked = true;
        right = !quizEl.querySelector('.quiz-opt.bad');
        if (!lastQ) next.textContent = A.t('exam.next');
      });
      next.onclick = () => { if (picked && right) run.ok++; run.pos++; question(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      const res = A.resolveSection(q.ch, q.b.id);
      const sec = res && A.sectionsOf(q.ch)[res.idx];
      body.innerHTML = '';
      body.append(
        h('div', { class: 'exam-top' },
          h('span', { class: 'kicker' }, A.t('exam.q', { i: pos + 1, n: order.length })),
          h('a', { class: 'muted', href: sec ? A.sectionHref(q.ch, sec) : `#/ch/${q.ch.id}`, title: A.t('exam.toSection') }, sec ? `${sec.num} · ${sec.title}` : `${A.pad2(q.ch.num)} · ${q.ch.title}`),
          h('button', { type: 'button', class: 'btn small', onclick: overview }, A.t('exam.stop'))),
        h('div', { class: 'exam-bar exam-progress' }, h('b', { class: 'ok', style: { width: `${(pos / order.length) * 100}%` } })),
        quizEl,
        h('div', { class: 'exam-actions' }, next));
    }
    function finish() {
      const { ok, order } = run;
      overview();
      note.textContent = A.t('exam.result', { ok, n: order.length });
    }

    page.append(
      h('header', { class: 'ch-head' },
        h('div', { class: 'kicker' }, h('b', null, A.t('exam.kicker'))),
        h('h1', { class: 'grad' }, A.t('nav.exam')),
        h('div', { class: 'ch-sub' }, A.t('exam.sub'))),
      body);
    overview();
    return page;
  };
})();
