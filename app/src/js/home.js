/* Agent Atlas pages: labs index, exam. The home page is the Execution visualization (execution.js). */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;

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

  A.totals = () => ({ labs: Object.keys(A.labs).length });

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
