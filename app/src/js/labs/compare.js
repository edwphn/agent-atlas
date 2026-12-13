/* Lab: filterable comparison of every parallel/agentic mechanism in Claude Code. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;
  const V = A.viz;

  const T = {
    ru: {
      title: 'Сравнитель механик',
      blurb: 'Все способы параллельной и агентной работы в Claude Code в одной таблице с фильтрами.',
      desc: 'Тринадцать механик в одной таблице. Фильтруй по тому, что нужно, и раскрывай строку, чтобы узнать, как включить.',
      'f.all': 'Все', 'f.par': 'Параллельная работа', 'f.talk': 'Общаются напрямую', 'f.stable': 'Stable', 'f.exp': 'Preview / experimental',
      'th.0': 'Механика', 'th.1': 'Кто держит план', 'th.2': 'Контекст исполнителей', 'th.3': 'Как общаются', 'th.4': 'Статус',
      when: 'Когда:', how: 'Как включить:', chapter: 'Глава {num}: {title} →', note: 'Клик по строке раскрывает подробности. Статусы на 20.11.2026.',

      'single.name': 'Один агент + skills', 'single.plan': 'Claude по ходу', 'single.ctx': 'одно окно', 'single.talk': '—', 'single.status': 'stable',
      'single.when': 'Дефолт. Сначала всегда это.', 'single.how': 'Обычная сессия. Skills подгружаются по описанию, инструменты — через tool search.',
      'sub.name': 'Subagents', 'sub.plan': 'Claude, ход за ходом', 'sub.ctx': 'своё свежее окно', 'sub.talk': 'только с вызвавшим', 'sub.status': 'stable',
      'sub.when': 'Сырые данные, параллельные одноразовые задачи, узкий набор инструментов.', 'sub.how': '<code>.claude/agents/*.md</code> или встроенные агенты. До 20 одновременно; вложенность до 3 уровней включена по умолчанию.',
      'fork.name': 'Fork', 'fork.plan': 'Claude, ход за ходом', 'fork.ctx': 'копия разговора, общий кэш', 'fork.talk': 'только с вызвавшим', 'fork.status': 'по умолчанию',
      'fork.when': 'Нужен весь контекст разговора без пересказа в брифе.', 'fork.how': 'Fork mode включён по умолчанию (2.1.302). <code>/subtask</code> запускает fork-субагента; <code>/fork</code> копирует сессию в фон.',
      'teams.name': 'Agent teams', 'teams.plan': 'лид + общий task list', 'teams.ctx': 'у каждого своя сессия', 'teams.talk': 'напрямую, mailbox', 'teams.status': 'experimental',
      'teams.when': 'Исполнителям нужно договариваться и спорить по ходу.', 'teams.how': '<code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1</code>. По докам около 7× токенов в plan mode. В worktrees не изолируются.',
      'wf.name': 'Dynamic workflows', 'wf.plan': 'скрипт', 'wf.ctx': 'своё у каждого; промежуточное — в переменных скрипта', 'wf.talk': 'нет, только через скрипт', 'wf.status': 'платные планы',
      'wf.when': 'Десятки–сотни агентов, повторяемый прогон, возобновление.', 'wf.how': '«use a workflow», <code>ultracode</code>, <code>/deep-research</code>. 16 агентов одновременно, 1000 за прогон. Управление в <code>/workflows</code>.',
      'batch.name': '/batch', 'batch.plan': 'skill', 'batch.ctx': '5–30 субагентов, каждый в своём worktree', 'batch.talk': 'нет', 'batch.status': 'skill',
      'batch.when': 'Одна большая однотипная правка по репо.', 'batch.how': 'Встроенный skill <code>/batch</code>.',
      'view.name': 'Agent view', 'view.plan': 'ты: раздаёшь и проверяешь', 'view.ctx': 'фоновые сессии, каждая в своём worktree', 'view.talk': 'через тебя или переписку', 'view.status': 'research preview',
      'view.when': 'Ты диспетчер независимых задач.', 'view.how': '<code>claude agents</code>; в фон — <code>/bg</code>, <code>←</code> на пустом промпте или <code>claude --bg "…"</code>.',
      'msg.name': 'Переписка между сессиями', 'msg.plan': 'у каждой сессии свой', 'msg.ctx': 'отдельные сессии', 'msg.talk': 'напрямую, текстом', 'msg.status': 'v2.1.224+',
      'msg.when': 'Сессии передают друг другу находки без копипаста.', 'msg.how': '<code>ListAgents</code> / <code>SendMessage</code>, упоминание <code>@имя</code>, <code>/peers</code>. Другие машины и облако — через Remote Control.',
      'advisor.name': 'Advisor', 'advisor.plan': 'исполнитель', 'advisor.ctx': 'советник видит весь диалог', 'advisor.talk': 'исполнитель спрашивает советника', 'advisor.status': 'experimental',
      'advisor.when': 'Дешёвый исполнитель + сильная модель в точках решения.', 'advisor.how': '<code>/advisor</code>, настройка <code>advisorModel</code>, флаг <code>--advisor</code>. Нет на Bedrock, Vertex и Foundry.',
      'projects.name': 'Projects', 'projects.plan': 'Claude в одном диалоге', 'projects.ctx': 'параллельные threads', 'projects.talk': 'через диалог', 'projects.status': 'public beta',
      'projects.when': 'Параллельные треды в облаке или на твоём компе через Remote Control.', 'projects.how': 'Public beta на Pro, Max и Ultra.',
      'ship.name': '/ship и /steward', 'ship.plan': 'Claude по ходу, до условия остановки', 'ship.ctx': 'твоя сессия', 'ship.talk': 'через комментарии в PR', 'ship.status': 'v2.1.330+',
      'ship.when': 'Довести готовый PR до мержа: ревью, CI, конфликты, комментарии.', 'ship.how': '<code>/ship</code> или <code>/steward</code> в CLI, для GitHub нужен <code>gh</code>. Watch до мержа, закрытия или семи дней; мёржишь сам. Для команды — Claude Ship (beta).',
      'goal.name': '/goal', 'goal.plan': 'Claude + оценщик условия', 'goal.ctx': 'одна сессия', 'goal.talk': '—', 'goal.status': 'stable',
      'goal.when': 'Довести задачу до проверяемого условия.', 'goal.how': 'Оценщик после хода выносит вердикт, один из трёх, включая «невозможно». Чек-ины раз в 30 минут.',
      'cloud.name': 'Облачные задачи', 'cloud.plan': 'расписание или триггер', 'cloud.ctx': 'облачная сессия', 'cloud.talk': '—', 'cloud.status': 'stable',
      'cloud.when': 'Регулярная работа без открытого ноутбука.', 'cloud.how': '<code>/schedule</code> (бывшие routines). Триггеры: расписание, API, GitHub.',
    },
    en: {
      title: 'Mechanism comparison',
      blurb: 'Every way to run parallel and agentic work in Claude Code, in one filterable table.',
      desc: 'Thirteen mechanisms in one table. Filter by what you need and expand a row to see how to turn it on.',
      'f.all': 'All', 'f.par': 'Parallel work', 'f.talk': 'Talk directly', 'f.stable': 'Stable', 'f.exp': 'Preview / experimental',
      'th.0': 'Mechanism', 'th.1': 'Who holds the plan', 'th.2': 'Worker context', 'th.3': 'How they talk', 'th.4': 'Status',
      when: 'When:', how: 'How to enable:', chapter: 'Chapter {num}: {title} →', note: 'Click a row for details. Statuses as of November 20, 2026.',

      'single.name': 'Single agent + skills', 'single.plan': 'Claude, as it goes', 'single.ctx': 'one window', 'single.talk': '—', 'single.status': 'stable',
      'single.when': 'The default. Always start here.', 'single.how': 'A regular session. Skills load by their description, tools through tool search.',
      'sub.name': 'Subagents', 'sub.plan': 'Claude, turn by turn', 'sub.ctx': 'its own fresh window', 'sub.talk': 'only with the caller', 'sub.status': 'stable',
      'sub.when': 'Raw data, parallel one-off tasks, a narrow tool set.', 'sub.how': '<code>.claude/agents/*.md</code> or built-in agents. Up to 20 at once; nesting up to 3 levels is on by default.',
      'fork.name': 'Fork', 'fork.plan': 'Claude, turn by turn', 'fork.ctx': 'copy of the conversation, shared cache', 'fork.talk': 'only with the caller', 'fork.status': 'default',
      'fork.when': 'You need the whole conversation context without retelling it in a brief.', 'fork.how': 'Fork mode is on by default (2.1.302). <code>/subtask</code> launches a fork subagent; <code>/fork</code> copies the session into the background.',
      'teams.name': 'Agent teams', 'teams.plan': 'lead + shared task list', 'teams.ctx': 'each has its own session', 'teams.talk': 'directly, mailbox', 'teams.status': 'experimental',
      'teams.when': 'Workers need to negotiate and argue as they go.', 'teams.how': '<code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1</code>. Per the docs, about 7× tokens in plan mode. Not isolated in worktrees.',
      'wf.name': 'Dynamic workflows', 'wf.plan': 'script', 'wf.ctx': 'each has its own; intermediate results live in script variables', 'wf.talk': 'no, only through the script', 'wf.status': 'paid plans',
      'wf.when': 'Dozens to hundreds of agents, a repeatable run, resuming.', 'wf.how': '“use a workflow”, <code>ultracode</code>, <code>/deep-research</code>. 16 agents at once, 1,000 per run. Manage them in <code>/workflows</code>.',
      'batch.name': '/batch', 'batch.plan': 'skill', 'batch.ctx': '5–30 subagents, each in its own worktree', 'batch.talk': 'no', 'batch.status': 'skill',
      'batch.when': 'One large, uniform change across the repo.', 'batch.how': 'The built-in <code>/batch</code> skill.',
      'view.name': 'Agent view', 'view.plan': 'you: assign and check', 'view.ctx': 'background sessions, each in its own worktree', 'view.talk': 'through you or messaging', 'view.status': 'research preview',
      'view.when': 'You dispatch independent tasks.', 'view.how': '<code>claude agents</code>; to send to the background: <code>/bg</code>, <code>←</code> on an empty prompt, or <code>claude --bg "…"</code>.',
      'msg.name': 'Cross-session messaging', 'msg.plan': 'each session has its own', 'msg.ctx': 'separate sessions', 'msg.talk': 'directly, in text', 'msg.status': 'v2.1.224+',
      'msg.when': 'Sessions pass findings to each other without copy-paste.', 'msg.how': '<code>ListAgents</code> / <code>SendMessage</code>, an <code>@name</code> mention, <code>/peers</code>. Other machines and the cloud via Remote Control.',
      'advisor.name': 'Advisor', 'advisor.plan': 'worker', 'advisor.ctx': 'the advisor sees the whole conversation', 'advisor.talk': 'the worker asks the advisor', 'advisor.status': 'experimental',
      'advisor.when': 'A cheap worker + a strong model at decision points.', 'advisor.how': '<code>/advisor</code>, the <code>advisorModel</code> setting, the <code>--advisor</code> flag. Not available on Bedrock, Vertex or Foundry.',
      'projects.name': 'Projects', 'projects.plan': 'Claude in one conversation', 'projects.ctx': 'parallel threads', 'projects.talk': 'through the conversation', 'projects.status': 'public beta',
      'projects.when': 'Parallel threads in the cloud or on your machine via Remote Control.', 'projects.how': 'Public beta on Pro, Max and Ultra.',
      'ship.name': '/ship and /steward', 'ship.plan': 'Claude as it goes, until a stop condition', 'ship.ctx': 'your session', 'ship.talk': 'via PR comments', 'ship.status': 'v2.1.330+',
      'ship.when': 'Get a finished PR to merge: review, CI, conflicts, comments.', 'ship.how': '<code>/ship</code> or <code>/steward</code> in the CLI; GitHub needs <code>gh</code>. The watch runs until merge, close or seven days; you merge yourself. For teams: Claude Ship (beta).',
      'goal.name': '/goal', 'goal.plan': 'Claude + condition evaluator', 'goal.ctx': 'one session', 'goal.talk': '—', 'goal.status': 'stable',
      'goal.when': 'Drive a task to a checkable condition.', 'goal.how': 'After a turn, the evaluator returns one of three verdicts, including “impossible.” Check-ins every 30 minutes.',
      'cloud.name': 'Cloud tasks', 'cloud.plan': 'schedule or trigger', 'cloud.ctx': 'cloud session', 'cloud.talk': '—', 'cloud.status': 'stable',
      'cloud.when': 'Recurring work without an open laptop.', 'cloud.how': '<code>/schedule</code> (formerly routines). Triggers: schedule, API, GitHub.',
    },
    cs: {
      title: 'Srovnání mechanismů',
      blurb: 'Všechny způsoby paralelní a agentní práce v Claude Code v jedné tabulce s filtry.',
      desc: 'Třináct mechanismů v jedné tabulce. Filtruj podle toho, co potřebuješ, a rozbal řádek: uvidíš, jak mechanismus zapnout.',
      'f.all': 'Vše', 'f.par': 'Paralelní práce', 'f.talk': 'Komunikují přímo', 'f.stable': 'Stable', 'f.exp': 'Preview / experimental',
      'th.0': 'Mechanismus', 'th.1': 'Kdo drží plán', 'th.2': 'Kontext workerů', 'th.3': 'Jak komunikují', 'th.4': 'Stav',
      when: 'Kdy:', how: 'Jak zapnout:', chapter: 'Kapitola {num}: {title} →', note: 'Kliknutím na řádek zobrazíš podrobnosti. Stavy k 20. listopadu 2026.',

      'single.name': 'Jeden agent + skills', 'single.plan': 'Claude průběžně', 'single.ctx': 'jedno okno', 'single.talk': '—', 'single.status': 'stable',
      'single.when': 'Výchozí volba. Vždycky začni tímhle.', 'single.how': 'Běžná relace. Skills se načítají podle popisu, nástroje přes tool search.',
      'sub.name': 'Subagents', 'sub.plan': 'Claude, turn po turnu', 'sub.ctx': 'vlastní čerstvé okno', 'sub.talk': 'jen s volajícím', 'sub.status': 'stable',
      'sub.when': 'Surová data, paralelní jednorázové úkoly, úzká sada nástrojů.', 'sub.how': '<code>.claude/agents/*.md</code> nebo vestavění agenti. Až 20 najednou; vnořování do 3 úrovní je ve výchozím stavu zapnuté.',
      'fork.name': 'Fork', 'fork.plan': 'Claude, turn po turnu', 'fork.ctx': 'kopie konverzace, sdílená cache', 'fork.talk': 'jen s volajícím', 'fork.status': 'výchozí',
      'fork.when': 'Potřebuješ celý kontext konverzace bez převyprávění v briefu.', 'fork.how': 'Fork mode je ve výchozím stavu zapnutý (2.1.302). <code>/subtask</code> spustí fork subagenta; <code>/fork</code> zkopíruje relaci na pozadí.',
      'teams.name': 'Agent teams', 'teams.plan': 'lead + sdílený task list', 'teams.ctx': 'každý má vlastní relaci', 'teams.talk': 'přímo, mailbox', 'teams.status': 'experimental',
      'teams.when': 'Workeři se musí průběžně domlouvat a přít.', 'teams.how': '<code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1</code>. Podle dokumentace zhruba 7× tokenů v plan mode. Ve worktrees se neizolují.',
      'wf.name': 'Dynamic workflows', 'wf.plan': 'skript', 'wf.ctx': 'každý má vlastní; mezivýsledky jsou v proměnných skriptu', 'wf.talk': 'ne, jen přes skript', 'wf.status': 'placené plány',
      'wf.when': 'Desítky až stovky agentů, opakovatelný běh, obnovení.', 'wf.how': '„use a workflow“, <code>ultracode</code>, <code>/deep-research</code>. 16 agentů najednou, 1 000 na běh. Správa v <code>/workflows</code>.',
      'batch.name': '/batch', 'batch.plan': 'skill', 'batch.ctx': '5–30 subagentů, každý ve vlastním worktree', 'batch.talk': 'ne', 'batch.status': 'skill',
      'batch.when': 'Jedna velká stejnorodá úprava v repozitáři.', 'batch.how': 'Vestavěný skill <code>/batch</code>.',
      'view.name': 'Agent view', 'view.plan': 'ty: rozděluješ a kontroluješ', 'view.ctx': 'relace na pozadí, každá ve vlastním worktree', 'view.talk': 'přes tebe nebo zprávy', 'view.status': 'research preview',
      'view.when': 'Jsi dispečer nezávislých úkolů.', 'view.how': '<code>claude agents</code>; na pozadí: <code>/bg</code>, <code>←</code> v prázdném promptu nebo <code>claude --bg "…"</code>.',
      'msg.name': 'Zprávy mezi relacemi', 'msg.plan': 'každá relace má vlastní', 'msg.ctx': 'samostatné relace', 'msg.talk': 'přímo, textem', 'msg.status': 'v2.1.224+',
      'msg.when': 'Relace si předávají nálezy bez copy-paste.', 'msg.how': '<code>ListAgents</code> / <code>SendMessage</code>, zmínka <code>@jméno</code>, <code>/peers</code>. Jiné stroje a cloud přes Remote Control.',
      'advisor.name': 'Advisor', 'advisor.plan': 'worker', 'advisor.ctx': 'advisor vidí celý dialog', 'advisor.talk': 'worker se ptá advisora', 'advisor.status': 'experimental',
      'advisor.when': 'Levný worker + silný model v rozhodovacích bodech.', 'advisor.how': '<code>/advisor</code>, nastavení <code>advisorModel</code>, příznak <code>--advisor</code>. Není dostupné na Bedrock, Vertex ani Foundry.',
      'projects.name': 'Projects', 'projects.plan': 'Claude v jednom dialogu', 'projects.ctx': 'paralelní threads', 'projects.talk': 'přes dialog', 'projects.status': 'public beta',
      'projects.when': 'Paralelní thready v cloudu nebo na tvém počítači přes Remote Control.', 'projects.how': 'Public beta na Pro, Max a Ultra.',
      'ship.name': '/ship a /steward', 'ship.plan': 'Claude průběžně, do podmínky zastavení', 'ship.ctx': 'tvoje relace', 'ship.talk': 'přes komentáře v PR', 'ship.status': 'v2.1.330+',
      'ship.when': 'Dotáhnout hotový PR do merge: review, CI, konflikty, komentáře.', 'ship.how': '<code>/ship</code> nebo <code>/steward</code> v CLI, pro GitHub je potřeba <code>gh</code>. Watch běží do merge, zavření nebo sedmi dnů; mergeuješ sám. Pro tým: Claude Ship (beta).',
      'goal.name': '/goal', 'goal.plan': 'Claude + evaluator podmínky', 'goal.ctx': 'jedna relace', 'goal.talk': '—', 'goal.status': 'stable',
      'goal.when': 'Dotáhnout úkol do ověřitelné podmínky.', 'goal.how': 'Evaluator po turnu vynese verdikt, jeden ze tří, včetně „nemožné“. Check-iny každých 30 minut.',
      'cloud.name': 'Úlohy v cloudu', 'cloud.plan': 'rozvrh nebo trigger', 'cloud.ctx': 'relace v cloudu', 'cloud.talk': '—', 'cloud.status': 'stable',
      'cloud.when': 'Pravidelná práce bez otevřeného notebooku.', 'cloud.how': '<code>/schedule</code> (dříve routines). Triggery: rozvrh, API, GitHub.',
    },
  };
  const t = A.makeT(T);

  // id → icon, status class, filter tags (par = parallel work, talk = workers talk directly, stable, exp = experimental/preview/beta), chapter
  const ROWS = [
    { id: 'single', icon: 'single', status: 'stable', tags: ['stable'], ch: 'split' },
    { id: 'sub', icon: 'star', status: 'stable', tags: ['par', 'stable'], ch: 'subagents' },
    { id: 'fork', icon: 'fork', status: 'stable', tags: ['par', 'stable'], ch: 'subagents' },
    { id: 'teams', icon: 'mesh', status: 'experimental', tags: ['par', 'talk', 'exp'], ch: 'teams' },
    { id: 'wf', icon: 'script', status: 'since', tags: ['par'], ch: 'workflows' },
    { id: 'batch', icon: 'batch', status: 'stable', tags: ['par', 'stable'], ch: 'workflows' },
    { id: 'view', icon: 'view', status: 'preview', tags: ['par', 'exp'], ch: 'workflows' },
    { id: 'msg', icon: 'msg', status: 'stable', tags: ['talk', 'stable'], ch: 'workflows' },
    { id: 'advisor', icon: 'advisor', status: 'experimental', tags: ['exp'], ch: 'workflows' },
    { id: 'projects', icon: 'cloud', status: 'beta', tags: ['par', 'exp'], ch: 'workflows' },
    { id: 'ship', icon: 'loop', status: 'beta', tags: [], ch: 'verification' },
    { id: 'goal', icon: 'goal', status: 'stable', tags: ['stable'], ch: 'loops' },
    { id: 'cloud', icon: 'clock', status: 'stable', tags: ['stable'], ch: 'loops' },
  ];
  const FILTERS = ['all', 'par', 'talk', 'stable', 'exp'];

  function mount(root) {
    let f = 'all';
    const chips = h('div', { class: 'cmp-filters' });
    FILTERS.forEach((k) => {
      const b = h('button', { class: k === f ? 'on' : '', type: 'button' }, t(`f.${k}`));
      b.onclick = () => { f = k; chips.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); apply(); };
      chips.appendChild(b);
    });
    const tbody = h('tbody');
    const pairs = ROWS.map((r) => {
      const row = h('tr', { class: 'cmp-row' },
        h('td', null, h('span', { class: 'cmp-mech' }, V.icon(r.icon, 26), h('b', null, t(`${r.id}.name`)))),
        h('td', null, t(`${r.id}.plan`)), h('td', null, t(`${r.id}.ctx`)), h('td', null, t(`${r.id}.talk`)),
        h('td', null, h('span', { class: `badge b-${r.status}` }, t(`${r.id}.status`))));
      const ch = A.chapterById(r.ch);
      const det = h('tr', { class: 'cmp-detail off' }, h('td', { colspan: 5 },
        h('div', { style: { display: 'grid', gap: '6px' } },
          h('div', null, h('b', null, `${t('when')} `), t(`${r.id}.when`)),
          h('div', { html: `<b>${t('how')}</b> ${t(`${r.id}.how`)}` }),
          ch ? h('a', { href: `#/ch/${ch.id}` }, t('chapter', { num: A.pad2(ch.num), title: ch.title })) : null)));
      A.clickable(row, () => { det.classList.toggle('off'); row.setAttribute('aria-expanded', String(!det.classList.contains('off'))); });
      row.setAttribute('aria-expanded', 'false');
      tbody.append(row, det);
      return { r, row, det };
    });
    function apply() {
      pairs.forEach(({ r, row, det }) => {
        const on = f === 'all' || r.tags.includes(f);
        row.classList.toggle('off', !on);
        if (!on) det.classList.add('off');
      });
    }
    root.append(chips,
      h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl' },
        h('thead', null, h('tr', null, [0, 1, 2, 3, 4].map((i) => h('th', null, t(`th.${i}`))))),
        tbody)),
      h('div', { class: 'lab-note' }, t('note')));
    return { destroy() {} };
  }

  A.addLab({ id: 'compare', T, icon: '⚖', chapter: 'workflows', mount });
})();
