/* Lab: context window — one agent vs subagents vs forks. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;
  const V = A.viz;

  const W = 920, H = 450;
  const BAR_Y = 112, BAR_H = 270, CAP = 200;
  const SC = (BAR_H - 6) / CAP;
  const MODULES = [
    { id: 'auth', name: 'auth/', k: 34, y: 130 },
    { id: 'billing', name: 'billing/', k: 41, y: 235 },
    { id: 'api', name: 'api/', k: 30, y: 340 },
  ];
  const BASE = { sys: 18, conv: 30, task: 2, subSys: 14, sum: 2, answer: 3 };

  const T = {
    ru: {
      title: 'Контекстное окно вживую',
      blurb: 'Одна задача четырьмя способами: один агент, субагенты, fork, agent team. Видно, куда оседает контекст и сколько это стоит.',
      desc: 'Одна и та же задача четырьмя способами. Следи за полосками: это окна контекста. Переключай режимы и сравни, что остаётся у главного и сколько уходит всего.',
      'mode.single': 'Один агент', 'mode.subagents': 'Субагенты', 'mode.fork': 'Fork', 'mode.teams': 'Agent team',
      'verdict.teams': '<b>Окно лида такое же чистое, как с субагентами, но для этой задачи команда избыточна.</b> Каждый teammate — полноценная сессия со своим системным промптом, CLAUDE.md, MCP и skills, и его окно живёт после ответа. Это окупается, когда участникам нужно говорить друг с другом и продолжать работу. Здесь игрушечная задача, а в реальной работе teammates делают много ходов: по докам команда тратит около 7x токенов от обычной сессии, когда teammates в plan mode.',
      lead: 'Лид', alive: 'живёт', tasks: 'задачи', claim: 'claim', msg: 'сообщение', spawnPrompt: 'спавн-промпт',
      's.taskTeam': 'Лид — твоя сессия — получает задачу. В окне уже лежат системный промпт и история разговора.',
      's.spawnTeam': 'Лид поднимает команду из трёх <b>teammates</b>. Каждый — отдельная сессия Claude Code: сам грузит системный промпт, CLAUDE.md, MCP и skills, плюс спавн-промпт лида. Историю разговора лида он не видит.',
      's.claim': 'Лид кладёт три задачи в общий <b>task list</b>. Каждый teammate сам забирает свою.',
      's.parallelTeam': 'Все трое читают свои модули <b>параллельно</b>. Сырой код оседает в их окнах, а не в окне лида.',
      's.peer': 'Teammate 1 замечает, что billing проверяет токен функцией из auth, и <b>пишет teammate 2 напрямую</b>, мимо лида. У субагентов такой линии нет.',
      's.report': 'Каждый teammate отчитывается лиду сообщением в mailbox, около 2k. В окно лида попадают только сообщения.',
      's.keep': 'Окна teammates <b>не выбрасываются</b>: команда живёт, пока лид её не распустит. Следующую задачу можно дать тому, у кого нужный код уже в окне.',
      's.finalTeam': 'Лид отвечает по трём сообщениям. Его окно почти не выросло, а три сессии так и держат по 50–60k.',
      'verdict.single': '<b>Окно главного забито сырыми файлами почти на 80 %.</b> Всё прочитанное лежит там до конца сессии или до компакта, и дальше в этой сессии работать тяжело. Зато дешевле всего по общему объёму и ничего не нужно объяснять.',
      'verdict.subagents': '<b>Главный вырос на 9k вместо 105k.</b> Сырые файлы остались в одноразовых окнах субагентов, наверх пришли только сводки, а чтение шло параллельно. Цена: общий объём больше, а бриф должен быть самодостаточным, потому что субагент не видел разговор.',
      'verdict.fork': '<b>Окно главного такое же чистое, но бриф почти не нужен:</b> каждый fork стартует с копией разговора. Сырой объём самый большой, но 150k из него — общий префикс, который читается из prompt cache, а это заметно дешевле.',
      task: 'Задача: «найди, где в модулях auth, billing и api проверяется токен». Числа условные, в тысячах токенов.',
      'm.main': 'Окно главного', 'm.total': 'Всего во всех окнах', 'm.cache': 'Из них из кэша',
      'm.mainNote': '{pct} % из {cap}k', 'm.totalNote': 'сумма пиков всех окон', 'm.cacheNote': 'общий префикс, дешевле',
      'seg.sys': 'системный промпт, CLAUDE.md, tools', 'seg.conv': 'история разговора', 'seg.task': 'задача, бриф', 'seg.raw': 'сырые файлы', 'seg.sum': 'сводки, сообщения, ответ', 'seg.cache': 'копия разговора из кэша',
      main: 'Главный', discarded: 'выброшено', copy: 'копия', brief: 'бриф', summary: 'сводка',
      idle: 'Нажми ▶: прогон задачи в выбранном режиме',
      's.task': 'Главный получает задачу. В окне уже лежат системный промпт и история разговора.',
      's.read0': 'Главный сам читает <b>{name}</b> целиком: {k}k сырого кода прямо в его окно.',
      's.readN': 'Читает <b>{name}</b>: ещё {k}k. Чтение идёт по очереди.',
      's.answerSingle': 'Отвечает. Окно заполнено почти на 80 %, и сырые файлы будут мешать каждому следующему ходу.',
      's.spawnFork': 'Главный делает три <b>fork</b>. Каждый получает копию всего разговора: общий префикс приходит из prompt cache.',
      's.spawnSub': 'Главный запускает три <b>субагента</b>. Каждый стартует с чистым окном: свой системный промпт и бриф. Разговор они не видят.',
      's.parallel': 'Все трое читают свои модули <b>параллельно</b>. Сырой код оседает в их окнах, а не в окне главного.',
      's.summaries': 'Каждый возвращает короткую сводку, около 2k. В окно главного попадают только сводки.',
      's.dropFork': 'Окна fork выбрасываются вместе со всем прочитанным.',
      's.dropSub': 'Окна субагентов выбрасываются вместе со всем прочитанным: это одноразовый контекст.',
      's.final': 'Главный отвечает по трём сводкам. Его окно почти не выросло.',
      'cmp.title': 'Сравнение прогонов', 'cmp.main': 'окно главного', 'cmp.total': 'всего',
    },
    en: {
      title: 'Context window, live',
      blurb: 'One task, four ways: a single agent, subagents, fork, agent team. See where context settles and what it costs.',
      desc: 'The same task done four ways. Watch the bars: they are context windows. Switch modes and compare what stays with main and how much goes out in total.',
      'mode.single': 'Single agent', 'mode.subagents': 'Subagents', 'mode.fork': 'Fork', 'mode.teams': 'Agent team',
      'verdict.teams': '<b>The lead’s window is as clean as with subagents, but for this task a team is overkill.</b> Each teammate is a full session with its own system prompt, CLAUDE.md, MCP and skills, and its window lives on after the answer. That pays off when members need to talk to each other and keep working. This is a toy task; in real work teammates take many turns: per the docs, a team uses about 7x the tokens of a standard session when teammates run in plan mode.',
      lead: 'Lead', alive: 'alive', tasks: 'tasks', claim: 'claim', msg: 'message', spawnPrompt: 'spawn prompt',
      's.taskTeam': 'The lead, your session, gets the task. Its window already holds the system prompt and the conversation history.',
      's.spawnTeam': 'The lead spawns a team of three <b>teammates</b>. Each is a separate Claude Code session: it loads the system prompt, CLAUDE.md, MCP and skills itself, plus the lead’s spawn prompt. It does not see the lead’s conversation history.',
      's.claim': 'The lead puts three tasks in the shared <b>task list</b>. Each teammate claims its own.',
      's.parallelTeam': 'All three read their modules <b>in parallel</b>. Raw code settles in their windows, not in the lead’s.',
      's.peer': 'Teammate 1 notices that billing checks the token with a function from auth and <b>messages teammate 2 directly</b>, bypassing the lead. Subagents have no such line.',
      's.report': 'Each teammate reports to the lead with a mailbox message, about 2k. Only the messages reach the lead’s window.',
      's.keep': 'The teammate windows are <b>not thrown away</b>: the team lives until the lead cleans it up. The next task can go to whoever already has the right code in their window.',
      's.finalTeam': 'The lead answers from three messages. Its window barely grew, while three sessions still hold 50–60k each.',
      'verdict.single': '<b>The main window is almost 80% full of raw files.</b> Everything it read stays there until the session ends or compaction kicks in, and the rest of the session gets heavy. On the upside, it is the cheapest in total volume and nothing needs explaining.',
      'verdict.subagents': '<b>Main grew by 9k instead of 105k.</b> The raw files stayed in the subagents’ throwaway windows, only summaries came back up, and the reading ran in parallel. The price: more total volume, and the brief has to be self-contained because the subagent never saw the conversation.',
      'verdict.fork': '<b>The main window is just as clean, but almost no brief is needed:</b> each fork starts with a copy of the conversation. Raw volume is the largest, but 150k of it is a shared prefix read from the prompt cache, which is noticeably cheaper.',
      task: 'Task: “find where the auth, billing and api modules check the token.” Numbers are illustrative, in thousands of tokens.',
      'm.main': 'Main window', 'm.total': 'Total across all windows', 'm.cache': 'Of that, from cache',
      'm.mainNote': '{pct}% of {cap}k', 'm.totalNote': 'sum of all window peaks', 'm.cacheNote': 'shared prefix, cheaper',
      'seg.sys': 'system prompt, CLAUDE.md, tools', 'seg.conv': 'conversation history', 'seg.task': 'task, brief', 'seg.raw': 'raw files', 'seg.sum': 'summaries, messages, answer', 'seg.cache': 'conversation copy from cache',
      main: 'Main', discarded: 'discarded', copy: 'copy', brief: 'brief', summary: 'summary',
      idle: 'Press ▶ to run the task in the selected mode',
      's.task': 'Main gets the task. Its window already holds the system prompt and the conversation history.',
      's.read0': 'Main reads <b>{name}</b> in full itself: {k}k of raw code straight into its window.',
      's.readN': 'Reads <b>{name}</b>: another {k}k. Reading goes one module at a time.',
      's.answerSingle': 'Answers. The window is almost 80% full, and the raw files will get in the way of every next turn.',
      's.spawnFork': 'Main makes three <b>forks</b>. Each gets a copy of the whole conversation: the shared prefix comes from the prompt cache.',
      's.spawnSub': 'Main launches three <b>subagents</b>. Each starts with a clean window: its own system prompt and a brief. They don’t see the conversation.',
      's.parallel': 'All three read their modules <b>in parallel</b>. Raw code settles in their windows, not in main’s.',
      's.summaries': 'Each returns a short summary, about 2k. Only the summaries reach main’s window.',
      's.dropFork': 'The fork windows are thrown away along with everything they read.',
      's.dropSub': 'The subagent windows are thrown away along with everything they read: this context is disposable.',
      's.final': 'Main answers from three summaries. Its window barely grew.',
      'cmp.title': 'Comparing runs', 'cmp.main': 'main window', 'cmp.total': 'total',
    },
    cs: {
      title: 'Context window naživo',
      blurb: 'Jeden úkol čtyřmi způsoby: jeden agent, subagenti, fork, agent team. Je vidět, kde se usazuje kontext a kolik to stojí.',
      desc: 'Stejný úkol čtyřmi způsoby. Sleduj pruhy: to jsou okna kontextu. Přepínej režimy a porovnej, co zůstane main agentovi a kolik se spotřebuje celkem.',
      'mode.single': 'Jeden agent', 'mode.subagents': 'Subagenti', 'mode.fork': 'Fork', 'mode.teams': 'Agent team',
      'verdict.teams': '<b>Okno leada je stejně čisté jako se subagenty, ale pro tenhle úkol je team zbytečně velký.</b> Každý teammate je plnohodnotná relace s vlastním systémovým promptem, CLAUDE.md, MCP a skills a jeho okno žije i po odpovědi. Vyplatí se to, když spolu členové potřebují mluvit a pokračovat v práci. Tady jde o hračkový úkol, ve skutečné práci dělají teammates mnoho turnů: podle dokumentace team spotřebuje zhruba 7x tokenů oproti běžné relaci, když jsou teammates v plan mode.',
      lead: 'Lead', alive: 'žije', tasks: 'úkoly', claim: 'claim', msg: 'zpráva', spawnPrompt: 'spawn prompt',
      's.taskTeam': 'Lead, tedy tvoje relace, dostane úkol. V okně už leží systémový prompt a historie konverzace.',
      's.spawnTeam': 'Lead spustí team ze tří <b>teammates</b>. Každý je samostatná relace Claude Code: sám si načte systémový prompt, CLAUDE.md, MCP a skills a k tomu spawn prompt leada. Historii konverzace leada nevidí.',
      's.claim': 'Lead dá tři úkoly do společného <b>task listu</b>. Každý teammate si sám vezme svůj.',
      's.parallelTeam': 'Všichni tři čtou své moduly <b>paralelně</b>. Surový kód se usazuje v jejich oknech, ne v okně leada.',
      's.peer': 'Teammate 1 si všimne, že billing kontroluje token funkcí z auth, a <b>napíše teammate 2 napřímo</b>, mimo leada. Subagenti takovou linku nemají.',
      's.report': 'Každý teammate se leadovi ohlásí zprávou do mailboxu, zhruba 2k. Do okna leada se dostanou jen zprávy.',
      's.keep': 'Okna teammates se <b>nezahazují</b>: team žije, dokud ho lead nerozpustí. Další úkol může dostat ten, kdo už má potřebný kód v okně.',
      's.finalTeam': 'Lead odpoví podle tří zpráv. Jeho okno skoro nenarostlo a tři relace dál drží každá 50–60k.',
      'verdict.single': '<b>Okno main agenta je skoro z 80 % zaplněné surovými soubory.</b> Všechno přečtené tam zůstane do konce relace nebo do compaction a další práce v relaci je těžkopádná. Zato je to celkově nejlevnější a nic není třeba vysvětlovat.',
      'verdict.subagents': '<b>Main agent narostl o 9k místo 105k.</b> Surové soubory zůstaly v jednorázových oknech subagentů, nahoru přišly jen summary a čtení běželo paralelně. Cena: celkový objem je větší a brief musí být soběstačný, protože subagent konverzaci neviděl.',
      'verdict.fork': '<b>Okno main agenta je stejně čisté, ale brief skoro není potřeba:</b> každý fork začíná s kopií konverzace. Surový objem je největší, ale 150k z něj je společný prefix, který se čte z prompt cache, a to je znatelně levnější.',
      task: 'Úkol: „najdi, kde moduly auth, billing a api kontrolují token“. Čísla jsou orientační, v tisících tokenů.',
      'm.main': 'Okno main agenta', 'm.total': 'Celkem ve všech oknech', 'm.cache': 'Z toho z cache',
      'm.mainNote': '{pct} % z {cap}k', 'm.totalNote': 'součet špiček všech oken', 'm.cacheNote': 'společný prefix, levnější',
      'seg.sys': 'systémový prompt, CLAUDE.md, tools', 'seg.conv': 'historie konverzace', 'seg.task': 'úkol, brief', 'seg.raw': 'surové soubory', 'seg.sum': 'summary, zprávy, odpověď', 'seg.cache': 'kopie konverzace z cache',
      main: 'Main', discarded: 'zahozeno', copy: 'kopie', brief: 'brief', summary: 'summary',
      idle: 'Stiskni ▶ a úkol proběhne ve zvoleném režimu',
      's.task': 'Main agent dostane úkol. V okně už má systémový prompt a historii konverzace.',
      's.read0': 'Main agent sám čte celý <b>{name}</b>: {k}k surového kódu rovnou do svého okna.',
      's.readN': 'Čte <b>{name}</b>: dalších {k}k. Čte jeden modul po druhém.',
      's.answerSingle': 'Odpovídá. Okno je skoro z 80 % plné a surové soubory budou překážet v každém dalším turnu.',
      's.spawnFork': 'Main agent udělá tři <b>forky</b>. Každý dostane kopii celé konverzace: společný prefix přichází z prompt cache.',
      's.spawnSub': 'Main agent spustí tři <b>subagenty</b>. Každý začíná s čistým oknem: vlastní systémový prompt a brief. Konverzaci nevidí.',
      's.parallel': 'Všichni tři čtou své moduly <b>paralelně</b>. Surový kód se usazuje v jejich oknech, ne v okně main agenta.',
      's.summaries': 'Každý vrátí krátké summary, zhruba 2k. Do okna main agenta se dostanou jen summary.',
      's.dropFork': 'Okna forků se zahodí i se vším přečteným.',
      's.dropSub': 'Okna subagentů se zahodí i se vším přečteným: je to jednorázový kontext.',
      's.final': 'Main agent odpoví podle tří summary. Jeho okno skoro nenarostlo.',
      'cmp.title': 'Srovnání běhů', 'cmp.main': 'okno main agenta', 'cmp.total': 'celkem',
    },
  };
  const t = A.makeT(T);

  const MODES = ['single', 'subagents', 'fork', 'teams'];

  function mount(root, opts) {
    opts = opts || {};
    let player = null;
    let mode = MODES.includes(opts.sub) ? opts.sub : 'subagents';
    const results = {};
    const seg = h('div', { class: 'seg', role: 'tablist' });
    MODES.forEach((k) => {
      const b = h('button', { class: k === mode ? 'on' : '', type: 'button' }, t(`mode.${k}`));
      b.onclick = () => { mode = k; seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); if (opts.setSub) opts.setSub(k); drawRoles(); player.setScenario(scenario()); };
      seg.appendChild(b);
    });
    const task = h('div', { class: 'muted', style: { fontSize: '13.5px' } }, t('task'));
    const stage = h('div', { class: 'lab-stage' });
    const svg = V.svg(W, H);
    stage.appendChild(svg);

    const mMain = metric(t('m.main'), 'var(--c-orch)');
    const mTotal = metric(t('m.total'), 'var(--c-tool)');
    const mCache = metric(t('m.cache'), 'var(--c-orch)');
    const metrics = h('div', { class: 'numbers', style: { marginTop: '12px' } }, mMain.el, mTotal.el, mCache.el);
    const verdict = h('div', { class: 'callout tip', style: { marginTop: '12px', display: 'none' } }, h('div', { class: 'c-body' }));
    const cmp = h('div', { class: 'ctx-compare' });
    const legend = h('div', { class: 'legend', style: { marginTop: '10px', fontSize: '12.5px' } },
      ...['sys', 'conv', 'task', 'raw', 'sum', 'cache'].map((k) => h('span', null, h('i', { class: `ctx-sw ctx-sw-${k}` }), t(`seg.${k}`))));
    const roles = h('div');
    function drawRoles() { roles.innerHTML = ''; roles.appendChild(V.legend(mode === 'teams' ? ['orch', 'work', 'tool', 'state'] : mode === 'subagents' ? ['orch', 'work', 'tool'] : ['orch', 'tool'])); }
    drawRoles();

    root.append(h('div', { class: 'lab-row' }, seg, task), stage, legend, roles);
    const playerHost = h('div');
    root.append(playerHost, metrics, verdict, cmp);

    let g = null, bars = {};
    const hatchId = `hatch${Math.random().toString(36).slice(2, 8)}`;

    function metric(label, color) {
      const v = h('span', { class: 'num-val', style: { fontSize: '28px' } }, '0k');
      const sub = h('div', { class: 'num-note' }, '');
      return { el: h('div', { class: 'num-tile' }, v, h('div', { class: 'num-label' }, label), sub), set(val, note) { v.textContent = val; sub.textContent = note || ''; }, color };
    }
    function updMetrics() {
      const mainT = bars.main ? bars.main.total : 0;
      let total = 0, cache = 0;
      Object.values(bars).forEach((b) => { total += b.peak; cache += b.cache; });
      mMain.set(`${Math.round(mainT)}k`, t('m.mainNote', { pct: Math.round((mainT / CAP) * 100), cap: CAP }));
      mTotal.set(`${Math.round(total)}k`, t('m.totalNote'));
      mCache.set(`${Math.round(cache)}k`, cache ? t('m.cacheNote') : '—');
    }

    function bar(id, x, w, label) {
      const gEl = s('g', { class: 'ctx-bar' });
      const frame = s('rect', { class: 'ctx-frame', x, y: BAR_Y, width: w, height: BAR_H, rx: 8 });
      const danger = s('rect', { x: x + 1, y: BAR_Y + 1, width: w - 2, height: BAR_H * 0.22, rx: 7, fill: `url(#${hatchId}-danger)` });
      const segs = s('g');
      const lbl = s('text', { class: 't-mono ctx-lbl', x: x + w / 2, y: BAR_Y + BAR_H + 18, 'text-anchor': 'middle' }, '0k');
      const cap = s('text', { class: 't-mono t-faint', x: x + w / 2, y: BAR_Y - 8, 'text-anchor': 'middle', 'font-size': 9.5 }, label || '');
      gEl.append(frame, danger, segs, lbl, cap);
      g.gGroups.appendChild(gEl);
      const b = {
        total: 0, peak: 0, cache: 0, el: gEl, segs,
        add(type, k, dur) {
          const start = b.total;
          b.total += k; b.peak = Math.max(b.peak, b.total);
          if (type === 'cache') b.cache += k;
          const r = s('rect', { class: `ctx-seg ctx-seg-${type}`, x: x + 4, width: w - 8, y: BAR_Y + BAR_H - 3 - start * SC, height: 0, rx: 3 });
          if (type === 'cache') r.setAttribute('fill', `url(#${hatchId})`);
          segs.appendChild(r);
          return g.clock.tween(dur || 700, (e) => {
            const hh = k * SC * e;
            r.setAttribute('height', Math.max(0, hh - 1));
            r.setAttribute('y', BAR_Y + BAR_H - 3 - start * SC - hh);
            lbl.textContent = `${Math.round(start + k * e)}k`;
            updMetrics();
          });
        },
        dissolve() {
          return g.clock.tween(900, (e) => { segs.setAttribute('opacity', 1 - e); frame.setAttribute('stroke-dasharray', '4 5'); lbl.textContent = e > 0.5 ? t('discarded') : lbl.textContent; }).then(() => { b.total = 0; updMetrics(); });
        },
      };
      bars[id] = b;
      // invisible anchor node at the top of the bar for particles
      g.addNode({ id: `${id}Bar`, x: x + w / 2, y: BAR_Y + 30, r: 1, role: 'state', hidden: true });
      return b;
    }

    function build() {
      svg.innerHTML = '';
      bars = {};
      const defs = s('defs');
      defs.append(
        s('pattern', { id: hatchId, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
          s('rect', { width: 6, height: 6, style: 'fill:color-mix(in srgb,var(--c-orch) 22%,transparent)' }),
          s('rect', { width: 2.5, height: 6, style: 'fill:color-mix(in srgb,var(--c-orch) 70%,transparent)' })),
        s('linearGradient', { id: `${hatchId}-danger`, x1: 0, y1: 0, x2: 0, y2: 1 },
          s('stop', { offset: 0, style: 'stop-color:var(--c-bad);stop-opacity:.16' }),
          s('stop', { offset: 1, style: 'stop-color:var(--c-bad);stop-opacity:0' })));
      svg.appendChild(defs);
      g = new V.Graph(svg, player ? player.clock : clockStub, { nodes: [], edges: [] });
      const forkMode = mode === 'fork', teamMode = mode === 'teams';
      g.addNode({ id: 'main', x: 110, y: 58, r: 24, role: 'orch', glyph: teamMode ? 'L' : 'M', label: teamMode ? t('lead') : t('main') });
      if (teamMode) g.addNode({ id: 'tasks', x: 222, y: 58, shape: 'box', w: 74, h: 26, role: 'state', glyph: 'task list', glyphSize: 10, hidden: true });
      if (mode !== 'single') {
        [330, 480, 630].forEach((x, i) => {
          const glyph = forkMode ? 'F' : teamMode ? 'T' : 'S';
          const label = forkMode ? `fork ${i + 1}` : teamMode ? `teammate ${i + 1}` : `subagent ${i + 1}`;
          g.addNode({ id: `s${i}`, x, y: 58, r: 19, role: forkMode ? 'orch' : 'work', glyph, label, hidden: true });
        });
      }
      MODULES.forEach((m) => g.addNode({ id: m.id, x: 858, y: m.y, shape: 'doc', w: 38, h: 48, role: 'tool', glyph: '{ }', label: m.name, sub: `${m.k}k` }));
      bar('main', 80, 60);
      if (mode !== 'single') [305, 455, 605].forEach((x, i) => { bar(`s${i}`, x, 50); bars[`s${i}`].el.setAttribute('opacity', 0); });
      // base context of main
      instant(bars.main, 'sys', BASE.sys);
      instant(bars.main, 'conv', BASE.conv);
      updMetrics();
    }
    function instant(b, type, k) {
      const start = b.total;
      b.total += k; b.peak = Math.max(b.peak, b.total);
      const x = +b.el.querySelector('.ctx-frame').getAttribute('x'), w = +b.el.querySelector('.ctx-frame').getAttribute('width');
      b.segs.appendChild(s('rect', { class: `ctx-seg ctx-seg-${type}`, x: x + 4, width: w - 8, y: BAR_Y + BAR_H - 3 - (start + k) * SC, height: k * SC - 1, rx: 3 }));
      b.el.querySelector('.ctx-lbl').textContent = `${b.total}k`;
    }
    const clockStub = { tween: () => Promise.resolve() };

    function showSub(i, on) {
      g.show(`s${i}`, on);
      bars[`s${i}`].el.style.transition = 'opacity .5s';
      bars[`s${i}`].el.setAttribute('opacity', on ? 1 : 0);
    }

    function scenario() {
      const fork = mode === 'fork', single = mode === 'single', team = mode === 'teams';
      return {
        steps: single ? 5 : team ? 8 : 6,
        idle: t('idle'),
        reset() { build(); verdict.style.display = 'none'; },
        async run(r) {
          await r.step(t(team ? 's.taskTeam' : 's.task'));
          g.state('main', 'active');
          await bars.main.add('task', BASE.task, 500);
          if (team) {
            await r.step(t('s.spawnTeam'));
            for (let i = 0; i < 3; i++) showSub(i, true);
            await r.all([0, 1, 2].map(async (i) => {
              await r.wait(i * 160);
              await g.send('main', `s${i}Bar`, { role: 'orch', dur: 800, label: t('spawnPrompt') });
              await bars[`s${i}`].add('sys', BASE.sys, 400);
              await bars[`s${i}`].add('task', BASE.task, 300);
            }));
            await r.step(t('s.claim'));
            g.show('tasks', true);
            await g.send('main', 'tasks', { role: 'orch', dur: 700, label: t('tasks') });
            await r.all([0, 1, 2].map(async (i) => {
              await r.wait(i * 200);
              await g.send('tasks', `s${i}`, { role: 'state', dur: 700, label: i === 0 ? t('claim') : null, bend: i ? -22 - 14 * i : 0 });
              g.state(`s${i}`, 'active');
            }));
            await r.step(t('s.parallelTeam'));
            await r.all(MODULES.map(async (m, i) => {
              g.state(`s${i}`, 'busy'); g.state(m.id, 'active');
              await g.send(m.id, `s${i}Bar`, { role: 'tool', dur: 1000 + i * 120, size: 6, label: `${m.k}k` });
              await bars[`s${i}`].add('raw', m.k, 800);
              g.state(m.id, null);
            }));
            await r.step(t('s.peer'));
            g.state('s0', 'active');
            await g.send('s0', 's1', { role: 'work', dur: 1000, label: t('msg'), bend: -40 });
            await bars.s1.add('sum', 1, 400);
            await r.step(t('s.report'));
            await r.all([0, 1, 2].map(async (i) => {
              await r.wait(i * 220);
              g.state(`s${i}`, 'active');
              await g.send(`s${i}`, 'mainBar', { role: 'work', dur: 900, label: t('msg') });
              await bars.main.add('sum', BASE.sum, 400);
              g.state(`s${i}`, null);
            }));
            await r.step(t('s.keep'));
            for (let i = 0; i < 3; i++) { g.state(`s${i}`, null); bars[`s${i}`].el.querySelector('.ctx-frame').classList.add('ctx-alive'); const cap = bars[`s${i}`].el.querySelector('text.t-faint'); cap.textContent = t('alive'); cap.setAttribute('y', BAR_Y + 18); cap.setAttribute('style', 'fill:var(--c-work)'); }
            await r.wait(600);
            await r.step(t('s.finalTeam'));
            await bars.main.add('sum', BASE.answer, 500);
            g.state('main', null);
          } else if (single) {
            for (let i = 0; i < MODULES.length; i++) {
              const m = MODULES[i];
              await r.step(t(i === 0 ? 's.read0' : 's.readN', { name: m.name, k: m.k }));
              g.state(m.id, 'active');
              await g.send(m.id, 'mainBar', { role: 'tool', dur: 1100, size: 6, label: `${m.k}k` });
              await bars.main.add('raw', m.k, 800);
              g.state(m.id, null);
            }
            await r.step(t('s.answerSingle'));
            await bars.main.add('sum', BASE.answer, 500);
            g.state('main', null);
          } else {
            await r.step(t(fork ? 's.spawnFork' : 's.spawnSub'));
            for (let i = 0; i < 3; i++) showSub(i, true);
            await r.all([0, 1, 2].map(async (i) => {
              await r.wait(i * 160);
              await g.send('main', `s${i}Bar`, { role: 'orch', dur: 800, label: fork ? t('copy') : t('brief') });
              if (fork) { await bars[`s${i}`].add('cache', bars.main.total, 700); }
              else { await bars[`s${i}`].add('sys', BASE.subSys, 400); await bars[`s${i}`].add('task', BASE.task, 300); }
            }));
            await r.step(t('s.parallel'));
            await r.all(MODULES.map(async (m, i) => {
              g.state(`s${i}`, 'busy'); g.state(m.id, 'active');
              await g.send(m.id, `s${i}Bar`, { role: 'tool', dur: 1000 + i * 120, size: 6, label: `${m.k}k` });
              await bars[`s${i}`].add('raw', m.k, 800);
              g.state(m.id, null);
            }));
            await r.step(t('s.summaries'));
            await r.all([0, 1, 2].map(async (i) => {
              await r.wait(i * 220);
              g.state(`s${i}`, 'active');
              await g.send(`s${i}`, 'mainBar', { role: fork ? 'orch' : 'work', dur: 900, label: t('summary') });
              await bars.main.add('sum', BASE.sum, 400);
              g.state(`s${i}`, 'done');
            }));
            await r.step(t(fork ? 's.dropFork' : 's.dropSub'));
            await r.all([0, 1, 2].map((i) => bars[`s${i}`].dissolve()));
            await r.step(t('s.final'));
            await bars.main.add('sum', BASE.answer, 500);
            g.state('main', null);
          }
          verdict.firstChild.innerHTML = t(`verdict.${mode}`);
          verdict.style.display = '';
          let total = 0, cache = 0;
          Object.values(bars).forEach((b) => { total += b.peak; cache += b.cache; });
          results[mode] = { main: bars.main.total, total, cache };
          drawCompare();
        },
      };
    }

    function drawCompare() {
      const keys = MODES.filter((k) => results[k]);
      cmp.innerHTML = '';
      if (keys.length < 2) return;
      const maxT = Math.max(...keys.map((k) => results[k].total));
      cmp.append(h('div', { class: 'block-title', style: { marginTop: '16px' } }, t('cmp.title')),
        h('div', { class: 'ctx-cmp-grid' }, keys.map((k) => {
          const r = results[k];
          return h('div', { class: 'ctx-cmp' },
            h('b', null, t(`mode.${k}`)),
            h('div', { class: 'ctx-cmp-row' }, h('span', null, t('cmp.main')), h('i', { class: 'ctx-meter' }, h('i', { style: { width: `${(r.main / CAP) * 100}%`, background: 'var(--c-orch)' } })), h('em', null, `${Math.round(r.main)}k`)),
            h('div', { class: 'ctx-cmp-row' }, h('span', null, t('cmp.total')), h('i', { class: 'ctx-meter' }, h('i', { style: { width: `${(r.total / maxT) * 100}%`, background: 'var(--c-tool)' } })), h('em', null, `${Math.round(r.total)}k`)));
        })));
    }

    player = V.player(playerHost, Object.assign(scenario(), { observe: stage }));
    return { destroy: () => player.destroy() };
  }

  A.addLab({
    id: 'context',
    T,
    icon: '▥',
    chapter: 'subagents',
    mount,
  });
})();
