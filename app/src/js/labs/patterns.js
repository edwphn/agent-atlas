/* Lab C: player of the five workflow patterns, the autonomous agent and their composition.
   Every pattern has knobs that change the run; counters show the price (LLM calls) and the latency (calls in a row).
   "Guess the pattern" mode: tasks from chapter 2, pick a pattern, then watch it run. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;
  const V = A.viz;

  const T = {
    ru: {
      title: 'Проигрыватель паттернов',
      blurb: 'Пять паттернов workflow, автономный агент и их композиция. Меняй условия и смотри, сколько стоит прогон.',
      desc: 'Пять паттернов из «Building Effective Agents», автономный агент и композиция. Меняй условия под схемой: от них зависит исход прогона, число вызовов LLM и задержка.',
      'tab.chaining': 'Prompt chaining', 'tab.routing': 'Routing', 'tab.parallel': 'Parallelization', 'tab.orch': 'Orchestrator–workers',
      'tab.evalopt': 'Evaluator–optimizer', 'tab.agent': 'Агент', 'tab.compose': 'Композиция',
      'cnt.llm': 'вызовов LLM', 'cnt.llmHint': 'цена: сколько раз вызывалась модель',
      'cnt.seq': 'шагов подряд', 'cnt.seqHint': 'задержка: вызовы, которые нельзя запустить одновременно',
      when: 'Когда', inCC: 'В Claude Code', knobs: 'Условия',
      guess: 'Угадай паттерн', guessOff: 'Закрыть',
      'g.kicker': 'Задача {i} из {n}', 'g.right': 'Верно: {name}.', 'g.wrong': 'Нет. Это {name}.',
      'g.watch': 'Смотреть прогон →', 'g.next': 'Следующая задача', 'g.again': 'Пройти заново', 'g.score': 'верно {ok} из {n}',
      'g.done': 'Все задачи пройдены: верно {ok} из {n}.',

      // chaining
      'chaining.ess': 'Задача режется на фиксированные шаги. Каждый вызов работает с выходом предыдущего, между шагами стоит программный gate.',
      'chaining.when': 'Шаги известны заранее, а точность важнее задержки.',
      'chaining.cc': 'Plan mode (план → одобрение → исполнение), skill с фиксированной последовательностью шагов, хуки как программные гейты.',
      'k.gate': 'Gate', 'k.gate.pass': 'план проходит', 'k.gate.fail': 'план не проходит',
      'ch.in': 'вход', 'ch.l1': 'LLM: план', 'ch.gate': 'проверка кодом', 'ch.l2': 'LLM: документ', 'ch.l3': 'LLM: перевод', 'ch.out': 'выход', 'ch.stop': 'стоп',
      'ch.s1': 'Шаг 1: LLM пишет план документа.',
      'ch.s2ok': 'Gate — обычный код: сверяет план с критериями. Прошло.',
      'ch.s3ok': 'Дальше по цепочке: LLM пишет документ по плану.',
      'ch.s4ok': 'LLM переводит документ. Три вызова строго друг за другом: точнее, но дольше.',
      'ch.s2fail': 'Gate сверяет план с критериями. Не прошло.',
      'ch.s3fail': 'Цепочка остановилась на gate. Два следующих вызова не потрачены, ошибка не уехала дальше.',
      'ch.doneOk': 'Chaining платит задержкой: каждый вызов ждёт предыдущий. Зато каждый решает задачу попроще.',
      'ch.doneFail': 'Gate между шагами останавливает цепочку раньше, чем ошибка дойдёт до конца.',

      // routing
      'routing.ess': 'Классификатор смотрит на вход и отправляет его в ветку, настроенную только под эту категорию: свой промпт или своя модель.',
      'routing.when': 'Есть различимые категории, которые лучше обрабатывать отдельно, и классификация делается достаточно точно.',
      'routing.cc': 'Выбор субагента по <code>description</code>, выбор модели и effort, advisor tool: дешёвая модель ведёт работу и консультируется с сильной.',
      'k.req': 'Запрос', 'k.req.all': 'все три по очереди', 'k.req.refund': '«верните деньги»', 'k.req.tech': '«API отдаёт 500»', 'k.req.faq': '«часы работы?»',
      'rt.in': 'запрос', 'rt.router': 'LLM-роутер', 'rt.a': 'возвраты', 'rt.aSub': 'свой промпт', 'rt.b': 'техподдержка', 'rt.bSub': 'сильная модель',
      'rt.c': 'частые вопросы', 'rt.cSub': 'дешёвая модель', 'rt.out': 'ответ',
      'rt.q.refund': 'верните деньги', 'rt.q.tech': 'API отдаёт 500', 'rt.q.faq': 'часы работы?',
      'rt.classify': 'Запрос «{q}»: роутер относит его к категории.',
      'rt.refund': 'Ветка возвратов: её промпт настроен только под возвраты и не портит ответы на остальное.',
      'rt.tech': 'Нетипичный технический вопрос уходит сильной модели.',
      'rt.faq': 'Частый простой вопрос уходит дешёвой быстрой модели.',
      'rt.done': 'Счётчики показаны на один запрос: два вызова. Выигрыш не в цене, а в том, что каждую ветку можно улучшать отдельно.',

      // parallelization
      'parallel.ess': 'Sectioning: независимые части идут одновременно. Voting: одна задача решается несколько раз, итог задаёт порог голосов.',
      'parallel.when': 'Части независимы и важна скорость, или нужна уверенность за счёт нескольких независимых взглядов.',
      'parallel.cc': '<b>Sectioning</b>: субагенты на независимые аспекты, <code>/batch</code>. <b>Voting</b>: teammates с одной задачей и разными линзами, <code>/deep-research</code>.',
      'k.mode': 'Вариант', 'k.mode.sectioning': 'sectioning', 'k.mode.voting': 'voting',
      'k.thr': 'Порог', 'k.thr.2': '2 из 3', 'k.thr.3': '3 из 3',
      'pl.in': 'вход', 'pl.split': 'split', 'pl.copies': 'копии', 'pl.agg': 'собрать', 'pl.vote': 'порог', 'pl.out': 'итог',
      'pl.answer': 'ответ', 'pl.screen': 'скрининг', 'pl.p': 'промпт {i}',
      'pl.sec1': '<b>Sectioning.</b> Код отправляет запрос в два независимых вызова.',
      'pl.sec2': 'Один вызов отвечает клиенту, второй в это же время проверяет запрос на недопустимое. Роли не смешиваются в одном промпте.',
      'pl.sec3': 'Код собирает: скрининг чистый, ответ уходит клиенту. Два вызова, а задержка как у одного.',
      'pl.clean': 'чисто',
      'pl.vot1': '<b>Voting.</b> Вопрос «есть ли в коде уязвимость?» уходит трём разным промптам одновременно.',
      'pl.vot2': 'Голоса: да, да, нет.',
      'pl.vot3pass': 'Порог 2 из 3 пройден: находка подтверждена.',
      'pl.vot3fail': 'Порог 3 из 3 не пройден: голоса разошлись, находка не публикуется.',
      'pl.yes': 'да', 'pl.no': 'нет', 'pl.found': 'есть', 'pl.rejected': 'нет',
      'pl.done': 'Parallelization платит числом вызовов, а не задержкой: «шагов подряд» всего один.',

      // orchestrator-workers
      'orch.ess': 'Оркестратор сам решает, на какие подзадачи резать работу и сколько нужно исполнителей, а потом синтезирует результат.',
      'orch.when': 'Состав подзадач нельзя предсказать заранее: он зависит от входа.',
      'orch.cc': 'Главная сессия + субагенты, лид + teammates. В масштабе — dynamic workflows: план записан в скрипте.',
      'k.task': 'Задача', 'k.task.bug': '«поправь баг в оплате»', 'k.task.refactor': '«переименуй API по всему репо»',
      'or.in': 'задача', 'or.o': 'оркестратор', 'or.s': 'синтез', 'or.out': 'итог', 'or.sub': { one: '{n} подзадача', few: '{n} подзадачи', many: '{n} подзадач', other: '{n} подзадачи' },
      'or.bug': 'Задача «поправь баг в оплате». Оркестратор (LLM) читает её и решает, что хватит двух исполнителей.',
      'or.refactor': 'Задача «переименуй API по всему репо». В этот раз оркестратор решает, что нужно четыре исполнителя.',
      'or.work': 'Исполнители работают параллельно, каждый получает только свою подзадачу.',
      'or.synth': 'Результаты возвращаются оркестратору, он собирает ответ.',
      'or.done': 'Отличие от parallelization: число и состав подзадач выбирает модель, а не код.',

      // evaluator-optimizer
      'evalopt.ess': 'Один вызов генерирует, другой оценивает по явным критериям и возвращает замечания. Цикл идёт до принятия.',
      'evalopt.when': 'Есть явные критерии оценки, и итерации дают измеримое улучшение.',
      'evalopt.cc': '<code>/goal</code> с оценщиком, plan approval у лида, хук <code>TaskCompleted</code> с exit code 2, review-субагент.',
      'k.crit': 'Критерии', 'k.crit.clear': 'явные', 'k.crit.vague': 'размытые',
      'k.limit': 'Лимит раундов', 'k.limit.3': '3', 'k.limit.5': '5',
      'eo.in': 'задача', 'eo.gen': 'генератор', 'eo.ev': 'оценщик', 'eo.out': 'принято', 'eo.stop': 'лимит',
      'eo.r1': 'Генератор пишет черновик, оценщик сверяет его с критериями.',
      'eo.rn': 'Раунд {i}: генератор правит по замечаниям.',
      'eo.n3': '3 замечания', 'eo.n1': '1 замечание', 'eo.nv': 'новое замечание',
      'eo.ok': 'Критерии выполнены: результат принят.',
      'eo.limit': 'Лимит раундов исчерпан, а результат так и не принят: без явных критериев оценщику всегда есть что сказать.',
      'eo.doneOk': 'С явными критериями цикл сходится. Каждый раунд — два вызова подряд.',
      'eo.doneLimit': 'Без явных критериев цикл не сходится. Спасает только лимит раундов, а дальше нужен человек.',

      // agent
      'agent.ess': 'Модель сама выбирает следующий шаг по обратной связи от среды. Человек появляется в контрольных точках, работа идёт до условия остановки.',
      'agent.when': 'Открытые задачи, где число шагов нельзя предсказать, а среде и решениям модели можно доверять.',
      'agent.cc': 'Сам Claude Code; <code>/goal</code> с лимитом ходов; <code>/loop</code>; облачные задачи <code>/schedule</code>.',
      'k.turns': 'Лимит ходов', 'k.turns.3': '3', 'k.turns.8': '8',
      'k.check': 'Контрольная точка', 'k.check.on': 'есть', 'k.check.off': 'нет',
      'ag.hum': 'человек', 'ag.ag': 'агент', 'ag.env': 'среда', 'ag.envSub': 'файлы, тесты, shell',
      'ag.task': 'задача', 'ag.turn': 'ход {i}',
      'ag.a1': 'читает код', 'ag.o1': 'код', 'ag.a2': 'запускает тесты', 'ag.o2': '2 падают', 'ag.a3': 'правит', 'ag.o3': 'diff', 'ag.a4': 'тесты', 'ag.o4': 'зелёные',
      'ag.s1': 'Человек ставит задачу: «почини падающие тесты».',
      'ag.s2': 'Цикл: действие → наблюдение → следующее действие. Шаги выбирает модель, а не код.',
      'ag.check': 'Контрольная точка: агент показывает план правки человеку.',
      'ag.plan': 'план?', 'ag.ok': 'ок',
      'ag.cont': 'Продолжает до условия остановки: тесты зелёные или лимит ходов.',
      'ag.green': 'Тесты зелёные: условие остановки выполнено, агент отдаёт работу.',
      'ag.limit': 'Лимит в {n} хода исчерпан раньше, чем тесты позеленели. Агент останавливается и отдаёт то, что успел.',
      'ag.ready': 'готово', 'ag.partial': 'не успел', 'ag.stopOk': 'стоп ✓', 'ag.stopLimit': 'лимит',
      'ag.done': 'Агент тратит по вызову на ход, и число ходов заранее неизвестно. Лимит ходов и контрольные точки держат это в рамках.',

      // composition
      'compose.ess': 'Паттерны — заготовки, а не предписание. Они вкладываются друг в друга, а успех решает измерение качества, а не схема.',
      'compose.when': 'Когда одного паттерна мало: простые и сложные случаи идут разными путями, а у каждого воркера своя проверка.',
      'compose.cc': 'Композицию можно записать одним скриптом dynamic workflow: фан-аут, проверка каждой находки, цикл с условием остановки.',
      'k.case': 'Кейс', 'k.case.simple': 'простой', 'k.case.complex': 'сложный',
      'cp.in': 'запрос', 'cp.router': 'роутер', 'cp.gate': 'gate', 'cp.o': 'оркестратор', 'cp.s': 'синтез', 'cp.out': 'ответ', 'cp.chain': 'prompt chaining', 'cp.ow': 'orchestrator–workers + evaluator',
      'cp.simple1': 'Роутер видит простой кейс и отправляет его в цепочку.',
      'cp.simple2': 'Цепочка с gate между шагами: код проверяет промежуточный результат.',
      'cp.simple3': 'Простой кейс обошёлся тремя вызовами. Оркестратор не понадобился.',
      'cp.complex1': 'Роутер видит сложный кейс и отдаёт его оркестратору.',
      'cp.complex2': 'Оркестратор поднимает двух воркеров.',
      'cp.complex3': 'У каждого воркера свой evaluator: цикл идёт до «принято».',
      'cp.complex4': 'В синтез попадает только принятое. Оркестратор собирает ответ.',
      'cp.note': 'замечание',
      'cp.done': 'Один и тот же вход может пройти по дешёвому или по дорогому пути. Решает измерение качества, а не красота схемы.',

      // guess-the-pattern tasks: examples from chapter 2 (Building Effective Agents)
      'task.0.q': 'Сгенерировать маркетинговый текст, потом перевести его на другой язык.',
      'task.0.why': 'Шаги известны заранее и идут друг за другом: выход первого вызова — вход второго.',
      'task.1.q': 'В поддержку идут общие вопросы, возвраты и техпроблемы. Один промпт под всё работает плохо: улучшишь одно — испортишь другое.',
      'task.1.why': 'Классификатор относит запрос к категории, дальше работает ветка, настроенная только под неё.',
      'task.2.q': 'Один вызов отвечает клиенту, а второй в это же время проверяет запрос на недопустимое содержимое.',
      'task.2.why': 'Sectioning: независимые роли идут одновременно и не смешиваются в одном промпте. Задержка как у одного вызова.',
      'task.3.q': 'Правка в коде, где число файлов и характер изменений в каждом зависят от самой задачи.',
      'task.3.why': 'Подзадачи нельзя задать заранее: их состав и число выбирает оркестратор по конкретному входу.',
      'task.4.q': 'Литературный перевод: с первого раза теряются нюансы, а их можно поймать отдельной проверкой и вернуть на доработку.',
      'task.4.why': 'Есть явные критерии, и итерации дают измеримое улучшение: генератор правит, оценщик проверяет.',
      'task.5.q': 'Написать план документа, проверить его по критериям и только потом писать документ.',
      'task.5.why': 'Фиксированные шаги, а между ними gate в коде: если план не прошёл, документ не пишется.',
      'task.6.q': 'Код нужно проверить на уязвимости несколькими разными промптами и решить по порогу голосов.',
      'task.6.why': 'Voting: одна задача решается несколько раз, итог задаёт порог голосов.',
      'task.7.q': 'Частые простые вопросы хочется отдавать дешёвой быстрой модели, а нетипичные — сильной.',
      'task.7.why': 'Это routing по модели: классификатор решает, какой модели достанется запрос.',
      'task.8.q': 'Открытая задача: починить падающие тесты. Сколько понадобится шагов, заранее неизвестно, зато тесты дают обратную связь на каждом шаге.',
      'task.8.why': 'Путь не задан: модель сама выбирает следующий шаг по обратной связи от среды и решает, когда остановиться.',
    },
    en: {
      title: 'Pattern player',
      blurb: 'Five workflow patterns, an autonomous agent and their composition. Change the conditions and see what a run costs.',
      desc: 'Five patterns from “Building Effective Agents,” an autonomous agent and composition. Change the conditions below the diagram: they decide the outcome of the run, the number of LLM calls and the latency.',
      'tab.chaining': 'Prompt chaining', 'tab.routing': 'Routing', 'tab.parallel': 'Parallelization', 'tab.orch': 'Orchestrator–workers',
      'tab.evalopt': 'Evaluator–optimizer', 'tab.agent': 'Agent', 'tab.compose': 'Composition',
      'cnt.llm': 'LLM calls', 'cnt.llmHint': 'price: how many times the model was called',
      'cnt.seq': 'steps in a row', 'cnt.seqHint': 'latency: calls that can’t run at the same time',
      when: 'When', inCC: 'In Claude Code', knobs: 'Conditions',
      guess: 'Guess the pattern', guessOff: 'Close',
      'g.kicker': 'Task {i} of {n}', 'g.right': 'Correct: {name}.', 'g.wrong': 'No. This is {name}.',
      'g.watch': 'Watch the run →', 'g.next': 'Next task', 'g.again': 'Start over', 'g.score': '{ok} of {n} correct',
      'g.done': 'All tasks done: {ok} of {n} correct.',

      // chaining
      'chaining.ess': 'The task is cut into fixed steps. Each call works on the output of the previous one, with a programmatic gate between steps.',
      'chaining.when': 'The steps are known in advance, and accuracy matters more than latency.',
      'chaining.cc': 'Plan mode (plan → approval → execution), a skill with a fixed sequence of steps, hooks as programmatic gates.',
      'k.gate': 'Gate', 'k.gate.pass': 'plan passes', 'k.gate.fail': 'plan fails',
      'ch.in': 'input', 'ch.l1': 'LLM: plan', 'ch.gate': 'code check', 'ch.l2': 'LLM: document', 'ch.l3': 'LLM: translate', 'ch.out': 'output', 'ch.stop': 'stop',
      'ch.s1': 'Step 1: the LLM writes a plan for the document.',
      'ch.s2ok': 'The gate is ordinary code: it checks the plan against criteria. Passed.',
      'ch.s3ok': 'On down the chain: the LLM writes the document from the plan.',
      'ch.s4ok': 'The LLM translates the document. Three calls strictly one after another: more accurate, but slower.',
      'ch.s2fail': 'The gate checks the plan against criteria. Failed.',
      'ch.s3fail': 'The chain stopped at the gate. The next two calls weren’t spent, and the error didn’t travel any further.',
      'ch.doneOk': 'Chaining pays in latency: each call waits for the previous one. In return, each one solves a simpler task.',
      'ch.doneFail': 'A gate between steps stops the chain before the error reaches the end.',

      // routing
      'routing.ess': 'A classifier looks at the input and sends it to a branch tuned only for that category: its own prompt or its own model.',
      'routing.when': 'There are distinct categories that are better handled separately, and classification is accurate enough.',
      'routing.cc': 'Picking a subagent by <code>description</code>, picking the model and effort, advisor tool: a cheap model drives the work and consults a strong one.',
      'k.req': 'Request', 'k.req.all': 'all three in turn', 'k.req.refund': '“refund me”', 'k.req.tech': '“API returns 500”', 'k.req.faq': '“opening hours?”',
      'rt.in': 'request', 'rt.router': 'LLM router', 'rt.a': 'refunds', 'rt.aSub': 'own prompt', 'rt.b': 'tech support', 'rt.bSub': 'strong model',
      'rt.c': 'FAQ', 'rt.cSub': 'cheap model', 'rt.out': 'answer',
      'rt.q.refund': 'refund me', 'rt.q.tech': 'API returns 500', 'rt.q.faq': 'opening hours?',
      'rt.classify': 'Request “{q}”: the router assigns it to a category.',
      'rt.refund': 'Refunds branch: its prompt is tuned only for refunds and doesn’t spoil answers to everything else.',
      'rt.tech': 'An unusual technical question goes to the strong model.',
      'rt.faq': 'A common simple question goes to a cheap, fast model.',
      'rt.done': 'The counters show a single request: two calls. The gain isn’t in price but in being able to improve each branch separately.',

      // parallelization
      'parallel.ess': 'Sectioning: independent parts run at the same time. Voting: one task is solved several times, and a vote threshold sets the outcome.',
      'parallel.when': 'The parts are independent and speed matters, or you need confidence from several independent views.',
      'parallel.cc': '<b>Sectioning</b>: subagents on independent aspects, <code>/batch</code>. <b>Voting</b>: teammates with one task and different lenses, <code>/deep-research</code>.',
      'k.mode': 'Variant', 'k.mode.sectioning': 'sectioning', 'k.mode.voting': 'voting',
      'k.thr': 'Threshold', 'k.thr.2': '2 of 3', 'k.thr.3': '3 of 3',
      'pl.in': 'input', 'pl.split': 'split', 'pl.copies': 'copies', 'pl.agg': 'merge', 'pl.vote': 'threshold', 'pl.out': 'result',
      'pl.answer': 'answer', 'pl.screen': 'screening', 'pl.p': 'prompt {i}',
      'pl.sec1': '<b>Sectioning.</b> Code sends the request to two independent calls.',
      'pl.sec2': 'One call answers the customer while the other screens the request for disallowed content at the same time. The roles don’t mix in one prompt.',
      'pl.sec3': 'Code merges: the screening is clean, the answer goes to the customer. Two calls, but the latency of one.',
      'pl.clean': 'clean',
      'pl.vot1': '<b>Voting.</b> The question “is there a vulnerability in the code?” goes to three different prompts at once.',
      'pl.vot2': 'Votes: yes, yes, no.',
      'pl.vot3pass': 'The 2 of 3 threshold is met: the finding is confirmed.',
      'pl.vot3fail': 'The 3 of 3 threshold isn’t met: the votes split, and the finding isn’t published.',
      'pl.yes': 'yes', 'pl.no': 'no', 'pl.found': 'found', 'pl.rejected': 'none',
      'pl.done': 'Parallelization pays in calls, not in latency: “steps in a row” stays at one.',

      // orchestrator-workers
      'orch.ess': 'The orchestrator itself decides how to cut the work into subtasks and how many workers it needs, then synthesizes the result.',
      'orch.when': 'The set of subtasks can’t be predicted in advance: it depends on the input.',
      'orch.cc': 'Main session + subagents, lead + teammates. At scale, dynamic workflows: the plan is written in a script.',
      'k.task': 'Task', 'k.task.bug': '“fix the payment bug”', 'k.task.refactor': '“rename the API across the repo”',
      'or.in': 'task', 'or.o': 'orchestrator', 'or.s': 'synthesis', 'or.out': 'result', 'or.sub': { one: '{n} subtask', other: '{n} subtasks' },
      'or.bug': 'Task: “fix the payment bug.” The orchestrator (an LLM) reads it and decides two workers are enough.',
      'or.refactor': 'Task: “rename the API across the repo.” This time the orchestrator decides it needs four workers.',
      'or.work': 'The workers run in parallel, and each gets only its own subtask.',
      'or.synth': 'The results go back to the orchestrator, and it assembles the answer.',
      'or.done': 'The difference from parallelization: the model picks the number and makeup of subtasks, not code.',

      // evaluator-optimizer
      'evalopt.ess': 'One call generates, another evaluates the result against explicit criteria and returns notes. The loop runs until the result is accepted.',
      'evalopt.when': 'There are explicit evaluation criteria, and iterations bring measurable improvement.',
      'evalopt.cc': '<code>/goal</code> with an evaluator, plan approval by the lead, the <code>TaskCompleted</code> hook with exit code 2, a review subagent.',
      'k.crit': 'Criteria', 'k.crit.clear': 'explicit', 'k.crit.vague': 'vague',
      'k.limit': 'Round limit', 'k.limit.3': '3', 'k.limit.5': '5',
      'eo.in': 'task', 'eo.gen': 'generator', 'eo.ev': 'evaluator', 'eo.out': 'accepted', 'eo.stop': 'limit',
      'eo.r1': 'The generator writes a draft, and the evaluator checks it against the criteria.',
      'eo.rn': 'Round {i}: the generator revises based on the notes.',
      'eo.n3': '3 notes', 'eo.n1': '1 note', 'eo.nv': 'new note',
      'eo.ok': 'Criteria met: the result is accepted.',
      'eo.limit': 'The round limit ran out and the result was never accepted: without explicit criteria, the evaluator always has something to say.',
      'eo.doneOk': 'With explicit criteria the loop converges. Each round is two calls in a row.',
      'eo.doneLimit': 'Without explicit criteria the loop doesn’t converge. Only the round limit saves it, and after that a human is needed.',

      // agent
      'agent.ess': 'The model itself picks the next step based on feedback from the environment. A human steps in at checkpoints, and the work runs until a stop condition.',
      'agent.when': 'Open-ended tasks where the number of steps can’t be predicted, and both the environment and the model’s decisions can be trusted.',
      'agent.cc': 'Claude Code itself; <code>/goal</code> with a turn limit; <code>/loop</code>; <code>/schedule</code> cloud tasks.',
      'k.turns': 'Turn limit', 'k.turns.3': '3', 'k.turns.8': '8',
      'k.check': 'Checkpoint', 'k.check.on': 'on', 'k.check.off': 'off',
      'ag.hum': 'human', 'ag.ag': 'agent', 'ag.env': 'environment', 'ag.envSub': 'files, tests, shell',
      'ag.task': 'task', 'ag.turn': 'turn {i}',
      'ag.a1': 'reads code', 'ag.o1': 'code', 'ag.a2': 'runs tests', 'ag.o2': '2 fail', 'ag.a3': 'edits', 'ag.o3': 'diff', 'ag.a4': 'tests', 'ag.o4': 'green',
      'ag.s1': 'A human sets the task: “fix the failing tests.”',
      'ag.s2': 'The loop: action → observation → next action. The model picks the steps, not code.',
      'ag.check': 'Checkpoint: the agent shows the human its edit plan.',
      'ag.plan': 'plan?', 'ag.ok': 'ok',
      'ag.cont': 'It keeps going until a stop condition: the tests are green or the turn limit is hit.',
      'ag.green': 'The tests are green: the stop condition is met, and the agent hands over the work.',
      'ag.limit': 'The {n}-turn limit ran out before the tests went green. The agent stops and hands over what it got done.',
      'ag.ready': 'done', 'ag.partial': 'partial', 'ag.stopOk': 'stop ✓', 'ag.stopLimit': 'limit',
      'ag.done': 'The agent spends a call per turn, and the number of turns isn’t known in advance. The turn limit and checkpoints keep this in check.',

      // composition
      'compose.ess': 'Patterns are building blocks, not prescriptions. They nest inside each other, and success is decided by measuring quality, not by the diagram.',
      'compose.when': 'When one pattern isn’t enough: simple and complex cases take different paths, and each worker has its own check.',
      'compose.cc': 'A composition can be written as a single dynamic workflow script: fan-out, a check on every finding, a loop with a stop condition.',
      'k.case': 'Case', 'k.case.simple': 'simple', 'k.case.complex': 'complex',
      'cp.in': 'request', 'cp.router': 'router', 'cp.gate': 'gate', 'cp.o': 'orchestrator', 'cp.s': 'synthesis', 'cp.out': 'answer', 'cp.chain': 'prompt chaining', 'cp.ow': 'orchestrator–workers + evaluator',
      'cp.simple1': 'The router sees a simple case and sends it to the chain.',
      'cp.simple2': 'A chain with a gate between steps: code checks the intermediate result.',
      'cp.simple3': 'The simple case took three calls. No orchestrator needed.',
      'cp.complex1': 'The router sees a complex case and hands it to the orchestrator.',
      'cp.complex2': 'The orchestrator spins up two workers.',
      'cp.complex3': 'Each worker has its own evaluator: the loop runs until “accepted.”',
      'cp.complex4': 'Only accepted work goes into synthesis. The orchestrator assembles the answer.',
      'cp.note': 'note',
      'cp.done': 'The same input can take a cheap path or an expensive one. Measuring quality decides, not how pretty the diagram is.',

      // guess-the-pattern tasks: examples from chapter 2 (Building Effective Agents)
      'task.0.q': 'Generate marketing copy, then translate it into another language.',
      'task.0.why': 'The steps are known in advance and go one after another: the output of the first call is the input of the second.',
      'task.1.q': 'Support gets general questions, refunds and technical problems. One prompt for everything works poorly: improve one thing and you break another.',
      'task.1.why': 'A classifier assigns the request to a category, then a branch tuned only for that category takes over.',
      'task.2.q': 'One call answers the customer while a second one screens the request for disallowed content at the same time.',
      'task.2.why': 'Sectioning: independent roles run at the same time and don’t mix in one prompt. The latency of a single call.',
      'task.3.q': 'A code change where the number of files and the nature of the changes in each depend on the task itself.',
      'task.3.why': 'The subtasks can’t be set in advance: the orchestrator picks their makeup and number from the specific input.',
      'task.4.q': 'Literary translation: nuances get lost on the first pass, but a separate check can catch them and send the text back for rework.',
      'task.4.why': 'There are explicit criteria, and iterations bring measurable improvement: the generator revises, the evaluator checks.',
      'task.5.q': 'Write a plan for a document, check it against criteria, and only then write the document.',
      'task.5.why': 'Fixed steps with a gate in code between them: if the plan fails, the document isn’t written.',
      'task.6.q': 'The code needs to be checked for vulnerabilities by several different prompts, with the decision made by a vote threshold.',
      'task.6.why': 'Voting: one task is solved several times, and a vote threshold sets the outcome.',
      'task.7.q': 'You want common simple questions to go to a cheap, fast model and unusual ones to a strong model.',
      'task.7.why': 'This is routing by model: the classifier decides which model gets the request.',
      'task.8.q': 'An open-ended task: fix the failing tests. How many steps it will take isn’t known in advance, but the tests give feedback at every step.',
      'task.8.why': 'The path isn’t set: the model itself picks the next step based on feedback from the environment and decides when to stop.',
    },
    cs: {
      title: 'Přehrávač patternů',
      blurb: 'Pět patternů workflow, autonomní agent a jejich kompozice. Měň podmínky a sleduj, kolik běh stojí.',
      desc: 'Pět patternů z „Building Effective Agents“, autonomní agent a kompozice. Měň podmínky pod schématem: závisí na nich výsledek běhu, počet volání LLM a latence.',
      'tab.chaining': 'Prompt chaining', 'tab.routing': 'Routing', 'tab.parallel': 'Parallelization', 'tab.orch': 'Orchestrator–workers',
      'tab.evalopt': 'Evaluator–optimizer', 'tab.agent': 'Agent', 'tab.compose': 'Kompozice',
      'cnt.llm': 'volání LLM', 'cnt.llmHint': 'cena: kolikrát se volal model',
      'cnt.seq': 'kroků za sebou', 'cnt.seqHint': 'latence: volání, která nejde spustit současně',
      when: 'Kdy', inCC: 'V Claude Code', knobs: 'Podmínky',
      guess: 'Uhodni pattern', guessOff: 'Zavřít',
      'g.kicker': 'Úkol {i} z {n}', 'g.right': 'Správně: {name}.', 'g.wrong': 'Ne. Tohle je {name}.',
      'g.watch': 'Sledovat běh →', 'g.next': 'Další úkol', 'g.again': 'Projít znovu', 'g.score': 'správně {ok} z {n}',
      'g.done': 'Všechny úkoly hotové: správně {ok} z {n}.',

      // chaining
      'chaining.ess': 'Úkol se rozřeže na pevné kroky. Každé volání pracuje s výstupem předchozího, mezi kroky stojí programový gate.',
      'chaining.when': 'Kroky jsou známé předem a přesnost je důležitější než latence.',
      'chaining.cc': 'Plan mode (plán → schválení → provedení), skill s pevným pořadím kroků, hooky jako programové gaty.',
      'k.gate': 'Gate', 'k.gate.pass': 'plán projde', 'k.gate.fail': 'plán neprojde',
      'ch.in': 'vstup', 'ch.l1': 'LLM: plán', 'ch.gate': 'kontrola kódem', 'ch.l2': 'LLM: dokument', 'ch.l3': 'LLM: překlad', 'ch.out': 'výstup', 'ch.stop': 'stop',
      'ch.s1': 'Krok 1: LLM napíše plán dokumentu.',
      'ch.s2ok': 'Gate je obyčejný kód: porovná plán s kritérii. Prošlo.',
      'ch.s3ok': 'Dál po řetězci: LLM napíše dokument podle plánu.',
      'ch.s4ok': 'LLM přeloží dokument. Tři volání přísně jedno po druhém: přesnější, ale pomalejší.',
      'ch.s2fail': 'Gate porovná plán s kritérii. Neprošlo.',
      'ch.s3fail': 'Řetězec se zastavil na gatu. Další dvě volání se neutratila a chyba se nedostala dál.',
      'ch.doneOk': 'Chaining platí latencí: každé volání čeká na předchozí. Zato každé řeší jednodušší úkol.',
      'ch.doneFail': 'Gate mezi kroky zastaví řetězec dřív, než chyba dojde až na konec.',

      // routing
      'routing.ess': 'Klasifikátor se podívá na vstup a pošle ho do větve vyladěné jen pro tuto kategorii: vlastní prompt nebo vlastní model.',
      'routing.when': 'Existují rozlišitelné kategorie, které je lepší zpracovat zvlášť, a klasifikace je dostatečně přesná.',
      'routing.cc': 'Výběr subagenta podle <code>description</code>, výběr modelu a effortu, advisor tool: levný model vede práci a radí se se silným.',
      'k.req': 'Dotaz', 'k.req.all': 'všechny tři postupně', 'k.req.refund': '„vraťte peníze“', 'k.req.tech': '„API vrací 500“', 'k.req.faq': '„otevírací doba?“',
      'rt.in': 'dotaz', 'rt.router': 'LLM router', 'rt.a': 'vrácení peněz', 'rt.aSub': 'vlastní prompt', 'rt.b': 'tech. podpora', 'rt.bSub': 'silný model',
      'rt.c': 'časté dotazy', 'rt.cSub': 'levný model', 'rt.out': 'odpověď',
      'rt.q.refund': 'vraťte peníze', 'rt.q.tech': 'API vrací 500', 'rt.q.faq': 'otevírací doba?',
      'rt.classify': 'Dotaz „{q}“: router ho zařadí do kategorie.',
      'rt.refund': 'Větev pro vrácení peněz: její prompt je vyladěný jen na vratky a nekazí odpovědi na nic jiného.',
      'rt.tech': 'Netypický technický dotaz jde silnému modelu.',
      'rt.faq': 'Častý jednoduchý dotaz jde levnému rychlému modelu.',
      'rt.done': 'Počítadla ukazují jeden dotaz: dvě volání. Výhoda není v ceně, ale v tom, že každou větev jde vylepšovat zvlášť.',

      // parallelization
      'parallel.ess': 'Sectioning: nezávislé části běží současně. Voting: jeden úkol se řeší několikrát a výsledek určí práh hlasů.',
      'parallel.when': 'Části jsou nezávislé a záleží na rychlosti, nebo je potřeba jistota díky několika nezávislým pohledům.',
      'parallel.cc': '<b>Sectioning</b>: subagenti na nezávislé aspekty, <code>/batch</code>. <b>Voting</b>: teammates s jedním úkolem a různými optikami, <code>/deep-research</code>.',
      'k.mode': 'Varianta', 'k.mode.sectioning': 'sectioning', 'k.mode.voting': 'voting',
      'k.thr': 'Práh', 'k.thr.2': '2 ze 3', 'k.thr.3': '3 ze 3',
      'pl.in': 'vstup', 'pl.split': 'split', 'pl.copies': 'kopie', 'pl.agg': 'sloučit', 'pl.vote': 'práh', 'pl.out': 'výsledek',
      'pl.answer': 'odpověď', 'pl.screen': 'screening', 'pl.p': 'prompt {i}',
      'pl.sec1': '<b>Sectioning.</b> Kód pošle dotaz do dvou nezávislých volání.',
      'pl.sec2': 'Jedno volání odpovídá zákazníkovi, druhé zároveň kontroluje dotaz na nepřípustný obsah. Role se v jednom promptu nemíchají.',
      'pl.sec3': 'Kód sloučí výsledky: screening je čistý, odpověď jde zákazníkovi. Dvě volání, ale latence jako u jednoho.',
      'pl.clean': 'čisté',
      'pl.vot1': '<b>Voting.</b> Otázka „je v kódu zranitelnost?“ jde současně třem různým promptům.',
      'pl.vot2': 'Hlasy: ano, ano, ne.',
      'pl.vot3pass': 'Práh 2 ze 3 je splněný: nález je potvrzený.',
      'pl.vot3fail': 'Práh 3 ze 3 není splněný: hlasy se rozešly, nález se nepublikuje.',
      'pl.yes': 'ano', 'pl.no': 'ne', 'pl.found': 'ano', 'pl.rejected': 'ne',
      'pl.done': 'Parallelization platí počtem volání, ne latencí: „kroků za sebou“ je jen jeden.',

      // orchestrator-workers
      'orch.ess': 'Orchestrator sám rozhodne, na jaké podúkoly práci rozřezat a kolik workerů je potřeba, a pak výsledek syntetizuje.',
      'orch.when': 'Složení podúkolů nejde předem předpovědět: závisí na vstupu.',
      'orch.cc': 'Main session + subagenti, lead + teammates. Ve velkém měřítku dynamic workflows: plán je zapsaný ve skriptu.',
      'k.task': 'Úkol', 'k.task.bug': '„oprav bug v platbách“', 'k.task.refactor': '„přejmenuj API v celém repu“',
      'or.in': 'úkol', 'or.o': 'orchestrator', 'or.s': 'syntéza', 'or.out': 'výsledek', 'or.sub': { one: '{n} podúkol', few: '{n} podúkoly', many: '{n} podúkolu', other: '{n} podúkolů' },
      'or.bug': 'Úkol „oprav bug v platbách“. Orchestrator (LLM) ho přečte a rozhodne, že stačí dva workeři.',
      'or.refactor': 'Úkol „přejmenuj API v celém repu“. Tentokrát orchestrator rozhodne, že jsou potřeba čtyři workeři.',
      'or.work': 'Workeři pracují paralelně, každý dostane jen svůj podúkol.',
      'or.synth': 'Výsledky se vrátí orchestratoru a ten složí odpověď.',
      'or.done': 'Rozdíl oproti parallelization: počet a složení podúkolů volí model, ne kód.',

      // evaluator-optimizer
      'evalopt.ess': 'Jedno volání generuje, druhé hodnotí podle explicitních kritérií a vrací připomínky. Smyčka běží, dokud výsledek není přijatý.',
      'evalopt.when': 'Existují explicitní kritéria hodnocení a iterace přinášejí měřitelné zlepšení.',
      'evalopt.cc': '<code>/goal</code> s evaluatorem, plan approval u leada, hook <code>TaskCompleted</code> s exit code 2, review subagent.',
      'k.crit': 'Kritéria', 'k.crit.clear': 'explicitní', 'k.crit.vague': 'vágní',
      'k.limit': 'Limit roundů', 'k.limit.3': '3', 'k.limit.5': '5',
      'eo.in': 'úkol', 'eo.gen': 'generátor', 'eo.ev': 'evaluator', 'eo.out': 'přijato', 'eo.stop': 'limit',
      'eo.r1': 'Generátor napíše koncept, evaluator ho porovná s kritérii.',
      'eo.rn': 'Round {i}: generátor opravuje podle připomínek.',
      'eo.n3': '3 připomínky', 'eo.n1': '1 připomínka', 'eo.nv': 'nová připomínka',
      'eo.ok': 'Kritéria jsou splněná: výsledek je přijatý.',
      'eo.limit': 'Limit roundů se vyčerpal a výsledek pořád není přijatý: bez explicitních kritérií má evaluator vždycky co říct.',
      'eo.doneOk': 'S explicitními kritérii smyčka konverguje. Každý round jsou dvě volání za sebou.',
      'eo.doneLimit': 'Bez explicitních kritérií smyčka nekonverguje. Zachrání ji jen limit roundů a dál je potřeba člověk.',

      // agent
      'agent.ess': 'Model sám volí další krok podle zpětné vazby z prostředí. Člověk vstupuje v kontrolních bodech, práce běží až do podmínky zastavení.',
      'agent.when': 'Otevřené úkoly, kde nejde předpovědět počet kroků a kde se dá věřit prostředí i rozhodnutím modelu.',
      'agent.cc': 'Samotný Claude Code; <code>/goal</code> s limitem turnů; <code>/loop</code>; cloudové úlohy <code>/schedule</code>.',
      'k.turns': 'Limit turnů', 'k.turns.3': '3', 'k.turns.8': '8',
      'k.check': 'Kontrolní bod', 'k.check.on': 'ano', 'k.check.off': 'ne',
      'ag.hum': 'člověk', 'ag.ag': 'agent', 'ag.env': 'prostředí', 'ag.envSub': 'soubory, testy, shell',
      'ag.task': 'úkol', 'ag.turn': 'turn {i}',
      'ag.a1': 'čte kód', 'ag.o1': 'kód', 'ag.a2': 'spouští testy', 'ag.o2': '2 padají', 'ag.a3': 'upravuje', 'ag.o3': 'diff', 'ag.a4': 'testy', 'ag.o4': 'zelené',
      'ag.s1': 'Člověk zadá úkol: „oprav padající testy“.',
      'ag.s2': 'Smyčka: akce → pozorování → další akce. Kroky volí model, ne kód.',
      'ag.check': 'Kontrolní bod: agent ukáže člověku plán úpravy.',
      'ag.plan': 'plán?', 'ag.ok': 'ok',
      'ag.cont': 'Pokračuje až do podmínky zastavení: testy jsou zelené, nebo došel limit turnů.',
      'ag.green': 'Testy jsou zelené: podmínka zastavení je splněná a agent odevzdá práci.',
      'ag.limit': 'Limit {n} turnů se vyčerpal dřív, než testy zezelenaly. Agent se zastaví a odevzdá, co stihl.',
      'ag.ready': 'hotovo', 'ag.partial': 'nestihl', 'ag.stopOk': 'stop ✓', 'ag.stopLimit': 'limit',
      'ag.done': 'Agent utratí jedno volání za turn a počet turnů není předem známý. Limit turnů a kontrolní body to drží v mezích.',

      // composition
      'compose.ess': 'Patterny jsou polotovary, ne předpis. Vnořují se do sebe a o úspěchu rozhoduje měření kvality, ne schéma.',
      'compose.when': 'Když jeden pattern nestačí: jednoduché a složité případy jdou různými cestami a každý worker má vlastní kontrolu.',
      'compose.cc': 'Kompozici jde zapsat jedním skriptem dynamic workflow: fan-out, kontrola každého nálezu, smyčka s podmínkou zastavení.',
      'k.case': 'Případ', 'k.case.simple': 'jednoduchý', 'k.case.complex': 'složitý',
      'cp.in': 'dotaz', 'cp.router': 'router', 'cp.gate': 'gate', 'cp.o': 'orchestrator', 'cp.s': 'syntéza', 'cp.out': 'odpověď', 'cp.chain': 'prompt chaining', 'cp.ow': 'orchestrator–workers + evaluator',
      'cp.simple1': 'Router vidí jednoduchý případ a pošle ho do řetězce.',
      'cp.simple2': 'Řetězec s gatem mezi kroky: kód kontroluje mezivýsledek.',
      'cp.simple3': 'Jednoduchý případ vyšel na tři volání. Orchestrator nebyl potřeba.',
      'cp.complex1': 'Router vidí složitý případ a předá ho orchestratoru.',
      'cp.complex2': 'Orchestrator spustí dva workery.',
      'cp.complex3': 'Každý worker má vlastní evaluator: smyčka běží až do „přijato“.',
      'cp.complex4': 'Do syntézy se dostane jen přijatá práce. Orchestrator složí odpověď.',
      'cp.note': 'připomínka',
      'cp.done': 'Stejný vstup může projít levnou i drahou cestou. Rozhoduje měření kvality, ne krása schématu.',

      // guess-the-pattern tasks: examples from chapter 2 (Building Effective Agents)
      'task.0.q': 'Vygenerovat marketingový text a pak ho přeložit do jiného jazyka.',
      'task.0.why': 'Kroky jsou známé předem a jdou za sebou: výstup prvního volání je vstupem druhého.',
      'task.1.q': 'Na podporu chodí obecné dotazy, žádosti o vrácení peněz a technické problémy. Jeden prompt na všechno funguje špatně: vylepšíš jedno, pokazíš druhé.',
      'task.1.why': 'Klasifikátor zařadí dotaz do kategorie a dál pracuje větev vyladěná jen pro ni.',
      'task.2.q': 'Jedno volání odpovídá zákazníkovi a druhé zároveň kontroluje dotaz na nepřípustný obsah.',
      'task.2.why': 'Sectioning: nezávislé role běží současně a nemíchají se v jednom promptu. Latence jako u jednoho volání.',
      'task.3.q': 'Úprava kódu, kde počet souborů i povaha změn v každém z nich závisí na samotném úkolu.',
      'task.3.why': 'Podúkoly nejde zadat předem: jejich složení a počet volí orchestrator podle konkrétního vstupu.',
      'task.4.q': 'Literární překlad: napoprvé se ztrácejí nuance, ale dají se zachytit samostatnou kontrolou a vrátit k přepracování.',
      'task.4.why': 'Existují explicitní kritéria a iterace přinášejí měřitelné zlepšení: generátor opravuje, evaluator kontroluje.',
      'task.5.q': 'Napsat plán dokumentu, zkontrolovat ho podle kritérií a teprve pak psát dokument.',
      'task.5.why': 'Pevné kroky a mezi nimi gate v kódu: když plán neprojde, dokument se nepíše.',
      'task.6.q': 'Kód je potřeba zkontrolovat na zranitelnosti několika různými prompty a rozhodnout podle prahu hlasů.',
      'task.6.why': 'Voting: jeden úkol se řeší několikrát a výsledek určí práh hlasů.',
      'task.7.q': 'Časté jednoduché dotazy chceš posílat levnému rychlému modelu a netypické silnému.',
      'task.7.why': 'To je routing podle modelu: klasifikátor rozhodne, který model dotaz dostane.',
      'task.8.q': 'Otevřený úkol: opravit padající testy. Kolik kroků bude potřeba, není předem známé, zato testy dávají zpětnou vazbu v každém kroku.',
      'task.8.why': 'Cesta není daná: model sám volí další krok podle zpětné vazby z prostředí a rozhoduje, kdy přestat.',
    },
  };
  const t = A.makeT(T);

  const W = 760;
  const ORDER = ['chaining', 'routing', 'parallel', 'orch', 'evalopt', 'agent', 'compose'];
  const COUNTERS = () => [
    { id: 'llm', label: t('cnt.llm'), role: 'work', hint: t('cnt.llmHint') },
    { id: 'seq', label: t('cnt.seq'), role: 'orch', hint: t('cnt.seqHint') },
  ];
  /** One LLM call: costs a call; adds latency unless it runs alongside another call. */
  const call = (r, n, seq) => { r.count('llm', n || 1); if (seq !== 0) r.count('seq', seq || 1); };
  const box = (id, x, y, w, role, glyph, extra) => Object.assign({ id, x, y, shape: 'box', w, h: 34, role, glyph, glyphSize: 11 }, extra || {});

  const P = {
    chaining: {
      knobs: [{ id: 'gate', opts: ['pass', 'fail'] }],
      spec: () => ({
        nodes: [
          box('in', 50, 130, 60, 'state', t('ch.in')),
          { id: 'l1', x: 175, y: 130, role: 'work', glyph: '1', label: t('ch.l1') },
          box('gate', 300, 130, 54, 'code', 'gate', { label: t('ch.gate') }),
          { id: 'l2', x: 425, y: 130, role: 'work', glyph: '2', label: t('ch.l2') },
          { id: 'l3', x: 550, y: 130, role: 'work', glyph: '3', label: t('ch.l3') },
          box('out', 690, 130, 66, 'state', t('ch.out')),
          box('exit', 300, 240, 70, 'bad', t('ch.stop'), { h: 30 }),
        ],
        edges: [{ from: 'in', to: 'l1' }, { from: 'l1', to: 'gate' }, { from: 'gate', to: 'l2' }, { from: 'l2', to: 'l3' }, { from: 'l3', to: 'out' }, { from: 'gate', to: 'exit', dashed: true }],
      }),
      steps: (k) => (k.gate === 'pass' ? 4 : 3),
      done: (k) => t(k.gate === 'pass' ? 'ch.doneOk' : 'ch.doneFail'),
      async run(r, g, k) {
        await r.step(t('ch.s1'));
        await g.send('in', 'l1', { role: 'state' }); g.state('l1', 'active'); call(r); await r.wait(400);
        if (k.gate === 'pass') {
          await r.step(t('ch.s2ok'));
          await g.send('l1', 'gate', { role: 'work' }); g.state('l1', 'done'); g.state('gate', 'active'); g.badge('gate', '✓', 'ok'); await r.wait(500);
          await r.step(t('ch.s3ok'));
          await g.send('gate', 'l2', { role: 'code' }); g.state('gate', null); g.state('l2', 'active'); call(r); await r.wait(400);
          await r.step(t('ch.s4ok'));
          await g.send('l2', 'l3', { role: 'work' }); g.state('l2', 'done'); g.state('l3', 'active'); call(r); await r.wait(400);
          await g.send('l3', 'out', { role: 'work' }); g.state('l3', 'done'); g.state('out', 'active');
        } else {
          await r.step(t('ch.s2fail'));
          await g.send('l1', 'gate', { role: 'work' }); g.state('l1', 'done'); g.state('gate', 'fail'); g.badge('gate', '✕', 'bad'); await r.wait(500);
          await r.step(t('ch.s3fail'));
          await g.send('gate', 'exit', { role: 'bad' }); g.state('exit', 'active');
          ['l2', 'l3', 'out'].forEach((n) => g.cls(n, 'dim', true));
        }
      },
    },

    routing: {
      knobs: [{ id: 'req', opts: ['all', 'refund', 'tech', 'faq'] }],
      spec: () => ({
        nodes: [
          box('in', 60, 140, 76, 'state', t('rt.in')),
          { id: 'router', x: 220, y: 140, role: 'work', glyph: '⇶', label: t('rt.router') },
          { id: 'a', x: 430, y: 50, role: 'work', glyph: '↩', label: t('rt.a'), sub: t('rt.aSub') },
          { id: 'b', x: 430, y: 140, role: 'work', glyph: '⚙', label: t('rt.b'), sub: t('rt.bSub') },
          { id: 'c', x: 430, y: 230, role: 'work', glyph: '?', label: t('rt.c'), sub: t('rt.cSub') },
          box('out', 650, 140, 70, 'state', t('rt.out')),
        ],
        edges: [{ from: 'in', to: 'router' }, { from: 'router', to: 'a' }, { from: 'router', to: 'b' }, { from: 'router', to: 'c' }, { from: 'a', to: 'out' }, { from: 'b', to: 'out' }, { from: 'c', to: 'out' }],
      }),
      steps: (k) => (k.req === 'all' ? 6 : 2),
      done: () => t('rt.done'),
      async run(r, g, k) {
        const dest = { refund: 'a', tech: 'b', faq: 'c' };
        const go = async (q) => {
          ['a', 'b', 'c', 'out', 'router'].forEach((n) => { g.state(n, null); g.cls(n, 'dim', false); });
          r.setCount('llm', 0); r.setCount('seq', 0);
          await r.step(t('rt.classify', { q: t(`rt.q.${q}`) }));
          await g.send('in', 'router', { role: 'state', label: t(`rt.q.${q}`) });
          g.state('router', 'active'); call(r); await r.wait(400);
          await r.step(t(`rt.${q}`));
          const d = dest[q];
          ['a', 'b', 'c'].filter((n) => n !== d).forEach((n) => g.cls(n, 'dim', true));
          await g.send('router', d, { role: 'work' }); g.state('router', null); g.state(d, 'active'); call(r); await r.wait(300);
          await g.send(d, 'out', { role: 'work' }); g.state(d, 'done'); g.state('out', 'active');
          await r.wait(300);
        };
        for (const q of (k.req === 'all' ? ['refund', 'tech', 'faq'] : [k.req])) await go(q);
      },
    },

    parallel: {
      knobs: [{ id: 'mode', opts: ['sectioning', 'voting'] }, { id: 'thr', opts: ['2', '3'], show: (k) => k.mode === 'voting' }],
      spec: (k) => {
        const vot = k.mode === 'voting';
        return {
          nodes: [
            box('in', 60, 140, 66, 'state', t('pl.in')),
            box('split', 190, 140, 66, 'code', t(vot ? 'pl.copies' : 'pl.split')),
            ...(vot
              ? [0, 1, 2].map((i) => ({ id: 'abc'[i], x: 375, y: 50 + i * 90, role: 'work', glyph: '?', label: t('pl.p', { i: i + 1 }) }))
              : [{ id: 'a', x: 375, y: 80, role: 'work', glyph: 'A', label: t('pl.answer') }, { id: 'b', x: 375, y: 200, role: 'work', glyph: '⚑', label: t('pl.screen') }]),
            box('agg', 555, 140, 80, 'code', t(vot ? 'pl.vote' : 'pl.agg')),
            box('out', 690, 140, 60, 'state', t('pl.out')),
          ],
          edges: [{ from: 'in', to: 'split' }, ...(vot ? ['a', 'b', 'c'] : ['a', 'b']).flatMap((n) => [{ from: 'split', to: n }, { from: n, to: 'agg' }]), { from: 'agg', to: 'out' }],
        };
      },
      steps: () => 3,
      done: () => t('pl.done'),
      async run(r, g, k) {
        if (k.mode === 'sectioning') {
          await r.step(t('pl.sec1'));
          await g.send('in', 'split', { role: 'state' }); g.state('split', 'active');
          await r.step(t('pl.sec2'));
          call(r, 2, 1);
          await r.all(['a', 'b'].map(async (n, i) => { await g.send('split', n, { role: 'code', dur: 800 + i * 100 }); g.state(n, 'busy'); }));
          await r.wait(700);
          g.badge('b', t('pl.clean'), 'ok');
          await r.step(t('pl.sec3'));
          await r.all(['a', 'b'].map(async (n, i) => { await r.wait(i * 200); g.state(n, 'done'); await g.send(n, 'agg', { role: 'work' }); }));
          g.state('split', null); g.state('agg', 'active'); await g.send('agg', 'out', { role: 'code' }); g.state('out', 'active');
        } else {
          await r.step(t('pl.vot1'));
          await g.send('in', 'split', { role: 'state' }); g.state('split', 'active');
          call(r, 3, 1);
          await r.all(['a', 'b', 'c'].map(async (n, i) => { await g.send('split', n, { role: 'code', dur: 800 + i * 80 }); g.state(n, 'busy'); }));
          await r.wait(600);
          await r.step(t('pl.vot2'));
          ['a', 'b', 'c'].forEach((n) => g.state(n, 'done'));
          g.badge('a', t('pl.yes'), 'eval'); g.badge('b', t('pl.yes'), 'eval'); g.badge('c', t('pl.no'), 'state');
          await r.all(['a', 'b', 'c'].map((n) => g.send(n, 'agg', { role: 'work', dur: 800 })));
          const pass = k.thr === '2';
          await r.step(t(pass ? 'pl.vot3pass' : 'pl.vot3fail'));
          g.state('agg', pass ? 'active' : 'fail'); g.badge('agg', pass ? '2:1 ✓' : '2:1 ✕', pass ? 'ok' : 'bad');
          if (!pass) g.role('out', 'bad');
          g.glyph('out', t(pass ? 'pl.found' : 'pl.rejected'));
          await g.send('agg', 'out', { role: pass ? 'code' : 'bad' }); g.state('out', 'active');
        }
      },
    },

    orch: {
      knobs: [{ id: 'task', opts: ['bug', 'refactor'] }],
      spec: () => ({
        nodes: [
          box('in', 55, 140, 66, 'state', t('or.in')),
          { id: 'o', x: 190, y: 140, r: 25, role: 'orch', glyph: 'O', label: t('or.o') },
          ...[0, 1, 2, 3].map((i) => ({ id: `w${i}`, x: 400, y: 35 + i * 70, r: 17, role: 'work', glyph: 'W', hidden: true })),
          { id: 's', x: 580, y: 140, r: 23, role: 'orch', glyph: 'Σ', label: t('or.s') },
          box('out', 700, 140, 60, 'state', t('or.out')),
        ],
        edges: [{ from: 'in', to: 'o' }, ...[0, 1, 2, 3].flatMap((i) => [{ from: 'o', to: `w${i}`, hidden: true }, { from: `w${i}`, to: 's', hidden: true }]), { from: 's', to: 'out' }],
      }),
      steps: () => 3,
      done: () => t('or.done'),
      async run(r, g, k) {
        const n = k.task === 'bug' ? 2 : 4;
        const idx = n === 2 ? [1, 2] : [0, 1, 2, 3];
        await r.step(t(`or.${k.task}`));
        await g.send('in', 'o', { role: 'state' });
        g.state('o', 'active'); call(r); await r.wait(400);
        g.badge('o', t.n('or.sub', n), 'orch');
        await r.wait(500);
        await r.step(t('or.work'));
        idx.forEach((i) => { g.show(`w${i}`, true); g.showEdge('o', `w${i}`, true); g.showEdge(`w${i}`, 's', true); });
        call(r, n, 1);
        await r.all(idx.map(async (i, j) => { await r.wait(j * 150); await g.send('o', `w${i}`, { role: 'orch' }); g.state(`w${i}`, 'busy'); }));
        await r.wait(700);
        await r.step(t('or.synth'));
        await r.all(idx.map(async (i, j) => { await r.wait(j * 200); g.state(`w${i}`, 'done'); await g.send(`w${i}`, 's', { role: 'work' }); }));
        g.state('o', null); g.badge('o', null); g.state('s', 'active'); call(r);
        await g.send('s', 'out', { role: 'orch' }); g.state('out', 'active');
      },
    },

    evalopt: {
      knobs: [{ id: 'crit', opts: ['clear', 'vague'] }, { id: 'limit', opts: ['3', '5'] }],
      spec: () => ({
        nodes: [
          box('in', 60, 120, 66, 'state', t('eo.in')),
          { id: 'gen', x: 250, y: 120, r: 26, role: 'work', glyph: 'G', label: t('eo.gen') },
          { id: 'ev', x: 480, y: 120, r: 26, role: 'eval', glyph: 'E', label: t('eo.ev') },
          box('out', 680, 120, 76, 'state', t('eo.out')),
          box('exit', 480, 235, 70, 'bad', t('eo.stop'), { h: 30 }),
        ],
        edges: [{ from: 'in', to: 'gen' }, { id: 'ge', from: 'gen', to: 'ev', bend: -46 }, { id: 'eg', from: 'ev', to: 'gen', bend: -46 }, { from: 'ev', to: 'out' }, { from: 'ev', to: 'exit', dashed: true }],
      }),
      steps: (k) => (k.crit === 'clear' ? 4 : Number(k.limit) + 1),
      done: (k) => t(k.crit === 'clear' ? 'eo.doneOk' : 'eo.doneLimit'),
      async run(r, g, k) {
        const clear = k.crit === 'clear', limit = Number(k.limit);
        const rounds = clear ? 3 : limit;
        const notes = clear ? [t('eo.n3'), t('eo.n1')] : [];
        await g.send('in', 'gen', { role: 'state' });
        for (let i = 0; i < rounds; i++) {
          await r.step(i === 0 ? t('eo.r1') : t('eo.rn', { i: i + 1 }));
          g.state('gen', 'busy'); call(r); await r.wait(500); g.state('gen', null);
          g.badge('gen', `v${i + 1}`, 'work');
          await g.send('gen', 'ev', { role: 'work', dur: 900 });
          g.state('ev', 'active'); call(r); await r.wait(400);
          const accept = clear && i === rounds - 1;
          if (!accept) {
            g.badge('ev', '✕', 'bad');
            if (i < rounds - 1) {
              await g.send('ev', 'gen', { role: 'eval', dur: 900, label: notes[i] || t('eo.nv') });
              g.state('ev', null); g.badge('ev', null);
            }
          }
        }
        if (clear) {
          await r.step(t('eo.ok'));
          g.badge('ev', '✓', 'ok');
          await g.send('ev', 'out', { role: 'eval' }); g.state('out', 'active');
        } else {
          await r.step(t('eo.limit'));
          g.state('ev', 'fail');
          await g.send('ev', 'exit', { role: 'bad' }); g.state('exit', 'active'); g.cls('out', 'dim', true);
        }
      },
    },

    agent: {
      knobs: [{ id: 'turns', opts: ['8', '3'] }, { id: 'check', opts: ['on', 'off'] }],
      spec: () => ({
        nodes: [
          { id: 'hum', x: 80, y: 120, r: 22, role: 'human', glyph: '☺', label: t('ag.hum') },
          { id: 'ag', x: 330, y: 120, r: 30, role: 'orch', glyph: 'LLM', label: t('ag.ag') },
          box('env', 600, 120, 120, 'tool', t('ag.env'), { h: 50, glyphSize: 12, label: t('ag.envSub') }),
        ],
        edges: [{ from: 'hum', to: 'ag' }, { id: 'act', from: 'ag', to: 'env', bend: -50 }, { id: 'obs', from: 'env', to: 'ag', bend: -50 }],
      }),
      steps: (k) => 3 + (k.check === 'on' ? 2 : 0),
      done: () => t('ag.done'),
      async run(r, g, k) {
        const limit = Number(k.turns);
        await r.step(t('ag.s1'));
        await g.send('hum', 'ag', { role: 'human', label: t('ag.task') }); g.state('ag', 'active');
        await r.step(t('ag.s2'));
        let turn = 0;
        for (let i = 0; i < 4 && turn < limit; i++) {
          turn++;
          g.badge('ag', t('ag.turn', { i: turn }), 'orch'); call(r);
          await g.send('ag', 'env', { role: 'orch', dur: 800, label: t(`ag.a${i + 1}`) });
          g.state('env', 'active'); await r.wait(250); g.state('env', null);
          await g.send('env', 'ag', { role: 'tool', dur: 800, label: t(`ag.o${i + 1}`) });
          if (i === 1 && k.check === 'on') {
            await r.step(t('ag.check'));
            await g.send('ag', 'hum', { role: 'orch', label: t('ag.plan') });
            await g.send('hum', 'ag', { role: 'human', label: t('ag.ok') });
            await r.step(t('ag.cont'));
          }
        }
        const green = turn >= 4;
        await r.step(green ? t('ag.green') : t('ag.limit', { n: limit }));
        g.badge('ag', green ? t('ag.stopOk') : t('ag.stopLimit'), green ? 'ok' : 'bad');
        await g.send('ag', 'hum', { role: green ? 'orch' : 'bad', label: green ? t('ag.ready') : t('ag.partial') });
      },
    },

    compose: {
      knobs: [{ id: 'case', opts: ['complex', 'simple'] }],
      spec: () => ({
        groups: [
          { x: 205, y: 14, w: 300, h: 96, role: 'work', label: t('cp.chain') },
          { x: 205, y: 132, w: 455, h: 196, role: 'orch', label: t('cp.ow') },
        ],
        nodes: [
          box('in', 45, 170, 66, 'state', t('cp.in')),
          { id: 'router', x: 140, y: 170, r: 21, role: 'work', glyph: '⇶', label: t('cp.router') },
          { id: 'c1', x: 255, y: 62, r: 17, role: 'work', glyph: '1' },
          box('cg', 355, 62, 50, 'code', t('cp.gate'), { h: 28 }),
          { id: 'c2', x: 455, y: 62, r: 17, role: 'work', glyph: '2' },
          { id: 'o', x: 265, y: 230, r: 22, role: 'orch', glyph: 'O', label: t('cp.o') },
          { id: 'w1', x: 385, y: 185, r: 16, role: 'work', glyph: 'W' },
          { id: 'w2', x: 385, y: 280, r: 16, role: 'work', glyph: 'W' },
          { id: 'e1', x: 505, y: 185, r: 16, role: 'eval', glyph: 'E' },
          { id: 'e2', x: 505, y: 280, r: 16, role: 'eval', glyph: 'E' },
          { id: 's', x: 610, y: 230, r: 20, role: 'orch', glyph: 'Σ', label: t('cp.s') },
          box('out', 710, 170, 60, 'state', t('cp.out')),
        ],
        edges: [
          { from: 'in', to: 'router' }, { from: 'router', to: 'c1' }, { from: 'c1', to: 'cg' }, { from: 'cg', to: 'c2' }, { from: 'c2', to: 'out' },
          { from: 'router', to: 'o' }, { from: 'o', to: 'w1' }, { from: 'o', to: 'w2' },
          { from: 'w1', to: 'e1', bend: -16 }, { from: 'e1', to: 'w1', bend: -16 }, { from: 'w2', to: 'e2', bend: -16 }, { from: 'e2', to: 'w2', bend: -16 },
          { from: 'e1', to: 's' }, { from: 'e2', to: 's' }, { from: 's', to: 'out' },
        ],
      }),
      steps: (k) => (k.case === 'simple' ? 3 : 4),
      done: () => t('cp.done'),
      async run(r, g, k) {
        if (k.case === 'simple') {
          ['o', 'w1', 'w2', 'e1', 'e2', 's'].forEach((n) => g.cls(n, 'dim', true));
          await r.step(t('cp.simple1'));
          await g.send('in', 'router', { role: 'state' }); g.state('router', 'active'); call(r); await r.wait(300);
          await g.send('router', 'c1', { role: 'work' }); g.state('router', 'done'); g.state('c1', 'active'); call(r); await r.wait(300);
          await r.step(t('cp.simple2'));
          await g.send('c1', 'cg', { role: 'work' }); g.state('c1', 'done'); g.badge('cg', '✓', 'ok');
          await g.send('cg', 'c2', { role: 'code' }); g.state('c2', 'active'); call(r); await r.wait(300);
          await r.step(t('cp.simple3'));
          await g.send('c2', 'out', { role: 'work' }); g.state('c2', 'done'); g.state('out', 'active');
          return;
        }
        ['c1', 'cg', 'c2'].forEach((n) => g.cls(n, 'dim', true));
        await r.step(t('cp.complex1'));
        await g.send('in', 'router', { role: 'state' }); g.state('router', 'active'); call(r); await r.wait(300);
        await g.send('router', 'o', { role: 'work' }); g.state('router', 'done'); g.state('o', 'active'); call(r); await r.wait(300);
        await r.step(t('cp.complex2'));
        call(r, 2, 1);
        await r.all(['w1', 'w2'].map(async (w, i) => { await r.wait(i * 150); await g.send('o', w, { role: 'orch' }); g.state(w, 'busy'); }));
        await r.step(t('cp.complex3'));
        call(r, 3, 0); call(r, 1, 3); // e1 ×2 + e2 ×1 + w1 rewrite; longest chain e1 → w1 → e1
        await r.all([
          (async () => {
            await g.send('w1', 'e1', { role: 'work', dur: 800 }); g.badge('e1', '✕', 'bad');
            await g.send('e1', 'w1', { role: 'eval', dur: 800, label: t('cp.note') }); g.badge('e1', null);
            await g.send('w1', 'e1', { role: 'work', dur: 800 }); g.badge('e1', '✓', 'ok'); g.state('w1', 'done');
          })(),
          (async () => {
            await g.send('w2', 'e2', { role: 'work', dur: 900 }); g.badge('e2', '✓', 'ok'); g.state('w2', 'done');
          })(),
        ]);
        await r.step(t('cp.complex4'));
        await r.all(['e1', 'e2'].map((e) => g.send(e, 's', { role: 'eval' })));
        g.state('o', null); g.state('s', 'active'); call(r);
        await g.send('s', 'out', { role: 'orch' }); g.state('out', 'active');
      },
    },
  };

  /* Guess-the-pattern: answer key; texts are task.N.q / task.N.why in T. */
  const TASKS = ['chaining', 'routing', 'parallel', 'orch', 'evalopt', 'chaining', 'parallel', 'routing', 'agent'];

  function mount(root, opts) {
    opts = opts || {};
    let cur = P[opts.sub] ? opts.sub : 'chaining';
    const knobs = {};
    ORDER.forEach((id) => { knobs[id] = {}; P[id].knobs.forEach((kn) => { knobs[id][kn.id] = kn.opts[0]; }); });
    let player = null, g = null;

    const svg = V.svg(W, 300);
    const stage = h('div', { class: 'lab-stage' }, svg);
    const tabs = h('div', { class: 'seg pat-tabs' });
    const guessBtn = h('button', { type: 'button', class: 'btn small pat-guess-btn' }, `🎯 ${t('guess')}`);
    const knobRow = h('div', { class: 'pat-knobs' });
    const legendBox = h('div');
    const infoBox = h('div', { class: 'pat-info' });
    const guessBox = h('div', { class: 'pat-guess', style: { display: 'none' } });

    ORDER.forEach((id) => {
      const b = h('button', { type: 'button', class: id === cur ? 'on' : '', dataset: { id } }, t(`tab.${id}`));
      b.onclick = () => select(id, true);
      tabs.appendChild(b);
    });

    function select(id, autoplay) {
      cur = id;
      tabs.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.id === id));
      if (opts.setSub) opts.setSub(id);
      drawKnobs(); info();
      player.setScenario(scenario(), autoplay);
    }

    function drawKnobs() {
      knobRow.innerHTML = '';
      const k = knobs[cur];
      knobRow.appendChild(h('span', { class: 'kicker' }, t('knobs')));
      P[cur].knobs.forEach((kn) => {
        if (kn.show && !kn.show(k)) return;
        const seg = h('div', { class: 'seg seg-sm' });
        kn.opts.forEach((o) => {
          const b = h('button', { type: 'button', class: k[kn.id] === o ? 'on' : '' }, t(`k.${kn.id}.${o}`));
          b.onclick = () => { k[kn.id] = o; drawKnobs(); player.setScenario(scenario()); };
          seg.appendChild(b);
        });
        knobRow.appendChild(h('label', { class: 'pat-knob' }, h('span', null, t(`k.${kn.id}`)), seg));
      });
      knobRow.appendChild(guessBtn);
    }

    function info() {
      const spec = P[cur].spec(knobs[cur]);
      legendBox.innerHTML = '';
      legendBox.appendChild(V.legend(V.specRoles(spec), { lines: (spec.edges || []).some((e) => e.dashed) }));
      infoBox.innerHTML = '';
      infoBox.append(
        h('div', { class: 'pat-ess', html: t(`${cur}.ess`) }),
        h('div', { class: 'pat-cols' },
          h('div', null, h('span', { class: 'kicker', style: { color: 'var(--c-ok)' } }, t('when')), h('div', { html: t(`${cur}.when`) })),
          h('div', null, h('span', { class: 'kicker', style: { color: 'var(--c-tool)' } }, t('inCC')), h('div', { html: t(`${cur}.cc`) }))));
    }

    function scenario() {
      const p = P[cur], k = Object.assign({}, knobs[cur]);
      return {
        steps: p.steps(k),
        counters: COUNTERS(),
        done: p.done(k),
        reset() {
          svg.innerHTML = '';
          const spec = p.spec(k);
          V.fitY(svg, spec, W);
          g = new V.Graph(svg, player ? player.clock : null, spec);
        },
        async run(r) { g.clock = player.clock; await p.run(r, g, k); },
      };
    }

    /* ---------- guess mode ---------- */
    let gi = 0, score = 0, answered = 0;
    function drawGuess() {
      guessBox.innerHTML = '';
      if (gi >= TASKS.length) {
        guessBox.append(h('div', { class: 'pat-guess-q' }, t('g.done', { ok: score, n: TASKS.length })),
          h('div', { class: 'pat-guess-act' }, h('button', { type: 'button', class: 'btn small', onclick: () => { gi = 0; score = 0; answered = 0; drawGuess(); } }, t('g.again'))));
        return;
      }
      const answer = TASKS[gi];
      const res = h('div', { class: 'pat-guess-res' });
      const opts2 = h('div', { class: 'pat-guess-opts' });
      ORDER.filter((id) => id !== 'compose').forEach((id) => {
        const b = h('button', { type: 'button', class: 'pat-opt' }, t(`tab.${id}`));
        b.onclick = () => {
          const ok = id === answer;
          answered++; if (ok) score++;
          opts2.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          b.classList.add(ok ? 'ok' : 'bad');
          opts2.querySelectorAll('button')[ORDER.indexOf(answer)].classList.add('ok');
          res.append(
            h('b', { style: { color: ok ? 'var(--c-ok)' : 'var(--c-bad)' } }, t(ok ? 'g.right' : 'g.wrong', { name: t(`tab.${answer}`) })), ' ',
            h('span', null, t(`task.${gi}.why`)),
            h('div', { class: 'pat-guess-act' },
              h('button', { type: 'button', class: 'btn small primary', onclick: () => { select(answer, true); stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, t('g.watch')),
              h('button', { type: 'button', class: 'btn small', onclick: () => { gi++; drawGuess(); } }, t('g.next')),
              h('span', { class: 'muted' }, t('g.score', { ok: score, n: answered }))));
        };
        opts2.appendChild(b);
      });
      guessBox.append(h('div', { class: 'kicker' }, t('g.kicker', { i: gi + 1, n: TASKS.length })), h('div', { class: 'pat-guess-q' }, t(`task.${gi}.q`)), opts2, res);
    }
    guessBtn.onclick = () => {
      const on = guessBox.style.display === 'none';
      guessBox.style.display = on ? '' : 'none';
      guessBtn.textContent = on ? `✕ ${t('guessOff')}` : `🎯 ${t('guess')}`;
      if (on) drawGuess();
    };

    const playerHost = h('div');
    root.append(h('div', { class: 'lab-row' }, tabs), knobRow, guessBox, stage, legendBox, playerHost, infoBox);
    drawKnobs(); info();
    player = V.player(playerHost, Object.assign(scenario(), { observe: stage }));
    return { destroy: () => player.destroy() };
  }

  A.addLab({ id: 'patterns', T, icon: '⟿', chapter: 'patterns', mount });
})();
