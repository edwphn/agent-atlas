/* Lab J: timeline of a long task. Harness mode: an initializer prepares the environment, every next session
   reads state from files, does one feature, gets checked by a separate evaluator, commits, and its context is thrown away.
   Solo mode: one agent, one session, no feature list, no evaluator. Facts: chapter 11. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;
  const V = A.viz;

  const T = {
    ru: {
      title: 'Таймлайн долгой задачи',
      blurb: 'Сессии со сбросом контекста, progress file, список фич и скептичный evaluator против одного агента «за раз».',
      desc: 'Одна большая задача двумя способами. В харнессе окно каждой сессии одноразовое, а прогресс копится в файлах и git. Фич в списке на самом деле больше 200, здесь показаны 12.',
      'mode.harness': 'Харнесс', 'mode.solo': 'Соло',
      'lane.sessions': 'сессии', 'lane.state': 'файлы и git', 'lane.check': 'проверка',
      initializer: 'initializer', session: 'сессия {n}', soloSession: 'одна длинная сессия', ctx: 'окно', reset: 'сброс',
      progress: 'claude-progress.txt', features: 'features.json', git: 'git', appFeatures: 'фичи приложения',
      notes: { one: '{n} запись', few: '{n} записи', many: '{n} записей', other: '{n} записи' },
      noState: 'файлов состояния нет: всё держится в окне',
      'ck.orient': 'git, progress', 'ck.pick': 'фича', 'ck.init': 'init.sh', 'ck.smoke': 'smoke-тест',
      evaluator: 'evaluator', noEvaluator: 'оценщика нет: агент проверяет сам себя',
      read: 'чтение', write: 'коммит', bug: 'PUT /frames/reorder → 422', declared: 'готово?',
      'cnt.sessions': 'сессий', 'cnt.commits': 'коммитов', 'cnt.passed': 'фич прошли E2E',
      'h.1': '<b>Initializer.</b> Первая сессия готовит среду: <code>init.sh</code>, <code>claude-progress.txt</code>, список фич в JSON (у всех <code>"passes": false</code>) и первый коммит.',
      'h.2': 'Окно первой сессии выбрасывается. Состояние задачи — в файлах и git, а не в контексте.',
      'h.3': '<b>Сессия 1</b> не помнит ничего и начинает с чтения: <code>pwd</code>, git log, progress file. Берёт верхнюю фичу с <code>"passes": false</code>, поднимает <code>init.sh</code>, гоняет smoke-тест.',
      'h.4': 'Одна сессия — одна фича. Evaluator гоняет E2E: прошло. <code>passes</code> меняется на <code>true</code>, коммит, запись в progress.',
      'h.5': '<b>Сессия 2.</b> Evaluator настроен на скепсис и находит баг: фича не проходит. <code>passes</code> остаётся <code>false</code>, в progress записано, что сломано.',
      'h.6': '<b>Сессия 3</b> читает progress, видит провал и чинит. Smoke-тест до новой работы ловит то, что сломала прошлая сессия.',
      'h.7': 'Дальше так же: окна одноразовые, а прогресс копится. Сессий столько, сколько нужно.',
      'h.done': 'Для сравнения, из статьи про харнесс с отдельным evaluator: полный харнесс — 6 часов и $200, и всё работает.',
      's.1': '<b>Соло.</b> Один агент, одна сессия, без списка фич и без отдельного оценщика.',
      's.2': 'Пытается сделать всё за раз. Окно быстро заполняется кодом, логами и попытками.',
      's.3': '<b>Context anxiety:</b> окно почти полное, и агент начинает сворачивать работу.',
      's.4': 'Объявляет «готово» и сам отмечает фичи сделанными, без E2E-проверки.',
      's.5': 'Проверка снаружи: ключевая фича сломана.',
      's.done': 'Для сравнения, из той же статьи: соло — 20 минут и $9, но ключевая фича сломана.',
      'v.harness': '6 ч · $200 · работает', 'v.solo': '20 мин · $9 · ключевая фича сломана',
    },
    en: {
      title: 'Long task timeline',
      blurb: 'Sessions with context resets, a progress file, a feature list and a skeptical evaluator versus one agent doing it all “in one go.”',
      desc: 'One big task done two ways. In the harness, each session’s window is disposable, and progress accumulates in files and git. The real list has more than 200 features; 12 are shown here.',
      'mode.harness': 'Harness', 'mode.solo': 'Solo',
      'lane.sessions': 'sessions', 'lane.state': 'files and git', 'lane.check': 'check',
      initializer: 'initializer', session: 'session {n}', soloSession: 'one long session', ctx: 'window', reset: 'reset',
      progress: 'claude-progress.txt', features: 'features.json', git: 'git', appFeatures: 'app features',
      notes: { one: '{n} entry', other: '{n} entries' },
      noState: 'no state files: everything lives in the window',
      'ck.orient': 'git, progress', 'ck.pick': 'feature', 'ck.init': 'init.sh', 'ck.smoke': 'smoke test',
      evaluator: 'evaluator', noEvaluator: 'no evaluator: the agent checks itself',
      read: 'read', write: 'commit', bug: 'PUT /frames/reorder → 422', declared: 'done?',
      'cnt.sessions': 'sessions', 'cnt.commits': 'commits', 'cnt.passed': 'features passed E2E',
      'h.1': '<b>Initializer.</b> The first session sets up the environment: <code>init.sh</code>, <code>claude-progress.txt</code>, a feature list in JSON (all with <code>"passes": false</code>) and the first commit.',
      'h.2': 'The first session’s window is thrown away. The task state lives in files and git, not in context.',
      'h.3': '<b>Session 1</b> remembers nothing and starts by reading: <code>pwd</code>, git log, the progress file. It takes the top feature with <code>"passes": false</code>, starts <code>init.sh</code> and runs a smoke test.',
      'h.4': 'One session, one feature. The evaluator runs E2E: passed. <code>passes</code> flips to <code>true</code>, then a commit and an entry in progress.',
      'h.5': '<b>Session 2.</b> The evaluator is tuned for skepticism and finds a bug: the feature fails. <code>passes</code> stays <code>false</code>, and progress records what’s broken.',
      'h.6': '<b>Session 3</b> reads progress, sees the failure and fixes it. The smoke test before new work catches whatever the previous session broke.',
      'h.7': 'And so on: the windows are disposable, but progress accumulates. As many sessions as it takes.',
      'h.done': 'For comparison, from the article on a harness with a separate evaluator: the full harness—6 hours and $200, and everything works.',
      's.1': '<b>Solo.</b> One agent, one session, no feature list and no separate evaluator.',
      's.2': 'It tries to do everything in one go. The window fills up fast with code, logs and attempts.',
      's.3': '<b>Context anxiety:</b> the window is almost full, and the agent starts wrapping up its work.',
      's.4': 'It declares “done” and marks the features as finished itself, with no E2E check.',
      's.5': 'A check from outside: the core feature is broken.',
      's.done': 'For comparison, from the same article: solo—20 minutes and $9, but the core feature is broken.',
      'v.harness': '6 h · $200 · works', 'v.solo': '20 min · $9 · core feature broken',
    },
    cs: {
      title: 'Časová osa dlouhého úkolu',
      blurb: 'Relace s resetem kontextu, progress file, seznam funkcí a skeptický evaluator proti jednomu agentovi „na jeden zátah“.',
      desc: 'Jeden velký úkol dvěma způsoby. V harnessu je okno každé relace jednorázové a pokrok se hromadí v souborech a gitu. Funkcí je v seznamu ve skutečnosti přes 200, tady je jich vidět 12.',
      'mode.harness': 'Harness', 'mode.solo': 'Sólo',
      'lane.sessions': 'relace', 'lane.state': 'soubory a git', 'lane.check': 'kontrola',
      initializer: 'initializer', session: 'relace {n}', soloSession: 'jedna dlouhá relace', ctx: 'okno', reset: 'reset',
      progress: 'claude-progress.txt', features: 'features.json', git: 'git', appFeatures: 'funkce aplikace',
      notes: { one: '{n} záznam', few: '{n} záznamy', many: '{n} záznamu', other: '{n} záznamů' },
      noState: 'soubory se stavem nejsou: všechno se drží v okně',
      'ck.orient': 'git, progress', 'ck.pick': 'funkce', 'ck.init': 'init.sh', 'ck.smoke': 'smoke test',
      evaluator: 'evaluator', noEvaluator: 'evaluator chybí: agent kontroluje sám sebe',
      read: 'čtení', write: 'commit', bug: 'PUT /frames/reorder → 422', declared: 'hotovo?',
      'cnt.sessions': 'relací', 'cnt.commits': 'commitů', 'cnt.passed': 'funkcí prošlo E2E',
      'h.1': '<b>Initializer.</b> První relace připraví prostředí: <code>init.sh</code>, <code>claude-progress.txt</code>, seznam funkcí v JSON (všechny s <code>"passes": false</code>) a první commit.',
      'h.2': 'Okno první relace se zahodí. Stav úkolu je v souborech a gitu, ne v kontextu.',
      'h.3': '<b>Relace 1</b> si nic nepamatuje a začne čtením: <code>pwd</code>, git log, progress file. Vezme horní funkci s <code>"passes": false</code>, spustí <code>init.sh</code> a projede smoke test.',
      'h.4': 'Jedna relace, jedna funkce. Evaluator pustí E2E: prošlo. <code>passes</code> se změní na <code>true</code>, následuje commit a záznam do progress.',
      'h.5': '<b>Relace 2.</b> Evaluator je naladěný na skepsi a najde bug: funkce neprojde. <code>passes</code> zůstává <code>false</code>, do progress se zapíše, co je rozbité.',
      'h.6': '<b>Relace 3</b> přečte progress, vidí selhání a opraví ho. Smoke test před novou prací zachytí, co rozbila minulá relace.',
      'h.7': 'A tak dál: okna jsou jednorázová, ale pokrok se hromadí. Relací je tolik, kolik je potřeba.',
      'h.done': 'Pro srovnání z článku o harnessu se samostatným evaluatorem: plný harness — 6 hodin a $200 a všechno funguje.',
      's.1': '<b>Sólo.</b> Jeden agent, jedna relace, bez seznamu funkcí a bez samostatného evaluatoru.',
      's.2': 'Snaží se udělat všechno najednou. Okno se rychle plní kódem, logy a pokusy.',
      's.3': '<b>Context anxiety:</b> okno je skoro plné a agent začne práci ukončovat.',
      's.4': 'Ohlásí „hotovo“ a sám označí funkce za hotové, bez E2E kontroly.',
      's.5': 'Kontrola zvenku: klíčová funkce je rozbitá.',
      's.done': 'Pro srovnání ze stejného článku: sólo — 20 minut a $9, ale klíčová funkce je rozbitá.',
      'v.harness': '6 h · $200 · funguje', 'v.solo': '20 min · $9 · klíčová funkce rozbitá',
    },
  };
  const t = A.makeT(T);

  const W = 900, H = 360;
  const SX = 150, SW = 112, SG = 12;          // session boxes
  const SY = 40, SH = 112;                     // session lane
  const FY = 186, FH = 70;                     // files lane
  const CY = 300;                              // check lane
  const NF = 12;                               // features shown

  function mount(root, opts) {
    opts = opts || {};
    let mode = opts.sub === 'solo' ? 'solo' : 'harness';
    let player = null;
    const svg = V.svg(W, H);
    const stage = h('div', { class: 'lab-stage' }, svg);
    const seg = h('div', { class: 'seg' });
    ['harness', 'solo'].forEach((k) => {
      const b = h('button', { type: 'button', class: k === mode ? 'on' : '', dataset: { k } }, t(`mode.${k}`));
      b.onclick = () => { mode = k; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.k === k)); if (opts.setSub) opts.setSub(k); player.setScenario(scenario()); };
      seg.appendChild(b);
    });
    const verdict = h('div', { class: 'hn-verdict' });
    const playerHost = h('div');
    root.append(h('div', { class: 'lab-row' }, seg), stage, V.legend(['orch', 'state', 'eval', 'code']), playerHost, verdict);

    let S = null; // scene handles
    const clk = () => player.clock;

    function txt(x, y, str, cls, extra) { return s('text', Object.assign({ x, y, class: cls || '' }, extra || {}), str); }

    function build() {
      svg.innerHTML = '';
      S = { sessions: [], feats: [], dots: [], notes: 0 };
      const g = s('g');
      svg.appendChild(g);
      // lane labels
      [[SY + 6, 'lane.sessions'], [FY + 6, 'lane.state'], [CY - 6, 'lane.check']].forEach(([y, k]) => g.appendChild(txt(18, y, t(k).toUpperCase(), 't-mono hn-lane')));
      g.appendChild(s('line', { x1: 18, x2: W - 18, y1: FY - 18, y2: FY - 18, class: 'hn-sep' }));
      g.appendChild(s('line', { x1: 18, x2: W - 18, y1: CY - 26, y2: CY - 26, class: 'hn-sep' }));
      S.g = g;
      const solo = mode === 'solo';

      // files lane
      if (solo) {
        g.appendChild(txt(SX, FY + 30, t('noState'), 'hn-muted'));
      } else {
        const prog = s('g', { class: 'hn-file role-state hid', transform: `translate(${SX},${FY})` },
          s('rect', { width: 170, height: FH, rx: 10, class: 'hn-box' }),
          txt(12, 22, t('progress'), 't-mono hn-fname'),
          S.notesEl = txt(12, 48, t.n('notes', 0), 'hn-small'));
        const fl = s('g', { class: 'hn-file role-state hid', transform: `translate(${SX + 190},${FY})` },
          s('rect', { width: 250, height: FH, rx: 10, class: 'hn-box' }),
          txt(12, 22, t('features'), 't-mono hn-fname'));
        for (let i = 0; i < NF; i++) {
          const c = s('rect', { x: 12 + i * 19.4, y: 36, width: 15, height: 18, rx: 3, class: 'hn-feat' });
          fl.appendChild(c); S.feats.push(c);
        }
        const git = s('g', { class: 'hn-file role-code hid', transform: `translate(${SX + 460},${FY})` },
          s('rect', { width: 220, height: FH, rx: 10, class: 'hn-box' }),
          txt(12, 22, t('git'), 't-mono hn-fname'));
        S.gitG = git;
        g.append(prog, fl, git);
        S.files = [prog, fl, git];
        S.anchors = { progress: [SX + 85, FY], features: [SX + 315, FY], git: [SX + 570, FY] };
      }

      if (solo) {
        // one long session + app features drawn inside it
        const w = 520;
        const box = sessionBox(0, SX, w, t('soloSession'), false);
        const fl = s('g', { transform: 'translate(14,62)' }, txt(0, -8, t('appFeatures'), 'hn-small'));
        for (let i = 0; i < NF; i++) { const c = s('rect', { x: i * 19.4, y: 0, width: 15, height: 18, rx: 3, class: 'hn-feat' }); fl.appendChild(c); S.feats.push(c); }
        box.g.appendChild(fl);
        g.appendChild(txt(SX, CY + 12, t('noEvaluator'), 'hn-muted'));
      } else {
        for (let i = 0; i < 6; i++) sessionBox(i, SX + i * (SW + SG), SW, i === 0 ? t('initializer') : t('session', { n: i }), i > 0);
        S.evalG = s('g', { class: 'role-eval' }, s('circle', { cx: 70, cy: CY + 8, r: 12, class: 'hn-eval' }), txt(70, CY + 12, 'E', 'hn-eval-g'), txt(70, CY + 36, t('evaluator'), 'hn-small', { 'text-anchor': 'middle' }));
        g.appendChild(S.evalG);
      }
    }

    function sessionBox(i, x, w, title, checklist) {
      const g = s('g', { class: 'hn-session role-orch hid', transform: `translate(${x},${SY})` });
      const frame = s('rect', { width: w, height: SH, rx: 10, class: 'hn-box' });
      const barX = w - 20, barH = SH - 34;
      const ctxFrame = s('rect', { x: barX, y: 24, width: 12, height: barH, rx: 4, class: 'hn-ctx' });
      const ctxFill = s('rect', { x: barX + 2, y: 24 + barH - 2, width: 8, height: 0, rx: 3, class: 'hn-ctx-fill' });
      g.append(frame, txt(10, 17, title, 't-mono hn-stitle'), ctxFrame, ctxFill, txt(w - 5, SH - 4, t('ctx'), 'hn-tiny', { 'text-anchor': 'end' }));
      const checks = [];
      if (checklist) {
        ['orient', 'pick', 'init', 'smoke'].forEach((k, j) => {
          const c = s('g', { class: 'hn-check', transform: `translate(10,${34 + j * 17})` }, s('circle', { cx: 5, cy: -4, r: 4.5 }), txt(14, 0, t(`ck.${k}`), 'hn-tiny'));
          g.appendChild(c); checks.push(c);
        });
      }
      const res = s('g', { class: 'hn-res hid', transform: `translate(${w / 2},${CY + 8 - SY})` });
      g.appendChild(res);
      S.g.appendChild(g);
      const o = { g, x, w, barH, ctxFill, checks, res, level: 0 };
      S.sessions[i] = o;
      return o;
    }

    const fillTo = (sess, lvl, dur) => {
      const from = sess.level;
      sess.level = lvl;
      return clk().tween(dur || 700, (e) => {
        const v = from + (lvl - from) * e;
        const hh = Math.max(0, v * (sess.barH - 4));
        sess.ctxFill.setAttribute('height', hh);
        sess.ctxFill.setAttribute('y', 24 + sess.barH - 2 - hh);
        sess.ctxFill.classList.toggle('hot', v > 0.8);
      });
    };
    const show = (el, on) => el.classList.toggle('hid', on === false);
    function dot(from, to, role, dur) {
      const c = s('circle', { r: 5, class: `vz-pt role-${role}`, cx: from[0], cy: from[1] });
      svg.appendChild(c);
      return clk().tween(dur || 700, (e) => {
        c.setAttribute('cx', from[0] + (to[0] - from[0]) * e);
        c.setAttribute('cy', from[1] + (to[1] - from[1]) * e);
      }).then(() => c.remove(), (err) => { c.remove(); throw err; });
    }
    const sessAnchor = (sess) => [sess.x + sess.w / 2, SY + SH];
    function note(n) { S.notes += n; S.notesEl.textContent = t.n('notes', S.notes); }
    function commit(r) {
      const i = S.dots.length;
      const d = s('circle', { cx: 20 + i * 24, cy: 48, r: 6, class: 'hn-commit' });
      if (i) S.gitG.insertBefore(s('line', { x1: 20 + (i - 1) * 24 + 6, x2: 20 + i * 24 - 6, y1: 48, y2: 48, class: 'hn-commit-l' }), S.gitG.lastChild.nextSibling);
      S.gitG.appendChild(d); S.dots.push(d);
      r.count('commits');
    }
    function result(sess, ok, label) {
      sess.res.innerHTML = '';
      sess.res.append(s('circle', { r: 11, class: ok ? 'hn-ok' : 'hn-bad' }), txt(0, 4, ok ? '✓' : '✕', 'hn-res-g'));
      if (label) sess.res.appendChild(txt(0, 28, label, 't-mono hn-tiny hn-buglbl'));
      show(sess.res, true);
    }
    async function ritual(r, sess, featIdx) {
      for (let j = 0; j < 4; j++) {
        if (j === 0) await r.all(['progress', 'git'].map((k) => dot(S.anchors[k], sessAnchor(sess), 'state', 600)));
        if (j === 1) { await dot(S.anchors.features, sessAnchor(sess), 'state', 500); S.feats[featIdx].classList.add('cur'); }
        sess.checks[j].classList.add('on');
        await fillTo(sess, 0.12 + j * 0.06, 250);
      }
    }
    async function closeSession(sess) {
      await r0.wait(200);
      sess.g.classList.add('gone');
      await fillTo(sess, 0, 500);
    }
    let r0 = null;

    function scenario() {
      const solo = mode === 'solo';
      return {
        steps: solo ? 5 : 7,
        counters: [{ id: 'sessions', label: t('cnt.sessions'), role: 'orch' }, { id: 'commits', label: t('cnt.commits'), role: 'code' }, { id: 'passed', label: t('cnt.passed'), role: 'ok' }],
        done: t(solo ? 's.done' : 'h.done'),
        idle: undefined,
        reset() { verdict.innerHTML = ''; verdict.className = 'hn-verdict'; build(); },
        async run(r) {
          r0 = r;
          if (solo) return runSolo(r);
          return runHarness(r);
        },
      };
    }

    async function runHarness(r) {
      const ss = S.sessions;
      await r.step(t('h.1'));
      show(ss[0].g); r.count('sessions');
      await fillTo(ss[0], 0.4, 900);
      for (const f of S.files) { show(f); await r.all([dot(sessAnchor(ss[0]), [f === S.files[0] ? S.anchors.progress[0] : f === S.files[1] ? S.anchors.features[0] : S.anchors.git[0], FY], 'orch', 500)]); }
      note(1); commit(r);
      await r.wait(300);
      await r.step(t('h.2'));
      await closeSession(ss[0]);

      await r.step(t('h.3'));
      show(ss[1].g); r.count('sessions');
      await ritual(r, ss[1], 0);
      await r.step(t('h.4'));
      await fillTo(ss[1], 0.62, 900);
      show(S.evalG);
      S.evalG.classList.add('on');
      await dot(sessAnchor(ss[1]), [70, CY - 4], 'orch', 600);
      result(ss[1], true);
      S.feats[0].classList.remove('cur'); S.feats[0].classList.add('pass'); r.count('passed');
      await r.all([dot(sessAnchor(ss[1]), S.anchors.features, 'orch', 500), dot(sessAnchor(ss[1]), S.anchors.git, 'orch', 500), dot(sessAnchor(ss[1]), S.anchors.progress, 'orch', 500)]);
      note(1); commit(r);
      await closeSession(ss[1]);

      await r.step(t('h.5'));
      show(ss[2].g); r.count('sessions');
      await ritual(r, ss[2], 1);
      await fillTo(ss[2], 0.66, 800);
      await dot(sessAnchor(ss[2]), [70, CY - 4], 'orch', 600);
      result(ss[2], false, t('bug'));
      S.feats[1].classList.remove('cur'); S.feats[1].classList.add('fail');
      await dot(sessAnchor(ss[2]), S.anchors.progress, 'orch', 500);
      note(1);
      await closeSession(ss[2]);

      await r.step(t('h.6'));
      show(ss[3].g); r.count('sessions');
      await ritual(r, ss[3], 1);
      await fillTo(ss[3], 0.6, 800);
      await dot(sessAnchor(ss[3]), [70, CY - 4], 'orch', 600);
      result(ss[3], true);
      S.feats[1].classList.remove('cur', 'fail'); S.feats[1].classList.add('pass'); r.count('passed');
      await r.all([dot(sessAnchor(ss[3]), S.anchors.git, 'orch', 500), dot(sessAnchor(ss[3]), S.anchors.progress, 'orch', 500)]);
      note(1); commit(r);
      await closeSession(ss[3]);

      await r.step(t('h.7'));
      for (const [k, f] of [[4, 2], [5, 3]]) {
        show(ss[k].g); r.count('sessions');
        await ritual(r, ss[k], f);
        await fillTo(ss[k], 0.58, 500);
        await dot(sessAnchor(ss[k]), [70, CY - 4], 'orch', 400);
        result(ss[k], true);
        S.feats[f].classList.remove('cur'); S.feats[f].classList.add('pass'); r.count('passed');
        await dot(sessAnchor(ss[k]), S.anchors.git, 'orch', 400);
        note(1); commit(r);
        await closeSession(ss[k]);
      }
      verdict.className = 'hn-verdict ok';
      verdict.append(h('b', null, t('v.harness')));
    }

    async function runSolo(r) {
      const sess = S.sessions[0];
      await r.step(t('s.1'));
      show(sess.g); r.count('sessions');
      await fillTo(sess, 0.15, 600);
      await r.step(t('s.2'));
      for (let i = 0; i < 8; i++) { S.feats[i].classList.add('cur'); await fillTo(sess, 0.15 + (i + 1) * 0.085, 260); }
      await r.step(t('s.3'));
      sess.g.classList.add('anxious');
      await fillTo(sess, 0.96, 900);
      await r.step(t('s.4'));
      for (let i = 0; i < 8; i++) { S.feats[i].classList.remove('cur'); S.feats[i].classList.add('claimed'); }
      sess.g.appendChild(txt(sess.w / 2 - 20, 22, t('declared'), 't-mono hn-stitle'));
      await r.wait(500);
      await r.step(t('s.5'));
      S.feats[2].classList.remove('claimed'); S.feats[2].classList.add('fail');
      await r.wait(400);
      verdict.className = 'hn-verdict bad';
      verdict.append(h('b', null, t('v.solo')));
    }

    player = V.player(playerHost, Object.assign(scenario(), { observe: stage }));
    return { destroy: () => player.destroy() };
  }

  A.addLab({ id: 'harness', T, icon: '⧖', chapter: 'longrun', mount });
})();
