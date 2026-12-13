/* Lab: agent team mechanics — task list (claim under lock, dependencies, statuses), mailbox, TaskCompleted hook.
   Every mechanism is from the Claude Code agent teams docs (chapter 7: architecture, tasks, gates). The scenario is illustrative. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;
  const V = A.viz;

  const W = 920, H = 462;
  const COLS = [300, 540, 782]; // pending · in progress · completed (card centres)
  const ROW0 = 86, ROWH = 44, CARD_W = 206, CARD_H = 30;
  const GATE_X = 660;
  const TEAM = [{ id: 'A', x: 330 }, { id: 'B', x: 560 }, { id: 'C', x: 790 }];
  const TEAM_Y = 394;

  const T = {
    ru: {
      title: 'Task list и mailbox вживую',
      blurb: 'Как teammates забирают задачи, спорят через mailbox и закрывают работу: блокировка, зависимости, хук TaskCompleted и забытый статус.',
      desc: 'Команда разбирает баг по шаблону промпта из доков. Задачи в task list идут слева направо, замок — незакрытые зависимости. Ручками включи или выключи хук <code>TaskCompleted</code> и забытый статус.',
      task: 'Задача: «приложение закрывается после первого сообщения». Три teammates проверяют три гипотезы и спорят между собой. Сценарий условный, механика — из доков.',
      'k.hook': 'Хук TaskCompleted', 'k.forget': 'Teammate забывает отметить задачу',
      on: 'вкл', off: 'выкл', yes: 'да', no: 'нет',
      lead: 'Лид', mate: 'teammate {id}',
      'col.pending': 'ждёт', 'col.progress': 'в работе', 'col.done': 'готово',
      'task.0': '#1 таймаут соединения', 'task.1': '#2 падает воркер', 'task.2': '#3 ошибка разбора', 'task.3': '#4 фикс и тест', 'task.4': '#5 отчёт',
      'p.locked': 'занято', 'p.log': '✉ воркер жив', 'p.agree': '✉ согласен', 'p.bcast': '✉ всем: таймаут?', 'p.idle': 'idle: закончил', 'p.mark': '✉ отметь #2', 'p.claim': 'claim', 'p.report': '✉ отчёт', 'p.tests': '✗ тесты',
      'cnt.msg': 'письма в mailbox', 'cnt.done': 'задач закрыто',
      idle: 'Нажми ▶: команда разберёт баг',
      's.create': 'Лид раскладывает пять задач в общий <b>task list</b>. #4 ждёт #1–3, #5 ждёт #4: задачу с незакрытыми зависимостями взять нельзя.',
      's.claim': 'A и B одновременно хватают #1. Захват идёт под <b>блокировкой файла</b>: задача достаётся A, B получает отказ и берёт свободную #2. C берёт #3.',
      's.talk': 'Спор через <b>mailbox</b>. A пишет B напрямую: «в логе воркер жив до самого обрыва». B отвечает: «согласен, моя гипотеза отпадает». Лид в переписке не участвует.',
      's.broadcast': 'A пишет всем teammates сразу. Рассылка — это <b>отдельное письмо каждому</b>, поэтому с размером команды она дорожает.',
      's.close': 'A закрывает #1: таймаут подтвердился. C закрывает #3: гипотеза не подтвердилась. Статус сразу виден всем в task list, писать никому не нужно.',
      's.mark': 'B закрывает #2. Все три гипотезы закрыты, и #4 <b>разблокируется сама</b>.',
      's.forget': 'B закончил работу, но <b>не отметил #2 выполненной</b>. Для task list она ещё в работе, и #4 ждёт. B уходит в idle, и лиду само приходит уведомление.',
      's.nudge': 'Лид видит, что статус отстаёт, и пишет B: «отметь #2». B отмечает, и #4 разблокируется сама.',
      's.selfclaim': 'A свободен и <b>сам забирает</b> следующую незаблокированную задачу — #4.',
      's.hookFail': 'A пытается закрыть #4. Хук <code>TaskCompleted</code> гоняет тесты, они красные: <b>exit code 2</b>. Закрытие отменено, A получает фидбек.',
      's.hookPass': 'A дочинивает фикс. Тесты зелёные, хук пропускает, #4 закрыта, и #5 разблокируется.',
      's.noHook': 'A закрывает #4. Тесты красные, но <b>проверить некому</b>: «готово» решила модель. #5 разблокируется.',
      's.report': 'C забирает #5 и пишет отчёт. Лид собирает итог из task list и писем.',
      's.reportBad': 'C забирает #5 и пишет отчёт. Лид собирает итог, и фикс в нём числится готовым, хотя тесты красные.',
      'v.hook.on': '<b>Хук не дал закрыть фикс на красных тестах.</b> Он срабатывает при каждом закрытии задачи, и критерий «готово» проверяет код, а не модель.',
      'v.hook.off': '<b>Без хука «готово» решила модель.</b> Фикс закрыт на красных тестах, и цепочка пошла дальше. Гарантирует критерий только гейт в коде: <code>TaskCompleted</code> с exit code 2.',
      'v.forget.on': '<b>Один неотмеченный статус остановил цепочку.</b> Работа над #2 была сделана, но #4 стояла, пока лид не подтолкнул. В доках это известная проблема: проверяй статусы и подталкивай.',
      'v.forget.off': '<b>Статусы отмечены вовремя</b>, и зависимые задачи разблокировались сами, без участия лида.',
    },
    en: {
      title: 'Task list and mailbox, live',
      blurb: 'How teammates claim tasks, argue over the mailbox and close work: locking, dependencies, the TaskCompleted hook and a forgotten status.',
      desc: 'The team works a bug from a prompt template in the docs. Tasks move left to right through the task list; a lock means open dependencies. Use the knobs to turn the <code>TaskCompleted</code> hook and the forgotten status on or off.',
      task: 'Task: “the app exits after one message.” Three teammates test three hypotheses and argue with each other. The scenario is illustrative; the mechanics are from the docs.',
      'k.hook': 'TaskCompleted hook', 'k.forget': 'Teammate forgets to mark a task',
      on: 'on', off: 'off', yes: 'yes', no: 'no',
      lead: 'Lead', mate: 'teammate {id}',
      'col.pending': 'pending', 'col.progress': 'in progress', 'col.done': 'completed',
      'task.0': '#1 connection timeout', 'task.1': '#2 worker crashes', 'task.2': '#3 parse error', 'task.3': '#4 fix and test', 'task.4': '#5 report',
      'p.locked': 'taken', 'p.log': '✉ worker alive', 'p.agree': '✉ agreed', 'p.bcast': '✉ all: timeout?', 'p.idle': 'idle: done', 'p.mark': '✉ mark #2', 'p.claim': 'claim', 'p.report': '✉ report', 'p.tests': '✗ tests',
      'cnt.msg': 'mailbox messages', 'cnt.done': 'tasks closed',
      idle: 'Press ▶ and the team works the bug',
      's.create': 'The lead puts five tasks in the shared <b>task list</b>. #4 waits for #1–3, #5 waits for #4: a task with open dependencies can’t be claimed.',
      's.claim': 'A and B grab #1 at the same time. Claiming happens under a <b>file lock</b>: A gets the task, B is turned away and takes the free #2. C takes #3.',
      's.talk': 'An argument over the <b>mailbox</b>. A messages B directly: “the log shows the worker alive right up to the drop.” B replies: “agreed, my hypothesis is out.” The lead isn’t part of it.',
      's.broadcast': 'A messages all teammates at once. A broadcast is <b>a separate message to each</b>, so it costs more as the team grows.',
      's.close': 'A closes #1: the timeout is confirmed. C closes #3: the hypothesis didn’t hold. The status is visible to everyone in the task list right away; no one needs to send a message.',
      's.mark': 'B closes #2. All three hypotheses are closed, and #4 <b>unblocks on its own</b>.',
      's.forget': 'B finished the work but <b>didn’t mark #2 as completed</b>. For the task list it is still in progress, so #4 waits. B goes idle, and the lead gets a notification automatically.',
      's.nudge': 'The lead sees the status lagging and messages B: “mark #2.” B marks it, and #4 unblocks on its own.',
      's.selfclaim': 'A is free and <b>claims</b> the next unblocked task on its own — #4.',
      's.hookFail': 'A tries to close #4. The <code>TaskCompleted</code> hook runs the tests, and they are red: <b>exit code 2</b>. The close is cancelled and A gets feedback.',
      's.hookPass': 'A finishes the fix. The tests are green, the hook lets it through, #4 is closed and #5 unblocks.',
      's.noHook': 'A closes #4. The tests are red, but <b>nothing checks</b>: the model decided it was done. #5 unblocks.',
      's.report': 'C claims #5 and writes the report. The lead assembles the result from the task list and the messages.',
      's.reportBad': 'C claims #5 and writes the report. The lead assembles the result, and the fix counts as done even though the tests are red.',
      'v.hook.on': '<b>The hook kept the fix from closing on red tests.</b> It fires on every task close, so the “done” criterion is checked by code, not by the model.',
      'v.hook.off': '<b>Without the hook, the model decided what “done” means.</b> The fix closed on red tests and the chain moved on. Only a gate in code guarantees the criterion: <code>TaskCompleted</code> with exit code 2.',
      'v.forget.on': '<b>One unmarked status stalled the chain.</b> The work on #2 was done, but #4 sat until the lead nudged. The docs call this out: check statuses and nudge.',
      'v.forget.off': '<b>Statuses were marked on time</b>, and dependent tasks unblocked on their own, without the lead.',
    },
    cs: {
      title: 'Task list a mailbox naživo',
      blurb: 'Jak si teammates berou úkoly, přou se přes mailbox a uzavírají práci: zámek, závislosti, hook TaskCompleted a zapomenutý stav.',
      desc: 'Team řeší bug podle šablony promptu z dokumentace. Úkoly v task listu jdou zleva doprava, zámek znamená neuzavřené závislosti. Knoflíky zapni nebo vypni hook <code>TaskCompleted</code> a zapomenutý stav.',
      task: 'Úkol: „aplikace se zavře po první zprávě“. Tři teammates ověřují tři hypotézy a přou se mezi sebou. Scénář je ilustrativní, mechanika je z dokumentace.',
      'k.hook': 'Hook TaskCompleted', 'k.forget': 'Teammate zapomene označit úkol',
      on: 'zap', off: 'vyp', yes: 'ano', no: 'ne',
      lead: 'Lead', mate: 'teammate {id}',
      'col.pending': 'čeká', 'col.progress': 'v práci', 'col.done': 'hotovo',
      'task.0': '#1 timeout spojení', 'task.1': '#2 pád workeru', 'task.2': '#3 chyba parsování', 'task.3': '#4 oprava a test', 'task.4': '#5 report',
      'p.locked': 'obsazeno', 'p.log': '✉ worker žije', 'p.agree': '✉ souhlasím', 'p.bcast': '✉ všem: timeout?', 'p.idle': 'idle: hotovo', 'p.mark': '✉ označ #2', 'p.claim': 'claim', 'p.report': '✉ report', 'p.tests': '✗ testy',
      'cnt.msg': 'zprávy v mailboxu', 'cnt.done': 'uzavřené úkoly',
      idle: 'Stiskni ▶ a team začne řešit bug',
      's.create': 'Lead dá pět úkolů do společného <b>task listu</b>. #4 čeká na #1–3, #5 čeká na #4: úkol s neuzavřenými závislostmi si vzít nejde.',
      's.claim': 'A a B sáhnou po #1 současně. Úkol se bere pod <b>zámkem souboru</b>: dostane ho A, B dostane odmítnutí a vezme si volný #2. C si vezme #3.',
      's.talk': 'Spor přes <b>mailbox</b>. A píše B napřímo: „v logu worker žije až do výpadku“. B odpovídá: „souhlasím, moje hypotéza padá“. Lead se korespondence neúčastní.',
      's.broadcast': 'A píše všem teammates najednou. Rozeslání je <b>samostatná zpráva každému</b>, takže s velikostí týmu zdražuje.',
      's.close': 'A uzavře #1: timeout se potvrdil. C uzavře #3: hypotéza se nepotvrdila. Stav hned vidí všichni v task listu, nikomu není potřeba psát.',
      's.mark': 'B uzavře #2. Všechny tři hypotézy jsou uzavřené a #4 se <b>odblokuje sám</b>.',
      's.forget': 'B práci dokončil, ale <b>#2 neoznačil jako hotový</b>. Pro task list je pořád v práci, takže #4 čeká. B přejde do idle a leadovi samo přijde upozornění.',
      's.nudge': 'Lead vidí, že stav zaostává, a píše B: „označ #2“. B ho označí a #4 se odblokuje sám.',
      's.selfclaim': 'A je volný a <b>sám si vezme</b> další neblokovaný úkol — #4.',
      's.hookFail': 'A se pokusí uzavřít #4. Hook <code>TaskCompleted</code> spustí testy a ty jsou červené: <b>exit code 2</b>. Uzavření je zrušené a A dostane feedback.',
      's.hookPass': 'A dodělá opravu. Testy jsou zelené, hook pustí uzavření, #4 je hotový a #5 se odblokuje.',
      's.noHook': 'A uzavře #4. Testy jsou červené, ale <b>nikdo to nekontroluje</b>: „hotovo“ rozhodl model. #5 se odblokuje.',
      's.report': 'C si vezme #5 a napíše report. Lead sestaví výsledek z task listu a zpráv.',
      's.reportBad': 'C si vezme #5 a napíše report. Lead sestaví výsledek a oprava v něm figuruje jako hotová, i když testy jsou červené.',
      'v.hook.on': '<b>Hook nedovolil uzavřít opravu s červenými testy.</b> Spouští se při každém uzavření úkolu, takže kritérium „hotovo“ kontroluje kód, ne model.',
      'v.hook.off': '<b>Bez hooku rozhodl o „hotovo“ model.</b> Oprava se uzavřela s červenými testy a řetězec pokračoval. Kritérium zaručí jen gate v kódu: <code>TaskCompleted</code> s exit code 2.',
      'v.forget.on': '<b>Jeden neoznačený stav zastavil celý řetězec.</b> Práce na #2 byla hotová, ale #4 stál, dokud lead nepostrčil. Dokumentace na to upozorňuje: kontroluj stavy a postrkuj.',
      'v.forget.off': '<b>Stavy byly označené včas</b> a závislé úkoly se odblokovaly samy, bez leada.',
    },
  };
  const t = A.makeT(T);
  const DEPS = { 3: '⛓ 1–3', 4: '⛓ 4' };

  function mount(root) {
    let player = null;
    const K = { hook: 'on', forget: 'on' };

    const knob = (key, opts) => {
      const seg = h('div', { class: 'seg seg-sm' });
      opts.forEach(([val, lbl]) => {
        const b = h('button', { type: 'button', class: K[key] === val ? 'on' : '' }, t(lbl));
        b.onclick = () => {
          if (K[key] === val) return;
          K[key] = val;
          seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
          drawRoles();
          player.setScenario(scenario());
        };
        seg.appendChild(b);
      });
      return h('label', { class: 'pat-knob' }, h('span', null, t(`k.${key}`)), seg);
    };
    const knobs = h('div', { class: 'pat-knobs' },
      knob('hook', [['on', 'on'], ['off', 'off']]),
      knob('forget', [['on', 'yes'], ['off', 'no']]));
    const task = h('div', { class: 'muted', style: { fontSize: '13.5px', marginBottom: '10px' } }, t('task'));
    const svg = V.svg(W, H);
    const stage = h('div', { class: 'lab-stage' }, svg);
    const roles = h('div', { style: { marginTop: '10px' } });
    function drawRoles() { roles.innerHTML = ''; roles.appendChild(V.legend(K.hook === 'on' ? ['orch', 'work', 'state', 'code'] : ['orch', 'work', 'state'])); }
    drawRoles();
    const playerHost = h('div');
    const verdict = h('div', { class: 'callout tip', style: { marginTop: '12px', display: 'none' } }, h('div', { class: 'c-body' }));
    root.append(knobs, task, stage, roles, playerHost, verdict);

    let g = null;
    const clockStub = { tween: () => Promise.resolve() };

    function build() {
      svg.innerHTML = '';
      const hookOn = K.hook === 'on';
      const nodes = [
        { id: 'lead', x: 88, y: 176, r: 24, role: 'orch', glyph: 'L', label: t('lead') },
        ...TEAM.map((m) => ({ id: m.id, x: m.x, y: TEAM_Y, r: 21, role: 'work', glyph: m.id, label: t('mate', { id: m.id }) })),
        ...[0, 1, 2, 3, 4].map((i) => ({ id: `c${i}`, x: COLS[0], y: ROW0 + i * ROWH, shape: 'box', w: CARD_W, h: CARD_H, rx: 8, role: 'state', glyph: t(`task.${i}`), glyphSize: 11.5, hidden: true })),
        { id: 'hook', x: GATE_X, y: 18, shape: 'box', w: 132, h: 24, rx: 7, role: 'code', glyph: 'TaskCompleted', glyphSize: 10.5, hidden: !hookOn },
      ];
      g = new V.Graph(svg, player ? player.clock : clockStub, { groups: [{ x: 180, y: 34, w: 724, h: 268, role: 'state', label: 'task list' }], nodes: [] });
      // column headers and separators sit between the group and the cards
      const deco = s('g', { class: 'tf-deco' });
      [['col.pending', 190], ['col.progress', 430], ['col.done', 670]].forEach(([k, x]) => deco.appendChild(s('text', { class: 'vz-tag tf-col', x: x + 8, y: 66 }, t(k))));
      deco.appendChild(s('line', { class: 'tf-sep', x1: 420, y1: 56, x2: 420, y2: 294 }));
      deco.appendChild(s('line', { class: `tf-sep${hookOn ? ' tf-gate' : ''}`, x1: GATE_X, y1: hookOn ? 30 : 56, x2: GATE_X, y2: 294 }));
      g.gGroups.appendChild(deco);
      nodes.forEach((n) => g.addNode(n));
    }

    const cardX = (i) => g.nodes.get(`c${i}`).x;
    const moveTo = (r, i, x, dur) => {
      const x0 = cardX(i), y = ROW0 + i * ROWH;
      return r.tween(dur || 650, (e) => g.move(`c${i}`, x0 + (x - x0) * e, y));
    };
    const moveCard = (r, i, col, dur) => moveTo(r, i, COLS[col], dur);

    async function claim(r, i, who) {
      await g.send(who, `c${i}`, { role: 'work', dur: 850 });
      g.badge(`c${i}`, who, 'work');
      await moveCard(r, i, 1);
      g.state(`c${i}`, 'active');
      g.state(who, 'busy');
    }
    /** Close a task: through the hook (which passes) when it is on, then into "completed". */
    async function close(r, i, who) {
      await g.send(who, `c${i}`, { role: 'work', dur: 700 });
      if (K.hook === 'on') {
        await moveTo(r, i, GATE_X - CARD_W / 2 - 2, 450);
        g.state('hook', 'active');
        await g.ping('hook', 'code');
        g.state('hook', null);
      }
      await moveCard(r, i, 2, 500);
      g.state(`c${i}`, 'done');
      r.count('done');
    }
    function unblock(i) { g.cls(`c${i}`, 'tf-blocked', false); g.badge(`c${i}`, null); return g.ping(`c${i}`, 'state'); }

    function scenario() {
      const hook = K.hook === 'on', forget = K.forget === 'on';
      return {
        steps: 9 + (hook ? 1 : 0) + (forget ? 1 : 0),
        idle: t('idle'),
        counters: [{ id: 'msg', label: t('cnt.msg'), role: 'work' }, { id: 'done', label: t('cnt.done'), role: 'state' }],
        reset() { build(); verdict.style.display = 'none'; },
        async run(r) {
          // 1. the lead fills the task list
          await r.step(t('s.create'));
          g.state('lead', 'active');
          await r.all([0, 1, 2, 3, 4].map(async (i) => {
            await r.wait(i * 150);
            await g.send('lead', `c${i}`, { role: 'orch', dur: 650 });
            g.show(`c${i}`, true);
            if (DEPS[i]) { g.cls(`c${i}`, 'tf-blocked', true); g.badge(`c${i}`, DEPS[i], 'state'); }
          }));
          g.state('lead', null);

          // 2. claim under a file lock
          await r.step(t('s.claim'));
          await r.all([g.send('A', 'c0', { role: 'work', dur: 900 }), g.send('B', 'c0', { role: 'work', dur: 980 })]);
          g.badge('c0', 'A', 'work');
          await r.all([
            moveCard(r, 0, 1).then(() => { g.state('c0', 'active'); g.state('A', 'busy'); }),
            g.send('c0', 'B', { role: 'bad', dur: 800, label: t('p.locked') }),
          ]);
          await r.all([claim(r, 1, 'B'), r.wait(200).then(() => claim(r, 2, 'C'))]);

          // 3. direct messages between teammates
          await r.step(t('s.talk'));
          await g.send('A', 'B', { role: 'work', dur: 1100, label: t('p.log'), bend: 34 });
          r.count('msg');
          await g.send('B', 'A', { role: 'work', dur: 1100, label: t('p.agree'), bend: 34 });
          r.count('msg');

          // 4. broadcast = one message per recipient
          await r.step(t('s.broadcast'));
          await r.all([
            g.send('A', 'B', { role: 'work', dur: 1100, bend: -26 }),
            g.send('A', 'C', { role: 'work', dur: 1300, label: t('p.bcast'), bend: -62 }),
          ]);
          r.count('msg', 2);

          // 5. two hypotheses closed
          await r.step(t('s.close'));
          await r.all([close(r, 0, 'A').then(() => g.state('A', null)), r.wait(350).then(() => close(r, 2, 'C')).then(() => g.state('C', null))]);

          // 6–7. #2: marked, or forgotten and nudged
          if (forget) {
            await r.step(t('s.forget'));
            g.state('B', null);
            await r.all([g.send('B', 'lead', { role: 'work', dur: 1300, label: t('p.idle') }), r.wait(400).then(() => g.ping('c3', 'bad'))]);
            await r.step(t('s.nudge'));
            g.state('lead', 'active');
            await g.send('lead', 'B', { role: 'orch', dur: 1200, label: t('p.mark') });
            r.count('msg');
            g.state('lead', null);
            await close(r, 1, 'B');
          } else {
            await r.step(t('s.mark'));
            await close(r, 1, 'B');
            g.state('B', null);
          }
          await unblock(3);

          // 8. self-claim of the next unblocked task
          await r.step(t('s.selfclaim'));
          await g.send('A', 'c3', { role: 'work', dur: 900, label: t('p.claim') });
          g.badge('c3', 'A', 'work');
          await moveCard(r, 3, 1);
          g.state('c3', 'active'); g.state('A', 'busy');

          // 9–10. the TaskCompleted gate
          if (hook) {
            await r.step(t('s.hookFail'));
            await g.send('A', 'c3', { role: 'work', dur: 700 });
            await moveTo(r, 3, GATE_X - CARD_W / 2 - 2, 450);
            g.state('hook', 'active'); g.state('c3', 'fail');
            await g.ping('hook', 'bad');
            await r.all([g.send('hook', 'A', { role: 'bad', dur: 1300, label: 'exit 2' }), moveCard(r, 3, 1, 700)]);
            g.state('hook', null); g.state('c3', 'active');
            await r.step(t('s.hookPass'));
            await r.wait(500);
            await close(r, 3, 'A');
          } else {
            await r.step(t('s.noHook'));
            await g.send('A', 'c3', { role: 'work', dur: 700 });
            await moveCard(r, 3, 2);
            g.state('c3', 'done');
            g.badge('c3', t('p.tests'), 'bad');
            r.count('done');
          }
          g.state('A', null);
          await unblock(4);

          // 11. report and synthesis
          await r.step(t(hook ? 's.report' : 's.reportBad'));
          await claim(r, 4, 'C');
          await r.wait(500);
          await close(r, 4, 'C');
          g.state('C', null);
          await g.send('C', 'lead', { role: 'work', dur: 1200, label: t('p.report') });
          r.count('msg');
          g.state('lead', 'active');

          verdict.firstChild.innerHTML = `<p>${t(`v.hook.${K.hook}`)}</p><p>${t(`v.forget.${K.forget}`)}</p>`;
          verdict.style.display = '';
        },
      };
    }

    player = V.player(playerHost, Object.assign(scenario(), { observe: stage }));
    return { destroy: () => player.destroy() };
  }

  A.addLab({
    id: 'teamflow',
    T,
    icon: '☷',
    chapter: 'teams',
    mount,
  });
})();
