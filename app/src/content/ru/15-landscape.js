ATLAS.addChapter({
  id: 'landscape',
  num: 15,
  part: 'beyond',
  title: 'Ландшафт: вендоры, фреймворки, стандарты',
  subtitle: 'Кто что выпустил в 2026 и как это ложится на модель Claude Code',
  lead: 'Атлас учит на Claude Code, а эта глава — карта остального: harness, фреймворки, coding-агенты, протоколы и платформы других вендоров на ноябрь 2026. Главный вывод: отрасль сошлась к модели «один агентный цикл», поэтому то, что ты знаешь о Claude Code, переносится на остальных.',
  checked: '2026-11-26',
  related: ['patterns', 'basics', 'outdated'],
  blocks: [
    { type: 'section', id: 'vendors-azure', title: 'Вендоры и Azure' },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Как читать главу',
      html: '<p>Механики в атласе показаны на Claude Code, потому что отрасль пришла к той же модели. Эта глава не учит пользоваться каждым продуктом. Она показывает, что где лежит и как называется у других.</p><ul><li>Статусы и даты сверены 2026-11-26 и быстро устаревают: перед решением открой источник.</li><li>Паттерны под разными именами — в <a href="#/ch/patterns/handoff-vs-tools">главе 2</a>, устаревшие подходы — в <a href="#/ch/outdated">главе 16</a>.</li></ul>'
    },
    {
      type: 'concept',
      id: 'convergence',
      title: 'Конвергенция: у всех один цикл',
      essence: 'В 2026 каждый крупный вендор и фреймворк выпустил свой harness: цикл, tools, файлы, skills, compaction, subagents. «Один цикл» стал отраслевым дефолтом.',
      body: '<p>Harness — обвязка вокруг модели: крутит цикл вызовов, исполняет tools, управляет контекстом и разрешениями. В 2026 его выпустили почти все, и состав совпадает с Claude Code:</p><ul><li>цикл с лимитом итераций;</li><li>файловая система или песочница;</li><li>skills с подгрузкой по требованию;</li><li>compaction длинной истории;</li><li>todo и режим плана;</li><li>subagents или фоновые агенты.</li></ul><p>Фреймворки, которые раньше продавали графы и роли, теперь кладут такой harness сверху. Модель «по умолчанию один агентный цикл» стала отраслевой, и знание Claude Code переносится на остальных.</p>',
      cc: 'Claude Code — тот же harness в CLI. Agent SDK отдаёт его как библиотеку, <a href="#/ch/memory/managed-agents">Managed Agents</a> — как облачный сервис.',
      cost: 'В деталях harness различаются. В Microsoft Agent Framework compaction работает, только если задан бюджет токенов или своя стратегия, а skills в Python включаются отдельно.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'В конспектах harness описан только на примере Claude Code; теперь такой же цикл есть у всех крупных вендоров и фреймворков.',
      sources: [
        { title: 'Microsoft Learn: Agent Harness', url: 'https://learn.microsoft.com/en-us/agent-framework/concepts/harness' },
        { title: 'OpenAI: Introducing the Agents API', url: 'https://openai.com/index/introducing-the-agents-api/' },
        { title: 'AWS: AgentCore harness is now generally available', url: 'https://aws.amazon.com/about-aws/whats-new/2026/06/amazon-bedrock-agentcore-harness-generally-available' }
      ]
    },
    {
      type: 'table',
      title: 'Harness у вендоров и фреймворков',
      head: ['Harness', 'Чей', 'Что внутри', 'Статус на 2026-11'],
      rows: [
        ['Agent Harness', 'Microsoft Agent Framework', 'compaction, todo и plan/execute, file memory, skills, approvals, OpenTelemetry; фоновые агенты по желанию', 'released 2026-07-22'],
        ['Agents API', 'OpenAI', 'harness Codex как сервис: subagents, compaction, tool search, skills, песочницы', 'public beta с 2026-09-10'],
        ['AgentCore harness', 'AWS', 'цикл, tools через gateway, файловая система и shell, skills, память', 'GA с 2026-06-17'],
        ['Strands Harness', 'AWS, open source', 'harness поверх Strands Agents SDK', 'open source с 2026-09-21'],
        ['Microsoft Copilot harness', 'Foundry Agent Service', 'Microsoft крутит цикл и песочницу, ты даёшь знания, skills и tools', 'public preview'],
        ['Deep Agents', 'LangChain', 'harness поверх LangGraph, async subagents', 'async subagents с 2026-11-05'],
        ['Pydantic AI v2', 'Pydantic', 'capability как единый примитив и отдельный пакет Harness', 'v2 с 2026-06-23'],
        ['Letta Code', 'Letta', 'память в git-файлах, skills, subagents', 'флагман Letta с 2026-03']
      ]
    },
    {
      type: 'concept',
      id: 'vendors',
      title: 'Позиции OpenAI, Google и AWS',
      essence: 'Все трое начинают с одного агента. OpenAI отдаёт harness Codex как API, Google делает граф основой ADK 2.0, AWS строит лестницу в Strands.',
      body: '<ul><li><b>OpenAI.</b> Practical guide: «maximize a single agent’s capabilities first». Делить, когда логика слишком сложна или tools перегружены: одни агенты справляются с 15+ чёткими tools, другие путаются и в менее чем 10 пересекающихся. Agents SDK даёт два паттерна: manager (agents as tools) и decentralized handoffs. Статья <b>harness engineering</b> (2026-02-11): около миллиона строк без ручного кода, AGENTS.md на ~100 строк как оглавление.</li><li><b>Google.</b> ADK 2.0 строит workflow графом: «for production-grade reliability, you need full deterministic control over your application flow». SequentialAgent, ParallelAgent и LoopAgent в ADK TypeScript 2.0 помечены deprecated.</li><li><b>AWS.</b> Strands: сначала один агент, потом agents as tools, затем swarm, graph или workflow. A2A — для агентов других платформ.</li></ul><p>Как имена паттернов соотносятся — в <a href="#/ch/patterns/handoff-vs-tools">handoff или agents as tools</a> и <a href="#/ch/patterns/decentralized">децентрализованных паттернах</a>.</p>',
      cc: 'Аналог Agents API у Anthropic — <a href="#/ch/memory/managed-agents">Managed Agents</a>. AGENTS.md Claude Code читает, если в проекте нет CLAUDE.md.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'В конспектах только позиция Anthropic; теперь видно, что OpenAI, Google и AWS тоже начинают с одного агента.',
      sources: [
        { title: 'OpenAI: A practical guide to building agents', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
        { title: 'OpenAI: Harness engineering', url: 'https://openai.com/index/harness-engineering/' },
        { title: 'Google: Welcome to ADK 2.0', url: 'https://adk.dev/2.0/' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Что закрылось у OpenAI',
      html: '<ul><li><b>Assistants API</b> отключён 2026-08-26. Вместо него Responses API (<a href="https://developers.openai.com/api/docs/assistants">docs</a>).</li><li><b>Agent Builder</b> закрывается 2026-11-30. ChatKit остаётся, workflow переносят в код на Agents SDK (<a href="https://developers.openai.com/api/docs/guides/agent-builder">docs</a>).</li><li><b>Evals</b> на платформе OpenAI закрываются тогда же, 2026-11-30.</li></ul>'
    },
    {
      type: 'concept',
      id: 'azure',
      title: 'Azure: Architecture Center, Agent Framework, Foundry',
      essence: 'Самый полный вендорский каталог: лестница сложности, пять паттернов, причины для мультиагента и антипаттерны. MAF и Foundry — чем это строить.',
      body: '<p>Статья Azure Architecture Center «AI agent orchestration patterns» (обновлена 2026-09-21) начинает с лестницы: прямой вызов модели → один агент с tools («often the right default for enterprise use cases») → мультиагент. Брать нижний уровень, который надёжно справляется.</p><ul><li><b>Пять паттернов:</b> sequential, concurrent, group chat (советуют не больше трёх агентов), handoff, magentic.</li><li><b>Когда мультиагент:</b> один агент не тянет из-за сложности промпта, перегрузки tools или требований безопасности, то есть агентам нужны разные security boundaries.</li><li><b>Контекст между агентами:</b> решить, что нужно следующему: полный контекст, summary или только новая инструкция. Вывод агента проверять до передачи дальше.</li><li><b>Антипаттерны:</b> агенты без реальной специализации, shared mutable state у concurrent-агентов.</li></ul>',
      cc: 'В атласе та же лестница — <a href="#/ch/basics/ladder">лестница сложности</a> и <a href="#/ch/split/single-loop">сначала один цикл</a>. Новое у Azure — граница безопасности как отдельная причина делить: среди <a href="#/ch/split/three-reasons">трёх причин Anthropic</a> её нет.',
      when: ['агентам нужны разные права или данные — это граница безопасности', 'проектируешь на Azure: каталог паттернов и антипаттернов не привязан к SDK'],
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'В конспектах Azure не было; это самый полный вендорский каталог паттернов, и он добавляет security boundary как причину делить.',
      sources: [
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'Microsoft Learn: Agent Framework overview', url: 'https://learn.microsoft.com/en-us/agent-framework/overview/' },
        { title: 'Microsoft Learn: What is Foundry Agent Service?', url: 'https://learn.microsoft.com/en-us/azure/foundry/agents/overview' }
      ]
    },
    {
      type: 'table',
      title: 'Стек Microsoft: что для чего',
      head: ['Что', 'Для чего', 'Статус'],
      rows: [
        ['Azure Architecture Center', 'паттерны и антипаттерны без привязки к SDK', 'руководство, обновлено 2026-09-21'],
        ['Microsoft Agent Framework', 'open-source SDK для .NET и Python, прямой наследник AutoGen и Semantic Kernel: агенты, graph-workflows, все пять паттернов, Harness Agent', '1.0 с 2026-04-03; Harness released 2026-07-22; Go — public preview'],
        ['CodeAct в MAF', 'модель пишет код, который вызывает tools за один шаг, вместо цепочки отдельных вызовов', 'alpha в Python, preview в .NET'],
        ['Foundry Agent Service', 'управляемая платформа: prompt agents, hosted agents, Toolboxes, A2A, Entra identity', 'GA с 2026-03-16; hosted agents GA с 2026-07-09']
      ]
    },
    {
      type: 'callout',
      tone: 'quote',
      title: 'Microsoft Agent Framework, обзор',
      html: '<p>«If you can write a function to handle the task, do that instead of using an AI agent.»</p>'
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Foundry на Ignite 2026',
      html: '<ul><li><b>Microsoft Copilot harness</b> (public preview): Microsoft крутит цикл и песочницу prompt agent, ты приносишь знания, skills и tools.</li><li><b>Hosted agents</b> — твой код в контейнере на любом фреймворке: Agent Framework, LangGraph, OpenAI Agents SDK, Anthropic Agent SDK. Восстановление long-running задач и контроль egress — GA.</li><li><b>Toolboxes</b> собирают tools за одним управляемым MCP-эндпоинтом. A2A tool — GA.</li><li><b>Agent Optimizer</b> (preview) предлагает правки инструкций, skills и описаний tools и проверяет их на евалах.</li></ul><p>Источник: <a href="https://devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/">What’s new in Foundry Agent Service at Ignite 2026</a>.</p>'
    },
    {
      type: 'numbers',
      title: 'Цифры Microsoft',
      items: [
        { value: '≤ 3', label: 'агентов в group chat советует Azure Architecture Center, иначе трудно удержать управление', source: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { value: '63,9 %', label: 'меньше токенов с CodeAct в одном прогоне бенчмарка MAF; latency −52,4 % (alpha, 2026-04)', source: 'https://devblogs.microsoft.com/agent-framework/codeact-with-hyperlight/' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Корпоративный ассистент на Foundry: один агент с tools отвечает сотрудникам. Добавляется функция с доступом к зарплатным данным, которые остальной системе видеть нельзя. Что советует Azure Architecture Center?',
      options: [
        { t: 'Вынести её в отдельного агента со своей identity и правами доступа', ok: true, why: 'Разные security boundaries — одна из причин, которые Azure прямо называет для мультиагента. Граница держится правами и identity, а не текстом промпта.' },
        { t: 'Оставить одного агента и написать в промпте, чтобы он не раскрывал зарплаты', ok: false, why: 'Инструкция в промпте не граница доступа: агент всё равно видит данные. Azure требует least privilege и security trimming в каждом агенте.' },
        { t: 'Собрать group chat из пяти агентов-проверяющих вокруг основного', ok: false, why: 'Azure советует держать group chat в пределах трёх агентов, а агенты без реальной специализации — антипаттерн. Доступ к данным это не ограничивает.' },
        { t: 'Перейти на magentic, чтобы менеджер сам решал, кому что видеть', ok: false, why: 'Magentic — для открытых задач без готового плана. Права доступа модель-менеджер не обеспечивает.' }
      ]
    },
    { type: 'section', id: 'stack', title: 'Фреймворки, coding-агенты, протоколы, платформы' },
    {
      type: 'concept',
      id: 'frameworks',
      title: 'Фреймворки: графы ушли в runtime',
      essence: 'Графы и crews стали нижним слоем исполнения, а сверху фреймворки кладут harness. Дефолт — агент в цикле, граф — где нужен жёсткий порядок.',
      body: '<p>Раньше фреймворки продавали оркестрацию: граф LangGraph, crews CrewAI, group chat AutoGen. В 2026 они переупаковались:</p><ul><li>граф остался как runtime для детерминированных шагов, checkpoint и возобновления;</li><li>сверху появился harness — агент в цикле с tools, skills и compaction;</li><li>мультиагентность ушла в субагентов этого harness.</li></ul><p>CrewAI прямо пишет: «when building production AI applications with CrewAI, we recommend starting with a Flow», а crew работает внутри шага Flow. Letta заменяет server-side multi-agent tools субагентами и skills. Это та же развилка, что в Claude Code: план держит модель или код.</p>',
      cc: 'В Claude Code есть обе стороны: у субагентов план держит Claude, в <a href="#/ch/workflows/dynamic-workflows">dynamic workflows</a> — скрипт.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В конспектах фреймворки — одна общая концепция; теперь видно, что графы и crews ушли в runtime, а сверху у всех harness.',
      sources: [
        { title: 'CrewAI docs: Introduction', url: 'https://docs.crewai.com/en/introduction' },
        { title: 'Letta: Letta’s Next Phase', url: 'https://www.letta.com/blog/our-next-phase' },
        { title: 'LangChain: Agents are going async', url: 'https://www.langchain.com/blog/agents-are-going-async' }
      ]
    },
    {
      type: 'table',
      title: 'Фреймворки на 2026-11',
      head: ['Фреймворк', 'Модель', 'Главное', 'Статус'],
      rows: [
        ['LangGraph + Deep Agents', 'граф как runtime, Deep Agents — harness сверху', 'async subagents: сразу возвращают task ID и работают в фоне', 'async subagents с 2026-11-05, task notifications — beta'],
        ['CrewAI', 'Flow (control flow) плюс Crews внутри шагов', '«start with a Flow» для продакшена', 'рекомендация в docs'],
        ['Microsoft Agent Framework', 'graph-workflows плюс Harness Agent', 'пять паттернов оркестрации на общем API, A2A и MCP', '1.0 с 2026-04-03'],
        ['Google ADK 2.0', 'graph workflows', 'Sequential/Parallel/LoopAgent → граф', 'GA: Python 2026-05-19, Go 2026-06-30, TypeScript 2026-08-21'],
        ['Strands Agents', 'agents as tools → swarm, graph, workflow', 'Strands Harness поверх SDK', 'Harness open source с 2026-09-21'],
        ['Pydantic AI v2', 'типизированный агент, capability как единый примитив', 'пакет Harness; durable execution через Temporal, DBOS и др.', 'v2 с 2026-06-23, Harness — 0.x'],
        ['Letta', 'Letta Code: память в git-файлах', 'server-side multi-agent tools уступают субагентам и skills', 'курс объявлен 2026-03'],
        ['Vercel AI SDK 7', '<code>HarnessAgent</code>', 'запускает готовые harness: Claude Code, Codex, Pi, Deep Agents, OpenCode', 'experimental']
      ]
    },
    {
      type: 'concept',
      id: 'coding-agents',
      title: 'Coding-агенты: общее и чужие идеи',
      essence: 'Почти все механики Claude Code стали общим местом. У других есть то, чего в Claude Code нет: публичная board, verifier на группу workers, ревью из base branch.',
      body: '<p>У Codex, Cursor, Copilot, Antigravity, Devin, Factory, Amp, Kiro и Cline почти один набор: subagents со своим окном, параллельные сессии в worktree или VM, plan mode, hooks, SKILL.md и AGENTS.md, облачный агент, который отдаёт PR, бот авто-ревью. Различия ушли в то, как устроены проверка и координация.</p><p>Чего в Claude Code нет:</p><ul><li>публичная board вместо приватных сообщений и <code>@verifier</code> на каждые 2–4 workers (Antigravity <code>/swarm</code>);</li><li>ревью несколькими моделями сразу (Copilot code review, уровень Max);</li><li>конфиг ревью из base branch (Cursor Bugbot);</li><li>multi-harness: Claude Code становится одним из агентов в чужом UI.</li></ul>',
      cc: 'Ближайший аналог board — общий task list и mailbox в <a href="#/ch/teams/tasks">agent teams</a>. Verifier в Claude Code ставят отдельной фазой workflow или хуком, а не долей состава.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В конспектах только Claude Code; теперь видно, что его механики стали общим местом, а у других есть свои идеи проверки и координации.',
      sources: [
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' },
        { title: 'Cursor docs: Bugbot', url: 'https://cursor.com/docs/bugbot' },
        { title: 'GitHub docs: Copilot code review', url: 'https://docs.github.com/en/copilot/concepts/agents/code-review' }
      ]
    },
    {
      type: 'table',
      title: 'Идеи у других, которых нет в Claude Code',
      head: ['Идея', 'Где', 'Что даёт'],
      rows: [
        ['Публичная board', 'Antigravity <code>/swarm</code> (preview)', 'задания, вопросы, diff и результаты тестов в одном общем логе; приватных сообщений между workers нет'],
        ['<code>@verifier</code> на 2–4 workers', 'Antigravity <code>/swarm</code>', 'проверка заложена в состав команды: verifier читает diff, гоняет тесты и возвращает дефекты автору'],
        ['Ревью несколькими моделями', 'Copilot code review, уровень Max (public preview)', 'несколько high-reasoning моделей на рискованный PR'],
        ['Конфиг ревью из base branch', 'Cursor Bugbot', 'PR не может ослабить собственное ревью'],
        ['Multi-harness', 'GitHub Agent HQ, JetBrains Air', 'Claude, Codex и другие агенты рядом в одном UI; Air подключает агентов по Agent Client Protocol']
      ]
    },
    {
      type: 'concept',
      id: 'protocols',
      title: 'Протоколы и AAIF',
      essence: 'Стандарты собрались в Agentic AI Foundation при Linux Foundation. MCP 2026-07-28 стал stateless и пометил Roots, Sampling и Logging как deprecated.',
      body: '<p><b>AAIF</b> (Agentic AI Foundation при Linux Foundation, с 2025-12) держит десять проектов: MCP, A2A, AGENTS.md, Agent Skills, goose, Open Responses, OpenEnv, OpenSandbox, agentgateway, Agent Router.</p><p><b>MCP 2026-07-28:</b></p><ul><li>stateless: нет <code>initialize</code> и сессий, версия и возможности клиента едут в каждом запросе, сервер описывает себя через <code>server/discover</code>;</li><li>extensions стали частью протокола: Tasks, MCP Apps, Enterprise-Managed Authorization, Skills over MCP;</li><li><code>tools/list</code> советуют отдавать в детерминированном порядке ради prompt cache;</li><li>deprecated: Roots, Sampling, Logging, транспорт HTTP+SSE, Dynamic Client Registration.</li></ul>',
      cc: 'Если твой MCP-сервер опирается на Sampling или Roots, переноси: модель вызывай напрямую через API провайдера, каталоги передавай параметрами tools или конфигом сервера.',
      status: 'principle',
      since: '2026-07',
      delta: 'new',
      deltaNote: 'В конспектах MCP упоминался без версии, а AGENTS.md одной строкой; теперь стандарты собраны в AAIF, а MCP стал stateless.',
      sources: [
        { title: 'MCP specification 2026-07-28: Key changes', url: 'https://modelcontextprotocol.io/specification/2026-07-28/changelog' },
        { title: 'MCP: Extensions overview', url: 'https://modelcontextprotocol.io/extensions/overview' },
        { title: 'AAIF: Projects', url: 'https://aaif.io/projects/' }
      ]
    },
    {
      type: 'table',
      title: 'Кто с кем говорит',
      head: ['Стандарт', 'Что связывает', 'Статус'],
      rows: [
        ['MCP', 'агент ↔ tools и данные', 'ревизия 2026-07-28; AAIF'],
        ['A2A', 'агент ↔ агент других платформ по сети', 'v1.0 с 2026-03, больше 150 организаций; AAIF'],
        ['AGENTS.md', 'репозиторий → coding-агент: короткие инструкции', 'AAIF'],
        ['Agent Skills', 'переносимый формат skills между вендорами', 'AAIF; поддерживают MAF и Foundry, есть extension Skills over MCP'],
        ['Agent Client Protocol', 'редактор ↔ coding-агент', 'открытый протокол JetBrains и Zed'],
        ['AG-UI', 'агент ↔ фронтенд приложения', 'open source'],
        ['A2UI', 'агент присылает интерфейс, приложение рисует его своими компонентами', '1.0 с 2026-11-11, Google']
      ]
    },
    {
      type: 'concept',
      id: 'platforms',
      title: 'Платформы: цикл как сервис',
      essence: 'Пять облаков хостят harness за тебя: Claude Managed Agents, OpenAI Agents API, Foundry Agent Service, Bedrock AgentCore, Gemini Enterprise Agent Platform.',
      body: '<p>Платформа берёт на себя то, что в Agent SDK пишешь сам: цикл, песочницу, сессии, identity, трейсинг. Ты задаёшь модель, инструкции, tools и skills. Различаются платформы тремя вещами:</p><ul><li><b>чей harness:</b> Anthropic и OpenAI дают свой, Foundry и AgentCore — свой плюс твой код в контейнере на любом фреймворке;</li><li><b>где граница безопасности:</b> egress, политики на вызовы tools, отдельная identity агента;</li><li><b>что встроено сверху:</b> мультиагент, евалы, оптимизация инструкций.</li></ul>',
      cc: 'Аналог у Anthropic — <a href="#/ch/memory/managed-agents">Managed Agents</a>: multiagent-блок с субагентами, workflows и advisor, outcomes с отдельным грейдером.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'В ревизии была только Managed Agents; теперь у каждого крупного облака есть платформа, которая хостит цикл.',
      sources: [
        { title: 'OpenAI: Introducing the Agents API', url: 'https://openai.com/index/introducing-the-agents-api/' },
        { title: 'What’s new in Foundry Agent Service at Ignite 2026', url: 'https://devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/' },
        { title: 'Google Cloud: Introducing Gemini Enterprise Agent Platform', url: 'https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform' }
      ]
    },
    {
      type: 'table',
      title: 'Платформы на 2026-11',
      head: ['Платформа', 'Что даёт', 'Статус'],
      rows: [
        ['Claude Managed Agents', 'harness и песочница Anthropic; multiagent (субагенты, workflows, advisor), outcomes, Dreams', 'beta с 2026-04; self-hosted вариант с 2026-11'],
        ['OpenAI Agents API', 'harness Codex: subagents, compaction, tool search, skills; песочница OpenAI, своя или партнёрская', 'public beta с 2026-09-10'],
        ['Foundry Agent Service', 'prompt agents (в том числе на Copilot harness), hosted agents на любом фреймворке, Toolboxes через MCP, A2A, Entra identity', 'GA с 2026-03-16; hosted agents GA с 2026-07-09; Copilot harness — public preview'],
        ['Bedrock AgentCore', 'managed harness, Gateway с Policy на вызовы tools, Evaluations, память, identity', 'harness GA с 2026-06-17; Policy и Evaluations GA с 2026-03'],
        ['Gemini Enterprise Agent Platform', 'преемник Vertex AI: ADK, Agent Runtime, Memory Bank, Agent Identity, Registry, Gateway', 'представлена 2026-04-22; статус у компонентов разный']
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Ты пишешь новый MCP-сервер под ревизию 2026-07-28. Серверу нужно спрашивать языковую модель, и ты собирался делать это через Sampling у клиента. Как поступить?',
      options: [
        { t: 'Вызывать модель напрямую через API провайдера: Sampling помечен deprecated', ok: true, why: 'В 2026-07-28 Sampling, Roots и Logging deprecated: они ещё работают, но новым реализациям их добавлять не советуют. Миграция для Sampling — прямая интеграция с API провайдера.' },
        { t: 'Sampling уже удалён, сервер с ним не запустится', ok: false, why: 'Deprecated не значит удалён: функция работает в окне депрекации, минимум 12 месяцев. Просто новым реализациям её брать не стоит.' },
        { t: 'Получить доступ к модели клиента через Roots', ok: false, why: 'Roots — про каталоги и файлы клиента, а не про модель. И он тоже deprecated: каталоги теперь передают параметрами tools или конфигом сервера.' },
        { t: 'Перейти на транспорт HTTP+SSE, где Sampling поддерживается полностью', ok: false, why: 'Транспорт тут ни при чём, а HTTP+SSE сам deprecated: вместо него Streamable HTTP.' }
      ]
    },
  ]
});
