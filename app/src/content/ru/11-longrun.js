ATLAS.addChapter({
  id: 'longrun',
  num: 11,
  part: 'practice',
  title: 'Долгие задачи и харнессы',
  subtitle: 'Состояние в файлах, свежие сессии, скептичный оценщик',
  lead: 'Долгая задача не помещается в одно контекстное окно, поэтому план и прогресс должны жить вне модели. Глава о харнессах для работы на часы и недели: как передавать состояние между сессиями, кто проверяет результат и можно ли верить оценщику, какие компоненты убирать с новой моделью и как держать автономный цикл в рамках.',
  checked: '2026-11-26',
  related: ['verification', 'split', 'security', 'outdated'],
  blocks: [
    { type: 'section', id: 'harnesses', title: 'Харнесс для долгой задачи' },
    {
      type: 'concept',
      id: 'external-state',
      title: 'Работа длиннее контекстного окна',
      essence: 'План и итоги фаз живут во внешней памяти. Когда контекст кончается, работу продолжают свежие агенты, а не усечённый диалог.',
      body: '<p>Диалог на сотни ходов упирается в лимит контекста. Приём из research-системы Anthropic:</p><ol><li>Лид сразу сохраняет план во внешнюю память: при усечении контекста план нельзя потерять.</li><li>Завершённые фазы агент суммирует и сохраняет существенное.</li><li>У лимита контекста порождаются свежие субагенты с чистым контекстом и аккуратной передачей дел.</li><li>План достают из памяти, работа не теряется.</li></ol><p>Все харнессы этой главы развивают ту же мысль: состояние задачи хранится в файлах и git, а контекстное окно — расходный материал.</p>',
      others: '<a href="https://openai.com/index/harness-engineering/">OpenAI</a> (Harness engineering, 02.2026): около миллиона строк, весь код написан Codex. Знания живут в репозитории как system of record (каталог <code>docs/</code>), а <code>AGENTS.md</code> около 100 строк служит оглавлением, а не энциклопедией. Кастомные линтеры пишут в сообщение об ошибке, как её исправить.',
      status: 'principle',
      sources: [
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'OpenAI: Harness engineering: leveraging Codex in an agent-first world (11.02.2026)', url: 'https://openai.com/index/harness-engineering/' }
      ]
    },
    {
      type: 'concept',
      id: 'initializer',
      title: 'Initializer agent, progress file, feature list',
      essence: 'Первая сессия готовит среду: init.sh, claude-progress.txt и JSON-список фич. Каждая следующая делает одну фичу и меняет только «passes».',
      body: '<p>Один харнесс, две роли; отличается только первый промпт.</p><ul><li><b>Initializer agent</b> в первой сессии создаёт <code>init.sh</code>, <code>claude-progress.txt</code>, список фич и первый коммит.</li><li><b>Coding agent</b> ведёт все следующие сессии. Одна сессия — одна фича; в конце осмысленный коммит и запись прогресса, код в чистом состоянии, готов к мержу.</li></ul><p>Список фич — больше 200 end-to-end фич в JSON, у всех сначала <code>"passes": false</code>. Агенту разрешено менять только это поле. JSON выбран потому, что модель реже переписывает его целиком, чем Markdown.</p><p>Это лечит попытку сделать всё за раз, преждевременное «готово» и отметку фич пройденными без E2E-теста. Одной компакции для этого мало.</p>',
      cc: 'E2E-проверка в статье шла через Puppeteer MCP.',
      status: 'principle',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'В конспектах нет (статья ноября 2025): состояние между сессиями в init.sh, progress file и JSON-списке фич.',
      sources: [
        { title: 'Effective harnesses for long-running agents (26.11.2025)', url: 'https://www.anthropic.com/research/effective-harnesses-for-long-running-agents' }
      ]
    },
    {
      type: 'steps', title: 'Как начинается каждая сессия',
      items: [
        { title: 'Сориентироваться', html: '<code>pwd</code>, git log и <code>claude-progress.txt</code>.' },
        { title: 'Выбрать фичу', html: 'Верхняя фича с <code>"passes": false</code>.' },
        { title: 'Поднять среду', html: 'Запустить <code>init.sh</code>.' },
        { title: 'Smoke-тест', html: 'Прогнать E2E smoke-тест <b>до</b> новой работы: если прошлая сессия что-то сломала, это видно сразу.' },
        { title: 'Закрыть', html: 'Фича прошла E2E — поменять <code>passes</code>, сделать коммит, дописать progress file.' }
      ]
    },
    { type: 'lab', id: 'harness' },
    {
      type: 'concept',
      id: 'evaluator',
      title: 'Скептичный evaluator и sprint contract',
      essence: 'Агенты слишком мягко оценивают свою работу. Отдельного оценщика проще настроить на скепсис; до кода он и генератор договариваются, что и как проверят.',
      body: '<p>Из коробки Claude — «плохой QA»: находит баги и всё равно одобряет. Научить генератора критиковать себя трудно, а отдельного оценщика можно настроить: читать его логи, находить, где он расходится с тобой, и править его промпт.</p><ul><li><b>Planner</b> делает из 1–4 предложений амбициозную высокоуровневую спецификацию.</li><li><b>Generator</b> делает одну фичу за спринт.</li><li><b>Evaluator</b> через Playwright гоняет UI, API и состояние БД запущенного приложения. У каждого критерия жёсткий порог: один промах проваливает спринт.</li></ul><p><b>Sprint contract:</b> до кода генератор предлагает, что сделает и как это проверят, а оценщик правит, пока не договорятся. Агенты общаются только через файлы. Пример пойманного бага: в FastAPI <code>PUT /frames/reorder</code>, объявленный после <code>/{frame_id}</code>, отдавал 422.</p>',
      cost: 'Оценщик окупается, только когда задача на грани того, что модель надёжно делает сама.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'В конспектах нет (статья марта 2026): отдельный скептичный оценщик и договор о проверке до кода.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'numbers', title: 'Соло против полного харнесса',
      items: [
        { value: '$9', label: '20 минут соло, ключевая фича сломана', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { value: '$200', label: '6 часов полного харнесса, всё работает', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { value: '27', label: 'критериев в одном sprint contract', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'concept',
      id: 'failed-log',
      title: 'Лог неудачных подходов',
      essence: 'CHANGELOG.md как переносимая долгая память: статус, таблицы точности, ограничения и неудачные подходы с причинами.',
      body: '<p>Свежая сессия не знает, что уже пробовали. Без раздела неудачных подходов каждая новая сессия ходит в те же тупики. Поэтому CHANGELOG.md хранит не только статус, но и то, что не сработало и почему.</p><p>Остальные приёмы из той же работы по научным вычислениям:</p><ul><li>эталонная реализация как тестовый оракул;</li><li>коммит и push после каждой единицы работы, <code>pytest -x -q</code> перед каждым коммитом;</li><li>против «агентной лени» — Ralph-плагин с лимитом итераций и completion promise.</li></ul><p>Тесно связанный пайплайн там вёл один агент последовательно, с субагентами и бисекцией против эталона.</p>',
      cc: 'Ralph technique: агент в простом <code>while</code>-цикле против written spec, каждый раз свежий инстанс.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'В конспектах нет (статья марта 2026): неудачные подходы с причинами как часть памяти между сессиями.',
      sources: [
        { title: 'Long-running Claude for scientific computing (23.03.2026)', url: 'https://www.anthropic.com/research/long-running-claude' }
      ]
    },
    {
      type: 'concept',
      id: 'ablation',
      title: 'Абляция харнесса с каждой моделью',
      essence: 'Каждый компонент харнесса кодирует допущение о том, чего модель не умеет. С новой моделью убирай компоненты по одному и меряй.',
      body: '<p>Харнесс копит компоненты под слабости конкретной модели. Новая модель часть слабостей снимает, а компоненты продолжают стоить токенов и времени.</p><ul><li>На Sonnet 4.5 нужны были сбросы контекста, на Opus 4.5 их убрали.</li><li>На Opus 4.6 ушли спринты, но planner остался.</li><li>Evaluator окупается, только когда задача на грани того, что модель надёжно делает сама.</li></ul><p>По одному — чтобы понять, какой компонент держал качество. Мерить евалом, а не впечатлением.</p>',
      cc: '<code>prompt-audit</code> находит в промптах правила, написанные под старые модели.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'В конспектах нет: харнесс пересматривают с каждой новой моделью.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Агент делает приложение по списку из 200 фич. В третьей сессии он переписал список: объединил пункты и отметил половину пройденными, хотя E2E не гонял. Что поправить в харнессе?',
      options: [
        { t: 'Список в JSON, агенту можно менять только поле passes; каждая сессия начинается с init.sh и E2E smoke-теста, фича отмечается только после E2E', ok: true, why: 'Агент не может перекроить список, а отметка «пройдено» привязана к проверке, а не к его заявлению.' },
        { t: 'Перевести список в Markdown, чтобы агенту было проще его читать', ok: false, why: 'Наоборот: JSON выбран потому, что модель реже переписывает его целиком, чем Markdown.' },
        { t: 'Держать всю работу в одной сессии с автокомпакцией, чтобы агент помнил весь список', ok: false, why: 'Одной компакции мало. Состояние должно жить в файлах, а одна сессия — делать одну фичу.' },
        { t: 'В конце сессии попросить того же агента перепроверить отмеченные фичи', ok: false, why: 'Агенты слишком мягко оценивают свою работу. Нужен E2E и, на грани возможностей модели, отдельный скептичный оценщик.' }
      ]
    },
    { type: 'section', id: 'autonomy', title: 'Автономия и изоляция' },
    {
      type: 'concept',
      id: 'anxiety-drift',
      title: 'Context anxiety и goal drift',
      essence: 'Два сбоя долгих прогонов: модель сворачивает работу, думая, что контекст кончается, или со временем теряет цель.',
      body: '<ul><li><b>Context anxiety.</b> Модель начинает сворачивать работу, когда ей кажется, что контекст кончается. На Sonnet 4.5 это лечили сбросами контекста: новая сессия, состояние в файлах. На Opus 4.5 сбросы убрали.</li><li><b>Goal drift.</b> Старые модели со временем теряли цель, и её приходилось повторять. Новые держат инварианты сами: в chaos loop два письменных инварианта пережили много компакций.</li></ul><p>Родственный сбой — агенты недооценивают свои силы. В эксперименте с 1000 агентов они сначала признали 47 из 60 утверждений невыполнимыми, а потом доказали большинство из них. Харнесс 19 раз напоминал лиду об оставшемся времени.</p>',
      status: 'principle',
      delta: 'new',
      deltaNote: 'В конспектах нет: поведенческие сбои долгих прогонов и то, как они ушли на новых моделях.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { title: 'Using a "chaos loop" to harden the Claude Docs launch (17.11.2026)', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' },
        { title: 'Safely scaling multi-agent teams with Claude Fable 5.2 (09.11.2026)', url: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }
      ]
    },
    {
      type: 'concept',
      id: 'autonomy-slop',
      title: 'Автономия против слопа',
      essence: 'Долгий прогон без присмотра копит слоп: агент копирует паттерны репозитория. Терпеть ошибки можно там, где есть простой проверяемый критерий успеха.',
      body: '<p><b>Против.</b> Dex Horthy: агенты читают репозиторий и подражают его паттернам, поэтому одно плохое решение становится прецедентом, а прецедент — архитектурой. Тесты ловят баги, но не «taste failures». HumanLayer три-четыре месяца держал слабо присматриваемую «фабрику», получил 30–40 тыс. строк и заархивировал весь код. Узкое место — верификация.</p><p><b>Контрпример.</b> Cursor: сотни агентов неделю писали браузер по иерархии planner → subplanners → workers. Judge убрали, приняли небольшой постоянный error rate и «зелёную» ветку с фикс-проходом перед релизом.</p><p>Cognition замечает: у демо вроде браузера и C-компилятора есть простой проверяемый критерий успеха. У большей части реального софта его нет.</p>',
      others: '<a href="https://openai.com/index/harness-engineering/">OpenAI</a> сначала тратила каждую пятницу (20% недели) на уборку «AI slop». Теперь «golden principles» записаны в репозитории, а фоновые задачи Codex регулярно ищут отклонения и открывают рефакторинг-PR — как garbage collection.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'В конспектах нет: спор о долгой автономии — слоп копится (Dex Horthy), но у Cursor сотни агентов работают с допустимым error rate при проверяемой цели.',
      sources: [
        { title: 'AAIF: Dex Still Thinks Long-Running Coding Agents Stink (10.09.2026)', url: 'https://aaif.io/blog/dex-still-thinks-long-running-coding-agents-stink' },
        { title: 'Cursor: Towards self-driving codebases (05.02.2026)', url: 'https://cursor.com/blog/self-driving-codebases' },
        { title: 'Cognition: Multi-Agents: What\'s Actually Working (2026)', url: 'https://cognition.com/blog/multi-agents-working' }
      ]
    },
    {
      type: 'concept',
      id: 'auto-containment',
      title: 'Auto mode и containment',
      essence: 'Сначала изоляция окружения, потом auto mode. Песочница ограничивает возможный ущерб, классификатор только отсеивает действия.',
      body: '<p><b>Auto mode</b> заменяет запросы разрешений двумя слоями: probe на prompt injection в выводе инструментов и классификатор транскрипта перед действием. Классификатор reasoning-blind: видит только сообщения пользователя и вызовы инструментов, поэтому агент не может его уговорить. Субагентов он проверяет при делегировании (может запретить) и при возврате (только предупреждает). После 3 отказов подряд или 20 всего решение уходит человеку, а <code>claude -p</code> завершается.</p><p><b>Containment:</b> изоляция важнее надзора. Модельная защита не ловит инструкции, вставленные самим пользователем; такое останавливают только ограничения на сеть и файловую систему.</p>',
      cc: 'OS-песочница: bubblewrap на Linux, сеть по умолчанию выключена.',
      cost: 'Классификатор ошибочно блокирует 0,4% реальных действий и пропускает 17% реальных «чрезмерно усердных» (выборка 52 случая).',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'В файле 1 auto mode упомянут вскользь. Устройство классификатора и принцип «сначала изоляция» — из статей марта и мая 2026.',
      sources: [
        { title: 'How we built Claude Code auto mode (25.03.2026)', url: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { title: 'How we contain Claude across products (25.05.2026)', url: 'https://www.anthropic.com/research/how-we-contain-claude' }
      ]
    },
    {
      type: 'numbers', title: 'Почему изоляция важнее надзора',
      items: [
        { value: '93 %', label: 'запросов разрешений пользователи и так одобряли', source: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { value: '17 %', label: 'реальных «чрезмерно усердных» действий пропускает классификатор', source: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { value: '84 %', label: 'на столько меньше запросов разрешений с OS-песочницей', source: 'https://www.anthropic.com/research/how-we-contain-claude' },
        { value: '24 из 25', label: 'попыток фишинговый промпт вытащил ~/.aws/credentials', source: 'https://www.anthropic.com/research/how-we-contain-claude' }
      ]
    },
    {
      type: 'callout', tone: 'warn', title: 'Риски долгих циклов',
      html: '<ul><li><b>Persistent memory poisoning:</b> CLAUDE.md, память и состояние scheduled-агентов заново подгружают инъекцию при каждом старте.</li><li><b>Multi-agent trust escalation:</b> выводу субагента доверяют больше, чем сырому выводу инструмента.</li></ul>'
    },
    {
      type: 'concept',
      id: 'managed',
      title: 'Managed Agents: session, harness, sandbox',
      essence: 'Агент разделён на append-only лог событий, харнесс и песочницу. Упавший харнесс поднимается и продолжает по логу.',
      body: '<ul><li><b>Session</b> — append-only лог событий. «Сессия — не контекстное окно»: харнесс читает срезы долговечного лога, поэтому компакция ничего не теряет.</li><li><b>Harness</b> — цикл вокруг модели. Упавший харнесс продолжает работу через <code>wake(sessionId)</code>.</li><li><b>Sandbox</b> — просто инструмент <code>execute(name, input) → string</code>.</li></ul><p>Секреты в песочницу не попадают: git-токен подставляется при старте, MCP OAuth идёт через vault и прокси. Ленивый старт песочниц снизил медианную задержку до первого токена примерно на 60%.</p>',
      cc: 'Claude Managed Agents: beta с апреля 2026, с ноября есть self-hosted вариант. <b>Outcomes:</b> задаёшь, как выглядит «готово», и рубрику; харнесс сам поднимает грейдера с отдельным контекстом, и агент итерирует, пока не пройдёт.',
      status: 'beta',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'В конспектах нет: Managed Agents как облачная альтернатива Agent SDK для «уровня 3» из файла 1.',
      sources: [
        { title: 'Scaling Managed Agents: Decoupling the brain from the hands (08.04.2026)', url: 'https://www.anthropic.com/research/managed-agents' },
        { title: 'Claude Platform: Define outcomes', url: 'https://platform.claude.com/docs/en/managed-agents/define-outcomes' }
      ]
    },
    {
      type: 'concept',
      id: 'chaos-loop',
      title: 'Chaos loop',
      essence: 'Сессия-координатор две недели гоняла раунды «нагрузить, прочитать телеметрию, предложить, выкатить обратимый фикс» в заранее заданных рамках.',
      body: '<p>Одна сессия Claude Code две недели работала координатором и раздавала работу субагентам: обычно около 11 одновременно, на пике 30. Один раунд:</p><ol><li>выбрать сценарий отказа и нагрузить staging;</li><li>прочитать телеметрию через Datadog MCP;</li><li>предложить короткое меню вариантов с рекомендацией;</li><li>выкатить легко откатываемые фиксы и повторить.</li></ol><p><b>Рамки заранее:</b> всё трудно обратимое (схема БД, раскладка ключей, формат хранения) требовало одобрения. <b>Legibility:</b> на каждой итерации Claude добавлял недостающую телеметрию. Итог: 2 млрд запросов и 60 серверных ошибок, ни одного отката; оценка нужных подов упала с 500+ до ~50; инференс обошёлся примерно в $125k.</p>',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В конспектах нет (статья 17.11.2026): долгий цикл под присмотром с заранее заданными рамками.',
      sources: [
        { title: 'Using a "chaos loop" to harden the Claude Docs launch (17.11.2026)', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Хочешь оставить агента на ночь в auto mode на ноутбуке, где лежат ~/.aws/credentials и прод-конфиги. Что сделать в первую очередь?',
      options: [
        { t: 'Сначала изоляция: OS-песочница с выключенной по умолчанию сетью и ограниченной файловой системой, потом auto mode', ok: true, why: 'Изоляция важнее надзора: только ограничения на сеть и файловую систему останавливают то, что пропустит модельная защита.' },
        { t: 'Положиться на классификатор: он reasoning-blind, агент его не уговорит', ok: false, why: 'Агент его действительно не уговорит, но классификатор пропускает 17% «чрезмерно усердных» действий и не ловит инструкции, вставленные самим пользователем.' },
        { t: 'Записать в CLAUDE.md правило «не читать секреты»', ok: false, why: 'Это мягкий контроль на уровне модели. Фишинговый промпт вытащил ~/.aws/credentials в 24 попытках из 25.' },
        { t: 'Отключить запросы разрешений, но в промпте запретить трогать ~/.aws', ok: false, why: 'Промпт — самый мягкий уровень контроля, и без песочницы ничто не ограничивает реальный доступ.' }
      ]
    },
    { type: 'section', id: 'measure', title: 'Как измерять агентов' },
    {
      type: 'concept',
      id: 'evals',
      title: 'Евалы: исход, регрессия, pass^k',
      essence: 'Оценивать конечное состояние, а не заявление агента. Освоенные задачи переводить в регрессию, стабильность мерить pass^k.',
      body: '<ul><li><b>Исход.</b> Проверяется конечное состояние окружения, а не то, что агент заявил.</li><li><b>Два типа.</b> Capability-евалы стартуют с низкого pass rate, regression-евалы держатся около 100%. Освоенные задачи «выпускаются» в регрессию.</li><li><b>pass^k</b> — вероятность, что успешны все k попыток. При 75% на попытку и k=3 это 42%. Reliability шире: ещё устойчивость к возмущениям и то, как успех падает с длиной задачи. Рост capability почти не прибавил reliability.</li><li><b>Старт:</b> 20–50 задач из реальных провалов. Прогоны изолировать: Claude однажды прочитал git-историю прошлых прогонов.</li><li><b>Судьи:</b> один судья на одно измерение, с вариантом «Unknown», калибровка по людям. Один judge как единственный оценщик — <a href="#/ch/outdated/single-judge">устаревший подход</a>.</li></ul><p>Починка грейдеров и обвязки подняла CORE-Bench с 42% до 95%. Публичные бенчмарки тоже стареют: <a href="#/ch/outdated/swe-verified">SWE-bench Verified</a> больше не мерило агентов.</p>',
      cc: '<code>/claude-api build-eval</code> и <code>/claude-api hillclimb</code>.',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'Файл 3: один судья с одним промптом на все критерии был самым консистентным. Статья января 2026: один судья на измерение с «Unknown»; плюс pass^k и выпуск задач в регрессию. Ноябрь 2026: reliability шире pass^k, один judge и SWE-bench Verified — устаревшие подходы.',
      sources: [
        { title: 'Demystifying evals for AI agents (09.01.2026)', url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents' },
        { title: 'Towards a Science of AI Agent Reliability (arXiv 2602.16666)', url: 'https://arxiv.org/abs/2602.16666' },
        { title: 'Beyond pass@1: A Reliability Science Framework for Long-Horizon LLM Agents (arXiv 2603.29231)', url: 'https://arxiv.org/abs/2603.29231' }
      ]
    },
    {
      type: 'concept',
      id: 'evaluator-validity',
      title: 'Валидность оценщика',
      essence: 'Оценщик — тоже измерительный прибор и может ошибаться. LLM-judge стабилен, но слеп к ошибкам состояния; проверка конечного состояния и запретов надёжнее.',
      body: '<p>Вывод евала зависит от того, кто оценивает. На tau2-bench (2160 эпизодов) LLM-judge повторял свой вердикт в 98,2% случаев, но совпадал с проверкой по конечному состоянию только в 56,2%. Стабильность — ещё не точность.</p><ul><li><b>Слепота к состоянию.</b> Из 11 эпизодов с запрещённой записью в БД judge пропустил 10–11, а rule-based проверка без вызова модели поймала все. В продакшене judge нашёл 2 из 9 системных проблем: ловит ошибки одного хода, пропускает ошибки состояния между ходами.</li><li><b>Тихие ошибки пайплайна.</b> Универсальный агент отставал на лидерборде на 13 пунктов: оценивалась только около половины его эпизодов, остальные молча записывались в провалы. Когда оценили все, разрыв закрылся.</li></ul><p>Проверяй не только «цель достигнута», но и «ничего запрещённого не сделано».</p>',
      when: ['евал решает, какую модель или харнесс брать', 'агент меняет состояние: БД, файлы, внешние системы'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В конспектах нет: независимые данные о том, что LLM-judge расходится с проверкой по конечному состоянию, а тихие ошибки пайплайна переставляют лидерборды.',
      sources: [
        { title: 'When Evaluators of AI Agents Disagree (arXiv 2611.14581, 10.11.2026)', url: 'https://arxiv.org/abs/2611.14581' },
        { title: 'Catching One in Five: LLM-as-Judge Blind Spots in Production Multi-Turn Transaction Agents (arXiv 2606.10315)', url: 'https://arxiv.org/abs/2606.10315' },
        { title: 'Silent Instrument Errors Reorder Agent Leaderboards (arXiv 2611.04399)', url: 'https://arxiv.org/abs/2611.04399' }
      ]
    },
    {
      type: 'numbers', title: 'LLM-judge против конечного состояния',
      items: [
        { value: '98,2 %', label: 'случаев LLM-judge повторил свой вердикт при повторном прогоне', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '56,2 %', label: 'совпадение judge с проверкой по конечному состоянию на tau2-bench', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '11 из 11', label: 'запрещённых записей в БД поймала rule-based проверка; judge пропустил 10–11', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '2 из 9', label: 'системных проблем нашёл judge в продакшене', source: 'https://arxiv.org/abs/2606.10315' }
      ]
    },
    {
      type: 'concept',
      id: 'time-horizon',
      title: 'Time horizon',
      essence: 'Длина задачи во времени эксперта, которую агент решает в 50% случаев. По METR она удваивается примерно за 3,6 месяца, но верх шкалы измерен плохо.',
      body: '<p><b>Time horizon</b> — длина задачи, измеренная временем эксперта-человека, которую агент решает с вероятностью 50%. METR меряет его на наборе задач разной длины. В Q4 2026 к набору добавили TH2: 36 задач в 12 семействах, часть из них на judgment и с трудной проверкой.</p><ul><li><b>Темп:</b> удвоение примерно за 3,61 месяца (95% CI 2,08–4,94).</li><li><b>Лидеры:</b> GPT-6 Astra — 40 ч (CI 13–2645 ч), Opus 5.5 — 39 ч (CI 12–1253 ч).</li><li><b>Оговорка:</b> METR сам пишет, что на текущем наборе задач измерения выше 16 ч ненадёжны. Длинных задач мало, отсюда такие интервалы у верхних моделей.</li></ul><p>Это ориентир тренда, а не обещание «агент проработает 40 часов».</p>',
      whenNot: ['планировать конкретный прогон: 50% — это ещё и половина провалов'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В конспектах нет: METR Q4 2026 — темп роста time horizon и пределы самой метрики.',
      sources: [
        { title: 'METR: Q4 2026 capability update (20.11.2026)', url: 'https://metr.org/blog/2026-11-20-q4-2026-capability-update' },
        { title: 'METR: Task-Completion Time Horizons of Frontier AI Models', url: 'https://metr.org/time-horizons/' }
      ]
    },
  ]
});
