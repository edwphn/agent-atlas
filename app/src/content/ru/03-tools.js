ATLAS.addChapter({
  id: 'tools',
  num: 3,
  part: 'base',
  title: 'Инструменты как интерфейс (ACI)',
  subtitle: 'Описание инструмента — тоже промпт',
  lead: 'Агент видит мир только через инструменты, поэтому их определения и их вывод заслуживают столько же внимания, сколько основной промпт. Глава идёт от ACI 2024 года к практике 2025–26: tools под workflow, tool search и вызовы из кода, context engineering и prompt caching. В конце — принципы реализации и признаки задач, где агент окупается.',
  checked: '2026-11-26',
  related: ['basics', 'patterns', 'split', 'workflows'],
  blocks: [
    { type: 'section', id: 'design', title: 'Как проектировать tool' },
    {
      type: 'callout',
      tone: 'new',
      title: 'С 2024 года инструменты сильно поменялись',
      html: '<p>Основа главы — Building effective agents (12.2024). Теперь у статьи есть приписка: многое из описанного там инструментария с декабря 2024 изменилось. Идеи ACI устояли, но дополнились:</p><ul><li>tools под целый workflow вместо обёрток над API (09.2025);</li><li>tool search, вызовы tools из кода и примеры вызовов (11.2025);</li><li>context engineering и prompt caching как отдельная дисциплина (2025–26).</li></ul>'
    },
    {
      type: 'concept',
      id: 'aci',
      title: 'Agent–computer interface',
      essence: 'Определения инструментов — такой же промпт, как основной. Сколько сил обычно вкладывают в HCI, столько же планируйте на ACI.',
      body: '<p>Об инструменте модель знает только то, что написано в его названии, описании и параметрах. Одно и то же действие можно описать по-разному, и для модели эти варианты <b>не эквивалентны</b>, даже если человеку они кажутся косметически одинаковыми. При сборке агента для SWE-bench на оптимизацию инструментов ушло больше времени, чем на основной промпт.</p><p><b>Seeing like an agent</b> (04.2026): tools подгоняют под способности конкретной модели и пересматривают с каждой новой. То, что помогало слабой модели, сильную ограничивает: <a href="#/ch/outdated/todo-list">TodoWrite заменили Task tool</a>, <a href="#/ch/outdated/rag-tools">RAG по коду — Grep</a>, а вместо think tool Anthropic с 12.2025 в большинстве случаев советует <a href="#/ch/outdated/reasoning-scaffolds">extended thinking</a>. Планка для нового tool высокая: это ещё один вариант, о котором модели надо думать.</p>',
      cc: 'Описания инструментов в определениях субагентов и allowlist <code>tools</code>: что агент видит и чем может пользоваться. У самого Claude Code около 20 tools. Новое команда старается добавлять без нового tool: справку о Claude Code ищет субагент Claude Code Guide.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Seeing like an agent (04.2026): tools пересматривают с каждой моделью; TodoWrite, RAG по коду и think tool уже заменены.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Seeing like an agent: how we design tools in Claude Code (04.2026)', url: 'https://claude.dev/blog/seeing-like-an-agent/' },
        { title: 'Anthropic: The “think” tool (обновление 12.2025)', url: 'https://www.anthropic.com/research/claude-think-tool' }
      ]
    },
    {
      type: 'concept',
      id: 'formats',
      title: 'Формат, в котором модели легко писать',
      essence: 'Выбирайте формат вывода, который модель часто видела в текстах и который не требует точного счёта и экранирования.',
      body: '<p>Два примера из статьи:</p><ul><li><b>Diff против перезаписи файла.</b> В заголовке чанка diff надо указать число меняющихся строк <i>до</i> того, как написан новый код. Перезаписать файл целиком проще.</li><li><b>Код в JSON против кода в markdown.</b> В JSON приходится экранировать переводы строк и кавычки, в markdown нет.</li></ul><p>Три правила выбора:</p><ul><li>дать модели достаточно токенов «подумать», прежде чем она загонит себя в угол;</li><li>держать формат близким к тому, что модель естественно видела в текстах в интернете;</li><li>убрать накладные расходы: не заставлять вести точный счёт тысяч строк или экранировать код.</li></ul>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'tool-docs',
      title: 'Описание как docstring для джуна',
      essence: 'Хорошее определение инструмента читается как docstring для нового коллеги: пример, крайние случаи, однозначные параметры, границы с соседями.',
      body: '<p>Проверка: встань на место модели. Очевидно ли из описания и параметров, как пользоваться инструментом? Опиши его так, как описал бы новому сотруднику: форматы запросов, нишевые термины, связи между ресурсами.</p><ul><li>пример использования и крайние случаи;</li><li>однозначные параметры: <code>user_id</code>, а не <code>user</code>;</li><li>явные границы с соседними tools. Когда их сотни, помогает namespacing: <code>asana_search</code>, <code>jira_search</code>. Префикс или суффикс заметно влияет на евалы, выбирай по своим.</li></ul><p>Дальше евал на реалистичных задачах в несколько вызовов. Транскрипты прогонов отдай Claude Code: он находит противоречия в описаниях и переписывает tools пачкой. Проверяй на отложенной выборке, чтобы не подогнать tools под евал.</p>',
      cc: 'Свой MCP-сервер подключается командой <code>claude mcp add &lt;name&gt; &lt;command&gt;</code>: так tools удобно потрогать руками до евала.',
      others: 'Ручную доводку описаний можно отдать оптимизатору. В DSPy есть GEPA: он переписывает промпты по метрике и текстовому фидбеку. Agent Optimizer в Microsoft Foundry по датасету и эвалюаторам переписывает инструкции агента и описания function-calling tools.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Writing effective tools (09.2025): однозначные параметры, namespacing и евал, по которому Claude Code сам переписывает tools.',
      sources: [
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' },
        { title: 'Microsoft Foundry: Agent optimizer', url: 'https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agent-optimizer-overview' },
        { title: 'GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning', url: 'https://arxiv.org/abs/2507.19457' }
      ]
    },
    {
      type: 'concept',
      id: 'poka-yoke',
      title: 'Poka-yoke',
      essence: 'Меняйте аргументы инструмента так, чтобы ошибиться стало трудно, а не просите модель быть внимательнее.',
      body: '<p>Poka-yoke — защита от ошибки на уровне устройства: интерфейс устроен так, что неверное действие трудно совершить.</p><p>Случай из SWE-bench: агент уходил из корневой директории и начинал ошибаться с относительными путями. Чинили не промптом, а инструментом: его переделали так, чтобы он <b>всегда требовал абсолютный путь</b>, и ошибки прекратились.</p><p>Механизм: класс ошибок убран в определении инструмента. Модели больше не нужно помнить текущую директорию, потому что от неё ничего не зависит.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'tool-output',
      title: 'Вывод окружения — тоже интерфейс',
      essence: 'Ground truth доходит до агента через вывод инструментов. Его проектируют под LLM: только сигнал, понятные имена, лимиты и ошибки с подсказкой.',
      body: '<p>Агент оценивает прогресс по тому, что вернуло окружение. Тысячи строк засоряют контекст, и суть в них тонет.</p><ul><li><b>Только сигнал:</b> <code>name</code> и <code>file_type</code> вместо <code>uuid</code> и <code>mime_type</code>. Человекочитаемые идентификаторы вместо UUID заметно снижают галлюцинации.</li><li><b><code>response_format</code>:</b> агент сам выбирает <code>concise</code> или <code>detailed</code>. В примере со Slack — 72 токена против 206.</li><li><b>Лимиты:</b> пагинация, фильтры и усечение с разумными умолчаниями и подсказкой, как сузить запрос.</li><li><b>Ошибки</b> говорят, что исправить, а не отдают код ошибки или traceback.</li></ul><p>Сборка компилятора C (02.2026): <code>ERROR</code> и причина одной grep-строкой, подробности в лог, режим <code>--fast</code> на 1% или 10% тестов. Верификатор должен быть почти идеальным, иначе агент решает не ту задачу.</p>',
      cc: 'Ответ одного tool в Claude Code по умолчанию ограничен 25k токенов.',
      status: 'principle',
      since: '2026-02',
      delta: 'new',
      deltaNote: 'Компилятор C (02.2026) и Writing effective tools (09.2025): вывод проектируют под LLM — сигнал, response_format, лимиты, ошибки с подсказкой.',
      sources: [
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' },
        { title: 'Anthropic: Building a C compiler with parallel Claudes', url: 'https://www.anthropic.com/research/building-c-compiler' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Инструмент delete_rows(table, where): иногда агент передаёт пустой where и стирает таблицу целиком. Что надёжнее всего?',
      options: [
        { t: 'Сделать where обязательным и непустым, а удаление всего — отдельным явным флагом', ok: true, why: 'Poka-yoke: ошибка становится невозможной на уровне интерфейса, что бы модель ни помнила.' },
        { t: 'Дописать в описание инструмента капсом: НИКОГДА не передавай пустой where', ok: false, why: 'Помогает, но не гарантирует: модель всё ещё может ошибиться. Защита в аргументах надёжнее защиты в тексте.' },
        { t: 'Поставить evaluator, который проверяет результат после удаления', ok: false, why: 'Оценщик увидит ошибку, когда данные уже стёрты. Необратимое действие надо защищать до вызова.' },
        { t: 'Перевести агента на более сильную модель', ok: false, why: 'Частота снизится, но класс ошибки останется. Дешевле убрать его в определении инструмента.' }
      ]
    },
    { type: 'section', id: 'context', title: 'Контекст и масштаб' },
    {
      type: 'concept',
      id: 'progressive-disclosure',
      title: 'Context engineering: минимум и по требованию',
      essence: 'Контекст — бюджет внимания. В нём минимальный набор high-signal токенов, остальное агент подгружает сам, когда понадобится.',
      body: '<p>Чем длиннее контекст, тем хуже модель достаёт из него нужное (context rot). Поэтому задача — <b>минимальный набор high-signal токенов</b>. Агент держит лёгкие ссылки (пути, запросы, URL) и подгружает данные через tools по ходу работы.</p><p>Тот же принцип для инструкций — <b>progressive disclosure</b>. Больше 30–50 определений tools ухудшают выбор, поэтому skills и tool search грузят нужное по требованию. Если инженер не может сказать, какой tool брать в ситуации, агент тоже не сможет.</p><p>Для моделей поколения Claude 5 из system prompt Claude Code убрали больше 80% без измеримых потерь на coding-евалах. Правила заменило суждение модели, примеры — продуманные интерфейсы, повторы — короткие описания tools. Подробнее: <a href="#/ch/outdated/prompt-bloat">раздутые промпты</a>.</p>',
      when: ['инструментов десятки, и агент путает похожие', 'много доменных процедур, которые нужны не в каждой задаче'],
      cc: 'Часть tools Claude Code грузится отложенно: полное определение агент находит через <code>ToolSearch</code>. <code>CLAUDE.md</code> держи коротким: зачем репозиторий и где подводные камни, остальное — в skills и файлах, на которые он ссылается.',
      status: 'principle',
      since: '2026-07',
      delta: 'new',
      deltaNote: 'Effective context engineering (09.2025) и new rules для Claude 5 (07.2026): минимум high-signal токенов, progressive disclosure, −80% system prompt.',
      sources: [
        { title: 'Anthropic: Effective context engineering for AI agents (09.2025)', url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents' },
        { title: 'The new rules of context engineering for Claude 5 generation models (07.2026)', url: 'https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/' },
        { title: 'Claude: When to fold subagents into your main agent loop (10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' }
      ]
    },
    {
      type: 'concept',
      id: 'advanced-tool-use',
      title: 'Advanced tool use: поиск, код, примеры',
      essence: 'Три фичи API против трёх узких мест: tool search — раздутые определения, programmatic calling — промежуточные данные, examples — ошибки в параметрах.',
      body: '<p>Фичи вышли в beta в 11.2025. Включать советуют по одной, начиная с главного узкого места.</p><ul><li><b>Tool search.</b> Tools помечают <code>defer_loading: true</code>, в контексте остаются поисковый tool и 3–5 самых частых. Модель ищет нужные, и их определения подгружаются. Кэш не ломается: отложенных tools нет в начальном промпте.</li><li><b>Programmatic tool calling.</b> Модель пишет Python, который вызывает tools в песочнице; в контекст попадает только итог. Подробнее — в блоке «Код вместо цепочки вызовов».</li><li><b>Tool use examples.</b> Поле <code>input_examples</code>, 1–5 реалистичных вызовов: формат дат, вид ID, какие необязательные поля заполнять вместе.</li></ul><p>Оговорка: для моделей Claude 5 Anthropic пишет, что примеры сужают пространство поиска, и советует сначала выразительные параметры, например enum.</p>',
      cost: 'Tool search добавляет шаг поиска перед вызовом, programmatic tool calling — шаг исполнения кода, examples — токены в определениях.',
      status: 'stable',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'Advanced tool use (11.2025): tool search, programmatic tool calling и tool use examples; tool search и PTC теперь в доках API без beta-заголовка.',
      sources: [
        { title: 'Anthropic: Introducing advanced tool use (11.2025)', url: 'https://www.anthropic.com/research/advanced-tool-use' },
        { title: 'Claude API docs: Tool search tool', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool' },
        { title: 'The new rules of context engineering for Claude 5 generation models (07.2026)', url: 'https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/' }
      ]
    },
    {
      type: 'numbers',
      title: 'Цифры advanced tool use (внутренние тесты Anthropic)',
      items: [
        { value: '−85 %', label: 'токенов на определения с tool search: примерно 77k → 8,7k при 50+ MCP-tools', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '49 → 74 %', label: 'точность Opus 4 на MCP-евалах с большой библиотекой tools после включения tool search (Opus 4.5: 79,5 → 88,1 %)', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '−37 %', label: 'токенов с programmatic tool calling на сложных research-задачах: в среднем 43 588 → 27 297', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '72 → 90 %', label: 'точность на сложных параметрах с tool use examples', source: 'https://www.anthropic.com/research/advanced-tool-use' }
      ]
    },
    {
      type: 'table',
      title: 'Что включать',
      head: ['Узкое место', 'Что включать', 'Когда не стоит'],
      rows: [
        ['Определения tools занимают больше 10k токенов, агент путает похожие', 'tool search', 'меньше 10 компактных tools, и все нужны в каждой сессии'],
        ['Промежуточные данные засоряют контекст: агрегаты, фильтры, три и больше зависимых вызова', 'programmatic tool calling', 'одиночный вызов с маленьким ответом; модель должна видеть все промежуточные результаты'],
        ['Ошибки в параметрах: вложенные структуры, соглашения API, которых нет в схеме', 'tool use examples', 'простой tool с одним параметром; ограничения, которые выражает JSON Schema']
      ]
    },
    {
      type: 'concept',
      id: 'code-actions',
      title: 'Код вместо цепочки вызовов',
      essence: 'Модель пишет программу, которая сама вызывает tools: цикл, фильтр и агрегат в коде, в контекст попадает только итог.',
      body: '<p>Обычный tool use — один вызов за ход: каждый результат идёт через контекст, каждый шаг стоит отдельного прохода модели. Если дать модели писать код, tools становятся функциями, а циклы, условия и фильтрация уходят в песочницу.</p><ul><li><b>Code execution with MCP</b> (11.2025): MCP-серверы лежат деревом файлов с код-API, агент читает только нужные. В примере 150k → 2k токенов.</li><li><b>Programmatic tool calling</b> — то же в Claude API: Python в code execution.</li><li><b>CodeAct</b> — исходная идея из статьи «Executable Code Actions Elicit Better LLM Agents»: действие агента — это код, а не JSON.</li></ul><p>В Claude Code это <a href="#/ch/workflows/code-mode">Code Mode</a>.</p>',
      when: ['много мелких цепочечных вызовов: выборки, подсчёты, сборка отчёта', 'большие данные, из которых нужен агрегат', 'MCP-серверов много, а нужны единицы tools'],
      whenNot: ['простой одиночный вызов', 'каждый вызов tool требует отдельного подтверждения'],
      cost: 'Нужна песочница с лимитами и мониторингом: это инфраструктура и риски, которых у прямых вызовов нет. Подтверждение получает весь блок кода, а не каждый вызов внутри.',
      others: 'Microsoft Agent Framework: CodeAct в alpha-пакете <code>agent-framework-hyperlight</code>, код идёт в micro-VM; на своём бенчмарке −63,9% токенов и −52,4% задержки. Hugging Face smolagents: CodeAgent пишет действия на Python. Cloudflare называет тот же подход Code Mode.',
      status: 'principle',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'Code execution with MCP (11.2025), programmatic tool calling и CodeAct: tools вызываются из кода, промежуточные данные не идут через контекст.',
      sources: [
        { title: 'Anthropic: Code execution with MCP (11.2025)', url: 'https://www.anthropic.com/research/code-execution-with-mcp' },
        { title: 'Microsoft Agent Framework: CodeAct with Hyperlight (04.2026)', url: 'https://devblogs.microsoft.com/agent-framework/codeact-with-hyperlight/' },
        { title: 'Hugging Face smolagents: Code agents', url: 'https://huggingface.co/docs/smolagents/conceptual_guides/intro_agents' }
      ]
    },
    {
      type: 'concept',
      id: 'prompt-caching',
      title: 'Prompt caching: стабильный префикс',
      essence: 'Кэш работает по совпадению префикса. Статичное — в начало, обновления — сообщениями, набор tools и модель посреди сессии не менять.',
      body: '<p>У агента входных токенов на порядки больше выходных: у Manus в среднем 100:1. Кэшированный вход у Claude Sonnet стоил в 10 раз дешевле обычного, поэтому Manus называет долю попаданий в кэш главной метрикой агента в проде.</p><p>Кэш срабатывает по совпадению префикса: любое изменение сбрасывает всё, что после него. Отсюда правила Claude Code (04.2026):</p><ul><li>порядок: system prompt и tools → CLAUDE.md → контекст сессии → сообщения;</li><li>новое (время, изменённый файл) — через <code>&lt;system-reminder&gt;</code> в следующем сообщении, а не правкой промпта;</li><li>tools посреди сессии не добавлять и не убирать: plan mode сделан парой tools <code>EnterPlanMode</code> и <code>ExitPlanMode</code>;</li><li>модель не менять: кэш у каждой свой, для другой модели — субагент;</li><li>compaction — с тем же префиксом, что у родителя.</li></ul>',
      cc: 'Команда Claude Code следит за долей попаданий в кэш как за аптаймом: при провале объявляет инцидент. По той же причине <a href="#/ch/subagents/fork">fork</a> дешевле свежего субагента: он повторяет префикс main.',
      others: 'Manus (07.2025): «mask, don’t remove». Набор tools не меняется, а недоступные действия отсекаются маскированием логитов при декодировании. Общие префиксы имён (<code>browser_</code>, <code>shell_</code>) позволяют отсечь целую группу.',
      status: 'principle',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'Prompt caching is everything (04.2026) и Manus (07.2025): агент строится вокруг кэша, набор tools посреди сессии не меняют.',
      sources: [
        { title: 'Lessons from building Claude Code: Prompt caching is everything (04.2026)', url: 'https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/' },
        { title: 'Manus: Context Engineering for AI Agents (07.2025)', url: 'https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus' }
      ]
    },
    {
      type: 'versus',
      title: 'Спор: подгружать tools или держать набор неизменным',
      left: { title: 'Tool search (Anthropic)', items: ['полное определение грузится, только когда модель нашла tool', 'заглушки с <code>defer_loading</code> всегда те же и в том же порядке, префикс не меняется', 'примерно −85% токенов на определения и выше точность выбора', 'цена: лишний шаг поиска; находит только то, что ясно названо и описано'] },
      right: { title: 'Стабильный малый набор (Manus, Pi)', items: ['любое изменение определений сбрасывает кэш всего, что после них', 'если старые вызовы ссылаются на исчезнувший tool, модель путается и выдумывает действия', 'Manus: подгрузку tools в духе RAG пробовали и отказались; tools маскируют, а не убирают', 'Pi (01.2026): четыре tools, system prompt вместе с tools меньше 1000 токенов, без MCP'] }
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'К чему пришли к 11.2026',
      html: '<p>Главное правило общее: префикс посреди сессии не меняется. Anthropic не убирает tools, а держит постоянные заглушки и подгружает определения только после поиска, не трогая начало промпта. Pi в 1.0 (09.2026) вернул MCP — с отложенной загрузкой и Codemode, где tools вызываются из JS-песочницы. Открытым остался вопрос, сколько tools показывать модели вообще.</p><p>Чем tool search отличается от <a href="#/ch/outdated/rag-tools">RAG по описаниям tools</a>: искать решает сама модель, а набор в префиксе не меняется. В RAG harness сам подбирает tools перед ходом и меняет набор.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'У агента 60 MCP-tools. Разработчик хочет, чтобы в plan mode при входе в режим из запроса убирались все пишущие tools: «меньше tools — точнее выбор». Что не так?',
      options: [
        { t: 'Смена набора tools посреди сессии сбрасывает prompt cache всего диалога. Лучше оставить tools и сообщить о режиме сообщением, как делает Claude Code', ok: true, why: 'Tools — часть кэшируемого префикса. Claude Code держит все tools всегда, а plan mode включает системным сообщением и tools EnterPlanMode и ExitPlanMode.' },
        { t: 'Ничего: чем меньше tools в контексте, тем точнее выбор', ok: false, why: 'Выбору это помогает, но удалять tools посреди сессии — значит заново платить полную цену за весь контекст. Для объёма есть tool search с постоянными заглушками.' },
        { t: 'Лучше дописать в system prompt запреты ALWAYS/NEVER для plan mode', ok: false, why: 'Правка system prompt тоже меняет префикс и сбрасывает кэш, а раздутые правила для новых моделей — антипаттерн. Новое передают сообщением.' },
        { t: 'Лучше на время plan mode переключиться на дешёвую модель', ok: false, why: 'Кэш у каждой модели свой: на длинном диалоге переключение дороже, чем ответ той же моделью. Для другой модели — субагент.' }
      ]
    },
    { type: 'section', id: 'payoff', title: 'Принципы и где агенты окупаются' },
    {
      type: 'concept',
      id: 'principles',
      title: 'Три принципа реализации',
      essence: 'Простота дизайна, прозрачность планирования, тщательный ACI. Успех — правильная для задачи система, а не самая изощрённая.',
      body: '<ol><li><b>Простота</b> в дизайне агента.</li><li><b>Прозрачность</b>: явно показывать шаги планирования агента.</li><li><b>Тщательный ACI</b>: документация и тестирование инструментов.</li></ol><p>Порядок работы из итога статьи: начать с простых промптов, оптимизировать их через нормальную оценку качества и добавлять многошаговые агентные системы, только когда простые решения не справляются. Фреймворки помогают быстро стартовать, но в проде не бойся снимать слои абстракции.</p><p>Writing effective tools (09.2025) добавляет к ACI главное: <b>больше tools не значит лучше</b>. Не оборачивай каждый endpoint API, а сделай несколько tools под частые workflow: один tool выполняет несколько операций и возвращает только нужное.</p>',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Writing effective tools (09.2025): несколько tools под частые workflow вместо обёрток над каждым endpoint.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' }
      ]
    },
    {
      type: 'versus',
      title: 'Обёртка над API или tool под workflow',
      left: { title: 'Обёртки над endpoints', items: ['<code>list_users</code>, <code>list_events</code>, <code>create_event</code>', '<code>read_logs</code>', '<code>get_customer_by_id</code>, <code>list_transactions</code>, <code>list_notes</code>', '<code>list_contacts</code>: агент читает весь список токен за токеном'] },
      right: { title: 'Tool под workflow', items: ['<code>schedule_event</code>: находит свободное время и создаёт встречу', '<code>search_logs</code>: только нужные строки и немного контекста вокруг', '<code>get_customer_context</code>: всё недавнее и важное о клиенте разом', '<code>search_contacts</code> или <code>message_contact</code>'] }
    },
    {
      type: 'concept',
      id: 'fit',
      title: 'Где агенты окупаются',
      essence: 'Задаче нужны и разговор, и действия, у неё ясные критерии успеха, петля обратной связи и точка человеческого надзора.',
      body: '<p>Четыре признака удачного применения:</p><ul><li>нужны и диалог, и действия;</li><li>ясные критерии успеха;</li><li>петля обратной связи из окружения;</li><li>осмысленный человеческий надзор.</li></ul><p>Два домена, где они сходятся, — поддержка клиентов и кодинг. В поддержке результат настолько измерим, что часть компаний перешла на оплату только за успешно закрытые обращения. В кодинге решение проверяют автотесты, но человеческое ревью остаётся критичным: тесты проверяют функциональность, а не соответствие более широким требованиям системы.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'table',
      title: 'Два домена, где агенты окупаются',
      head: ['Что сравниваем', 'Поддержка клиентов', 'Кодинг'],
      rows: [
        ['Почему подходит', 'взаимодействие естественно идёт как диалог, но нужны внешние данные и действия', 'решения проверяются автотестами, пространство задачи структурировано'],
        ['Инструменты и действия', 'данные клиента, история заказов, статьи базы знаний; возврат средств и обновление тикета программно', 'правки кода; результаты тестов — фидбек для следующей итерации'],
        ['Мера успеха', 'зафиксированное разрешение обращения', 'объективно измеримое качество вывода']
      ]
    },
    {
      type: 'quiz',
      id: 'q3',
      q: 'Команда выбирает, где первым запустить автономного агента. Какой кандидат подходит лучше всего?',
      options: [
        { t: 'Обработка возвратов: диалог с клиентом, доступ к заказам, возврат через API, успех — закрытое обращение', ok: true, why: 'Сходятся все признаки: разговор и действия, ясный критерий успеха, обратная связь, точка надзора.' },
        { t: 'Ежемесячный отчёт из одной таблицы по фиксированному шаблону', ok: false, why: 'Путь известен заранее: хватит одного вызова или простого workflow. Агент добавит цену без пользы.' },
        { t: 'Генерация слоганов для бренда, «чтобы звучали свежо»', ok: false, why: 'Нет ясного критерия успеха и объективной обратной связи: агенту не на что опереться в цикле.' },
        { t: 'Ночной перевод 10 000 описаний товаров на один и тот же язык', ok: false, why: 'Задача массовая, но шаги одинаковые: это параллельные одиночные вызовы, а не автономный агент.' }
      ]
    },
  ]
});
