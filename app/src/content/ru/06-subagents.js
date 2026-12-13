ATLAS.addChapter({
  id: 'subagents',
  num: 6,
  part: 'cc',
  title: 'Subagents и fork',
  subtitle: 'Отдельный контекст, наверх — только сводка',
  lead: 'Subagent — отдельное окно для побочной работы: черновик остаётся там, наверх приходит сводка. Его берут ради параллельной работы, шумного вывода, свежего ревьюера и узких прав, а не ради экономии окна. Глава о том, как определить субагента, что он видит на старте, чем от него отличается fork и что поменялось с июля: вложенность, fork mode, порядок выбора модели.',
  checked: '2026-11-26',
  related: ['split', 'teams', 'workflows'],
  blocks: [
    { type: 'section', id: 'basics', title: 'Что это и как определить' },
    {
      type: 'concept',
      id: 'what',
      title: 'Subagent: своё окно, наверх только сводка',
      essence: 'Отдельный инстанс со своим context window, промптом, инструментами и правами. Черновую работу делает у себя, вызывающему возвращает только отчёт.',
      body: '<p>Main-сессия вызывает инструмент <code>Agent</code> и пишет промпт делегирования. Субагент работает в своём окне: ищет, читает файлы, смотрит логи. Весь этот вывод остаётся у него. В окно main приходит только финальный отчёт, поэтому main растёт на сводку, а не на сырой вывод.</p><p>План держит main: Claude ход за ходом решает, кого и с чем запустить, и сам синтезирует результаты. Субагент отчитывается только тому, кто его вызвал. Своё определение стоит заводить, когда раз за разом поднимаешь одного и того же воркера с одними и теми же инструкциями.</p>',
      when: [
        'побочная задача завалит main поиском, логами или файлами, к которым ты не вернёшься',
        'нужны жёсткие ограничения инструментов или прав',
        'независимые куски можно делать параллельно со свежим контекстом',
        'нужен ревьюер, который не видел, как писался код'
      ],
      whenNot: [
        'частые итерации и общий контекст между фазами',
        'быстрая точечная правка, важна латентность',
        'только чтобы «защитить окно» или получить ответ лучше (<a href="#/ch/outdated/subagent-default">устаревший подход</a>)'
      ],
      cost: 'Каждый субагент — отдельный расход токенов, а иногда и времени: свежему субагенту нужно заново собрать контекст, который у main уже был. Много подробных отчётов тоже съедят контекст main.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Best practices (11.2026) больше не советуют субагента ради защиты окна или «лучшего ответа»: он окупается параллельностью, шумным выводом, свежим ревьюером и узкими правами.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'Claude Code docs: Best practices — Know what subagents cost', url: 'https://code.claude.com/docs/en/best-practices' }
      ]
    },
    { type: 'lab', id: 'context' },
    {
      type: 'concept',
      id: 'builtin',
      title: 'Встроенные агенты',
      essence: 'Explore, Plan, general-purpose и новый claude доступны без всякой настройки. Explore и Plan не грузят CLAUDE.md, чтобы разведка была дешёвой.',
      body: '<p>Встроенные агенты наследуют права родителя плюс свои ограничения инструментов.</p><ul><li><b>Explore</b> — разведка кода, только чтение. Claude задаёт тщательность: quick, medium или very thorough.</li><li><b>Plan</b> — разведка для plan mode, только чтение.</li><li><b>general-purpose</b> — многошаговые задачи с разведкой и действиями.</li><li><b>claude</b> — универсальный агент, дефолтный для фоновых сессий.</li><li>служебные statusline-setup и claude-code-guide.</li></ul><p>Explore и Plan пропускают CLAUDE.md и git status родителя. Модель Explore наследуется от main, на Claude API не выше Opus; если main на Fable, на подписке Explore работает на Opus. Свой агент с именем <code>Explore</code> перебивает встроенного вместе со своим полем <code>model</code>.</p>',
      cc: 'Запретить одного: <code>permissions.deny: ["Agent(Explore)"]</code>. Убрать Explore и Plan: <code>CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS=1</code>. Убрать все встроенные в headless и Agent SDK: <code>CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS=1</code>.',
      others: 'Встроенные агенты есть и у других: у Codex — <code>default</code>, <code>worker</code> и <code>explorer</code>; у Cursor — Explore и Browser; у Gemini CLI — <code>codebase_investigator</code>, <code>cli_help</code>, <code>generalist</code> и <code>browser_agent</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Добавился встроенный агент claude, дефолтный для фоновых сессий; при main на Fable Explore на подписке работает на Opus.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'definition',
      title: 'Определение: scope и frontmatter',
      essence: 'Markdown-файл: frontmatter задаёт инструменты, модель и права, тело становится системным промптом. При совпадении name побеждает scope выше.',
      body: '<p>Тело файла — системный промпт. Субагент получает его и базовые детали окружения, а не полный промпт Claude Code. Обязательны только <code>name</code> и <code>description</code>; по <code>description</code> Claude решает, делегировать ли, так что от формулировки зависит, позовут ли агента вообще.</p><p>Приоритет при одинаковом <code>name</code>: managed settings → флаг <code>--agents</code> (JSON, только на сессию) → <code>.claude/agents/</code> → <code>~/.claude/agents/</code> → плагин. Проектные каталоги ищутся вверх до корня репозитория, подпапки сканируются рекурсивно, но идентификатор берётся только из <code>name</code>. У плагина подпапка входит в id (<code>my-plugin:review:security</code>), а поля <code>hooks</code>, <code>mcpServers</code> и <code>permissionMode</code> игнорируются.</p>',
      cc: 'Правка файла подхватывается следующим делегированием без перезапуска. Коллизии одинаковых <code>name</code> находит <code>/doctor</code>. Проектные определения держи в git.',
      others: 'Формат почти везде тот же. Codex: TOML-файлы в <code>.codex/agents/</code> и <code>~/.codex/agents/</code>. Cursor: Markdown в <code>.cursor/agents/</code>, читает и <code>.claude/agents/</code>, при совпадении имён побеждает <code>.cursor/</code>. Copilot в VS Code: <code>.github/agents/*.agent.md</code>. Gemini CLI: Markdown в <code>.gemini/agents/</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Новые поля omitClaudeMd, autoCompactWindow, experimental.cacheTtl и значение permissionMode: manual; name до 256 символов и без «:».',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'code',
      lang: 'md',
      title: '.claude/agents/security-reviewer.md',
      code: '---\nname: security-reviewer\ndescription: Ревью диффа на безопасность. Use proactively after code changes.\ntools: Read, Grep, Glob, Bash\nmodel: sonnet\neffort: high\nmaxTurns: 30        # по исчерпании вернёт частичный результат\nmemory: project\n---\nТы ревьюер безопасности FastAPI-проекта. Проверь дифф на инъекции,\nошибки авторизации и утечку секретов. Выведи находки списком\nс severity. Никогда не изменяй файлы.'
    },
    {
      type: 'table',
      title: 'Поля frontmatter, о которых нет отдельного раздела',
      head: ['Поле', 'Что делает'],
      rows: [
        ['<code>name</code>', 'до 256 символов, без <code>:</code>; хуки получают его как <code>agent_type</code>'],
        ['<code>maxTurns</code>', 'лимит агентных ходов; по исчерпании агент отдаёт частичный результат, и его можно продолжить'],
        ['<code>background</code>', '<code>true</code> — всегда запускать в фоне'],
        ['<code>effort</code>', '<code>low</code> … <code>max</code>, перекрывает сессионный'],
        ['<code>isolation</code>', '<code>worktree</code> — временный git worktree; ветвится от default branch, а не от HEAD родителя'],
        ['<code>experimental.cacheTtl</code>', 'продлевает prompt cache агента с 5 минут до часа'],
        ['<code>omitClaudeMd</code>, <code>autoCompactWindow</code>', 'новые поля; <code>autoCompactWindow</code> учитывается и у in-process teammate'],
        ['<code>initialPrompt</code>', 'первый ход, который уходит сам, когда агент работает главной сессией через <code>--agent</code>']
      ]
    },
    { type: 'section', id: 'config', title: 'Модель, инструменты, права' },
    {
      type: 'concept',
      id: 'model',
      title: 'Какая модель достанется субагенту',
      essence: 'Параметр вызова → model в определении → env → модель main. Env больше не стоит первым: определение агента его перебивает.',
      body: '<p>Порядок разрешения:</p><ol><li>параметр <code>model</code> конкретного вызова;</li><li>поле <code>model</code> в определении (<code>sonnet</code>, <code>opus</code>, <code>haiku</code>, <code>fable</code>, полный ID или <code>inherit</code>, дефолт — <code>inherit</code>);</li><li>переменная <code>CLAUDE_CODE_SUBAGENT_MODEL</code>;</li><li>модель main-сессии.</li></ol><p>Каждое значение сверяется с <code>availableModels</code> организации: запрещённое пропускается, берётся наследованная модель. Extended thinking наследуется от main, отдельной настройки на субагента нет. Типичный рычаг цены: сильная модель в main, дешёвая в <code>model</code> у воркеров с узкой задачей.</p>',
      cc: 'Чтобы модель из env получили все субагенты, независимо от определений: <code>CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1</code>. Effort субагентов по умолчанию: <code>CLAUDE_CODE_SUBAGENT_EFFORT</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Раньше первой шла env CLAUDE_CODE_SUBAGENT_MODEL; теперь она третья, а сделать её главной можно через CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'tools',
      title: 'Два фильтра инструментов',
      essence: 'Пул main проходит фильтр для всех субагентов, у фоновых — ещё и второй. Одно определение даёт разный набор инструментов в foreground и в фоне.',
      body: '<p><b>Фильтр 1</b> снимает у любого субагента, даже если инструмент указан в <code>tools</code>: <code>AskUserQuestion</code>, <code>EnterPlanMode</code>, <code>ExitPlanMode</code> (кроме <code>permissionMode: plan</code>), <code>ScheduleWakeup</code>, <code>Workflow</code>, <code>propose_skills</code> и несколько служебных.</p><p><b>Фильтр 2</b> у фоновых: все MCP-инструменты остаются, из встроенных — короткий список: Read, Grep, Glob, Bash, Edit, Write, WebFetch, WebSearch, Skill, Monitor, SendMessage, LSP, поиск skills и плагинов, <code>SubagentHandback</code> и ещё несколько.</p><p>Fork проходит мимо обоих фильтров и получает точный пул main. Удаление молчаливое. Если из <code>tools</code> не разрешилась ни одна запись, субагент обычно не стартует, а <code>Agent</code> возвращает ошибку со списком нерешённых записей.</p>',
      cc: 'Сначала применяется <code>disallowedTools</code>, потом <code>tools</code> против остатка; инструмент из обоих списков удаляется. Целый MCP-сервер: <code>mcp__&lt;server&gt;</code> или <code>mcp__&lt;server&gt;__*</code>; все MCP в denylist: <code>mcp__*</code>.',
      cost: 'С fork mode именованные субагенты в интерактиве идут в фоне, так что фильтр 2 действует почти всегда. Проверь, что нужный инструмент не срезан.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Из фильтра 1 ушёл TaskOutput, добавился propose_skills; фоновым дали LSP, поиск skills и плагинов, SubagentHandback.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'permissions-hooks',
      title: 'Права и хуки',
      essence: 'permissionMode задаёт режим, но режим родителя часто сильнее. Хук PreToolUse даёт контроль тоньше, чем список tools.',
      body: '<p>Режимы: <code>default</code>, <code>acceptEdits</code>, <code>auto</code>, <code>dontAsk</code>, <code>bypassPermissions</code>, <code>plan</code> и новое значение <code>manual</code>. Если родитель в <code>bypassPermissions</code> или <code>acceptEdits</code>, это не переопределить. Если родитель в auto mode, субагент тоже в auto, а его <code>permissionMode</code> игнорируется. Сообщение от агента-родителя — указание по задаче, но никогда не одобрение прав за тебя.</p><p><b>Хуки.</b> Во frontmatter: <code>PreToolUse</code>, <code>PostToolUse</code> и <code>Stop</code> (становится <code>SubagentStop</code>), действуют, пока агент активен. В settings.json: <code>SubagentStart</code> и <code>SubagentStop</code> с матчером по имени агента. Приём: агенту дан Bash, а скрипт в <code>PreToolUse</code> выходит с кодом 2 на <code>INSERT|UPDATE|DELETE|DROP|…</code>. Вызов блокируется, stderr уходит Claude.</p>',
      cc: '<code>permissions.denyInsteadOfPrompting</code>: вызов, который ждал бы разрешения, отклоняется, а ход продолжается. Подходит для автономных субагентов. В auto mode классификатор проверяет субагента при делегировании (может запретить) и при возврате (только предупреждает).',
      cost: '<code>tools</code> — грубый контроль (Bash есть или нет), хук — тонкий (какие именно команды).',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Новое значение permissionMode: manual; настройка permissions.denyInsteadOfPrompting для автономных агентов.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'How we built Claude Code auto mode', url: 'https://www.anthropic.com/research/claude-code-auto-mode' }
      ]
    },
    {
      type: 'concept',
      id: 'skills-mcp-memory',
      title: 'Skills, MCP и память',
      essence: 'skills предзагружает знания, mcpServers даёт инструменты только этому агенту, memory — каталог, который живёт между сессиями.',
      body: '<ul><li><b><code>skills</code></b> инжектит полное содержимое skills на старте. Поле управляет тем, что предзагружено, а не тем, что доступно: через инструмент <code>Skill</code> агент найдёт и остальные. Запретить — убрать <code>Skill</code> из <code>tools</code>. Skills с <code>disable-model-invocation: true</code> предзагрузить нельзя.</li><li><b><code>mcpServers</code></b>: инлайновый сервер поднимается при старте агента и гаснет по завершении, строковая ссылка переиспользует соединение main. Описания инструментов не тратят контекст main.</li><li><b><code>memory</code></b>: <code>user</code> — <code>~/.claude/agent-memory/&lt;agent&gt;/</code>, <code>project</code> — <code>.claude/agent-memory/&lt;agent&gt;/</code> (рекомендуемый дефолт, едет через git), <code>local</code> — то же, но вне git. В промпт добавляются первые 200 строк или 25 КБ <code>MEMORY.md</code>, Read/Write/Edit включаются сами.</li></ul>',
      when: ['ревьюер с <code>memory: project</code> копит паттерны проекта', 'тяжёлый MCP (браузер, GitHub) нужен одному агенту, а не всей сессии'],
      cc: 'Память субагента — часть auto memory: если auto memory выключена, поле <code>memory</code> не действует. Политики <code>--strict-mcp-config</code>, managed MCP и allow/deny распространяются и на серверы из frontmatter.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code docs: Skills', url: 'https://code.claude.com/docs/en/skills' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'В settings.json задано CLAUDE_CODE_SUBAGENT_MODEL=haiku, чтобы экономить. У security-reviewer во frontmatter стоит model: opus. Claude вызывает его без параметра model. На какой модели он работает?',
      options: [
        { t: 'opus', ok: true, why: 'Поле model в определении стоит выше env. Чтобы haiku получили все, нужен CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1.' },
        { t: 'haiku: env всегда побеждает', ok: false, why: 'Так было в июльских конспектах. Сейчас env стоит третьей, после параметра вызова и поля model.' },
        { t: 'на модели main-сессии', ok: false, why: 'Модель main — последний шаг, до него дело доходит, только если не задано ничего выше.' },
        { t: 'haiku, потому что фоновые субагенты всегда идут на дешёвой модели', ok: false, why: 'Фон влияет на набор инструментов (фильтр 2), а не на модель.' }
      ]
    },
    { type: 'section', id: 'run', title: 'Вызов, контекст и fork' },
    {
      type: 'concept',
      id: 'invoke',
      title: 'Вызов, foreground и фон',
      essence: 'Субагента зовут по description, по имени, через @-mention или делают главной сессией. С fork mode Claude в интерактиве его не ждёт: всё уходит в фон.',
      body: '<p>Способы, от мягкого к жёсткому: Claude сам делегирует по <code>description</code>; ты называешь агента в промпте, а решает Claude; <code>@agent-&lt;name&gt;</code> гарантирует запуск именно его, но не содержание промпта делегирования; <code>--agent &lt;name&gt;</code> запускает всю сессию с его промптом, инструментами и моделью, и его промпт полностью заменяет дефолтный.</p><p>В фоне main не блокируется. Запрос прав всплывает в main с именем агента: одобрить или Esc, чтобы отклонить один вызов, не убивая агента. Результат приходит уведомлением в одном из следующих ходов. С fork mode Claude в интерактиве вообще не ждёт субагентов, все идут в фоне.</p>',
      cc: 'Чтобы Claude снова ждал результата, нужно выключить fork mode: <code>CLAUDE_CODE_FORK_SUBAGENT=0</code>. <kbd>Ctrl+B</kbd> отправляет задачу в фон, <code>CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1</code> выключает фон совсем. Для проактивности — «use proactively» в <code>description</code>. Агент по умолчанию для проекта: <code>"agent"</code> в <code>.claude/settings.json</code>.',
      status: 'stable',
      since: '2.1.302',
      delta: 'changed',
      deltaNote: 'Раньше Claude запускал субагента в foreground, когда результат нужен сразу; с fork mode в интерактиве все субагенты идут в фоне.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'context-resume',
      title: 'Контекст на старте и resume',
      essence: 'Не-fork субагент стартует с чистого окна, история main до него не доходит. Resume продолжает его со всей собственной историей.',
      body: '<p>Окно субагента собирается заново, его размер задаёт модель субагента. Из диалога main он знает только то, что Claude написал в task message. CLAUDE.md приходит всем, кроме Explore и Plan; их отчёты main читает уже с полным CLAUDE.md, так что большинству правил доходить до разведчика не нужно. Ограничения («не трогай <code>vendor/</code>») пиши в промпте делегирования явно, отдельной строкой: при пересказе теряются прежде всего они (<a href="#/ch/split/telephone">испорченный телефон</a>).</p><p><b>Resume.</b> Каждый вызов создаёт новый инстанс. Чтобы продолжить старый, Claude шлёт <code>SendMessage</code> по ID или имени, и завершённый агент продолжает в фоне со всей историей: вызовы, результаты, рассуждения. Agent teams для этого не нужны. Explore и Plan одноразовые. Агента, которого ты остановил сам (<code>x</code> в <code>/tasks</code>), <code>SendMessage</code> не будит.</p>',
      cc: 'Транскрипты: <code>~/.claude/projects/{project}/{sessionId}/subagents/agent-{agentId}.jsonl</code>, компакция main их не трогает, чистятся через <code>cleanupPeriodDays</code>. В <code>/tasks</code> строка «Earlier in this session» открывает завершённого агента, и ему можно написать даже после рестарта. Агента, упёршегося в <code>maxTurns</code>, тоже можно продолжить.',
      status: 'stable',
      since: '2.1.319',
      delta: 'changed',
      deltaNote: 'В /tasks появилась строка «Earlier in this session»: завершённому субагенту можно написать и после рестарта.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'versus',
      title: 'Что попадает в окно субагента',
      left: { title: 'Доходит', items: [
        'его системный промпт и детали окружения, не полный промпт Claude Code',
        'task message — промпт делегирования от Claude',
        'CLAUDE.md всей иерархии и снимок git status (кроме Explore и Plan)',
        'skills из поля <code>skills</code>',
        'список main и именованных соседей, если в <code>tools</code> есть <code>SendMessage</code>'
      ] },
      right: { title: 'Не доходит', items: [
        'история диалога main',
        'output style',
        'auto memory main',
        'размер окна родителя'
      ] }
    },
    {
      type: 'concept',
      id: 'fork',
      title: 'Fork против именованного субагента',
      essence: 'Fork наследует весь диалог, промпт, инструменты и модель main. Именованный субагент стартует с нуля и знает только task prompt.',
      body: '<p>Именованный субагент получает определение и промпт делегирования. Fork получает всю историю main, тот же системный промпт, те же инструменты (мимо обоих фильтров) и ту же модель. Обратно оба возвращают только финальный результат.</p><p>Префикс у форка совпадает с родительским, поэтому его первый запрос переиспользует prompt cache main. Для задачи, которой нужен тот же контекст, fork дешевле свежего субагента. Fork mode теперь включён по умолчанию, и Claude сам решает, когда форкнуть. Форк не порождает дальнейших форков.</p>',
      when: [
        'именованному агенту понадобилось бы слишком много вводных',
        'попробовать несколько подходов параллельно из одной точки',
        'консультант, которому нужна вся картина: второе мнение по ходу работы'
      ],
      whenNot: [
        'нужен узкий набор инструментов или другая модель',
        'нужен свежий взгляд без рассуждений main: ревью, blackbox-проверка'
      ],
      cc: '<code>/subtask</code> запускает форк-субагента, <code>/fork</code> копирует всю сессию в новую фоновую (её видно в agent view). Форку можно дать <code>isolation: worktree</code>. Запретить форки: <code>Agent(fork)</code> в deny или <code>CLAUDE_CODE_FORK_SUBAGENT=0</code>.',
      others: 'У Cursor, Copilot в VS Code и Gemini CLI субагент стартует с чистой историей; в доках Codex опции унаследовать диалог тоже нет. <a href="https://cognition.com/blog/multi-agents-working">Cognition</a> консультанту («smart friend») отдаёт fork полного контекста, а ревьюеру — чистый контекст.',
      status: 'stable',
      since: '2.1.302',
      delta: 'changed',
      deltaNote: 'Fork mode включён по умолчанию, и Claude форкает сам; /subtask запускает форк-субагента, а /fork теперь копирует сессию в новую фоновую.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'table',
      title: 'Fork и именованный субагент',
      head: ['', 'Fork', 'Именованный субагент'],
      rows: [
        ['Контекст', 'вся история main', 'свежий + task prompt'],
        ['Промпт и инструменты', 'как у main, без фильтров', 'из определения, с фильтрами'],
        ['Модель', 'как у main', 'по порядку разрешения'],
        ['Prompt cache', 'общий с main', 'свой'],
        ['Обратно', 'финальный результат', 'финальный результат']
      ]
    },
    {
      type: 'concept',
      id: 'nesting',
      title: 'Вложенность и лимиты',
      essence: 'Субагенты по умолчанию порождают своих, до 3 уровней ниже main. Лимита на сессию больше нет: держат только глубина и 20 одновременных.',
      body: '<p>Зачем: делегированная задача сама распадается на подзадачи, например ревьюер отправляет верификатора на каждую находку. Вывод внуков до main не доходит, наверх приходит сводка верхнего субагента. Каждый уровень сжимает результат для своего вызывающего.</p><p>Лимитов два. <b>Глубина</b>: до 3 уровней ниже main. <b>Одновременность</b>: 20 субагентов; при превышении спавн падает с <code>Concurrent subagent limit reached</code> и указанием не повторять. Resume завершённого агента занимает слот без проверки, так что счётчик может выйти за предел. Лимит 200 спавнов за сессию убран.</p>',
      cc: 'Выключить вложенность: <code>CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1</code>. Запретить детей одному агенту: убрать <code>Agent</code> из его <code>tools</code>. Одновременность: <code>CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS</code>; при <code>ultracode</code> лимит 20 не применяется. Панель под полем ввода показывает дерево со счётчиком потомков <code>(+N)</code>.',
      cost: 'Main видит только сводку верхнего уровня; детали внуков остаются в их транскриптах.',
      others: 'Gemini CLI: субагенты не вызывают других субагентов. Copilot в VS Code: вложенность выключена по умолчанию, с <code>chat.subagents.allowInvocationsFromSubagents</code> — до 5 уровней.',
      status: 'stable',
      since: '2.1.219',
      delta: 'changed',
      deltaNote: 'Вложенность теперь включена по умолчанию, до 3 уровней; лимит 200 субагентов за сессию (CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION) убран.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'numbers',
      title: 'Цифры',
      items: [
        { value: '3', label: 'уровня вложенности ниже main по умолчанию', source: 'https://code.claude.com/docs/en/sub-agents' },
        { value: '20', label: 'субагентов одновременно; при ultracode лимит не действует', source: 'https://code.claude.com/docs/en/sub-agents' },
        { value: '5 мин', label: 'живёт prompt cache субагента по умолчанию; продлевается до часа', source: 'https://code.claude.com/docs/en/sub-agents' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Отчёт субагента — недоверенный текст',
      html: '<p>Субагент читал файлы, страницы и вывод команд, которых ты не видел. Перед тем как отчёт прочтёт Claude, его сканируют: текст под <code>&lt;system-reminder&gt;</code> или строки <code>Human:</code> и <code>Assistant:</code> экранируются обратным слэшем, а если отчёт имитирует служебный тег или упоминает <code>bypassPermissions</code>, в начало ставится маркер. Сканер ничего не удаляет и не судит, вреден ли текст. Защищают права и песочница: вызов, к которому подтолкнёт отчёт, всё равно проходит проверки. Anthropic называет этот риск multi-agent trust escalation: выводу субагента верят больше, чем сырому выводу инструмента.</p>'
    },
    {
      type: 'concept',
      id: 'patterns',
      title: 'Паттерны и выбор механики',
      essence: 'Три рабочих паттерна: изолировать шумное, разведать параллельно, сцепить цепочкой. Но сначала проверь, не справится ли один агент со skills.',
      body: '<ul><li><b>Изоляция шума</b>: тесты, выкачка доков, разбор логов — многословный вывод остаётся у субагента.</li><li><b>Параллельная разведка</b>: несколько субагентов на независимые области, Claude синтезирует.</li><li><b>Цепочка</b>: субагент A находит проблемы, B их чинит.</li></ul><p>Выбор: частые итерации и общий контекст — main; самодостаточная работа, чей вывод не нужен, — субагент; переиспользуемый промпт в контексте main — skill; быстрый вопрос по тому, что уже в диалоге, — <code>/btw</code>; воркерам нужно говорить друг с другом — agent teams; десятки агентов по повторяемому плану — dynamic workflow.</p>',
      when: [
        'качество измеримо падает от раздутого контекста',
        'нужны параллельные задачи со свежими одноразовыми контекстами',
        'агент путается в инструментах или в промпте конфликтуют инструкции'
      ],
      whenNot: [
        'деление «по оргструктуре»: планировщик, реализатор, тестировщик',
        'фича и её тесты — один контекст, их делает один агент'
      ],
      cc: 'Практики из доков: один субагент — одна задача; подробный <code>description</code>; минимум прав; проектные определения в git.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Anthropic в 2026 советует сначала один цикл со skills и tool search, субагентов — только по трём причинам; для десятков агентов появились dynamic workflows.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'When to fold subagents into your main agent loop', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Ты час обсуждал с main-сессией архитектуру модуля и отверг два варианта. Теперь хочешь параллельно попробовать три реализации, и каждой нужно всё, о чём вы договорились. Что запустить?',
      options: [
        { t: 'Три fork, каждому isolation: worktree', ok: true, why: 'Fork наследует всю историю main и переиспользует её prompt cache, так что вводные не теряются и стоят дешевле. Worktree разводит правки по копиям репозитория.' },
        { t: 'Три general-purpose субагента с подробным промптом делегирования', ok: false, why: 'Именованный субагент знает только task prompt. Пересказ часового обсуждения теряет детали и не использует кэш main.' },
        { t: 'Agent team из трёх teammates', ok: false, why: 'Teammate тоже не получает историю лида, только спавн-промпт и проектный контекст. И это самый дорогой вариант.' },
        { t: '/btw три раза подряд', ok: false, why: '/btw видит контекст, но работает без инструментов, и его ответ не попадает в историю. Реализацию так не сделать.' }
      ]
    }
  ]
});
