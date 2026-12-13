ATLAS.addChapter({
  id: 'loops',
  num: 9,
  part: 'cc',
  title: 'Циклы, цели и гейты',
  subtitle: 'Loop engineering: что отдаёшь агенту и где его останавливаешь',
  lead: 'Цикл — это агент, который повторяет работу до условия остановки. Глава идёт по лестнице делегирования: проверка, условие остановки, триггер, сам промпт. И разбирает, чем страховать каждую ступень: /goal, /loop, scheduled tasks и гейтами на хуках.',
  checked: '2026-11-26',
  related: ['workflows', 'teams', 'subagents'],
  blocks: [
    { type: 'section', id: 'goal', title: 'Циклы и /goal' },
    {
      type: 'concept',
      id: 'loop-vocab',
      title: 'Словарь loop engineering',
      essence: 'Цикл — это агент, повторяющий циклы работы до выполнения условия остановки. Harness — всё вокруг модели, что этот цикл держит.',
      body: '<p>Определение команды Claude Code: <b>цикл — это агент, повторяющий циклы работы до выполнения условия остановки.</b></p><ul><li><b>Loop engineering</b> — проектирование таких циклов вместо ручного промптинга каждого шага.</li><li><b>Harness</b> — всё вокруг модели: цикл, инструменты, права, управление контекстом, память, гейты.</li><li><b>Ralph technique</b> — агент в примитивном <code>while</code>-цикле против written spec, каждый раз свежий инстанс.</li><li><b>Evaluator–optimizer</b> — отдельный агент или модель проверяет результат и отправляет на доработку.</li></ul><p>У любого цикла три вопроса: что его запускает, кто решает, что готово, и что остановит его, если «готово» не наступит.</p>',
      status: 'principle',
      sources: [{ title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' }]
    },
    {
      type: 'concept',
      id: 'harness-ladder',
      title: 'Лестница харнесса',
      essence: 'Подниматься на уровень выше только тогда, когда текущий перестал справляться. Большинство задач остаются одноагентными.',
      body: '<p>Конспект строил лестницу из трёх уровней: subagents (одна сессия, файлы <code>.claude/agents/*.md</code>, нулевой код) → agent teams (несколько сессий, общий task list) → Claude Agent SDK (свой цикл и свои гейты в коде). Каждый подъём оправдывала конкретная нехватка: нужна переписка между воркерами — teams; нужна детерминированная логика повторов — SDK.</p><p>Вторую нехватку теперь закрывают dynamic workflows: логика повторов живёт в JS-скрипте прямо в Claude Code. SDK остаётся для своего движка с API. Правило прежнее: <b>поднимайся выше, только когда текущий уровень перестал справляться</b>.</p>',
      when: ['тянет «сразу в мультиагент»: сначала назови, чего именно не хватает текущему уровню'],
      cc: 'Teams по-прежнему experimental, включаются <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS</code>. Для облака есть Projects и Managed Agents.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Детерминированную логику повторов, ради которой конспект поднимался до Agent SDK, теперь закрывают dynamic workflows внутри Claude Code.',
      sources: [
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'four-loops',
      title: 'Четыре типа циклов',
      essence: 'Turn-based, goal-based, time-based, proactive: каждая ступень отдаёт агенту ещё одну вещь — проверку, условие остановки, триггер, сам промпт.',
      body: '<p>Типы циклов выстраиваются в лестницу делегирования. На каждой ступени ты отдаёшь агенту ещё одну вещь:</p><ol><li><b>Turn-based</b> — проверку: Claude сам решает, что готово (skills для самопроверки).</li><li><b>Goal-based</b> — условие остановки: цикл идёт, пока условие не выполнено или не кончился лимит ходов (<code>/goal</code>).</li><li><b>Time-based</b> — триггер: работу запускает интервал (<code>/loop</code>, <code>/schedule</code>).</li><li><b>Proactive</b> — сам промпт: работу запускает событие или расписание без человека (всё выше плюс dynamic workflows и auto mode).</li></ol><p>Каждая ступень добавляет риска. Подниматься по одной, когда предыдущая заслужила доверие.</p>',
      status: 'principle',
      sources: [{ title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' }]
    },
    {
      type: 'table',
      title: 'Четыре цикла: триггер и останов',
      head: ['Цикл', 'Триггер', 'Останов', 'Для чего'],
      rows: [
        ['Turn-based', 'твой промпт', 'Claude решил, что готово', 'короткие разовые задачи'],
        ['Goal-based', 'твой промпт', 'условие выполнено или лимит ходов', 'есть проверяемые критерии выхода'],
        ['Time-based', 'интервал времени', 'ты отменил или работа завершилась', 'повторяющаяся работа, внешние системы'],
        ['Proactive', 'событие или расписание, без человека', 'каждая задача — по своей цели; scheduled task — пока не отключишь', 'потоки хорошо определённой работы']
      ]
    },
    {
      type: 'concept',
      id: 'goal-evaluator',
      title: '/goal: оценщик после каждого хода',
      essence: 'После каждого хода отдельная small fast model читает транскрипт и выносит вердикт: not met, met или impossible.',
      body: '<p>Под капотом <code>/goal</code> — session-scoped prompt-based Stop hook. Ход стартует сразу, условие работает как директива. Когда Claude заканчивает ход, оценщик (твоя small fast model, по умолчанию Haiku) получает транскрипт и условие и выносит один из трёх вердиктов:</p><ul><li><b>not met</b> — причина становится подсказкой на следующий ход;</li><li><b>met</b> — цель достигнута и снимается;</li><li><b>impossible</b> — цель снимается сама, цикл не крутится впустую.</li></ul><p>Оценщик <b>не вызывает инструменты</b>: он судит только по тому, что уже есть в транскрипте. Ещё цикл останавливается, если несколько ходов подряд Claude не вызывает инструментов.</p>',
      cc: 'Нужны v2.1.139+ и принятый trust dialog; не работает при <code>disableAllHooks</code> и <code>allowManagedHooksOnly</code>. Интервал check-in: <code>CLAUDE_CODE_GOAL_CHECKIN_MINUTES</code>.',
      others: 'Codex: <code>/goal</code> с версии 0.128.0, а если команды нет в списке, включается флагом <code>features.goals</code>. Отдельного оценщика нет: цель хранится как состояние треда, и модель сама помечает её выполненной, но только после аудита по доказательствам (изменённые файлы, тесты); исчерпанный бюджет — не выполнение. Cursor CLI: <code>/goal [objective]</code> даёт агенту «long-lived objective», статус rolling out.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Было: оценщик отвечает yes/no. Сейчас три вердикта (включая impossible), стоп после нескольких ходов без инструментов, отложенная оценка при фоновой работе и check-in раз в 30 минут.',
      sources: [
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' },
        { title: 'OpenAI Cookbook: Using Goals in Codex', url: 'https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex' },
        { title: 'Cursor docs: CLI slash commands', url: 'https://cursor.com/docs/cli/reference/slash-commands' }
      ]
    },
    {
      type: 'steps',
      title: 'Один оборот /goal',
      items: [
        { title: 'Ты ставишь цель', html: '<code>/goal условие</code>: ход стартует сразу, условие работает как директива.' },
        { title: 'Claude работает', html: 'обычный ход: контекст, действие, проверка.' },
        { title: 'Оценщик читает транскрипт', html: 'small fast model получает транскрипт и условие. Инструменты не вызывает.' },
        { title: 'Вердикт', html: '<b>not met</b> — причина уходит подсказкой в следующий ход; <b>met</b> — цель снята; <b>impossible</b> — цель снята сама.' },
        { title: 'Особые случаи', html: 'Пока работают фоновые субагенты, оценка откладывается: check-in каждые 30 минут с backoff. Несколько ходов без вызовов инструментов — стоп. Неустранимая ошибка снимает цель, временная ведёт к авто-ретраю или паузе.' }
      ]
    },
    {
      type: 'concept',
      id: 'goal-condition',
      title: 'Как писать условие для /goal',
      essence: 'Одно измеримое конечное состояние, способ доказать его в выводе и ограничения, которые нельзя нарушать. Плюс turn cap.',
      body: '<p>Оценщик видит только транскрипт, поэтому условие должно доказываться выводом Claude. Не «код стал лучше», а «pytest завершается с кодом 0».</p><p>Хорошее условие = <b>одно измеримое конечное состояние + способ доказательства + ограничения, которые нельзя нарушать</b>. Turn cap пишется текстом прямо в условии: «или стоп после 15 ходов». Это страховка на случай, когда «готово» не наступает, а вердикта impossible нет.</p><ul><li>лимит условия — 4000 символов;</li><li>одна цель на сессию;</li><li><code>/goal</code> без аргументов — статус, ходы, токены; <code>/goal clear</code> — снять.</li></ul>',
      when: ['есть проверяемый критерий выхода: тесты, линтер, типы'],
      whenNot: ['критерий субъективный («сделай красивее»): оценщику нечем его доказать'],
      cc: 'Headless: <code>claude -p "/goal …"</code> прогоняет весь цикл. Добавь <code>--output-format stream-json --verbose</code>, иначе до финала ничего не печатается.',
      others: 'Cookbook Codex советует ту же тройку: результат, способ проверки (тест, бенчмарк, вывод команды) и ограничения, которые нельзя сломать.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' },
        { title: 'OpenAI Cookbook: Using Goals in Codex', url: 'https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex' }
      ]
    },
    {
      type: 'code',
      lang: 'text',
      title: 'Условие под Python-проект',
      code: '/goal все тесты в tests/api проходят, pytest exit 0, ruff и mypy чисты,\nфайлы вне src/api не изменены, или стоп после 15 ходов'
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Ты ставишь /goal «код в app/api стал чище и понятнее, или стоп после 20 ходов». Claude ход за ходом вносит всё новые мелкие правки, и цикл доходит до лимита. Что не так?',
      options: [
        { t: 'Условие не доказывается выводом Claude', ok: true, why: 'Оценщик не вызывает инструменты и судит только по транскрипту, а «чище» в транскрипте не доказать. Нужно измеримое состояние: «ruff и mypy чисты, pytest exit 0, файлы вне app/api не изменены».' },
        { t: 'Haiku слишком слаб как оценщик: поставь сильную модель', ok: false, why: 'Сильный оценщик тоже видит только транскрипт. Субъективное «чище» не докажет никакая модель без проверяемого критерия.' },
        { t: 'Turn cap слишком большой: оценщик ждёт конца лимита', ok: false, why: 'Вердикт выносится после каждого хода. Turn cap — только страховка на случай, если «готово» не наступит.' },
        { t: 'Нужно было запускать через /loop', ok: false, why: '/loop даёт триггер по времени, а не условие остановки. Проблема в формулировке условия, а не в механизме.' }
      ]
    },
    { type: 'section', id: 'schedule', title: 'Расписание и proactive-циклы' },
    {
      type: 'concept',
      id: 'loop-vs-schedule',
      title: '/loop, desktop task или cloud scheduled task',
      essence: 'Выбор по двум вопросам: должна ли работа пережить закрытие ноутбука и нужен ли ей доступ к локальным файлам.',
      body: '<p>Time-based цикл запускают три механизма:</p><ul><li><b><code>/loop</code></b> — локально, пока сессия открыта; интервал от 1 минуты;</li><li><b>desktop scheduled task</b> — локально, с полным доступом к файловой системе;</li><li><b>cloud scheduled task</b> (бывшие routines) — на инфраструктуре Anthropic со свежим clone; интервал от 1 часа. Запускается по расписанию, через HTTP API или по событию GitHub.</li></ul><p>Отсюда дерево выбора. Не должно пережить закрытие ноутбука — <code>/loop</code>. Должно, и нужны локальные файлы — desktop task. Должно, а локальные файлы не нужны — облако.</p>',
      cc: '<code>/schedule</code>, алиас <code>/routines</code>. Cloud scheduled tasks — в статусе research preview.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Routines переименованы в cloud scheduled tasks (/schedule, алиас /routines, research preview); кроме расписания их запускают HTTP API и события GitHub.',
      sources: [
        { title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' },
        { title: 'Claude Code docs: Routines', url: 'https://code.claude.com/docs/en/routines' }
      ]
    },
    {
      type: 'concept',
      id: 'loop-modes',
      title: '/loop без интервала и Monitor',
      essence: 'Без интервала Claude сам выбирает паузу между итерациями; голый /loop запускает maintenance-промпт или твой loop.md.',
      body: '<p>У <code>/loop</code> три формы:</p><ul><li><code>/loop 5m …</code> — фиксированный интервал;</li><li><code>/loop …</code> без интервала — self-paced: Claude сам выбирает паузу от 1 минуты до 1 часа;</li><li>голый <code>/loop</code> — встроенный maintenance-промпт или твой <code>loop.md</code>.</li></ul><p>Если цикл на самом деле ждёт события (CI, деплой, строку в логе), поллинг по таймеру жжёт итерации впустую. Для этого есть инструмент <b>Monitor</b>: фоновый скрипт стримит строки в сессию, и Claude реагирует на них, а не проверяет по расписанию.</p>',
      when: ['частота изменений непредсказуема: пусть Claude сам выбирает паузу', 'ждёшь события — Monitor вместо поллинга'],
      cc: 'Всё фоновое в текущей сессии, включая goal, <code>/loop</code> и форки, видно в <code>/tasks</code>.',
      cost: 'Каждая итерация — ход модели. Интервал подбирай по частоте реальных изменений.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Новое: /loop без интервала сам выбирает паузу от 1 минуты до 1 часа, голый /loop запускает maintenance-промпт или loop.md, а для ожидания событий есть Monitor.',
      sources: [{ title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' }]
    },
    {
      type: 'concept',
      id: 'proactive-composition',
      title: 'Композиция proactive-цикла',
      essence: 'Расписание даёт триггер, /goal держит условие прогона, workflow генерирует решения, судья их отбраковывает.',
      body: '<p>Proactive-цикл собирается из уже знакомых частей, и у каждой своя роль:</p><ul><li><b>расписание</b> — триггер;</li><li><b><code>/goal</code></b> — условие остановки всего прогона;</li><li><b>dynamic workflow</b> — генерация: несколько решений в параллельных worktrees;</li><li><b>агент-судья</b> — адверсариальное ревью, которое возвращает слабые решения обратно в workflow;</li><li><b>auto mode</b> — чтобы workflow не стоял на запросах разрешений.</li></ul><p>Человек в этом контуре не промптит шаги. Он задаёт цель, ограничения и критерии судьи и подключает ступени по одной.</p>',
      others: 'LangChain (11.2026) называет этот сдвиг «from tasks to goals»: задача — ограниченное действие (починить баг), цель — длящийся результат (вести блог), а не условие остановки, как у <code>/goal</code>. Агент с целью работает в фоне по heartbeat, cron и событиям, а прогресс мерят метрикой вместе с явной обратной связью человека: слепо оптимизировать метрику неразумно. Длящаяся ответственность не значит, что агент всегда должен что-то делать: «Sometimes doing nothing is the right action».',
      status: 'principle',
      sources: [
        { title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' },
        { title: 'LangChain: From tasks to goals', url: 'https://www.langchain.com/blog/from-tasks-to-goals' }
      ]
    },
    {
      type: 'steps',
      title: 'Пример: разбор баг-репортов раз в час',
      items: [
        { title: '/schedule, раз в час', html: 'проверить источник баг-репортов.' },
        { title: '/goal', html: '«все репорты этого прогона разобраны и отвечены».' },
        { title: 'Dynamic workflow', html: 'три решения в параллельных worktrees.' },
        { title: 'Агент-судья', html: 'адверсариальное ревью. Не прошло — назад в workflow; прошло — задача закрыта.' },
        { title: 'Снова /goal', html: 'оценщик проверяет, всё ли разобрано; если нет — следующий репорт.' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'ultracode в расписании не сработает',
      html: '<p>Ключевое слово <code>ultracode</code> запускает workflow только в промпте, набранном руками. В <code>-p</code>, scheduled task и webhook оно не действует. Если proactive-цикл должен поднимать workflow, не полагайся на это слово в промпте задачи.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Каждую ночь нужно прогонять e2e-тесты против staging и разбирать упавшие, даже когда ноутбук закрыт. Локальные файлы не нужны, хватит репозитория. Что выбрать?',
      options: [
        { t: 'Cloud scheduled task через /schedule', ok: true, why: 'Работает на инфраструктуре Anthropic со свежим clone и не зависит от ноутбука. Интервал от 1 часа, а ночному запуску больше и не нужно.' },
        { t: '/loop с суточным интервалом в открытой сессии', ok: false, why: '/loop живёт, пока открыта сессия: закрыл ноутбук — цикл остановился.' },
        { t: 'Desktop scheduled task', ok: false, why: 'По дереву выбора desktop task берут, когда нужен доступ к локальной файловой системе. Здесь он не нужен, а облако от твоей машины не зависит.' },
        { t: '/goal «все e2e зелёные»', ok: false, why: '/goal даёт условие остановки, а не триггер: каждую ночь его кто-то должен запускать.' }
      ]
    },
    { type: 'section', id: 'gates', title: 'Гейты на хуках' },
    {
      type: 'concept',
      id: 'control-levels',
      title: 'Уровни контроля: от промпта до хука',
      essence: 'Промптовые критерии → /goal → хук с exit code 2. Только хук гарантирует «нельзя закрыть, пока не зелено».',
      body: '<ol><li><b>Промптовые критерии</b> — «одобряй только планы с покрытием тестами». Гибко, но держится на суждении модели. Так работает plan approval у лида.</li><li><b><code>/goal</code></b> — отдельная модель-оценщик проверяет условие после каждого хода, но только по транскрипту.</li><li><b>Хук с exit code 2</b> — детерминированный скрипт: не суждение модели, а код выхода.</li></ol><p>Хуки теперь бывают не только <code>command</code>. Тип <code>agent</code> (experimental) запускает субагента-проверяющего с Read/Grep/Glob: в отличие от оценщика <code>/goal</code>, он сам смотрит в файлы. Есть также <code>prompt</code> (на нём построен <code>/goal</code>), <code>http</code> и <code>mcp_tool</code>.</p>',
      cc: 'Новые события хуков: <code>PostToolBatch</code>, <code>StopFailure</code>, <code>PermissionDenied</code>, <code>PreModelSwitch</code> и другие.',
      cost: 'Чем жёстче уровень, тем меньше гибкости: скрипт не поймёт «почти зелено», зато его не уговоришь.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Кроме command-хуков появились типы agent (субагент-проверяющий с Read/Grep/Glob), http и mcp_tool, а также новые события вроде PostToolBatch и StopFailure.',
      sources: [
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' }
      ]
    },
    {
      type: 'concept',
      id: 'hook-gates',
      title: 'Гейты на хуках задач',
      essence: 'TaskCreated, TaskCompleted и TeammateIdle с exit code 2 не дают создать задачу, закрыть её или уйти в idle и возвращают фидбек.',
      body: '<p>Хуки на событиях task list превращают критерий готовности в код. Скрипт получает событие, проверяет своё и выходит с кодом 2: действие блокируется, а агент получает фидбек.</p><p>Канонический гейт — <code>TaskCompleted</code>, который гоняет pytest + ruff + mypy. Пока не зелено, задачу нельзя закрыть, и агент узнаёт, что именно упало. <code>TeammateIdle</code> не отпускает teammate в idle и оставляет его работать. <code>TaskCreated</code> отклоняет плохо поставленную задачу ещё на входе.</p>',
      when: ['перед включением agent teams: сначала <code>TaskCompleted</code> с exit code 2 на красных тестах'],
      cc: 'Рядом — plan approval: teammate сидит в read-only plan mode, пока лид не одобрит план. Лид решает сам, по критериям из твоего промпта.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    {
      type: 'table',
      title: 'Что делает exit code 2',
      head: ['Хук', 'Когда срабатывает', 'Что делает exit code 2'],
      rows: [
        ['<code>TaskCreated</code>', 'задача создаётся', 'предотвращает создание и отправляет фидбек'],
        ['<code>TaskCompleted</code>', 'задача помечается выполненной', 'предотвращает закрытие и отправляет фидбек'],
        ['<code>TeammateIdle</code>', 'teammate собирается уйти в idle', 'отправляет фидбек и оставляет его работать']
      ]
    },
    {
      type: 'table',
      title: 'Минимальный набор команд',
      head: ['Команда', 'Что даёт', 'Что изменилось с июля'],
      rows: [
        ['<code>/goal</code> без аргументов', 'статус цели, ходы, потраченные токены', '—'],
        ['<code>/goal clear</code>', 'снять цель', '—'],
        ['<code>/loop</code>', 'локальный цикл, пока сессия открыта', 'без интервала — self-paced; голый — maintenance-промпт или <code>loop.md</code>'],
        ['<code>/schedule</code>', 'cloud scheduled task', 'бывшие routines; алиас <code>/routines</code>'],
        ['<code>/tasks</code>', 'всё фоновое в текущей сессии', 'с 2.1.329 показывает и goal, <code>/loop</code>, форки'],
        ['<code>/usage</code>', 'расход по skills, субагентам, MCP', '—'],
        ['<code>/workflows</code>', 'экран прогресса dynamic workflows', 'раньше: расход по каждому агенту'],
        ['<kbd>Shift+Tab</kbd>', 'переключает режим прав', 'delegate mode в доках больше нет: чтобы лид не работал сам, скажи ему словами']
      ]
    },
  ]
});
