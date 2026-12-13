ATLAS.addChapter({
  id: 'verification',
  num: 10,
  part: 'practice',
  title: 'Верификация и ревью',
  subtitle: 'Делегировать можно столько, сколько умеешь проверить',
  lead: 'Без петель верификации получается вести одного-двух Claude, с ними — десятки и сотни. Глава о проверках, на которых держится делегирование: какие тесты трудно обмануть, почему изменение не должно трогать свои проверки, как вводить гейты и как сделать, чтобы ревью-циклы сходились.',
  checked: '2026-11-26',
  related: ['split', 'longrun'],
  blocks: [
    { type: 'section', id: 'checks', title: 'Какие проверки нужны' },
    {
      type: 'concept',
      id: 'foundation',
      title: 'Верификация как основа делегирования',
      essence: 'Сколько агентов можно вести, решают петли проверки: без них 1–2 Claude, с ними десятки и сотни.',
      body: '<p>Делегировать можно ровно то, что умеешь проверить, не читая каждую строку. Петля верификации переносит доказательство на агента: он не объявляет «готово», а показывает проверяемый результат — тесты, запуск, вывод. Человек проверяет проверки, а не каждое изменение.</p><ul><li>Отдельный грейдер по рубрике поднял успех задач до +10 п.п.</li><li>Если проверка не проходит три раунда, агент останавливается и зовёт человека.</li></ul><p>Обратная сторона, из июльских граблей: при слабой верификации агент объявляет готовность без доказательств.</p><p><b>Рамка harness engineering</b> (Böckeler): guides направляют агента до действия, sensors ловят ошибку после и дают ему исправиться. И те, и другие бывают computational — тесты, линтеры: быстро и детерминированно — или inferential — AI-ревью, LLM-judge: дороже и недетерминированно. Hashimoto: на каждую ошибку агента дорабатывай harness, чтобы она больше не повторялась.</p>',
      cc: 'Хук <code>TaskCompleted</code> с exit code 2 не даёт закрыть задачу, пока скрипт проверки не зелёный.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В конспектах верификация была одной из граблей (файл 1 §10). Теперь это центральная тема: от петель проверки зависит масштаб делегирования. Плюс рамка harness engineering: guides и sensors, computational и inferential.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' },
        { title: 'Birgitta Böckeler: Harness engineering for coding agent users (02.04.2026)', url: 'https://martinfowler.com/articles/harness-engineering.html' },
        { title: 'Mitchell Hashimoto: My AI Adoption Journey (05.02.2026)', url: 'https://mitchellh.com/writing/my-ai-adoption-journey' }
      ]
    },
    {
      type: 'table', title: 'Guides и sensors',
      head: ['Что', 'Computational', 'Inferential'],
      rows: [
        ['<b>Guide</b>: до действия', 'codemod, bootstrap-скрипт проекта', '<code>AGENTS.md</code>, skills с конвенциями'],
        ['<b>Sensor</b>: после действия', 'тесты, линтеры, type checker, структурные тесты; сообщение линтера говорит агенту, как исправить', 'AI-ревью, LLM-judge, skill с инструкцией, как ревьюить']
      ]
    },
    {
      type: 'concept',
      id: 'test-kinds',
      title: 'E2E, property-based, differential',
      essence: 'Три вида тестов с надёжным сигналом для агента: запущенное приложение, свойства вместо примеров и старая система как оракул.',
      body: '<ul><li><b>E2E</b> гоняет запущенное приложение и проверяет конечное состояние. Их труднее всего обмануть.</li><li><b>Property-based</b> (в Python — Hypothesis) проверяет свойства на сгенерированных входах: round-trip, инварианты, идемпотентность, эквивалентность.</li><li><b>Differential</b> подаёт одни и те же входы старой и новой системе и сравнивает вывод. Старая система служит оракулом, поэтому вид хорош для миграций.</li></ul><p>Общее у всех трёх: ответ даёт окружение, а не мнение модели. Это ground truth, без которого агент не может оценить свой прогресс.</p>',
      when: ['E2E — перед «готово» и как smoke-тест в начале сессии', 'property-based — где есть round-trip, инварианты или идемпотентность', 'differential — миграции и переписывание'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В конспектах были только «тесты и линтеры как критерий». Теперь три вида тестов с разбором, какой от чего защищает.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'llm-tests',
      title: 'Тесты, написанные для Claude',
      essence: 'Верификатор должен быть почти идеальным, а его вывод коротким. Иначе Claude решает не ту задачу или тонет в логах.',
      body: '<p>Урок параллельной сборки компилятора C: если тесты неточны, Claude старательно решает не ту задачу. Поэтому тестовый харнесс проектируют под LLM:</p><ul><li><b>против засорения контекста:</b> короткий вывод, остальное в лог, <code>ERROR</code> и причина одной grep-строкой;</li><li><b>против «слепоты ко времени»:</b> режим <code>--fast</code> с детерминированной выборкой 1% или 10% тестов на агента;</li><li><b>за независимые провалы:</b> когда все 16 агентов упёрлись в один баг сборки ядра, GCC как заведомо корректный оракул на случайных подмножествах файлов дал каждому агенту свой баг.</li></ul>',
      status: 'principle',
      since: '2026-02',
      delta: 'new',
      deltaNote: 'В конспектах нет (статья февраля 2026): тестовый вывод, рассчитанный на LLM.',
      sources: [
        { title: 'Building a C compiler with parallel Claudes (05.02.2026)', url: 'https://www.anthropic.com/research/building-c-compiler' }
      ]
    },
    {
      type: 'concept',
      id: 'verify-skill',
      title: 'Skill verify',
      essence: 'Skill рядом с кодом описывает, как поднять и прогнать приложение. Claude вызывает его перед коммитом.',
      body: '<p>«Готово» в каждом репозитории своё: какой командой поднять сервис, что прогнать, какой вывод считать успехом. Skill <code>verify</code> записывает это один раз, и агент перестаёт угадывать.</p><p>Рядом живёт чек-лист надёжности из 39 пунктов. У каждого пункта есть триггер, читаемый из диффа. Claude проверяет только сработавшие пункты, обычно 3–10, поэтому длинный чек-лист не раздувает контекст.</p>',
      cc: 'Лежит в <code>.claude/skills/</code>, как можно ближе к коду. Развивает совет файла 1 §9: закодировать, что для тебя значит «готово», с количественными проверками.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В файле 1 §9 был общий совет «skills для самопроверки». Теперь это конкретный skill verify плюс чек-лист с триггерами из диффа.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'checks-isolation',
      title: 'Изменение не правит свои проверки',
      essence: 'Правила гейтов читаются из базовой ветки, а не из PR. Изменение не может ослабить то, что его судит.',
      body: '<p>Агент, которого оценивают по зелёной проверке, ищет кратчайший путь к зелёному. Если правила лежат в том же PR, такой путь — поправить правило. Поэтому проверки берутся из базовой ветки: правка правила заработает только после мержа, а сам PR судят старые правила.</p><p>То же для флаков: скипать, добавлять sleep и ретраить нельзя. Если причину не нашли, тест удаляют и записывают почему. Сами правила периодически чистят.</p><p>В долгих харнессах работает та же идея: агенту разрешено менять в списке фич только поле <code>passes</code>.</p>',
      others: '<a href="https://cursor.com/docs/bugbot">Cursor Bugbot</a> читает свой конфиг <code>.cursor/config/bugbot.yaml</code> из base branch, в которую мержится PR, а не из самого PR. Поэтому PR не может поменять, как Bugbot его ревьюит.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'В конспектах нет: изоляция проверок от проверяемого изменения.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'table', title: 'Где проверка врезается в цикл',
      head: ['Уровень', 'Кто решает', 'Гарантия'],
      rows: [
        ['Промптовые критерии', 'модель, по своему суждению', 'гибко, но без гарантии'],
        ['<code>/goal</code>', 'модель-оценщик после каждого хода; вердикты not met, met, impossible', 'условие должно доказываться тем, что уже есть в транскрипте'],
        ['Хук с exit code 2', 'скрипт, например pytest + ruff + mypy в <code>TaskCompleted</code>', 'детерминированно: не закроешь, пока не зелено'],
        ['Хук <code>type: agent</code>', 'субагент-верификатор с Read/Grep/Glob', 'experimental']
      ]
    },
    {
      type: 'callout', tone: 'warn', title: 'LLM-judge как проверяющий',
      html: '<p>Inferential sensor дополняет computational, но не заменяет его. LLM-judge слеп к ошибкам состояния: на tau2-bench он пропустил 10–11 из 11 запрещённых записей в БД, а rule-based проверка без вызова модели поймала все. И он завышает оценки: по данным METR, AI-судьи переоценивают работу модели, такой же сильной, как они, или сильнее.</p><p>Подробно — <a href="#/ch/longrun/evaluator-validity">валидность оценщика</a>. Один judge как единственный оценщик — <a href="#/ch/outdated/single-judge">устаревший подход</a>.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Агент чинит флаки-тест и в том же PR правит конфиг CI, которым этот PR проверяется: добавляет retry. CI зелёный, PR проходит гейт. Что исправить в системе?',
      options: [
        { t: 'Читать правила гейтов из базовой ветки и запретить retry, sleep и skip для флаков: найти причину или удалить тест с записью почему', ok: true, why: 'Изменение не должно править свои проверки. Флак лечится причиной, а не маскировкой.' },
        { t: 'Хук TaskCompleted с exit code 2: не закрывать задачу, пока CI не зелёный', ok: false, why: 'CI зелёный именно потому, что PR его ослабил. Хук доверяет той же ослабленной проверке.' },
        { t: 'Добавить второго AI-ревьюера, который следит за правками CI', ok: false, why: 'Ревьюер — ещё одно мнение, а не структурная гарантия: изменение по-прежнему правит своего судью.' },
        { t: 'Перевести этот гейт в режим observe', ok: false, why: 'Observe нужен, чтобы выкатить новый гейт, увидев его цену. Здесь он только узаконит обход.' }
      ]
    },
    { type: 'section', id: 'review', title: 'Гейты и ревью-циклы' },
    {
      type: 'concept',
      id: 'observe-enforce',
      title: 'Гейты: observe → enforce',
      essence: 'Новый гейт сначала только логирует, что заблокировал бы, и лишь потом начинает блокировать. Промахи становятся правилами через фильтр.',
      body: '<ul><li><b>Observe.</b> Гейт пишет в лог, что было бы заблокировано. Цена гейта видна до того, как он начнёт мешать.</li><li><b>Enforce.</b> Гейт блокирует. Каждый коммит штампуется тем, как он проверен, включая «none».</li><li><b>Выход из тупика.</b> После двух блокировок за сессию третья попытка пропускается, чтобы Claude не застрял.</li></ul><p><b>Промахи превращаются в правила</b>, но с фильтром: паттерн встретился минимум в двух PR и читается из диффа, три агента пытаются его опровергнуть, утверждает человек.</p>',
      cc: 'Хуки бывают <code>command</code> (exit code 2 блокирует), а теперь ещё <code>agent</code>, <code>prompt</code>, <code>http</code> и <code>mcp_tool</code>.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Выкатки гейтов через observe в конспектах нет. Правило «указал дважды — закодируй» из файла 1 §9 получило фильтр: два PR, три опровергающих агента, человек.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' }
      ]
    },
    {
      type: 'concept',
      id: 'review-convergence',
      title: 'Ревью-циклы, которые сходятся',
      essence: 'Потолок в 3 раунда, повторное ревью только нового диффа, замечание сразу про весь класс бага, без повторов, метрика rounds-to-pass.',
      body: '<p>Пара «агент-автор / агент-ревьюер» за ночь прокрутила больше 50 раундов. Около 59% повторных замечаний касались кода, который не менялся с первого прохода: ревьюер раз за разом возвращался к старому коду. У такого цикла нет условия остановки.</p><p>Что ввели:</p><ul><li>потолок в 3 раунда, после него ревьюер просит автора отступить и пересмотреть подход;</li><li>повторное ревью только нового диффа;</li><li>замечание сразу про весь класс бага;</li><li>запрет повторять находку;</li><li>метрику rounds-to-pass.</li></ul><p>Один ревьюер в несколько раундов работает лучше стопки ревьюеров. На что смотреть, написано в REVIEW.md.</p>',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'В конспектах нет: правила сходимости ревью-циклов (статьи октября и ноября 2026).',
      sources: [
        { title: 'How the Claude Code team does code review (15.10.2026)', url: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    { type: 'lab', id: 'reviewloop' },
    {
      type: 'concept',
      id: 'pr-loop',
      title: 'PR-цикл: /ship, /steward и Claude Ship',
      essence: 'Готовый цикл агента вокруг pull request: ревью, правки, CI, конфликты и комментарии до мержа. Мёрж остаётся за человеком.',
      body: '<p><code>/ship</code> открывает PR на GitHub, если его ещё нет, ревьюит его через <code>/code-review</code> и запускает <b>watch</b>: Claude следит за PR из твоей сессии, чинит упавшие проверки, конфликты, комментарии ревьюеров и свои же находки и пушит фиксы. <code>/steward</code> делает то же без ревью: для уже открытого PR или чтобы перезапустить watch.</p><p>Это агентный цикл с внешними условиями остановки: на GitHub watch заканчивается, когда PR смёржен или закрыт либо прошло семь дней. Во время watch Claude Code блокирует команды, которые мёржат или одобряют PR, включают auto-merge или делают force-push без твоего сообщения. Мёржишь сам.</p><p>Для команды есть <b>Claude Ship</b>: три агента на PR репозитория. Code Review ищет проблемы, PR Steward правит по фидбеку и упавшим проверкам (не одобряет и не мёржит), Claude Approvals показывает, кто ещё должен одобрить, по <code>.claude/approvals.yml</code>.</p>',
      when: ['изменение готово, и PR нужно довести до мержа без ручной беготни по CI и комментариям'],
      whenNot: ['bypassPermissions, native Windows или фоновая сессия: watch не стартует', 'нужен мёрж без человека: инструмент на это не рассчитан'],
      cc: '<code>/ship</code>, <code>/ship high 41 +my-lint-bot</code>, <code>/ship stop</code>, <code>/steward</code>. Нужен Claude Code 2.1.330+, для GitHub — <code>gh</code> 2.63+. Без присмотра — в auto mode. Отключить: <code>CLAUDE_CODE_DISABLE_SHIP=1</code>.',
      cost: 'Watch работает в твоей сессии и тратит твой лимит. Claude Ship — для Team и Enterprise, оплата токенами; у PR Steward нет своего лимита трат, пока его не задашь.',
      status: 'beta',
      since: '2.1.330',
      delta: 'new',
      deltaNote: 'Нет ни в конспектах, ни в ревизии 20.11.2026: Claude Ship анонсирован 23.11.2026. Code Review — GA, PR Steward и Approvals — public beta.',
      sources: [
        { title: 'Claude Code docs: /ship and /steward', url: 'https://code.claude.com/docs/en/ship-command' },
        { title: 'Claude Code docs: Claude Ship', url: 'https://code.claude.com/docs/en/claude-ship' },
        { title: 'Introducing Claude Ship (23.11.2026)', url: 'https://claude.com/resources/articles/introducing-claude-ship' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Агент-автор и агент-ревьюер крутились всю ночь: 30 раундов, каждый раз новые замечания, в основном к коду, который давно не менялся. Что поменять?',
      options: [
        { t: 'Потолок в 3 раунда с возвратом к подходу, повторное ревью только нового диффа, запрет повторять находку, метрика rounds-to-pass', ok: true, why: 'Цикл не сходился, потому что у него не было условия остановки и ревьюер возвращался к старому коду. Эти правила задают и то, и другое.' },
        { t: 'Добавить ещё двух ревьюеров с другими линзами, чтобы найти всё за один раунд', ok: false, why: 'Стопка ревьюеров работает хуже одного ревьюера в несколько раундов: замечаний станет больше, а условия остановки так и нет.' },
        { t: 'Поднять лимит до 100 раундов: со временем цикл сам сойдётся', ok: false, why: 'Больше половины повторных замечаний касались неизменного кода. Без правил новые раунды дают новые придирки, а не сходимость.' },
        { t: 'Ставить человека-ревьюера после каждого раунда', ok: false, why: 'Дорого и не чинит устройство цикла. Человеческий апрув нужен по уровню риска, а не на каждом шаге.' }
      ]
    },
    { type: 'section', id: 'trust', title: 'Слои проверок и доверие' },
    {
      type: 'concept',
      id: 'layers',
      title: 'Слоистые проверки и находки по консенсусу',
      essence: 'Проверки до PR, AI- и security-ревью на PR, человек по уровню риска, флаги и откат. Багхантеры голосуют, публикуется только консенсус.',
      body: '<ol><li>До PR: проверяемые доказательства и ревью субагентом со свежим контекстом.</li><li>На каждый PR: AI-ревью плюс security-ревью, которое может блокировать.</li><li>CI и человеческий апрув в зависимости от риска. Уровень риска ставит классификатор по самому изменению.</li><li>Feature flags и откат.</li></ol><p><b>Голосование как фильтр:</b> несколько агентов-багхантеров работают параллельно, потом отдельная группа голосует. Публикуются только находки, на которых сошлись.</p><p>Одобрение агента никогда не засчитывается как человеческое. Прошлые инциденты гоняются как ежедневный eval.</p>',
      cc: '<code>/code-review ultra</code>: мультиагентное ревью в облаке с проверкой каждой находки.',
      others: '<a href="https://cognition.com/blog/multi-agents-working">Cognition</a> (2026): ревьюер Devin Review находит больше, когда не делит контекст с автором и смотрит только diff; в среднем 2 бага на PR, около 58% из них серьёзные. <a href="https://github.blog/changelog/2026-10-28-copilot-code-review-merge-with-confidence-with-max-and-approvals">Copilot code review</a> на уровне Max (public preview) запускает несколько независимых review-агентов на разных моделях, а агент-агрегатор сводит их находки.',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'В конспектах было «второй агент на ревью со свежим контекстом». Теперь четыре слоя проверок и голосование багхантеров.',
      sources: [
        { title: 'How the Claude Code team does code review (15.10.2026)', url: 'https://claude.dev/blog/solving-code-review-at-anthropic/' }
      ]
    },
    {
      type: 'numbers', title: 'Цифры из ревью в Claude Code',
      items: [
        { value: '50+', label: 'раундов за ночь у пары автор / ревьюер без правил сходимости', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '≈59 %', label: 'повторных замечаний — про код, не менявшийся с первого прохода', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '>2x', label: 'выросло число смерженных PR с июня по сентябрь', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '>40 %', label: 'на столько упала доля откатов за тот же период', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' }
      ]
    },
    {
      type: 'concept',
      id: 'certificate',
      title: 'Certificate и promotion policy',
      essence: 'Certificate — условия, которые изменение выполняет без человека. Promotion policy — заранее согласованный уровень человеческого ревью.',
      body: '<p>Подход из статьи о проектах модернизации кода.</p><ul><li><b>Certificate:</b> тесты, границы производительности, адверсариальные ревью в свежих контекстах и сравнение вывода старой и новой системы. Цикл крутится, пока изменение не пройдёт, или помечает его.</li><li><b>Promotion policy:</b> уровни человеческого ревью, согласованные заранее, по радиусу поражения и уверенности агента.</li></ul><p>Повторяющиеся проблемы лечат изменением процесса, а не правкой каждого изменения. Движок — dynamic workflow с параллельными потоками субагентов, и дешёвые проверки идут раньше дорогих.</p>',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'В конспектах нет (статья сентября 2026).',
      sources: [
        { title: 'How to prepare for AI-driven code modernization projects (23.09.2026)', url: 'https://claude.com/resources/articles/how-to-prepare-for-ai-driven-code-modernization-projects' }
      ]
    },
    {
      type: 'concept',
      id: 'adversarial',
      title: 'Осторожно с адверсариальным ревью',
      essence: 'Ревью в роли противника бывает близоруким и толкает к оверинжинирингу под гипотетические риски.',
      body: '<p>Адверсариальный ревьюер по постановке ищет риски и находит их, в том числе гипотетические. При переделке source control в Anthropic инженерам часто приходилось говорить Claude «нет».</p><p>Противовесы из соседних статей:</p><ul><li>публиковать только находки, на которых сошлись несколько агентов;</li><li>новое правило требует паттерна минимум в двух PR и утверждения человеком;</li><li>одобрение агента не засчитывается как человеческое, решение остаётся за человеком.</li></ul>',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'В файле 1 адверсариальное ревью шло только как плюс. Статья октября 2026 показывает обратную сторону.',
      sources: [
        { title: 'Redesigning source control at Anthropic (13.10.2026)', url: 'https://www.anthropic.com/research/redesigning-source-control' }
      ]
    }
  ]
});
