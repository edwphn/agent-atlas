ATLAS.addChapter({
  id: 'teams',
  num: 7,
  part: 'cc',
  title: 'Agent teams',
  subtitle: 'Лид, общий task list и прямая переписка между сессиями',
  lead: 'Agent team — несколько полноценных сессий Claude Code: лид раздаёт работу, teammates берут задачи из общего списка и пишут друг другу напрямую. Глава о том, как устроены команда и её гейты, во что она обходится и когда она лучше субагентов. Функция по-прежнему experimental.',
  checked: '2026-11-26',
  related: ['subagents', 'split', 'workflows'],
  blocks: [
    { type: 'section', id: 'structure', title: 'Как устроена команда' },
    {
      type: 'concept',
      id: 'enable',
      title: 'Включение и статус',
      essence: 'Experimental, выключено по умолчанию, включается env-флагом. С флагом субагент, которому Claude дал имя, стартует как teammate.',
      body: '<p>Без <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1</code> команда не создаётся, каталоги команды не пишутся, и Claude не предлагает teammates. С флагом команда возникает так: ты просишь teammates явно, или Claude предлагает их сам и ждёт подтверждения. Но есть и третий путь: субагент, которому Claude дал имя, стартует как teammate. Поэтому команда может появиться и без твоей просьбы.</p><p>Отдельного шага настройки нет: teammate спавнится сразу, а всё убирается при выходе из сессии. Инструментов <code>TeamCreate</code> и <code>TeamDelete</code> больше нет. В <code>-p</code> и Agent SDK teammates не создаются.</p>',
      cc: 'В settings.json: <code>{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }</code>. Параметр <code>team_name</code> у инструмента <code>Agent</code> принимается, но игнорируется.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'Флаг и статус experimental прежние. Новое: субагент, которому Claude дал имя, стартует как teammate, так что команда может возникнуть без просьбы; в -p и SDK teammates не создаются.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    { type: 'lab', id: 'topologies' },
    {
      type: 'concept',
      id: 'architecture',
      title: 'Архитектура: лид, teammates, task list, mailbox',
      essence: 'Лид — главная сессия, teammates — отдельные инстансы Claude Code. Общий task list и mailbox на диске связывают всех со всеми.',
      body: '<p><b>Лид</b> — твоя сессия: спавнит teammates, раздаёт работу, синтезирует итог. Сменить его нельзя. <b>Teammate</b> — отдельный инстанс Claude Code со своим context window. План держит лид, ход за ходом, но сама работа лежит в общем <b>task list</b>, который видят все.</p><p><b>Mailbox</b> — входящие каждого агента. Сообщения доставляются сами, опрашивать не нужно. Адресация по имени, рассылка всем — по сообщению на каждого. Завершившийся teammate сам уведомляет лида, при ошибке API — с текстом ошибки. Ты говоришь с лидом, но можешь открыть любого teammate и написать ему напрямую. Имена даёт лид при спавне, так что предсказуемые имена задай в инструкции.</p>',
      cc: 'Состояние: <code>~/.claude/teams/{team}/config.json</code> (runtime, руками не править, удаляется вместе с сессией), <code>~/.claude/teams/{team}/inboxes/{agent}.json</code>, <code>~/.claude/tasks/{team}/</code> (переживает сессию). Имя команды — <code>session-</code> плюс первые 8 символов session ID. Teammates читают массив <code>members</code> в config, чтобы узнать друг о друге.',
      others: 'Antigravity <code>/swarm</code> (preview): вместо приватного mailbox одна публичная board с упоминаниями <code>@name</code>, <code>@group</code>, <code>@all</code>. Workers лично друг другу не пишут, и вся переписка команды лежит в одном месте по порядку; idle-участники спят без токенов, а <code>@monitor</code> пишет, только если замолчали все. Cline <code>/team</code> (CLI и SDK): координатор, task board, mailbox и mission log, команда принадлежит сессии и возвращается вместе с ней.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' },
        { title: 'Cline docs: Agent teams', url: 'https://docs.cline.bot/cli/agent-teams' }
      ]
    },
    {
      type: 'concept',
      id: 'tasks',
      title: 'Задачи: claim и зависимости',
      essence: 'Задача идёт pending → in_progress → completed. Teammate захватывает свободную под file lock, зависимые разблокируются сами.',
      body: '<p>Задача с невыполненными зависимостями остаётся в pending, захватить её нельзя. Когда блокирующая закрывается, зависимые разблокируются автоматически. Распределять можно двумя способами: лид назначает явно, или teammate после своей задачи сам захватывает следующую свободную и незаблокированную. Захват защищён блокировкой файла, так что двое одну задачу не возьмут.</p><p>Task list — общее состояние, а не переписка: прогресс виден всем без сообщений. Такая координация масштабируется лучше переписки. В эксперименте Anthropic 1000 агентов координировались только через общую Postgres-БД и git.</p>',
      cc: 'У teammates всегда есть <code>TaskCreate</code>, <code>TaskGet</code>, <code>TaskList</code>, <code>TaskUpdate</code>, даже если <code>tools</code> их не перечисляет. В in-process режиме <kbd>Ctrl+T</kbd> показывает список задач.',
      cost: 'Teammates иногда не помечают задачу выполненной, и зависимые висят. Проверяй статус и подталкивай.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Safely scaling multi-agent teams with Claude Fable 5.2', url: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }
      ]
    },
    {
      type: 'concept',
      id: 'gates',
      title: 'Гейты: plan approval и хуки',
      essence: 'Plan approval — суждение лида до реализации. Хуки TaskCreated, TaskCompleted и TeammateIdle с exit code 2 — гейт, который держит код.',
      body: '<p><b>Plan approval.</b> Попроси «spawn a teammate … require plan approval». Teammate работает в read-only plan mode и шлёт лиду план. Лид отклоняет с фидбеком — teammate правит план и остаётся в plan mode. Одобряет — teammate выходит из plan mode и реализует. Лид решает сам, без запроса к тебе, поэтому критерии пиши в своём промпте: «одобряй только планы с тестами», «отклоняй планы, меняющие схему БД».</p><p><b>Хуки</b> срабатывают на события команды. Exit code 2 блокирует действие и отправляет фидбек. Только так критерий готовности гарантирует код, а не суждение модели.</p>',
      cc: 'Типичный гейт: <code>TaskCompleted</code> гоняет <code>pytest</code>, <code>ruff</code> и <code>mypy</code> и выходит с кодом 2 на красном.',
      others: 'Antigravity <code>/teamwork</code> (проекты на часы и дни): каждый milestone проходит независимые гейты. Critic ревьюит код, Challenger гоняет адверсариальные тесты и крайние случаи, Auditor сверяет результаты тестов с реальным выводом команд, чтобы тесты не были заглушены или пропущены. Между milestones работа уходит свежему преемнику, чтобы контекст не деградировал, а до старта идёт интервью по принципу «specify what, not how».',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Antigravity docs: Teamwork', url: 'https://antigravity.google/docs/teamwork/' }
      ]
    },
    {
      type: 'table',
      title: 'Хуки команды',
      head: ['Хук', 'Когда срабатывает', 'Что делает exit code 2'],
      rows: [
        ['<code>TaskCreated</code>', 'задача создаётся', 'отменяет создание, отправляет фидбек'],
        ['<code>TaskCompleted</code>', 'задачу помечают выполненной', 'отменяет закрытие, отправляет фидбек'],
        ['<code>TeammateIdle</code>', 'teammate собирается уйти в idle', 'отправляет фидбек, teammate продолжает работу']
      ]
    },
    { type: 'lab', id: 'teamflow' },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Teammates закрывают задачи как completed, хотя pytest красный. Фраза лиду «не принимай работу без зелёных тестов» не помогла. Как гарантировать, что на красных тестах задачу закрыть нельзя?',
      options: [
        { t: 'Хук TaskCompleted: скрипт гоняет pytest и выходит с кодом 2 на красном', ok: true, why: 'Exit code 2 отменяет закрытие и отправляет teammate фидбек. Решает код, а не суждение модели.' },
        { t: 'Хук TeammateIdle с exit code 2', ok: false, why: 'Он держит teammate в работе, когда тот собирается в idle, но не мешает пометить задачу выполненной.' },
        { t: 'Plan approval с критерием «только планы с тестами»', ok: false, why: 'Это суждение лида, и срабатывает оно до реализации: план с тестами не гарантирует, что тесты потом зелёные.' },
        { t: '/goal у лида: «все тесты зелёные»', ok: false, why: '/goal проверяет модель-оценщик по транскрипту лида. Это не детерминированный гейт на закрытие каждой задачи.' }
      ]
    },
    { type: 'section', id: 'setup', title: 'Настройка' },
    {
      type: 'concept',
      id: 'roles',
      title: 'Определение субагента как роль teammate',
      essence: 'Одно определение из .claude/agents/ работает и как субагент, и как teammate. Что из него применится, зависит от режима отображения.',
      body: '<p>Попроси «Spawn a teammate using the security-reviewer agent type», и определение из любого scope станет ролью teammate. Обычный вызов того же определения даёт субагента. Роль описана один раз.</p><p>Что применяется, зависит от режима. У split-pane teammate тело определения <b>заменяет</b> системный промпт, и <code>mcpServers</code> применяется. У in-process тело <b>дописывается</b> к промпту teammate, применяются <code>effort</code>, <code>autoCompactWindow</code> и <code>disallowedTools</code>. Allowlist <code>tools</code> и <code>model</code> действуют, а <code>skills</code> не применяется ни в каком режиме. <code>SendMessage</code> и инструменты задач доступны всегда.</p>',
      cc: 'В <code>members</code> config-файла тип у teammate указан, только если он поднят из определения; у лида тип всегда <code>team-lead</code>.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'Раньше тело всегда дописывалось, а skills и mcpServers не применялись. Теперь у split-pane teammate тело заменяет промпт и mcpServers применяется; skills по-прежнему нет.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    {
      type: 'concept',
      id: 'models-display',
      title: 'Модели и режимы отображения',
      essence: 'Модель teammate: спавн-промпт → model из определения → env → модель лида. Фиксируется при спавне. Панели — in-process или split-pane.',
      body: '<p>Порядок выбора модели: модель, названная в спавн-промпте («Use Sonnet for each teammate»), → <code>model</code> из определения → <code>CLAUDE_CODE_SUBAGENT_MODEL</code> → текущая модель лида. Effort наследуется от лида. Модель и fast mode фиксируются при спавне: <code>/model</code> и <code>/fast</code> потом меняют только лида, а <code>/effort</code> действует на следующие ходы того teammate, которого ты смотришь.</p><p>Отображение задаёт <code>teammateMode</code>. По умолчанию <code>in-process</code>: все teammates внутри основного терминала, работает везде. Для split-pane нужен tmux или iTerm2.</p>',
      cc: '<code>teammateMode</code> в <code>~/.claude/settings.json</code> или флаг <code>--teammate-mode</code>. Split-pane не работает во встроенном терминале VS Code, в Windows Terminal и Ghostty.',
      status: 'experimental',
      since: '2.1.234',
      delta: 'changed',
      deltaNote: 'Настройка teammateDefaultModel (Default teammate model в /config) удалена; модель идёт по порядку спавн-промпт → определение → env → модель лида.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'table',
      title: 'Режимы teammateMode',
      head: ['Режим', 'Что делает'],
      rows: [
        ['<code>in-process</code>', 'дефолт, все в основном терминале. Стрелки — выбрать, <kbd>Enter</kbd> — открыть транскрипт и написать, <kbd>Esc</kbd> — прервать ход, <kbd>x</kbd> — остановить'],
        ['<code>auto</code>', 'split-pane, если ты уже в tmux или в iTerm2 с <code>it2</code>, иначе in-process'],
        ['<code>tmux</code>', 'принудительно split-pane'],
        ['<code>iterm2</code>', 'нативные панели iTerm2, нужен <code>it2</code> CLI']
      ]
    },
    {
      type: 'concept',
      id: 'permissions-context',
      title: 'Права и контекст',
      essence: 'Teammates стартуют с правами лида, их запросы всплывают у лида. Проектный контекст они грузят сами, историю разговора лида — нет.',
      body: '<p><b>Права.</b> Teammate стартует с режимом лида: лид с <code>--dangerously-skip-permissions</code> — так побегут все. Свой режим на спавне не задать, только сменить потом. Если лид в <code>dontAsk</code>, teammate стартует в Manual; in-process teammate живёт по актуальным allow/deny лида. Запросы прав всплывают в сессии лида. Сообщение от другого агента помечено как пришедшее от сессии Claude, а не от тебя: teammate не одобрит права за тебя и не передаст запрещённое действие соседу.</p><p><b>Контекст.</b> При спавне teammate грузит CLAUDE.md, MCP-серверы и skills, как обычная сессия, плюс спавн-промпт лида. Историю разговора лида он не видит: всё нужное клади в спавн-промпт или в CLAUDE.md. <a href="#/lab/context/teams">Как это выглядит в окнах контекста</a>.</p>',
      cc: 'Предодобри частые операции до спавна, иначе утонешь в подтверждениях. <kbd>Shift+Tab</kbd> переключает режим прав, в том числе у teammate, когда смотришь его сессию. <code>permissions.denyInsteadOfPrompting</code> отклоняет вызов вместо запроса, и ход продолжается.',
      status: 'experimental',
      since: '2.1.317',
      delta: 'changed',
      deltaNote: 'Уточнено: при лиде в dontAsk teammate стартует в Manual, а in-process teammate работает по live allow/deny лида.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'sizing',
      title: 'Размер и нарезка',
      essence: '3–5 teammates и 5–6 задач на каждого. Задача — самодостаточная единица с ясным результатом, файлы делятся по владельцу.',
      body: '<ul><li><b>3–5 teammates</b> для большинства задач. Токены растут линейно, накладные расходы на координацию — быстрее. Три сфокусированных часто обгоняют пять расфокусированных.</li><li><b>5–6 задач на участника</b>: все загружены, и лиду есть что перераспределить, если кто-то застрял. 15 независимых задач — три участника.</li><li><b>Размер задачи</b>: функция, ревью. Слишком мелкая — координация дороже пользы, слишком крупная — долго без check-in.</li><li><b>Файлы по владельцу</b>: двое в одном файле — перезапись. Teams в worktrees не изолируются, делить приходится вручную.</li><li>Начинай с ревью и исследования без записи кода, следи и перенаправляй по ходу.</li></ul>',
      others: 'Antigravity <code>/swarm</code>: координатор обычно добавляет одного <code>@verifier</code> на каждые 2–4 workers. Он читает диффы, гоняет тесты и возвращает проблемы тому worker, который писал код. В доках Claude Code такого соотношения нет.',
      cost: 'В доках: команда тратит примерно 7x токенов от обычной сессии, когда teammates в plan mode. Блог Anthropic: мультиагентные системы обычно тратят 3–10x против одного агента.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Цифра «3–7x» из шпаргалки не подтверждается: доки дают около 7x при teammates в plan mode, блог Anthropic — 3–10x для мультиагента вообще.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' }
      ]
    },
    {
      type: 'numbers',
      title: 'Цифры',
      items: [
        { value: '3–5', label: 'teammates хватает для большинства задач', source: 'https://code.claude.com/docs/en/agent-teams' },
        { value: '5–6', label: 'задач на участника держат всех загруженными', source: 'https://code.claude.com/docs/en/agent-teams' },
        { value: '≈7x', label: 'токенов от обычной сессии, когда teammates в plan mode', source: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'code',
      lang: 'text',
      title: 'Два шаблона промпта из доков',
      code: 'Spawn three teammates to review PR #142:\n- One focused on security implications\n- One checking performance impact\n- One validating test coverage\nHave them each review and report findings.\n\nUsers report the app exits after one message instead of staying connected.\nSpawn 5 agent teammates to investigate different hypotheses. Have them talk to\neach other to try to disprove each other\'s theories, like a scientific debate.\nUpdate the findings doc with whatever consensus emerges.'
    },
    {
      type: 'concept',
      id: 'limits',
      title: 'Ограничения experimental-функции',
      essence: 'Одна команда на сессию, лид фиксирован, вложенных команд нет, /resume не возвращает in-process teammates.',
      body: '<ul><li><code>/resume</code> и <code>/rewind</code> не восстанавливают in-process teammates.</li><li>Статус задач отстаёт: teammate не пометил задачу, зависимые стоят.</li><li>Завершение медленное: teammate доделывает текущий запрос или вызов.</li><li>Одна команда на сессию, без именованных команд и шаринга между сессиями.</li><li>Teammate не порождает своих teammates. Лида нельзя сменить или передать.</li><li>У in-process teammate нет фоновых субагентов, его субагенты идут в foreground: фоновая работа не пережила бы процесс лида.</li></ul>',
      cc: 'Claude поднял субагентов вместо команды — попроси ещё раз, явно требуя agent team: одна панель агентов сама по себе этого не подтверждает. Idle-строки teammates скрываются, а не останавливаются. Осиротевшие tmux-сессии: <code>tmux ls</code>, потом <code>tmux kill-session -t &lt;name&gt;</code>.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    { type: 'section', id: 'when', title: 'Когда и с чем сочетать' },
    {
      type: 'concept',
      id: 'delegate-mode',
      title: 'Delegate mode',
      essence: 'В шпаргалке: Shift+Tab после сборки команды, и лид только координирует. В текущих доках такого режима нет.',
      body: '<p>Проблема, которую он решал, осталась: лид может начать работать сам вместо делегирования или свернуться раньше, чем закончат teammates. Лечится словами: скажи лиду дождаться teammates и только координировать. <kbd>Shift+Tab</kbd> теперь просто переключает режим прав, в том числе у teammate, когда смотришь его сессию.</p>',
      others: 'В Antigravity <code>/swarm</code> это поведение по умолчанию: координатор делит задачу, добавляет workers и отчитывается тебе, а техническую работу сам не делает. Так же устроен root planner у Cursor: держит весь scope и раздаёт задачи, но кода не пишет.',
      status: 'removed',
      delta: 'stale',
      deltaNote: 'Delegate mode (Shift+Tab) в текущих доках не найден; чтобы лид не работал сам, нужно сказать ему это словами.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' },
        { title: 'Cursor: Towards self-driving codebases', url: 'https://cursor.com/blog/self-driving-codebases' }
      ]
    },
    {
      type: 'concept',
      id: 'hybrid',
      title: 'Гибрид: команда сверху, субагенты внизу',
      essence: 'Teammate может звать своих субагентов, но не своих teammates. Роли раскладываются по границам контекста, а не по типу работы.',
      body: '<p>Двухуровневая схема: ты → лид → teammates, у каждого свой кусок (backend, security) → у каждого teammate свои субагенты для разведки и сканов. Teammates спорят между собой, а шумная работа остаётся в окнах их субагентов. Нельзя: вложенные команды, смена лида, вторая команда в сессии. У in-process teammate субагенты идут только в foreground.</p><p>Раскладка ролей: фичу и её тесты делает один агент, потому что это один контекст реализации. Отдельно выносится то, чему контекст реализации не нужен: blackbox-верификация, ревью, независимые ветки исследования. Спор двух security-агентов и конкурирующие гипотезы — работа для teammates.</p>',
      others: 'Cursor в долгих автономных прогонах (01–02.2026): плоская команда равных, которая координировалась через общий файл, провалилась, потому что без иерархии агенты стали избегать риска. Сработала иерархия: planners исследуют код и создают задачи, для отдельных областей поднимают subplanners, а workers доводят свою задачу до конца и ни с кем не общаются.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Раскладка ролей из шпаргалки (test-writer как отдельный агент) противоречит делению по границам контекста: тесты пишет тот же агент, что и фичу.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'Cursor: Scaling long-running autonomous coding', url: 'https://cursor.com/blog/scaling-agents' }
      ]
    },
    {
      type: 'table',
      title: 'Раскладка ролей по границам контекста',
      head: ['Роль', 'Механика', 'Почему'],
      rows: [
        ['фича вместе с её тестами', 'один агент: main или teammate — владелец куска', 'один контекст реализации'],
        ['ревью диффа', 'субагент, read-only', 'нужен вердикт и свежий взгляд'],
        ['blackbox-верификация', 'субагент без истории реализации', 'не заражён рассуждениями автора'],
        ['независимые ветки исследования', 'параллельные субагенты', 'свежие одноразовые контексты'],
        ['спор двух security-агентов', 'teammates', 'нужен адверсариальный обмен'],
        ['конкурирующие гипотезы по багу', 'teammates, 3–5', 'против анкоринга на первой теории'],
        ['оркестратор', 'main или лид', 'синтез результата']
      ]
    },
    {
      type: 'versus',
      title: 'Subagents или agent team',
      left: { title: 'Subagents', items: [
        'отчитываются только вызвавшему',
        'всей работой управляет main',
        'результат суммируется в контекст main',
        'дешевле',
        'stable'
      ] },
      right: { title: 'Agent team', items: [
        'пишут друг другу напрямую по имени',
        'общий task list, самозахват задач',
        'каждый — отдельная полноценная сессия',
        'около 7x токенов, когда teammates в plan mode',
        'experimental, за флагом'
      ] }
    },
    {
      type: 'concept',
      id: 'when-team',
      title: 'Когда команда оправдана',
      essence: 'Команда нужна, когда воркерам надо спорить и обмениваться находками, а куски независимы по файлам. Иначе — субагенты или один агент.',
      body: '<p>Вопросы по порядку. Задача реально требует параллелизма? Нет — одна сессия плюс skills для самопроверки. Воркерам нужно общаться между собой? Нет, важен только результат — субагенты. Да, но они правят одни и те же файлы или между кусками много зависимостей — всё равно субагенты. Куски независимы — agent team.</p><p>В отладке спор и есть механизм. Последовательное исследование страдает от анкоринга на первой теории. Когда несколько независимых teammates пытаются опровергнуть друг друга, выжившая теория скорее всего и есть корневая причина.</p>',
      when: [
        'ревью и исследование, где участники оспаривают выводы друг друга',
        'отладка конкурирующими гипотезами',
        'новые модули, где у каждого свой кусок файлов',
        'фронт и бэк, по владельцу на слой'
      ],
      whenNot: [
        'последовательные задачи',
        'правки одного файла',
        'много зависимостей между кусками',
        'рутина'
      ],
      cc: 'Детерминированную логику повторов шпаргалка отправляла в Agent SDK. Теперь её закрывают dynamic workflows: там план держит скрипт.',
      others: '<a href="https://cognition.com/blog/multi-agents-working">Cognition</a> (04.2026): работает узкий класс схем, где писатель один, а остальные агенты добавляют интеллект, а не действия; для роёв параллельных писателей прежний вывод «Don’t Build Multi-Agents» в силе. <a href="https://www.thoughtworks.com/radar/techniques/coding-agent-swarms">Thoughtworks Radar</a> в 04.2026 поставил coding agent swarms в Caution: дорого и незрело. Почему от роёв ушли (в том числе Gas Town) — <a href="#/ch/outdated/swarms">в главе 16</a>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Для детерминированной логики повторов теперь есть dynamic workflows, а не только Agent SDK; по умолчанию Anthropic советует начинать с одного агента.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'When to fold subagents into your main agent loop', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' }
      ]
    },
    {
      type: 'steps',
      title: 'Что настроить до включения команд',
      items: [
        { title: 'Роли в .claude/agents/', html: 'Проектные определения в git, ревьюеры read-only. Потом эти же определения станут ролями teammates.' },
        { title: 'Хук там, где tools груб', html: '<code>PreToolUse</code> на Bash, если доступ нужен, но не ко всем командам.' },
        { title: 'TaskCompleted на красные тесты', html: 'Exit code 2, пока тесты не зелёные.' },
        { title: 'Флаг и первая команда', html: 'Включи <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS</code> и начни с ревью PR тремя teammates с разными линзами.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Нужна фича: новый эндпоинт FastAPI, миграция и тесты к ним, всё в одном модуле. Коллега предлагает команду: backend-teammate, test-writer-teammate и reviewer-teammate. Что лучше?',
      options: [
        { t: 'Один агент делает эндпоинт, миграцию и тесты, дифф проверяет read-only субагент со свежим контекстом', ok: true, why: 'Фича и её тесты — один контекст реализации. Ревью этот контекст не нужен, поэтому его и стоит вынести. Команда здесь не окупится.' },
        { t: 'Команда, как предложил коллега', ok: false, why: 'Общие файлы и последовательные зависимости — как раз случай, когда команда не оправдана. Плюс кратный расход токенов и «испорченный телефон» между ролями.' },
        { t: 'Субагенты по ролям: implementer, test-writer, reviewer', ok: false, why: 'Это деление по типу работы. Test-writer не видит контекста реализации, и координация съедает больше, чем сама работа.' },
        { t: 'Команда из 5 teammates, пусть спорят о дизайне', ok: false, why: 'Спор окупается на конкурирующих гипотезах. Здесь задача ясная и последовательная.' }
      ]
    },
  ]
});
