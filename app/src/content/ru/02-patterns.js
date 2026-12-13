ATLAS.addChapter({
  id: 'patterns',
  num: 2,
  part: 'base',
  title: 'Паттерны workflow и автономный агент',
  subtitle: 'Пять заготовок, агентный цикл и как их складывать',
  lead: 'Пять паттернов workflow — готовые заготовки из augmented LLM, а автономный агент — LLM с инструментами в цикле. Для каждого: как он устроен, когда его брать и чем его сделать в Claude Code на ноябрь 2026. В конце — как те же паттерны называют другие вендоры, чем handoff отличается от вызова агента как tool и что известно о децентрализованных схемах.',
  checked: '2026-11-26',
  related: ['basics', 'research', 'landscape', 'outdated'],
  blocks: [
    { type: 'section', id: 'workflows', title: 'Пять паттернов workflow' },
    {
      type: 'concept',
      id: 'overview',
      title: 'Паттерн = как код соединяет вызовы',
      essence: 'Во всех пяти паттернах связи между вызовами LLM задаёт код. Отличаются они тем, кто решает, куда идти дальше и сколько будет шагов.',
      body: '<p>Узел паттерна — вызов augmented LLM, ребро — передача выхода дальше. Кто что решает:</p><ul><li><b>Prompt chaining</b>: порядок шагов зафиксирован кодом;</li><li><b>Routing</b>: классификатор выбирает одну ветку из заданных;</li><li><b>Parallelization</b>: код запускает заданные вызовы одновременно и агрегирует;</li><li><b>Orchestrator–workers</b>: LLM сама решает, на какие подзадачи разбить вход;</li><li><b>Evaluator–optimizer</b>: LLM решает, принять результат или вернуть на доработку.</li></ul><p>Чем больше решений у модели, тем ближе паттерн к агенту. Автономный агент решает всё сам, включая момент остановки.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Cookbook: basic workflow patterns', url: 'https://platform.claude.com/cookbook/patterns-agents-basic-workflows' }
      ]
    },
    { type: 'lab', id: 'patterns' },
    {
      type: 'concept',
      id: 'chaining',
      title: 'Prompt chaining',
      essence: 'Задача режется на фиксированную последовательность вызовов, между шагами стоят программные проверки (gate).',
      body: '<p>Каждый вызов получает выход предыдущего. Между шагами можно поставить <b>gate</b> — проверку в коде. Если шаг сошёл с рельсов, процесс останавливается или откатывается, а не тащит ошибку дальше.</p><p>Обмен: платим латентностью, потому что вызовов больше, и получаем точность, потому что каждый вызов решает более простую задачу.</p><p>Примеры: сгенерировать маркетинговый текст, потом перевести его. Написать план документа, проверить план на соответствие критериям, потом писать документ по плану.</p>',
      when: ['задача чисто раскладывается на фиксированные подзадачи'],
      whenNot: ['число и порядок шагов зависят от входа'],
      cc: 'Plan mode (план → одобрение → исполнение), skill с фиксированной последовательностью шагов, хуки как программные гейты между шагами.',
      cost: 'Латентность растёт с числом шагов.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' }
      ]
    },
    {
      type: 'concept',
      id: 'routing',
      title: 'Routing',
      essence: 'Классификатор определяет тип входа и отправляет его в специализированную ветку со своим узким промптом и инструментами.',
      body: '<p>Сначала классификатор (LLM или обычная ML-модель) относит вход к категории. Дальше вход обрабатывает ветка, настроенная только под эту категорию.</p><p>Зачем: без маршрутизации один промпт приходится оптимизировать под все типы входа сразу, и улучшение для одного типа портит качество на других. Routing разделяет ответственность.</p><p>Примеры: общие вопросы, возвраты и техподдержка идут в разные процессы. Простые частые вопросы уходят на дешёвую быструю модель, сложные и нетипичные — на более сильную.</p>',
      when: ['есть различимые категории, которые лучше обрабатывать отдельно', 'классификация делается достаточно точно'],
      whenNot: ['категории размыты, и классификатор часто ошибается'],
      cc: 'Выбор модели и effort level, условия в CLAUDE.md, выбор субагента по полю <code>description</code>. Routing по модели теперь делает и <b>advisor tool</b> (experimental): дешёвая модель ведёт работу и консультируется с сильной перед выбором подхода, при повторяющейся ошибке и перед «готово». Включается через <code>/advisor</code>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'К routing по модели добавился advisor tool: дешёвая модель ведёт работу, сильная подключается только в точках решения.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' }
      ]
    },
    {
      type: 'concept',
      id: 'parallelization',
      title: 'Parallelization: sectioning и voting',
      essence: 'Несколько вызовов идут одновременно, код собирает результаты. Sectioning режет задачу на части, voting решает одну задачу несколько раз.',
      body: '<p><b>Sectioning</b>: независимые подзадачи идут параллельно, код склеивает ответы. Пример: один инстанс отвечает на запрос, другой параллельно скринит его на недопустимое содержимое. Это работает лучше, чем совмещать обе роли в одном вызове.</p><p><b>Voting</b>: одна задача решается несколько раз, итог определяет порог голосов. Пример: ревью кода на уязвимости несколькими разными промптами.</p><p>Наблюдение из статьи: на сложной задаче с несколькими критериями модель работает лучше, если каждый критерий обрабатывает отдельный вызов. Внимание не размазывается.</p>',
      when: ['подзадачи независимы, и важна скорость', 'нужны несколько независимых попыток или взглядов для уверенности'],
      whenNot: ['шаги зависят друг от друга'],
      cc: '<b>Sectioning</b>: субагенты на независимые аспекты; <code>/batch</code> режет одну большую правку на 5–30 субагентов, каждого в своём worktree. <b>Voting</b>: несколько teammates с одной задачей и разными линзами; встроенный <code>/deep-research</code> перекрёстно проверяет источники и голосует по каждому утверждению.',
      others: 'LLM council Карпатого — voting на разных моделях с перекрёстной оценкой: модели отвечают независимо, потом каждая ранжирует чужие ответы без имён авторов, а модель-председатель собирает итог. Это открытый «субботний хак» без поддержки, замеров качества в нём нет.',
      cost: 'Вызовов в N раз больше; агрегацию и порог голосов задаёт код.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Для sectioning есть /batch (5–30 субагентов в своих worktrees), для voting — /deep-research с голосованием по каждому утверждению.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'GitHub: karpathy/llm-council', url: 'https://github.com/karpathy/llm-council' }
      ]
    },
    {
      type: 'versus',
      title: 'Sectioning или voting',
      left: { title: 'Sectioning', items: ['разные подзадачи одного входа', 'каждый вызов видит свой кусок или свой аспект', 'агрегация склеивает части', 'цель: скорость или фокус внимания'] },
      right: { title: 'Voting', items: ['одна и та же задача N раз', 'вызовы с разными промптами или порогами', 'агрегация считает голоса', 'цель: уверенность и баланс ложных срабатываний'] }
    },
    {
      type: 'concept',
      id: 'orchestrator-workers',
      title: 'Orchestrator–workers',
      essence: 'Центральная LLM на лету решает, на какие подзадачи разбить вход, раздаёт их воркерам и синтезирует ответы.',
      body: '<p>Топологически похоже на sectioning, но подзадачи <b>не предопределены</b>: их состав и число оркестратор выбирает по конкретному входу. В этом источник гибкости.</p><p>Как течёт контекст: план живёт в контексте оркестратора. Воркер получает только свою подзадачу и возвращает результат, сшивает результаты снова оркестратор.</p><p>Когда брать: сложные задачи, где состав подзадач нельзя предсказать. Пример из статьи: в кодинге число файлов, которые надо изменить, и характер правки в каждом зависят от самой задачи. Другой пример — поиск со сбором и анализом информации из многих источников.</p>',
      cc: 'Главная сессия + субагенты или team lead + teammates: план держит Claude ход за ходом. В масштабе — <b>dynamic workflows</b>: Claude пишет JS-скрипт под задачу, runtime исполняет его в фоне, промежуточные результаты живут в переменных скрипта, в контекст Claude приходит только итог. Запуск: попросить «use a workflow» или вставить в набранный руками промпт <code>ultracode</code>.',
      cost: 'Все результаты сходятся в контекст оркестратора: большие выводы стоят токенов и теряют детали при пересказе.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Для масштаба появились dynamic workflows: план держит скрипт, а не Claude, и за прогон можно поднять десятки–сотни агентов.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'evaluator-optimizer',
      title: 'Evaluator–optimizer',
      essence: 'Один вызов генерирует, другой оценивает по явным критериям и возвращает критику, пока результат не примут.',
      body: '<p>Генератор выдаёт черновик. Оценщик сверяет его с явными критериями: если принято, это выход; если отклонено, критика уходит обратно генератору, и цикл повторяется. Аналогия — писатель, который доводит текст по замечаниям.</p><p>Два признака хорошего фита:</p><ul><li>ответы заметно улучшаются, когда человек формулирует фидбек;</li><li>модель способна выдать такой фидбек сама.</li></ul><p>Примеры: литературный перевод, где оценщик ловит нюансы, упущенные с первого раза; поиск в несколько раундов, где оценщик решает, нужен ли ещё раунд.</p>',
      when: ['есть явные критерии оценки', 'итерации дают измеримое улучшение'],
      whenNot: ['критериев нет, и «хорошо» не сформулировать'],
      cc: '<code>/goal</code>: модель-оценщик проверяет условие после каждого хода; plan approval у лида команды; хук <code>TaskCompleted</code> с exit code 2. Новое: хуки <code>type: agent</code> (субагент-верификатор с Read/Grep/Glob, experimental) и <b>outcomes</b> в Managed Agents: задаёшь, как выглядит «готово», и рубрику, харнесс поднимает грейдера с отдельным контекстом, агент итерирует, пока не пройдёт.',
      cost: 'Каждый раунд — ещё одна генерация и оценка. Без потолка раундов цикл может не сойтись.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Добавились agent-хуки (субагент-верификатор) и outcomes в Managed Agents, то есть evaluator–optimizer как функция платформы.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Managed Agents: Define outcomes', url: 'https://platform.claude.com/docs/en/managed-agents/define-outcomes' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Бот поддержки в одном промпте и отвечает клиенту, и проверяет запрос на недопустимое содержимое. Качество обеих ролей просело. Что сделать?',
      options: [
        { t: 'Sectioning: один вызов отвечает, второй параллельно скринит запрос', ok: true, why: 'Это пример из статьи: разделённые роли работают лучше, чем совмещённые в одном вызове, а параллельный запуск не добавляет латентности.' },
        { t: 'Voting: прогнать тот же совмещённый промпт трижды и взять большинство', ok: false, why: 'Голосование повышает уверенность в ответе, но роли так и остаются смешанными в одном промпте.' },
        { t: 'Evaluator–optimizer: оценщик проверяет готовый ответ и возвращает его на доработку', ok: false, why: 'Оценщик смотрит на ответ после генерации и гоняет цикл доработки. Скрининг запроса — отдельная независимая задача, итерировать её не нужно.' },
        { t: 'Перенести требования к проверке в конец системного промпта и выделить капсом', ok: false, why: 'Роль остаётся совмещённой: внимание модели по-прежнему делится между двумя задачами.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Нужно переименовать поле во всём монорепо. Правка механическая, файлов несколько сотен, друг от друга они не зависят. Чем это сделать в Claude Code?',
      options: [
        { t: '/batch: правка режется на 5–30 субагентов, каждый в своём worktree', ok: true, why: 'Это sectioning: части независимы, а worktrees не дают воркерам мешать друг другу в файлах.' },
        { t: 'Agent team из пяти teammates, которые договорятся между собой', ok: false, why: 'Воркерам не о чем говорить друг с другом, а teammates в worktrees не изолируются, файлы пришлось бы делить вручную. И команда дороже.' },
        { t: 'Advisor tool с сильной моделью-советником', ok: false, why: 'Advisor — это routing по модели в точках решения. Параллелизма он не даёт, вся правка пойдёт одним потоком.' },
        { t: 'Одна сессия с /goal «все упоминания переименованы, тесты зелёные»', ok: false, why: 'Сработает, но последовательно, и контекст одной сессии забьётся сотнями файлов. Независимые части выгоднее раздать параллельно.' }
      ]
    },
    { type: 'section', id: 'agents', title: 'Агент, композиция и связи между агентами' },
    {
      type: 'concept',
      id: 'autonomous-agent',
      title: 'Автономный агент',
      essence: 'LLM, которая использует инструменты в цикле и на каждом шаге получает ground truth от окружения. Останавливается сама или по лимиту.',
      body: '<p>Механически это LLM, использующая инструменты в цикле на основе фидбека от окружения. Путь не задан: план держит сама модель.</p><p>Агенты стали возможны, когда модели дозрели в четырёх вещах: понимание сложного ввода, рассуждение и планирование, надёжное использование инструментов, восстановление после ошибок.</p><p>Два условия, без которых цикл не работает:</p><ul><li><b>ground truth на каждом шаге</b>: результат вызова, вывод исполнения кода. Без него агент не видит своего прогресса;</li><li><b>продуманные инструменты</b> и их документация.</li></ul>',
      when: ['открытые задачи, где нельзя предсказать число шагов', 'доверенное окружение и достаточное доверие к решениям модели'],
      whenNot: ['путь можно зафиксировать в коде'],
      cc: '<code>/goal</code> с turn cap в условии, <code>/loop</code>, <b>cloud scheduled tasks</b>: команда <code>/schedule</code> (алиас <code>/routines</code>), research preview; триггеры — расписание, HTTP API, события GitHub.',
      cost: 'Выше стоимость и риск накопления ошибок. Нужны тесты в песочнице, гардрейлы и условие остановки, например максимум итераций.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Routines переименованы в cloud scheduled tasks: команда /schedule, алиас /routines, статус research preview.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' },
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' }
      ]
    },
    {
      type: 'steps',
      title: 'Один оборот агентного цикла',
      items: [
        { title: 'Задача', html: 'Человек даёт команду или обсуждает задачу с агентом.' },
        { title: 'План и действие', html: 'Агент планирует и вызывает инструмент.' },
        { title: 'Ground truth', html: 'Окружение возвращает факт: результат вызова, вывод исполнения кода.' },
        { title: 'Оценка прогресса', html: 'Продолжать — снова действие. Нужна информация или суждение — пауза и вопрос человеку на чекпоинте или блокере. Готово — завершение.' },
        { title: 'Лимит итераций', html: 'Принудительный стоп, если агент не закончил сам. Так человек сохраняет контроль.' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Что стало с классическими архитектурами',
      html: '<p>ReAct — рассуждение вперемешку с вызовами tools — стал стандартным агентным циклом: это и есть автономный агент выше. Другие архитектуры 2023–2024 годов либо поглотили reasoning-модели, либо опровергли данные:</p><ul><li>самокоррекция без внешнего сигнала (Self-Refine, Reflexion без тестов) в основном подтверждает уже готовый ответ — <a href="#/ch/outdated/intrinsic-reflection">почему ушли</a>;</li><li>multi-agent debate почти весь выигрыш получает от голосования большинством — <a href="#/ch/outdated/debate">почему ушли</a>;</li><li>Tree of Thoughts и другие внешние scaffolds рассуждения reasoning-модели заменили собственным рассуждением — <a href="#/ch/outdated/reasoning-scaffolds">почему ушли</a>.</li></ul><p>Выживают паттерны с внешним сигналом: тесты, среда, отдельный проверяющий с явными критериями.</p>'
    },
    {
      type: 'concept',
      id: 'composition',
      title: 'Композиция',
      essence: 'Паттерны — заготовки, а не предписание. Они вкладываются друг в друга, а успех решает измерение качества, а не схема.',
      body: '<p>Типичные вложения:</p><ul><li>routing ведёт в цепочку: простой кейс идёт по prompt chaining с gate между шагами;</li><li>orchestrator–workers оборачивает evaluator–optimizer: у каждого воркера свой оценщик, и в синтез попадает только принятое;</li><li>parallelization может сидеть внутри любого из остальных.</li></ul><p>Пример целиком: routing отправляет сложный кейс оркестратору, тот поднимает воркеров, каждый крутится со своим evaluator до «принято», оркестратор синтезирует ответ. Ключ тот же, что у любой LLM-фичи: измерять качество и итерировать реализацию.</p>',
      cc: 'Композицию можно записать одним скриптом dynamic workflow. Формулировки из доков: «аудит всех роутов на auth с адверсариальной проверкой каждой находки» (фан-аут + проверка каждой находки), «чинить, пока <code>tsc</code> не пройдёт или два раунда подряд не дадут прогресса» (evaluator–optimizer с условием остановки).',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Композицию паттернов теперь можно записать одним скриптом dynamic workflow: фан-аут, проверки и циклы с условием остановки.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'table',
      title: 'Паттерн → Claude Code (ноябрь 2026)',
      head: ['Паттерн', 'Чем делается', 'Добавилось с июля'],
      rows: [
        ['Augmented LLM', 'сессия + MCP-серверы + skills', '—'],
        ['Prompt chaining + gate', 'plan mode, skills, хуки как гейты', '—'],
        ['Routing', 'модель и effort, условия в CLAUDE.md, субагент по <code>description</code>', 'advisor tool'],
        ['Sectioning', 'субагенты на независимые аспекты', '<code>/batch</code>'],
        ['Voting', 'teammates с одной задачей и разными линзами', '<code>/deep-research</code>'],
        ['Orchestrator–workers', 'main + субагенты, lead + teammates', 'dynamic workflows'],
        ['Evaluator–optimizer', '<code>/goal</code>, plan approval, <code>TaskCompleted</code> с exit code 2', 'agent-хуки, outcomes в Managed Agents'],
        ['Автономный агент', '<code>/goal</code> с turn cap, <code>/loop</code>', '<code>/schedule</code> вместо routines']
      ]
    },
    {
      type: 'table',
      title: 'Один паттерн — разные имена (соответствие приблизительное)',
      head: ['Anthropic', 'OpenAI', 'Google', 'Microsoft (Azure, MAF)', 'AWS Strands'],
      rows: [
        ['Prompt chaining', 'цепочка агентов в коде: выход одного — вход следующего', 'Sequential; в ADK 2.0 — граф workflow', 'Sequential (он же prompt chaining)', 'workflow в коде, Graph'],
        ['Routing', 'structured output, по которому код выбирает агента, или handoff от triage-агента', 'Coordinator: в простом случае отправляет запрос одному агенту', 'Handoff (он же routing, triage); если агент виден по входу — deterministic routing', 'Graph с условными рёбрами'],
        ['Parallelization', 'параллельный запуск агентов, например <code>asyncio.gather</code>', 'Parallel', 'Concurrent (fan-out/fan-in)', 'параллельные рёбра Graph'],
        ['Orchestrator–workers', 'Manager (agents as tools)', 'Coordinator, hierarchical task decomposition', 'Magentic: manager ведёт task ledger', 'Agents as tools'],
        ['Evaluator–optimizer', 'evaluator loop: цикл <code>while</code>, пока оценщик не примет результат', 'Review and critique (generator and critic), iterative refinement', 'Maker-checker, вид group chat', 'Graph с циклом'],
        ['— (нет)', 'Decentralized: агенты передают работу друг другу через handoff', 'Swarm', 'Group chat, handoff', 'Swarm']
      ]
    },
    {
      type: 'concept',
      id: 'handoff-vs-tools',
      title: 'Agents as tools или handoff',
      essence: 'Manager вызывает специалиста как tool и сам продолжает разговор. При handoff специалист забирает разговор себе, а передавший агент выходит.',
      body: '<p>Есть два способа передать работу другому агенту:</p><ul><li><b>Agents as tools</b> (manager): центральный агент вызывает специалиста как tool, получает результат и сам отвечает пользователю. Это orchestrator–workers;</li><li><b>Handoff</b>: агент передаёт управление, и дальше разговор ведёт другой агент. Передача односторонняя, обычно вместе со всей историей.</li></ul><p>Handoff опаснее. Центра нет: агенты могут гонять задачу по кругу, путь трудно предсказать, а вся история, включая вывод tools, уходит следующему агенту. Если нужного специалиста видно по первому сообщению, хватит routing.</p>',
      when: ['специалист решает ограниченную подзадачу, а с пользователем говорит один агент — agents as tools', 'разговор целиком переходит к специалисту, и нужда в нём выясняется по ходу, как при triage в поддержке — handoff'],
      whenNot: ['нужный агент виден по первому сообщению: хватит routing', 'подзадачи надо гнать параллельно: при handoff активен один агент за раз'],
      cc: 'Субагенты Claude Code устроены как agents as tools: главная сессия вызывает их через tool, получает отчёт и сама продолжает диалог с тобой.',
      others: 'OpenAI Agents SDK: manager через <code>Agent.as_tool()</code>, handoff — список <code>handoffs</code> у агента. Модель видит handoff как tool, новый агент по умолчанию получает всю историю, урезать её можно через <code>input_filter</code>. Azure называет главные риски handoff: «Infinite handoff loops. Unpredictable routing paths».',
      cost: 'Handoff: петли передач и непредсказуемый путь. Agents as tools: все результаты сходятся в контекст manager.',
      status: 'principle',
      since: '2025-04',
      delta: 'new',
      deltaNote: 'В конспектах был только orchestrator–workers; передача управления диалогом (handoff) как отдельный паттерн — новое.',
      sources: [
        { title: 'OpenAI Agents SDK: Agent orchestration', url: 'https://openai.github.io/openai-agents-python/multi_agent/' },
        { title: 'OpenAI: A practical guide to building agents (04.2025)', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' }
      ]
    },
    {
      type: 'concept',
      id: 'decentralized',
      title: 'Swarm, group chat, magentic',
      essence: 'Агенты передают работу друг другу или обсуждают её в общем треде. У многих вендоров это штатные паттерны, но без центральной проверки ошибки растут.',
      body: '<p>Три схемы, которые часто встречаются у вендоров:</p><ul><li><b>Swarm</b>: пул специалистов сам передаёт задачу друг другу через handoff, фиксированного пути нет;</li><li><b>Group chat</b>: агенты пишут в общий тред, chat manager выбирает, кто говорит следующим. Частный случай — maker-checker;</li><li><b>Magentic</b>: manager ведёт task ledger — план с целями, который переписывает по ходу, а агенты с tools меняют внешние системы.</li></ul><p>Применяют для открытых задач без известного пути, мозгового штурма и согласования решений. Против: без центральной проверки ошибки распространяются сильнее (цифры ниже), а петли трудно остановить. Неструктурированные рои — в <a href="#/ch/outdated/swarms">главе 16</a>.</p>',
      when: ['открытая задача без заранее известного пути — magentic', 'нужно обсуждение или maker-checker в одном прозрачном треде — group chat, не больше трёх агентов'],
      whenNot: ['путь известен или нужного агента видно по входу', 'нет объективного способа понять, что задача решена'],
      cc: 'Ближе всего agent teams: teammates пишут друг другу, но лид и общий task list остаются. Подробнее — в <a href="#/ch/teams">главе 7</a>.',
      others: 'OpenAI: decentralized pattern на handoffs, «especially effective for scenarios like conversation triage». Microsoft Agent Framework: group chat, handoff и magentic — встроенные orchestrations; group chat Azure советует ограничить «three or fewer agents». Google Cloud называет swarm «the most complex and costly multi-agent pattern to implement».',
      cost: 'Петли и трудная отладка; без центральной проверки ошибка одного агента уходит дальше по цепочке.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'Децентрализованных паттернов в конспектах не было; у других вендоров они штатные, а независимые данные против них.',
      sources: [
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'Kim et al.: Towards a Science of Scaling Agent Systems (arXiv 2512.08296)', url: 'https://arxiv.org/abs/2512.08296' },
        { title: 'Google Cloud: Choose a design pattern for your agentic AI system', url: 'https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system' }
      ]
    },
    {
      type: 'numbers',
      title: 'Усиление ошибок по топологиям (Google/MIT, 260 конфигураций)',
      items: [
        { value: '17,2x', label: 'независимые агенты без проверки: ошибки на шагах выполнения против одного агента', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '7,8x', label: 'децентрализованная схема: агенты обсуждают все со всеми', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '4,4x', label: 'централизованная схема: оркестратор проверяет результаты', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '≤ 3', label: 'агентов в group chat советует Azure, иначе трудно удержать контроль', source: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' }
      ]
    },
    {
      type: 'quiz',
      id: 'q3',
      q: 'Бот поддержки: клиент начинает с вопроса о заказе, а через пару реплик выясняется, что нужен возврат. Дальше весь разговор должен вести агент возвратов со своим промптом и tools, первому агенту делать нечего. Что подходит?',
      options: [
        { t: 'Handoff: первый агент передаёт разговор агенту возвратов', ok: true, why: 'Нужда в специалисте выяснилась по ходу, и вести разговор он должен сам. Это и есть handoff: односторонняя передача управления вместе с историей.' },
        { t: 'Routing на входе: классификатор сразу отправляет запрос в ветку возвратов', ok: false, why: 'Routing решает один раз, по первому сообщению. Тема возврата всплыла позже, и по первой реплике классификатор отправил бы клиента не туда.' },
        { t: 'Agents as tools: первый агент вызывает агента возвратов как tool и пересказывает его ответы клиенту', ok: false, why: 'Сработает, но первый агент останется посредником на каждой реплике: лишние вызовы и пересказ там, где специалист может говорить с клиентом сам.' },
        { t: 'Group chat: оба агента пишут в общий тред, chat manager решает, кто отвечает', ok: false, why: 'Обсуждать нечего: нужен один активный агент. Group chat добавит раунды и риск петель.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q4',
      q: 'Предлагают схему: пять агентов-экспертов свободно обсуждают архитектурное решение в общем треде, без ведущего и без проверяющего, пока не договорятся. Что ответить?',
      options: [
        { t: 'Добавить центр: проверяющего с явными критериями или group chat с менеджером и не больше трёх агентов', ok: true, why: 'Без центральной проверки ошибки одного агента расходятся по остальным. Azure советует держать group chat в пределах трёх агентов, а у менеджера должен быть объективный способ понять, что задача решена.' },
        { t: 'Добавить ещё агентов: большинство перекроет ошибки отдельных', ok: false, why: 'Больше участников без проверки не помогает: у децентрализованной схемы Google/MIT намерили усиление ошибок в 7,8 раза против 4,4 у централизованной.' },
        { t: 'Оставить как есть: агенты сами поймут, когда остановиться', ok: false, why: 'Без условия остановки обсуждение рискует уйти в петлю. Azure прямо называет это поводом не брать group chat: нет объективного способа понять, что задача решена.' },
        { t: 'Заменить обсуждение на swarm: пусть агенты передают задачу друг другу через handoff', ok: false, why: 'Swarm тоже обходится без центрального проверяющего, а Google Cloud называет его самым сложным и дорогим мультиагентным паттерном.' }
      ]
    }
  ]
});
