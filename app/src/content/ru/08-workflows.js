ATLAS.addChapter({
  id: 'workflows',
  num: 8,
  part: 'cc',
  title: 'Dynamic workflows и другие механики',
  subtitle: 'Пять способов параллелить работу и кто в каждом держит план',
  lead: 'С июля в Claude Code стало пять механик параллельной работы. Главная новая — dynamic workflows: план держит JS-скрипт, а не Claude. Глава разбирает, чем механики отличаются: кто координирует, где живут промежуточные результаты и кто с кем говорит. А ещё — какие паттерны workflow описала Anthropic и как оркестрацию кодом делают другие вендоры.',
  checked: '2026-11-26',
  related: ['subagents', 'teams', 'loops', 'landscape'],
  blocks: [
    { type: 'section', id: 'dynamic', title: 'Пять механик и dynamic workflows' },
    {
      type: 'concept',
      id: 'five-ways',
      title: 'Пять способов параллельной работы',
      essence: 'Subagents, agent view, agent teams, dynamic workflows и Projects различаются прежде всего тем, кто держит план.',
      body: '<p>Документация Claude Code теперь выделяет пять механик. Главный вопрос — кто координирует работу:</p><ul><li><b>subagents</b> — Claude, ход за ходом, внутри сессии;</li><li><b>agent view</b> — ты сам раздаёшь задачи фоновым сессиям;</li><li><b>agent teams</b> — лид плюс общий task list;</li><li><b>dynamic workflows</b> — скрипт;</li><li><b>Projects</b> — Claude в одном диалоге запускает параллельные threads.</li></ul><p>Вокруг них три помощника: <b>worktrees</b> изолируют файлы, <b>переписка между сессиями</b> связывает независимые сессии, а <b><code>/batch</code></b> режет одну большую правку на 5–30 субагентов, каждого в своём worktree.</p>',
      when: ['перед тем как параллелить: сначала реши, кто держит план', 'одна большая механическая правка по многим файлам — <code>/batch</code>'],
      cc: '<code>/batch</code> — встроенный skill. Worktree: <code>isolation: worktree</code> у субагента; фоновые сессии agent view уходят в свой worktree сами.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'В конспекте было три уровня (subagents → teams → SDK); теперь документация называет пять механик, а worktrees, переписка между сессиями и /batch — помощники вокруг них.',
      sources: [{ title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }]
    },
    {
      type: 'table',
      title: 'Пять механик',
      head: ['Механика', 'Кто держит план', 'Где работают воркеры', 'Статус'],
      rows: [
        ['Subagents', 'Claude, ход за ходом', 'внутри сессии', 'stable'],
        ['Agent view (<code>claude agents</code>)', 'ты: раздаёшь задачи фоновым сессиям и проверяешь', 'локально, фоновые сессии', 'research preview'],
        ['Agent teams', 'лид, ход за ходом, плюс общий task list', 'локально, отдельные сессии', 'experimental, за флагом'],
        ['Dynamic workflows', '<b>скрипт</b>', 'локально, в фоне', 'все платные планы; на Pro включается в <code>/config</code>'],
        ['Projects', 'Claude в одном диалоге запускает параллельные threads', 'облако или твой компьютер через Remote Control', 'public beta: Pro, Max, Ultra']
      ]
    },
    {
      type: 'steps',
      title: 'Как выбрать механику: три вопроса из документации',
      items: [
        { title: 'Кто координирует?', html: 'Claude внутри диалога — subagents или Projects. Ты сам — agent view. Лид — agent teams. Скрипт — dynamic workflows.' },
        { title: 'Нужно ли воркерам общаться?', html: 'Subagents отчитываются только вызвавшему. Teammates пишут друг другу. Твои независимые сессии общаются через переписку между сессиями.' },
        { title: 'Трогают ли воркеры одни и те же файлы?', html: 'Если да — нужны worktrees. Agent teams в worktrees не изолируются: файлы между teammates придётся делить вручную.' }
      ]
    },
    { type: 'lab', id: 'compare' },
    {
      type: 'concept',
      id: 'dynamic-workflows',
      title: 'Dynamic workflows: план держит скрипт',
      essence: 'Claude пишет JS-скрипт под задачу, runtime исполняет его в фоне, а в контекст Claude возвращается только итог.',
      body: '<p>Workflow — это JS-скрипт, который оркестрирует много субагентов. Claude пишет его под задачу, runtime исполняет в фоне, сессия остаётся свободной.</p><p>Главное отличие — <b>кто держит план</b>. У субагентов следующий шаг решает Claude, и промежуточные результаты оседают в его контексте. В workflow порядок шагов зашит в коде, а промежуточные результаты живут в переменных скрипта. Поэтому прогон тянет десятки и сотни агентов, не раздувая контекст Claude, и повторяемой становится сама оркестрация, а не только определение воркера.</p><p>Если прогон прервался, он возобновляется в той же сессии.</p>',
      when: ['много однотипных подзадач: аудит всех роутов, миграция сотен файлов', 'нужен жёсткий порядок фаз: найти → перепроверить → починить', 'оркестрацию хочется повторять как команду'],
      whenNot: ['посреди работы придётся что-то спросить у пользователя: workflow этого не умеет', 'воркерам нужен живой спор друг с другом — это agent teams'],
      cc: 'Запуск: попросить «use a workflow», вставить в промпт <code>ultracode</code> или включить <code>/effort ultracode</code>. Доступно на всех платных планах, на Pro включается в <code>/config</code>.',
      cost: 'Один прогон может поднять сотни агентов: расход токенов растёт вместе с фан-аутом.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'В конспекте была одна строка («могут поднять сотни агентов»); теперь это отдельный уровень, где план держит JS-скрипт, а не Claude.',
      sources: [
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    {
      type: 'table',
      title: 'Кто решает, что дальше',
      head: ['Вопрос', 'Subagents', 'Skills', 'Agent teams', 'Workflows'],
      rows: [
        ['Кто решает, что дальше', 'Claude по ходу', 'Claude по промпту', 'лид по ходу', '<b>скрипт</b>'],
        ['Где промежуточные результаты', 'контекст Claude', 'контекст Claude', 'общий task list', 'переменные скрипта'],
        ['Что повторяемо', 'определение воркера', 'инструкции', 'определение команды', 'сама оркестрация'],
        ['Масштаб', 'несколько задач за ход', 'как у субагентов', 'горстка долгоживущих', 'десятки–сотни агентов за прогон'],
        ['Прерывание', 'ход перезапускается', 'ход перезапускается', 'teammates продолжают', 'прогон возобновляется в той же сессии']
      ]
    },
    {
      type: 'concept',
      id: 'workflow-script',
      title: 'Скрипт: из чего состоит и почему детерминирован',
      essence: 'Скрипт начинается с meta и вызывает agent(), parallel(), pipeline(), phase(), log(). Date.now() и Math.random() в нём бросают исключение.',
      body: '<p>Скрипт начинается с <code>export const meta = {name, description, phases}</code>. Дальше тело с top-level await:</p><ul><li><code>agent(prompt, {schema})</code> запускает субагента и возвращает JSON по схеме, до 5 попыток валидации;</li><li><code>parallel()</code> и <code>pipeline()</code> раскладывают работу по списку элементов;</li><li><code>phase()</code> отмечает фазы, <code>log()</code> пишет в лог прогона;</li><li>глобальная <code>args</code> — аргументы запуска.</li></ul><p>Скрипт только дирижирует: файлы и шелл трогают агенты, <code>import()</code> запрещён. <code>Date.now()</code> и <code>Math.random()</code> бросают исключение ради возобновления: runtime переигрывает скрипт, подставляя сохранённые результаты агентов, и это работает, только если код каждый раз идёт одним путём.</p>',
      cost: 'Нельзя ветвиться по текущему времени или случайным числам прямо в скрипте.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'Скриптового API (meta, agent(), parallel(), pipeline(), phase(), log(), args) и правила детерминизма в конспектах не было.',
      sources: [{ title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }]
    },
    {
      type: 'code',
      lang: 'js',
      title: 'Скелет скрипта (схема, не рабочий код)',
      code: 'export const meta = { name, description, phases };\n\n// тело: top-level await, глобальная args\nconst result = await agent(prompt, { schema }); // JSON по схеме\n\n// parallel(), pipeline() — работа по списку элементов\n// phase(), log() — фазы и лог прогона\n\nDate.now();    // бросает исключение\nMath.random(); // тоже: replay должен быть детерминированным'
    },
    {
      type: 'steps',
      title: 'Как прогон возобновляется',
      items: [
        { title: 'Завершённые агенты', html: 'возвращают сохранённый результат и заново не запускаются.' },
        { title: 'Изменился промпт', html: 'первый агент с изменившимся промптом и все, кто идёт после него, запускаются заново.' },
        { title: 'Агент упал посреди фан-аута', html: 'заново пойдут и все, кто стартовал после него.' }
      ]
    },
    { type: 'section', id: 'running', title: 'Запуск и лимиты' },
    {
      type: 'concept',
      id: 'ultracode',
      title: 'ultracode и /deep-research',
      essence: 'Workflow запускают словами, ключевым словом ultracode или режимом /effort ultracode. /deep-research — готовый встроенный workflow.',
      body: '<p>Три способа запустить workflow:</p><ul><li>попросить словами: «use a workflow»;</li><li>вставить в промпт <code>ultracode</code>. Работает только в промпте, набранном руками: не в <code>-p</code>, не в scheduled task, не в webhook;</li><li><code>/effort ultracode</code>: Claude сам планирует workflow на каждую существенную задачу. Заодно отключаются предупреждение о размере и лимит 20 одновременных субагентов.</li></ul><p>Встроенный <code>/deep-research &lt;вопрос&gt;</code> ищет в вебе под разными углами, перекрёстно проверяет источники и голосует по каждому утверждению. В отчёте с цитатами не прошедшие проверку утверждения выкинуты, а непроверяемые помечены unverified.</p>',
      cc: 'Перед запуском показывается план фаз и запрос одобрения; в auto mode — только при первом запуске. В <code>-p</code> и SDK нужно правило <code>Workflow</code> или <code>Workflow(&lt;name&gt;)</code> в allow.',
      cost: '<code>/effort ultracode</code> дороже: workflow планируется на каждую существенную задачу, а предохранители по размеру сняты.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'Ключевого слова ultracode, режима /effort ultracode и встроенного /deep-research в конспектах не было.',
      sources: [{ title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }]
    },
    {
      type: 'table',
      title: 'Лимиты workflow',
      head: ['Что', 'Значение'],
      rows: [
        ['Одновременно агентов', '16; меняется через <code>CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS</code>, до 256'],
        ['Агентов за прогон', '1000'],
        ['Элементов в одном <code>parallel</code> или <code>pipeline</code>', 'до 4096'],
        ['Попыток валидации ответа по <code>schema</code>', 'до 5'],
        ['Вопросы пользователю посреди прогона', 'нельзя'],
        ['Файлы, шелл, <code>import()</code> из самого скрипта', 'нельзя: файлы и шелл трогают агенты'],
        ['Старт фан-аута', 'агенты делят prompt cache: первый прогревает префикс, остальные стартуют с задержкой до 5 с']
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Large workflow и size guideline',
      html: '<p>Предупреждение «Large workflow» появляется при &gt;25 агентах или прогнозе &gt;1,5 млн токенов. Size guideline: small &lt;5, medium &lt;10 (дефолт; на Pro дефолт small), large &lt;50, unrestricted. <code>/effort ultracode</code> предупреждение о размере отключает — следи за расходом сам.</p>'
    },
    {
      type: 'concept',
      id: 'workflows-screen',
      title: '/workflows и сохранённые workflows',
      essence: '/workflows — экран прогресса: фазы, агенты, пауза, рестарт. Удачный скрипт сохраняется и дальше запускается как своя slash-команда.',
      body: '<p><code>/workflows</code> показывает прогон: фазы и агентов. Клавиши: <kbd>p</kbd> — пауза, <kbd>r</kbd> — рестарт агента, <kbd>s</kbd> — сохранить; отсюда же прогон останавливают.</p><p>Сохранение кладёт скрипт в <code>.claude/workflows/</code> (проектный, едет в git) или в <code>~/.claude/workflows/</code>. Дальше он запускается как <code>/&lt;name&gt;</code>: разовая оркестрация становится slash-командой, а проектный вариант достаётся всем, кто клонирует репозиторий. Workflow можно распространять и в плагине.</p><p>Всё фоновое в текущей сессии, включая goal, <code>/loop</code> и форки, видно в <code>/tasks</code>.</p>',
      when: ['прогон удался и задача повторяется: аудит перед релизом, регулярная миграция'],
      cc: 'Перед правкой сохранённого скрипта запусти <code>/workflow-authoring</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'В конспекте /workflows показывал расход по каждому агенту; теперь это экран прогресса dynamic workflows с паузой, рестартом агента и сохранением скрипта.',
      sources: [
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Формулировки задач из документации',
      html: '<ul><li>проверить все роуты на auth и адверсариально перепроверить каждую находку;</li><li>«чинить, пока <code>tsc</code> не пройдёт или два раунда подряд не дадут прогресса»;</li><li>мигрировать файлы, каждый в своей изолированной копии;</li><li>искать флаки, пока два раунда подряд ничего нового не найдут.</li></ul><p>Общее у всех: работа раскладывается по списку, а условие остановки проверяемо.</p>'
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Нужно проверить все роуты FastAPI-сервиса (их больше сотни) на авторизацию, каждую находку перепроверить отдельным агентом и повторять такой аудит перед каждым релизом. Что выбрать?',
      options: [
        { t: 'Dynamic workflow, потом сохранить его в .claude/workflows/', ok: true, why: 'Порядок «найти → перепроверить» зашит в скрипте, сотня промежуточных находок живёт в переменных, а не в контексте Claude. Сохранённый скрипт запускается как своя slash-команда перед каждым релизом.' },
        { t: 'Субагенты, которых главная сессия вызывает по одному на роут', ok: false, why: 'План держит Claude ход за ходом, и сотня отчётов оседает в его контексте. Повторяемо только определение воркера, а не вся оркестрация.' },
        { t: 'Agent teams из трёх security-teammates', ok: false, why: 'Команда — горстка долгоживущих участников для спора, а не сотни однотипных проверок. К тому же teams всё ещё experimental.' },
        { t: 'Agent view: раздать роуты фоновым сессиям', ok: false, why: 'План держишь ты сам: раздавать сотню задач, сводить результаты и организовывать перекрёстную проверку придётся руками.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Ты повесил на cron ночной запуск claude -p "ultracode: мигрируй все модули на новый клиент БД". Утром видно, что workflow так и не запустился. В чём причина?',
      options: [
        { t: 'ultracode срабатывает только в промпте, набранном руками', ok: true, why: 'Ключевое слово не действует в -p, scheduled task и webhook. Вдобавок в -p и SDK workflow требует правила Workflow в allow.' },
        { t: 'В -p dynamic workflows недоступны вообще', ok: false, why: 'Доступны: для -p и SDK нужно правило Workflow в allow. Не работает именно ключевое слово.' },
        { t: 'Прогон упёрся в лимит 1000 агентов', ok: false, why: 'Лимит останавливает уже идущий прогон, а здесь workflow не стартовал вовсе.' },
        { t: 'Скрипт вызвал Date.now() и упал', ok: false, why: 'Такое исключение возможно только в запущенном скрипте. Здесь до скрипта дело не дошло.' }
      ]
    },
    { type: 'section', id: 'spectrum', title: 'Таксономия и спектр оркестрации' },
    {
      type: 'concept',
      id: 'taxonomy',
      title: 'Таксономия Anthropic: схемы координации и паттерны workflow',
      essence: 'Anthropic описала пять схем координации агентов, у каждой свой типичный отказ, и шесть паттернов dynamic workflows против отказов одного контекста.',
      body: '<p><b>Пять схем координации</b> и их типичные отказы:</p><ul><li><b>generator-verifier</b>: без явных критериев проверяющий одобряет всё подряд;</li><li><b>orchestrator-subagent</b>: оркестратор становится узким местом;</li><li><b>agent teams</b>: конфликты в общих файлах и дублирование работы;</li><li><b>message bus</b>: тихие сбои, поток событий трудно отследить;</li><li><b>shared state</b>: реактивные петли без условия остановки.</li></ul><p>Начинать Anthropic советует с orchestrator-subagent. <b>Шесть паттернов dynamic workflows</b> (таблица ниже) лечат три отказа одного контекста: agentic laziness — бросить работу на полпути, self-preferential bias — мягко проверять своё, goal drift — терять исходную цель за много ходов и после compaction.</p>',
      cc: 'Orchestrator-subagent — главная сессия и субагенты; agent teams — <a href="#/ch/teams">agent teams</a>; generator-verifier — <a href="#/ch/patterns/evaluator-optimizer">evaluator–optimizer</a> из главы 2.',
      status: 'principle',
      since: '2026-06',
      delta: 'new',
      deltaNote: 'Таксономий схем координации (2026-04) и паттернов dynamic workflows (2026-06) в конспектах не было.',
      sources: [
        { title: 'Claude blog: A harness for every task: dynamic workflows in Claude Code (02.06.2026)', url: 'https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/' },
        { title: 'Multi-agent coordination patterns: Five approaches and when to use them (04.2026)', url: 'https://claude.com/resources/articles/multi-agent-coordination-patterns' }
      ]
    },
    {
      type: 'table',
      title: 'Шесть паттернов dynamic workflows',
      head: ['Паттерн', 'Что делает', 'Родственник из главы 2'],
      rows: [
        ['classify-and-act', 'агент-классификатор определяет тип задачи и отправляет её нужным агентам; или классифицирует итог в конце', '<a href="#/ch/patterns/routing">routing</a>'],
        ['fan-out-and-synthesize', 'задача режется на много шагов, по агенту на шаг; синтез ждёт всех и сводит структурированные ответы', '<a href="#/ch/patterns/parallelization">sectioning</a>, <a href="#/ch/patterns/orchestrator-workers">orchestrator–workers</a>'],
        ['adversarial verification', 'вывод каждого агента проверяет отдельный агент по рубрике или критериям', '<a href="#/ch/patterns/evaluator-optimizer">evaluator–optimizer</a>'],
        ['generate-and-filter', 'много идей, затем фильтр по рубрике или проверке, дедупликация; остаются лучшие', 'parallelization + проверка'],
        ['tournament', 'агенты решают одну задачу разными подходами, судья сравнивает результаты попарно, пока не останется один', 'voting, но выбирается лучший, а не большинство'],
        ['loop until done', 'агенты запускаются, пока не выполнено условие остановки: нет новых находок, нет ошибок в логах', 'evaluator–optimizer с условием остановки']
      ]
    },
    {
      type: 'concept',
      id: 'orchestration-spectrum',
      title: 'Спектр оркестрации: от скрипта к графу',
      essence: 'План держит код, но пишут его по-разному: модель пишет скрипт под задачу, человек его одобряет или программист заранее задаёт граф.',
      body: '<p>Когда план держит код, остаётся вопрос: кто пишет этот код и когда. Четыре ступени:</p><ol><li><b>Скрипт под задачу</b>: модель пишет его и запускает. Гибко, каждый прогон может быть новым кодом;</li><li><b>Скрипт с одобрением</b>: модель пишет, человек читает скрипт и одобряет до запуска;</li><li><b>Декларативный граф</b>: шаги, ветки и циклы описаны в JSON или YAML, цикл повторяется до вердикта проверяющего;</li><li><b>Граф в коде приложения</b>: узлы и рёбра задаёт программист, LLM работает внутри узлов.</li></ol><p>Чем ниже ступень, тем предсказуемее прогон и тем меньше свободы у модели. Для продакшен-процессов вендоры всё чаще выбирают граф.</p>',
      when: ['разовая большая задача — скрипт под задачу', 'процесс повторяется и должен каждый раз идти одинаково — граф'],
      cc: 'Claude Code — первая ступень: Claude пишет JS-скрипт dynamic workflow, перед запуском показывает план фаз и просит одобрения. Удачный скрипт сохраняется в <code>.claude/workflows/</code> и дальше запускается как команда.',
      others: 'Antigravity <code>/run-workflow</code>: агент пишет короткий Python-скрипт и показывает его на одобрение, если пресет разрешений не пускает сам. Kiro Workflows: граф шагов в JSON или YAML, <code>repeat</code> до условия остановки вроде одобрения ревью, каждый шаг в своей сессии со свежим контекстом. Google в манифесте ADK 2.0: «For production-grade reliability, you need full deterministic control over your application flow».',
      cost: 'Граф предсказуем, но фиксирует путь заранее: чего не предусмотрел программист, того модель не обойдёт.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'В конспектах оркестрация кодом была только у Claude Code; спектр от скрипта модели до графа программиста у других вендоров — новое.',
      sources: [
        { title: 'Antigravity docs: Dynamic Workflows (/run-workflow)', url: 'https://antigravity.google/docs/dynamic-workflows/' },
        { title: 'Kiro: Introducing Kiro workflows (30.09.2026)', url: 'https://kiro.dev/blog/introducing-workflows/' },
        { title: 'Google Developers Blog: Why we built ADK 2.0 (01.07.2026)', url: 'https://developers.googleblog.com/why-we-built-adk-20/' }
      ]
    },
    {
      type: 'table',
      title: 'Спектр: кто пишет оркестрацию',
      head: ['Ступень', 'Кто пишет', 'Где так', 'Что важно'],
      rows: [
        ['Скрипт под задачу', 'модель, сразу запускает', 'Claude Code: dynamic workflows (JS)', 'одобряется план фаз; удачный скрипт можно сохранить'],
        ['Скрипт с одобрением', 'модель, человек одобряет скрипт', 'Antigravity: <code>/run-workflow</code> (Python), App и CLI, все планы', 'без одобрения — только если пресет разрешений, например Turbo, это позволяет'],
        ['Декларативный граф', 'Kiro генерирует рецепт, его можно править', 'Kiro Workflows (2026-09): IDE, CLI и Web, включаются в настройках', '<code>repeat</code> до одобрения ревью; свежая сессия на каждый шаг, reviewer не наследует рассуждения coder'],
        ['Граф в коде', 'программист', 'ADK 2.0 (GA для Python 2026-05-19), Workflows в MAF, Graph в Strands, Flows в CrewAI', 'CrewAI: «For any production-ready application, start with a Flow»']
      ]
    },
    { type: 'section', id: 'more', title: 'Другие механики' },
    {
      type: 'concept',
      id: 'agent-view',
      title: 'Agent view: ты диспетчер',
      essence: 'claude agents — один экран для всех фоновых сессий: раздать задачи, видеть статус, подсмотреть и ответить, подключиться.',
      body: '<p>Agent view — один экран для всех твоих фоновых сессий. У каждой виден статус: нужен ввод, работает, готово. Можно подсмотреть и ответить (peek) или подключиться для полноценной работы (attach).</p><p>План здесь держишь ты: раздаёшь независимые задачи и проверяешь результат. Агенты между собой не координируются — это режим «я диспетчер независимых задач». Каждая фоновая сессия перед правкой файлов уходит в свой worktree, поэтому параллельные правки не сталкиваются.</p>',
      when: ['несколько независимых задач, которые хочется вести параллельно и проверять самому'],
      whenNot: ['воркерам нужно обмениваться находками: это agent teams или переписка между сессиями'],
      cc: 'Открыть: <code>claude agents</code>. Отправить сессию в фон: <code>/bg</code>, <kbd>←</kbd> на пустом промпте или из шелла <code>claude --bg "…"</code>.',
      others: 'Тот же режим диспетчера: Codex app — «a command center for agents», threads по проектам и worktrees; Agents Window в Cursor 3.0 запускает агентов параллельно локально, в worktrees, в облаке и по SSH; Copilot app даёт каждой сессии свой worktree и ветку.',
      status: 'preview',
      delta: 'new',
      deltaNote: 'В конспекте agent view упомянут одной строкой как соседняя механика; экран, команды и worktree на каждую сессию — новое.',
      sources: [
        { title: 'Claude Code docs: Agent view', url: 'https://code.claude.com/docs/en/agent-view' },
        { title: 'OpenAI: Introducing the Codex app (02.02.2026)', url: 'https://openai.com/index/introducing-the-codex-app/' },
        { title: 'Cursor changelog: 3.0', url: 'https://cursor.com/changelog/3-0' }
      ]
    },
    {
      type: 'concept',
      id: 'projects',
      title: 'Projects: параллельные threads вне терминала',
      essence: 'Claude в одном диалоге запускает параллельные threads; они работают в облаке или на твоём компьютере через Remote Control.',
      body: '<p>Projects — пятая механика из обзора. План держит Claude в одном диалоге: он запускает параллельные threads. Threads работают не внутри твоей терминальной сессии, а в облаке или на твоём компьютере через Remote Control.</p><p>Отличие от agent view: там задачи раздаёшь ты, здесь — Claude.</p>',
      cc: 'Статус public beta, планы Pro, Max и Ultra.',
      status: 'beta',
      delta: 'new',
      deltaNote: 'Projects в конспектах не было.',
      sources: [
        { title: 'Claude Code docs: Projects', url: 'https://code.claude.com/docs/en/claude-projects' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    {
      type: 'concept',
      id: 'cross-session',
      title: 'Переписка между сессиями',
      essence: 'Claude сам находит твои другие сессии (ListAgents) и пишет им (SendMessage); права у каждой сессии остаются свои.',
      body: '<p>Независимые сессии могут передавать друг другу находки без копипаста. Claude находит другие сессии через <code>ListAgents</code> и пишет им через <code>SendMessage</code>. На этой машине сообщения идут через локальный сокет, не через серверы Anthropic; на другие машины и в облако — через Remote Control.</p><p>Сессию можно упомянуть как <code>@имя</code>. Через <code>notify_when_idle</code> другая сессия пришлёт одно уведомление, когда освободится, без поллинга.</p><p>Сообщение приходит как обычный текст. Входящие можно принимать, держать до одобрения или отклонять (<code>crossSessionInbound</code>); сессия в bypass-режиме держит их до твоего одобрения.</p>',
      when: ['сессия с миграцией сообщает сессии с API, что схема готова', 'нужно дождаться другую сессию без поллинга'],
      cc: 'Проверить, доступна ли функция: <code>/list-agents</code> (он же <code>/peers</code>).',
      cost: 'Только текст. Защита от петель: не больше 50 сообщений в очереди и троттлинг. Медленная петля двух сессий всё равно может тянуться тысячами сообщений, и каждое тратит квоту.',
      others: 'Amp: tool Read Thread «reads and summarizes other Amp threads» — это чтение чужих threads, а не переписка.',
      status: 'stable',
      since: '2.1.224',
      delta: 'new',
      deltaNote: 'В конспектах SendMessage был только внутри agent teams и для продолжения субагентов; переписки между независимыми сессиями не было.',
      sources: [
        { title: 'Claude Code docs: Cross-session messaging', url: 'https://code.claude.com/docs/en/cross-session-messaging' },
        { title: 'Amp docs: Models and subagents', url: 'https://ampcode.com/docs/models-and-subagents' }
      ]
    },
    {
      type: 'concept',
      id: 'advisor',
      title: 'Advisor tool: дешёвый ведёт, сильный советует',
      essence: 'Основная модель ведёт работу и в точках решения консультируется с более сильной, которая видит весь диалог.',
      body: '<p>В ключевые моменты основная модель спрашивает совета у более сильной: перед выбором подхода, при повторяющейся ошибке, перед «готово». Советник видит весь диалог и возвращает совет, а работу продолжает основная модель. Технически это серверный инструмент API.</p><p>Это инверсия схемы «сильный лид + дешёвые воркеры»: здесь дешёвый исполнитель держит весь контекст, а сильная модель подключается точечно.</p><p>Пары из документации: Sonnet + Opus; Haiku + Opus — дешевле, чем перевести всё на Sonnet; Opus + Opus — независимая проверка; Fable + Fable.</p>',
      when: ['длинная задача, где дорогая модель нужна только в развилках'],
      whenNot: ['работаешь через Bedrock, Vertex или Foundry: там advisor нет'],
      cc: 'Включить: <code>/advisor</code>, настройка <code>advisorModel</code> или флаг <code>--advisor</code>. Доступен в Anthropic API, Claude Platform on AWS и Google Cloud (Anthropic managed).',
      others: 'Amp: Oracle — tool, который «reviews code and advises on hard decisions, and it never edits files». Cognition: более сильная модель как tool «smart friend», к которому обращается основная, меньшая модель.',
      status: 'experimental',
      delta: 'new',
      deltaNote: 'Advisor в конспектах не было; он переворачивает схему из конспекта «сильная модель — лиду, дешёвые — воркерам».',
      sources: [
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' },
        { title: 'Amp docs: Models and subagents', url: 'https://ampcode.com/docs/models-and-subagents' },
        { title: 'Cognition: Multi-Agents: What\'s Actually Working (22.04.2026)', url: 'https://cognition.com/blog/multi-agents-working' }
      ]
    },
    {
      type: 'table',
      title: 'Где работает сильная модель',
      head: ['Схема', 'Когда работает сильная модель'],
      rows: [
        ['Сильный лид + дешёвые воркеры', 'держит план и синтез; подзадачи делают дешёвые воркеры'],
        ['Advisor', 'только в точках решения, видя весь диалог; контекст держит дешёвый исполнитель'],
        ['<code>opusplan</code>', 'в plan mode; дальше работает Sonnet'],
        ['Субагент с <code>model</code>', 'выбранная модель на всю подзадачу']
      ]
    },
    {
      type: 'concept',
      id: 'code-mode',
      title: 'Code Mode',
      essence: 'Claude пишет JS, который вызывает инструменты: несколько вызовов за один шаг, а вывод фильтруется до попадания в контекст.',
      body: '<p>В Code Mode Claude пишет JS, который сам вызывает инструменты. Несколько вызовов идут за один шаг и параллельно, а код отфильтровывает вывод до того, как тот попадёт в контекст. Сырые данные остаются в переменных кода — та же идея, что у workflows, только на уровне вызовов инструментов, а не агентов.</p><p>Это Claude Code-версия идеи «code execution with MCP» (programmatic tool calling).</p>',
      whenNot: ['работаешь через Remote Control: Code Mode с ним не работает', 'нужны Chrome или computer use'],
      cost: 'Auto mode проверяет код целиком, а не каждый вызов инструмента по отдельности.',
      others: 'Та же идея — CodeAct. В Microsoft Agent Framework агенту дают один tool <code>execute_code</code>, и модель пишет план как короткую программу, которая исполняется в песочнице Hyperlight. В smolagents <code>CodeAgent</code> пишет вызовы tools кодом на Python, а не JSON, и это дефолт библиотеки.',
      status: 'experimental',
      since: '2.1.323',
      delta: 'new',
      deltaNote: 'Code Mode в конспектах не было.',
      sources: [
        { title: 'Claude Code docs: Code Mode', url: 'https://code.claude.com/docs/en/code-mode' },
        { title: 'Microsoft Agent Framework: CodeAct', url: 'https://learn.microsoft.com/en-us/agent-framework/agents/code_act' },
        { title: 'smolagents docs: Guided tour', url: 'https://huggingface.co/docs/smolagents/guided_tour' }
      ]
    },
    {
      type: 'table',
      title: 'Мелочи для агентной работы',
      head: ['Что', 'Зачем', 'С версии'],
      rows: [
        ['<code>permissions.denyInsteadOfPrompting</code>', 'вызов, который ждал бы разрешения, отклоняется, а ход продолжается; для автономных субагентов и teammates', '2.1.319'],
        ['<code>/code-review ultra</code>', 'мультиагентное ревью в облаке с проверкой каждой находки', '—'],
        ['Monitor', 'фоновый скрипт стримит строки в сессию; замена поллингу в <code>/loop</code>', '—'],
        ['Prompt cache у субагентов, teammates и агентов workflow', 'живёт 5 минут, в том числе на подписке; до часа — <code>subagentPromptCacheTtl: 1h</code> или <code>experimental.cacheTtl</code> в определении', '—'],
        ['AGENTS.md', 'читается, если в проекте нет CLAUDE.md', '2.1.277']
      ]
    },
  ]
});
