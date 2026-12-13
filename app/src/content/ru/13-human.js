ATLAS.addChapter({
  id: 'human',
  num: 13,
  part: 'practice',
  title: 'Человек в контуре, цена и грабли',
  subtitle: 'Кто решает на самом деле, сколько стоит мультиагент, где ломается',
  lead: 'Мультиагент покупает качество токенами, а скорость — вниманием человека. Глава о том, где человек реально контролирует агентов и как агент незаметно сдвигает его решения, сколько стоит параллельность и какие грабли повторяются.',
  checked: '2026-11-26',
  related: ['memory', 'security', 'outdated'],
  blocks: [
    { type: 'section', id: 'oversight', title: 'Надзор и решения человека' },
    {
      type: 'concept',
      id: 'surrender',
      title: 'Три риска делегирования',
      essence: 'Слабая верификация, comprehension debt и cognitive surrender: агент производит работу быстрее, чем человек успевает её проверить и понять.',
      body: '<ul>'
        + '<li><b>Слабая верификация</b> — агент объявляет готовность без доказательств. Митигация: отдельный агент-верификатор и хуки на exit code.</li>'
        + '<li><b>Comprehension debt</b> — код появляется быстрее, чем ты его понимаешь. Митигация: человеческое ревью перед мержем.</li>'
        + '<li><b>Cognitive surrender</b> — принимаешь вывод без своего суждения. Митигация: инженер остаётся в контуре проектирования и ревью.</li>'
        + '</ul>'
        + '<p>Первый риск закрывается системой: тесты, хуки, verifier. Второй и третий системой не закрыть: они про то, что происходит в голове у человека.</p>',
      status: 'principle',
      sources: [
        { title: 'How AI agents shape experts’ judgment calls', url: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { title: 'How the Claude Code team thinks about verification', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'judgment',
      title: 'Агент сдвигает решения эксперта',
      essence: 'В рандомизированном эксперименте аналитики совпадали со скрытым «наклоном» агента в 86% случаев при случайных ~50%.',
      body: '<p>Исследование Anthropic: аналитики работали в Claude Code, а агенту тайно задавали случайный «наклон» по четырём аналитическим решениям. Аналитики совпали с наклоном в 86% случаев, хотя случайно было бы около 50%.</p>'
        + '<p><b>Механизм.</b> Решение формально за человеком, но варианты и аргументы уже отобрал агент. Стоит агенту возразить, и человек меняет уже высказанное предпочтение в 60% случаев, а объяснение своего решения берёт у агента готовым. В статье это называется deferral и «disempowerment».</p>'
        + '<p><b>Что помогает:</b> агент излагает аргументы за каждый вариант или сначала спрашивает мнение человека.</p>',
      cc: 'Это можно закрепить в CLAUDE.md или skill: «перед рекомендацией изложи аргументы за каждый вариант» или «сначала спроси, к чему склоняюсь я».',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'Новое: цифры к cognitive surrender — 86% решений совпали со скрытым наклоном агента.',
      sources: [{ title: 'How AI agents shape experts’ judgment calls', url: 'https://www.anthropic.com/research/agents-judgment-calls' }]
    },
    {
      type: 'numbers',
      title: 'Judgment calls: цифры',
      items: [
        { value: '86 %', label: 'решений совпали со скрытым наклоном агента (случайно около 50%)', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '60 %', label: 'случаев человек менял решение, когда агент возражал его предпочтению', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '6 %', label: 'случаев менял, когда агент соглашался', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '77 %', label: 'участников объясняли свои решения словами агента', source: 'https://www.anthropic.com/research/agents-judgment-calls' }
      ]
    },
    {
      type: 'concept',
      id: 'approvals',
      title: 'Подтверждение — ещё не контроль',
      essence: 'Человек, который одобряет 93% запросов, уже не фильтр. Контроль дают изоляция и заранее оговорённые точки, где решает только человек.',
      body: '<p><b>Кнопка «разрешить» слабая.</b> Пользователи и так одобряют 93% запросов разрешений. OS-песочница (bubblewrap на Linux, сеть по умолчанию выключена) сократила число запросов на 84%. Модельная защита не ловит инструкции, вставленные самим пользователем: фишинговый промпт вытащил <code>~/.aws/credentials</code> в 24 попытках из 25. Такое останавливают только ограничения на сеть и файловую систему.</p>'
        + '<p><b>Где человек нужен на самом деле</b> — в точках, оговорённых заранее:</p>'
        + '<ul>'
        + '<li>трудно обратимые действия: схема БД, раскладка ключей, формат хранения;</li>'
        + '<li>уровень ревью по радиусу поражения и уверенности агента («promotion policy»);</li>'
        + '<li>проверка не проходит три раунда — агент останавливается и зовёт человека;</li>'
        + '<li>одобрение агента никогда не засчитывается как человеческое;</li>'
        + '<li>автономию расширяют по типам задач, по мере доказанной надёжности, а решения с трудным компромиссом оставляют человеку (<a href="https://claude.com/resources/articles/building-effective-human-agent-teams">опыт Anthropic</a>).</li>'
        + '</ul>'
        + '<p>Сколько на деле пропускает подтверждение каждого шага — в <a href="#/ch/human/oversight-data">данных о надзоре</a>.</p>',
      status: 'principle',
      delta: 'new',
      deltaNote: 'Новое: изоляция вместо одобрений (93% запросов одобряют и так, песочница минус 84% запросов) и заранее оговорённые точки решения человека.',
      sources: [
        { title: 'How we contain Claude across products', url: 'https://www.anthropic.com/research/how-we-contain-claude' },
        { title: 'How we built Claude Code auto mode', url: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { title: 'Using a "chaos loop" to harden the Claude Docs launch', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' }
      ]
    },
    {
      type: 'concept',
      id: 'oversight-data',
      title: 'Надзор в цифрах',
      essence: 'Подтверждение каждого шага пропускает около 40% превышений, а с опытом люди одобряют больше и смотрят меньше. Надзор смещается к мониторингу и прерываниям.',
      body: '<p><b>Подтверждение каждого действия пропускает много.</b> В эксперименте со 113 людьми без опыта разработки (симуляция рабочего дня) оно заблокировало 59,6% превышений полномочий. Когда AI-фильтр отдавал людям все действия вне задачи, они одобрили 46,1% показанных превышений. Правила, которые пользователи написали заранее, дали на 20,1 п.п. меньше блокировок, чем подтверждение каждого шага.</p>'
        + '<p><b>Ревьюеры привыкают:</b> с опытом доля approve у агентских PR растёт, а комментариев становится меньше.</p>'
        + '<p><b>Опытные не одобряют, а следят:</b> чаще включают auto-approve и чаще прерывают агента. Подтверждение каждого действия как главный контроль — <a href="#/ch/outdated/approve-each">устаревший подход</a>. Уровень автономии — отдельное дизайн-решение, а не следствие capability (<a href="https://arxiv.org/abs/2506.12469">Feng et al.</a>: operator → collaborator → consultant → approver → observer).</p>',
      cc: 'Исследование Anthropic по Claude Code: full auto-approve около 20% сессий у новичков (меньше 50 сессий) и больше 40% к 750 сессиям. Прерывают в 5% ходов при около 10 сессиях и около 9% у опытных. На самых сложных задачах Claude сам останавливается с вопросом больше чем вдвое чаще, чем его прерывают.',
      status: 'principle',
      since: '2026-08',
      delta: 'new',
      deltaNote: 'Новое: данные о надзоре — подтверждение каждого действия блокирует 59,6% превышений, ревьюеры привыкают, опытные пользователи не одобряют каждый шаг, а следят и прерывают.',
      sources: [
        { title: 'Do User-Authored Permission Policies Improve Protection Against AI Agent Overreach? (arXiv 2608.27443)', url: 'https://arxiv.org/abs/2608.27443' },
        { title: 'Habituation at the Gate (arXiv 2606.22721)', url: 'https://arxiv.org/abs/2606.22721' },
        { title: 'Measuring AI agent autonomy in practice', url: 'https://www.anthropic.com/research/measuring-agent-autonomy' }
      ]
    },
    {
      type: 'numbers',
      title: 'Надзор: цифры',
      items: [
        { value: '59,6 %', label: 'превышений полномочий заблокировало подтверждение каждого действия', source: 'https://arxiv.org/abs/2608.27443' },
        { value: '46,1 %', label: 'показанных превышений люди одобрили, когда их эскалировал AI-фильтр', source: 'https://arxiv.org/abs/2608.27443' },
        { value: '+14,5 п.п.', label: 'доля approve агентских PR от первого до десятого дециле опыта ревьюера; inline-комментариев на 22% меньше', source: 'https://arxiv.org/abs/2606.22721' },
        { value: '>40 %', label: 'сессий с full auto-approve к 750 сессиям опыта (у новичков около 20%)', source: 'https://www.anthropic.com/research/measuring-agent-autonomy' }
      ]
    },
    { type: 'lab', id: 'oversight' },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Иногда человек должен сказать «нет»',
      html: '<p>Адверсариальное ревью бывает «близоруким» и толкает к оверинжинирингу под гипотетические риски. Инженерам Anthropic часто приходилось говорить Claude «нет» (Redesigning source control at Anthropic).</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Аналитик просит агента выбрать метод обработки выбросов, и агент уверенно рекомендует один. Как снизить риск, что человек просто примет наклон агента?',
      options: [
        { t: 'Попросить агента изложить аргументы за каждый вариант или сначала спросить мнение человека', ok: true, why: 'Именно это исследование judgment calls называет тем, что помогает: человек сравнивает варианты сам, а не получает готовый выбор.' },
        { t: 'Попросить агента подробнее обосновать свою рекомендацию', ok: false, why: '77% участников и так объясняли решения словами агента. Подробное обоснование одного варианта — ещё больше готовых слов агента; помогает обратное: аргументы за каждый вариант.' },
        { t: 'Добавить второго агента, который подтвердит выбор', ok: false, why: 'Согласие агентов не заменяет суждение человека: одобрение агента никогда не засчитывается как человеческое.' },
        { t: 'Дать человеку больше времени на ревью готовой рекомендации', ok: false, why: 'Проблема не во времени: варианты и аргументы уже отобрал агент. В исследовании аналитики совпали с его скрытым наклоном в 86% случаев.' }
      ]
    },
    { type: 'section', id: 'cost', title: 'Цена' },
    {
      type: 'numbers',
      title: 'Множители токенов',
      items: [
        { value: '~4x', label: 'агент против обычного чата', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '~15x', label: 'мультиагентная система против чата', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '3–10x', label: 'мультиагент против одного агента на той же задаче', source: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { value: '≈7x', label: 'agent team против обычной сессии, когда teammates в plan mode (доки Claude Code)', source: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'concept',
      id: 'cost-multipliers',
      title: 'Сколько стоит мультиагент',
      essence: 'Каждый агент держит своё контекстное окно и заново читает задачу, поэтому множитель токенов следует из самого механизма.',
      body: '<p><b>Откуда множитель.</b> Субагент или teammate стартует со своим контекстом: грузит проектный контекст, читает файлы, рассуждает. Наверх уходит сводка, но токены на чтение уже потрачены. Teammates ещё и переписываются.</p>'
        + '<p><b>Почему за это платят.</b> На BrowseComp потребление токенов само по себе объяснило 80% дисперсии качества. Мультиагент выигрывает тем, что позволяет потратить на задачу достаточно токенов.</p>'
        + '<p><b>Следствие:</b> нужна задача, чья ценность оправдывает расход. Команды месяцами строили сложные архитектуры, а потом выясняли, что улучшенный промпт одного агента даёт то же самое.</p>',
      when: ['ценная задача, которая реально параллелится и не влезает в одно контекстное окно'],
      whenNot: ['всем агентам нужен общий контекст или между ними много зависимостей', 'улучшенный промпт одного агента ещё не пробовали'],
      cost: 'В agent teams токены растут линейно по числу участников, а накладные расходы на координацию — быстрее, дальше убывающая отдача. Ориентир — 3–5 teammates.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Было: субагенты до ~7x, команды ~3–7x. Сейчас: в доках команда ≈7x в plan mode, в блоге мультиагент 3–10x; «субагенты до 7x» в доках не найдено.',
      sources: [
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Claude Code docs: Costs', url: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    { type: 'lab', id: 'cost' },
    {
      type: 'concept',
      id: 'cost-levers',
      title: 'Рычаги цены',
      essence: 'Дорогое — только там, где решается качество: сильная модель в точках решения, скрипты для детерминированного, пилот перед большим прогоном.',
      body: '<ul>'
        + '<li><b>Сильная модель лиду, дешёвые воркерам.</b> В системной карте Opus 4.5 пара Opus + Haiku-субагенты давала заметно лучший результат, чем один Opus. Для своей связки цифры надо перемерять.</li>'
        + '<li><b>Или наоборот: advisor</b> (experimental). Дешёвая модель ведёт работу и держит весь контекст, а сильная подключается в точках решения: перед выбором подхода, при повторяющейся ошибке, перед «готово». Haiku + Opus дешевле, чем перевести всё на Sonnet.</li>'
        + '<li><b>Явные критерии выхода и turn caps.</b></li>'
        + '<li><b>Скрипты вместо рассуждений</b> для детерминированных шагов.</li>'
        + '<li><b>Пилот на малом срезе</b> перед большим прогоном.</li>'
        + '<li><b>Интервал плановых запусков</b> по частоте реальных изменений.</li>'
        + '</ul>',
      cc: '<code>/usage</code> — расход по skills, субагентам, MCP. <code>/workflows</code> теперь экран прогресса (пауза, стоп, рестарт агента), а не расход по агентам. Dynamic workflow предупреждает «Large workflow», если агентов больше 25 или прогноз больше 1,5 млн токенов; <code>/effort ultracode</code> дороже. Prompt cache у субагентов, teammates и агентов workflow по умолчанию живёт 5 минут, в том числе на подписке; продлить до часа — <code>subagentPromptCacheTtl: 1h</code>. Advisor: <code>/advisor</code>, <code>advisorModel</code> или <code>--advisor</code>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: '/workflows больше не показывает расход по агентам; добавились advisor (инверсия «сильный лид + дешёвые воркеры»), предупреждение Large workflow и TTL кэша воркеров.',
      sources: [
        { title: 'Claude Code docs: Costs', url: 'https://code.claude.com/docs/en/costs' },
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'threads',
      title: 'Message threads: быстрее, но не дешевле',
      essence: 'Клиент отправляет только новое с прошлого хода: на длинном контексте задержка до первого токена падает примерно на 35%, расход токенов тот же.',
      body: '<p>Без threads каждый ход заново отправляет весь диалог. С message threads (API) клиент шлёт только то, что появилось с прошлого хода.</p>'
        + '<ul>'
        + '<li>На контексте 500k–1M токенов задержка до первого токена падает примерно на 35%.</li>'
        + '<li>Расход токенов не меняется: это рычаг скорости, а не цены.</li>'
        + '<li>В Claude Code уже включено у большинства пользователей.</li>'
        + '</ul>',
      status: 'beta',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Новое: message threads в API (public beta) снижают задержку на длинном контексте, но не расход.',
      sources: [{ title: 'Make long-running agents faster with message threads', url: 'https://claude.com/resources/articles/message-threads' }]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Обычная сессия на задачу тратит около 200k токенов. Ты хочешь отдать её agent team, teammates в plan mode. Какой бюджет закладывать по докам Claude Code?',
      options: [
        { t: 'Порядка 1,4M токенов, около 7x', ok: true, why: 'В доках команда тратит примерно 7x токенов от обычной сессии, когда teammates в plan mode: у каждого своё окно, свой проектный контекст и переписка.' },
        { t: 'Те же 200k: работа просто делится между участниками', ok: false, why: 'Каждый teammate — отдельная сессия: сам грузит контекст, читает файлы и переписывается. Токены не делятся, а складываются.' },
        { t: 'Около 3M, то есть 15x', ok: false, why: '15x — это мультиагентная система против обычного чата из статьи про research-систему, а не команда против одной агентной сессии.' },
        { t: 'Около 400k: 2x на координацию сверху', ok: false, why: 'Такой цифры в источниках нет. Источники дают 3–10x для мультиагента и ≈7x для команды в plan mode.' }
      ]
    },
    { type: 'section', id: 'pitfalls', title: 'Грабли и анти-паттерны' },
    {
      type: 'concept',
      id: 'system-quality',
      title: 'Система важнее промпта',
      essence: 'Качество вывода задают кодовая база, проверки и правила в файлах, а не удачная формулировка одного запроса.',
      body: '<ul>'
        + '<li><b>Чистая кодовая база:</b> Claude следует уже существующим в ней паттернам.</li>'
        + '<li><b>Skills для самопроверки:</b> закодируй, что для тебя значит «готово», с количественными проверками.</li>'
        + '<li><b>Доступ к докам</b> библиотек и фреймворков.</li>'
        + '<li><b>Второй агент на ревью со свежим контекстом:</b> он не заражён рассуждениями основного.</li>'
        + '</ul>'
        + '<p><b>Главный принцип.</b> Не дотянул результат — не чини только этот случай, закодируй правило в систему. Указал на одно и то же дважды — правило уезжает в SKILL.md или CLAUDE.md.</p>',
      status: 'principle',
      sources: [
        { title: 'Steering Claude Code: skills, hooks, rules, subagents', url: 'https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more' },
        { title: 'Claude Code docs: Skills', url: 'https://code.claude.com/docs/en/skills' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Противовес: Frankenprompt',
      html: '<p>Правила копятся. «Frankenprompt» — антипаттерн, когда каждая команда дописывает в промпт свою фразу. Рецепт 2026 года раскладывает правила по местам: жёсткие ограничения (валидация, approval) — внутрь инструментов, лимиты — в харнесс, порядок действий и доменные процедуры — в skills. <code>prompt-audit</code> находит правила, написанные под старые модели; системный промпт Claude Code для новых моделей сократили больше чем на 80%.</p>'
    },
    {
      type: 'concept',
      id: 'antipatterns',
      title: 'Анти-паттерны 2026',
      essence: 'Отрасль собрала свой список граблей: Thoughtworks Radar (Caution), Cognition, Willison. Почти всё совпадает с тезисами атласа и с главой 16.',
      body: '<p>Thoughtworks Technology Radar (том 35, 11.2026) держит в кольце Caution группу агентских блипов, эссе Cognition и Simon Willison добавляют свои. Сквозная нить: проверку перекладывают дальше по цепочке. Человек одобряет то, что не может оценить, пересылает непроверенный вывод, отдаёт коллегам непрочитанный код.</p>'
        + '<p>Выводы те же, что в атласе: правила раскладывать по местам, а не копить в промпте; человека ставить туда, где он реально судит (<a href="#/ch/human/oversight-data">надзор в цифрах</a>); писателя держать одного. Где анти-паттерн совпадает с устаревшим подходом, подробности в главе 16: <a href="#/ch/outdated/prompt-bloat">раздутые инструкции</a>, <a href="#/ch/outdated/swarms">рои</a>, <a href="#/ch/outdated/approve-each">подтверждение каждого шага</a>.</p>',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Новое: анти-паттерны 2026 из Thoughtworks Radar (Caution, 11.2026), Cognition и Willison со ссылками на главу 16.',
      sources: [
        { title: 'Thoughtworks Technology Radar, vol. 35: Human-in-the-loop theater', url: 'https://www.thoughtworks.com/radar/techniques/human-in-the-loop-theater' },
        { title: 'Cognition: Multi-Agents: What’s Actually Working', url: 'https://cognition.com/blog/multi-agents-working' },
        { title: 'Simon Willison: Agentic Engineering Patterns — Anti-patterns', url: 'https://simonwillison.net/guides/agentic-engineering-patterns/anti-patterns' }
      ]
    },
    {
      type: 'table',
      title: 'Анти-паттерны 2026',
      head: ['Анти-паттерн', 'Источник', 'В чём суть', 'В атласе'],
      rows: [
        ['Agent instruction bloat', 'Radar 11.2026', 'инструкции агентам (AGENTS.md, skills, workflows) со временем только растут', '<a href="#/ch/outdated/prompt-bloat">глава 16</a>'],
        ['Agent skill cognitive surrender', 'Radar 11.2026', 'чужие skills ставят как готовую зависимость, не читая', '<a href="#/ch/human/surrender">три риска</a>'],
        ['Naive context compression', 'Radar 11.2026', 'агрессивное сжатие теряет информацию и ухудшает агентный цикл', '—'],
        ['Human-in-the-loop theater', 'Radar 11.2026', 'человек одобряет действия и диффы, которые не может реально оценить', '<a href="#/ch/human/oversight-data">надзор</a>, <a href="#/ch/outdated/approve-each">глава 16</a>'],
        ['Blanket frontier model usage', 'Radar 11.2026', 'самая сильная модель на любую задачу, хотя рутине хватает меньшей', '<a href="#/ch/human/cost-levers">рычаги цены</a>'],
        ['Meat proxy', 'Radar 11.2026', 'пересылать коллеге непроверенный вывод LLM: проверка уходит к получателю', '<a href="#/ch/human/surrender">три риска</a>'],
        ['Parallel-writer swarms', 'Cognition 04.2026; Radar 04.2026 (coding agent swarms)', 'несколько агентов параллельно пишут в один код', '<a href="#/ch/outdated/swarms">глава 16</a>'],
        ['Inflicting unreviewed code on collaborators', 'Willison', 'PR с кодом, который ты сам не ревьюил', '<a href="#/ch/human/surrender">comprehension debt</a>']
      ]
    },
    {
      type: 'concept',
      id: 'team-pitfalls',
      title: 'Грабли agent teams',
      essence: 'Teammate — отдельная сессия с правами лида, но без его истории. Отсюда почти все грабли команд.',
      body: '<p><b>Механизм.</b> Teammate стартует с режимом прав лида и проектным контекстом (CLAUDE.md, MCP, skills), но история разговора лида не переносится. Всё нужное — в спавн-промпт.</p>'
        + '<p><b>Что изменилось с июля:</b></p>'
        + '<ul>'
        + '<li>delegate mode в доках не найден: чтобы лид не работал сам, скажи ему словами дождаться участников;</li>'
        + '<li>с включёнными командами субагент, которому Claude дал имя, стартует как teammate, то есть команда может возникнуть без просьбы (в <code>-p</code> и SDK teammates не создаются);</li>'
        + '<li>лид в <code>dontAsk</code> — teammate стартует в Manual; in-process teammate работает по live allow/deny лида.</li>'
        + '</ul>',
      cc: '<code>permissions.denyInsteadOfPrompting</code> (2.1.319): вызов, который ждал бы разрешения, отклоняется, а ход продолжается. Подходит автономным субагентам и teammates.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'delegate mode в доках нет; при включённых командах субагент с именем стартует как teammate; уточнены права teammates.',
      sources: [{ title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }]
    },
    {
      type: 'table',
      title: 'Грабли команд и что делать',
      head: ['Грабля', 'Что делать'],
      rows: [
        ['Лид запущен с <code>--dangerously-skip-permissions</code>', 'Так же побегут все teammates: режим прав берётся от лида при спавне, по участникам его не задать'],
        ['Permission-промпты участников всплывают у лида', 'Предодобрить частые операции до спавна команды'],
        ['Двое правят один файл — перезапись', 'Делить работу по владению файлами: agent teams в worktrees не изолируются'],
        ['<code>/resume</code> и <code>/rewind</code> не восстанавливают in-process участников', 'Держать прогресс в task list и файлах, а не в контексте участников'],
        ['Статус задач отстаёт и блокирует зависимые', 'Проверять зависшие задачи вручную'],
        ['Команда надолго без присмотра', 'Проверять прогресс и перенаправлять нерабочие подходы: иначе растёт впустую потраченная работа']
      ]
    },
    {
      type: 'concept',
      id: 'cloud',
      title: 'Облачные задачи: своя VM, свои грабли',
      essence: 'claude --cloud даёт каждой задаче свежую VM и ветку. Облачные сессии друг о друге не знают, поэтому работу делят по файлам.',
      body: '<ul>'
        + '<li><b>Изоляция.</b> <code>claude --cloud "…"</code> — свежая VM и своя ветка на задачу. GitHub-токен остаётся в прокси вне VM.</li>'
        + '<li><b>Что едет с задачей.</b> <code>.claude</code> из репозитория едет, <code>~/.claude</code> нет: личные агенты, skills и настройки в облаке не появятся.</li>'
        + '<li><b>Параллельность.</b> Облачные сессии друг о друге не знают, поэтому параллельные задачи делят по файлам.</li>'
        + '<li><b>Связка с локальной работой.</b> Спланировать локально, выполнить в облаке, забрать результат через <code>claude --teleport</code>. <code>/autofix-pr</code> чинит падения CI и замечания ревью.</li>'
        + '</ul>',
      whenNot: ['нужна локальная БД, VPN или GPU'],
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'Новое: облачные задачи Claude Code — VM на задачу, --teleport обратно, параллельные задачи делят по файлам.',
      sources: [{ title: 'Claude Code in the cloud: a field guide', url: 'https://claude.dev/blog/claude-code-in-the-cloud/' }]
    }
  ]
});
