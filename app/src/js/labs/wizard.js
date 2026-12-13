/* Lab: "Do I need multi-agent?" decision wizard with a live decision tree. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;

  const T = {
    ru: {
      title: 'Нужен ли мне мультиагент?',
      blurb: 'До шести вопросов — и рекомендация: от одного вызова LLM до dynamic workflow, с ценой и ссылкой на главу.',
      desc: 'Отвечай на вопросы про свою задачу. Справа дерево целиком: видно, какие ещё исходы были рядом.',
      tree: 'Дерево решений', treeNote: 'Узлы кликабельны: можно сразу открыть любой исход.',
      question: 'Вопрос {n}', rec: 'Рекомендация', chapter: 'Глава {num}: {title} →', sectionLink: 'Раздел {num}: {title} →', labLink: '◈ {title} →', again: '⟲ Заново',

      'start.q': 'Можно решить задачу одним вызовом модели с хорошим промптом, примерами и поиском?',
      'start.hint': 'Лестница сложности: каждая ступень выше дороже, медленнее и добавляет точки отказа.',
      'start.0': 'Да, или почти', 'start.1': 'Нет, нужно несколько шагов', 'start.short': 'один вызов?',
      'steps.q': 'Шаги известны заранее и почти не меняются от задачи к задаче?',
      'steps.hint': 'Если путь можно записать кодом, это workflow, а не агент.',
      'steps.0': 'Да, путь фиксированный', 'steps.1': 'Нет, путь зависит от того, что найдётся по дороге', 'steps.short': 'шаги известны?',
      'agent.q': 'Один агент с skills и tool search справится. Что именно ему мешает?',
      'agent.hint': 'Позиция Anthropic на 2026 год: сначала один цикл агента. Делить стоит только по конкретной причине.',
      'agent.0': 'Ничего не мешает', 'agent.1': 'Шумный вывод мешает работе: логи, файлы, выдача поиска', 'agent.2': 'Много независимых подзадач, хочется параллельно',
      'agent.3': 'Слишком много инструментов или конфликтующие инструкции', 'agent.4': 'Нужна независимая проверка результата', 'agent.5': 'Задача на часы или дни, не влезает в одно окно', 'agent.6': 'Частям задачи нужны разные права, данные или доступ к сети',
      'agent.short': 'что мешает?',
      'decomp.q': 'Подзадачи правда независимы? Или каждая ждёт результата предыдущей?',
      'decomp.hint': 'Google/MIT: команда выигрывает на разложимых задачах и проигрывает на последовательных.',
      'decomp.0': 'Независимы: части можно делать одновременно', 'decomp.1': 'Последовательны: шаг зависит от предыдущего', 'decomp.short': 'разложима?',
      'par.q': 'Исполнителям нужно общаться друг с другом по ходу работы: договариваться о контрактах, спорить о гипотезах?',
      'par.hint': 'Это главный признак, который отличает команду от просто параллельных исполнителей.',
      'par.0': 'Да, без этого никак', 'par.1': 'Нет, каждый делает свою часть', 'par.short': 'общаются?',
      'scale.q': 'Сколько подзадач и важна ли повторяемость?',
      'scale.hint': 'От ответа зависит, кто держит план: Claude по ходу или скрипт.',
      'scale.0': 'Несколько, разово', 'scale.1': 'Десятки и больше, или нужен повторяемый прогон с возобновлением', 'scale.2': 'Одна большая однотипная правка по всему репо', 'scale.short': 'масштаб?',

      'L_call.short': 'Один вызов', 'L_call.title': 'Один вызов LLM', 'L_call.why': 'Агенты не нужны. Хороший промпт, примеры и retrieval закрывают задачу. Каждая ступень выше добавляет задержку, цену и точки отказа.', 'L_call.cost': 'Базовая цена.',
      'L_workflow.short': 'Workflow', 'L_workflow.title': 'Workflow: цепочка или маршрутизация', 'L_workflow.why': 'Путь задаёт код, модель выполняет шаги. Это предсказуемо и дёшево. Между шагами ставь программные гейты.', 'L_workflow.cost': 'Несколько вызовов, без агентного цикла.',
      'L_single.short': 'Один агент', 'L_single.title': 'Один агент + skills + tool search', 'L_single.why': 'Дефолт 2026 года. Знания подгружаются через skills, инструменты — по требованию через tool search. Не дели без причины: каждое деление — это «испорченный телефон» и лишние токены.', 'L_single.cost': 'Агентный цикл: по данным Anthropic, около 4× токенов обычного чата.',
      'L_sub_ctx.short': 'Субагент: контекст', 'L_sub_ctx.title': 'Субагент на исследование', 'L_sub_ctx.why': 'Шум оседает в одноразовом окне, наверх приходит короткая сводка. Смысл не в экономии окна: при 1M и автоматическом compaction оно кончается редко. Смысл в том, чтобы длинный вывод не ехал в main до конца сессии. Если нужен весь разговор и общий кэш, бери fork.', 'L_sub_ctx.cost': 'Токены растут, иногда и время: свежему субагенту нужно заново собрать контекст.',
      'L_sub_tools.short': 'Субагент: инструменты', 'L_sub_tools.title': 'Субагент с узким набором инструментов', 'L_sub_tools.why': 'Своя роль, свой промпт, свой allowlist инструментов. Главный перестаёт путаться в инструментах и противоречивых инструкциях.', 'L_sub_tools.cost': 'Нужен самодостаточный бриф: субагент не видит разговор.',
      'L_verify.short': 'Проверка', 'L_verify.title': 'Verification subagent', 'L_verify.why': 'Отдельный контекст и скептичный промпт: проверяет то, что сделал другой. Изменение не правит собственные проверки. Этот паттерн работает почти везде.', 'L_verify.cost': 'Один дополнительный проход, обычно окупается.',
      'L_harness.short': 'Харнесс', 'L_harness.title': 'Харнесс долгой задачи', 'L_harness.why': 'Initializer, progress file, feature list и отдельный evaluator. Каждая сессия начинает с чтения состояния из файлов, а не из памяти.', 'L_harness.cost': 'Окупается на задачах, которые не помещаются в одно окно.',
      'L_seq.short': 'Один агент: цепочка', 'L_seq.title': 'Один агент на последовательную задачу', 'L_seq.why': 'Шаги зависят друг от друга, параллелить нечего. На таких задачах команда проигрывает одному агенту: у Google/MIT от −39 до −70 % на последовательном планировании. Субагента можно позвать точечно: на шумный поиск или независимую проверку.', 'L_seq.cost': 'Цена одного агентного цикла, без множителя за координацию.',
      'L_team.short': 'Teams', 'L_team.title': 'Agent teams', 'L_team.why': 'Teammates — отдельные сессии с общим task list и прямой перепиской. Оправдано, только когда исполнителям действительно нужно говорить друг с другом.', 'L_team.cost': 'По докам около 7× токенов в plan mode; функция experimental.',
      'L_par_sub.short': 'Параллельно', 'L_par_sub.title': 'Параллельные субагенты', 'L_par_sub.why': 'Несколько субагентов в фоне, каждый на свою часть. План держит главный, ход за ходом.', 'L_par_sub.cost': 'Мультиагент: 3–10× токенов против одного агента.',
      'L_wf.short': 'Dynamic workflow', 'L_wf.title': 'Dynamic workflow', 'L_wf.why': 'План лежит в JS-скрипте: <code>parallel</code> и <code>pipeline</code>, десятки–сотни агентов, детерминированный replay и возобновление. В контекст Claude приходит только итог.', 'L_wf.cost': 'По умолчанию до 16 агентов одновременно и до 1000 за прогон.',
      'L_batch.short': '/batch', 'L_batch.title': '/batch', 'L_batch.why': 'Skill режет одну большую правку на 5–30 субагентов, каждого в своём worktree.', 'L_batch.cost': 'Параллельные субагенты, изоляция через worktree.',
      'L_boundary.short': 'Граница прав', 'L_boundary.title': 'Отдельный агент на границе прав', 'L_boundary.why': 'Граница безопасности — законная причина делить, даже если качество не страдает. В Claude Code это субагент со своими <code>tools</code>, <code>permissionMode</code> и <code>isolation: worktree</code>: ревьюер с <code>tools: Read, Grep, Glob</code> не может править код, и это обеспечивает Claude Code, а не промпт.', 'L_boundary.cost': 'Как у субагента: нужен самодостаточный бриф.',
    },
    en: {
      title: 'Do I need multi-agent?',
      blurb: 'Up to six questions, then a recommendation: from a single LLM call to a dynamic workflow, with its cost and a link to the chapter.',
      desc: 'Answer questions about your task. The whole tree is on the right: you can see which other outcomes were close by.',
      tree: 'Decision tree', treeNote: 'Nodes are clickable: jump straight to any outcome.',
      question: 'Question {n}', rec: 'Recommendation', chapter: 'Chapter {num}: {title} →', sectionLink: 'Section {num}: {title} →', labLink: '◈ {title} →', again: '⟲ Start over',

      'start.q': 'Can one model call with a good prompt, examples and search solve the task?',
      'start.hint': 'The complexity ladder: each step up is more expensive, slower and adds points of failure.',
      'start.0': 'Yes, or nearly', 'start.1': 'No, it takes several steps', 'start.short': 'one call?',
      'steps.q': 'Are the steps known in advance and nearly the same from task to task?',
      'steps.hint': 'If the path can be written as code, it is a workflow, not an agent.',
      'steps.0': 'Yes, the path is fixed', 'steps.1': 'No, the path depends on what turns up along the way', 'steps.short': 'steps known?',
      'agent.q': 'A single agent with skills and tool search can handle it. What exactly is in its way?',
      'agent.hint': 'Anthropic’s position for 2026: start with a single agent loop. Split only for a specific reason.',
      'agent.0': 'Nothing is in the way', 'agent.1': 'Noisy output gets in the way: logs, files, search results', 'agent.2': 'Many independent subtasks, you want them in parallel',
      'agent.3': 'Too many tools or conflicting instructions', 'agent.4': 'The result needs independent verification', 'agent.5': 'The task takes hours or days and won’t fit in one window', 'agent.6': 'Parts of the task need different permissions, data or network access',
      'agent.short': 'what’s in the way?',
      'decomp.q': 'Are the subtasks really independent? Or does each one wait for the result of the previous one?',
      'decomp.hint': 'Google/MIT: a team wins on decomposable tasks and loses on sequential ones.',
      'decomp.0': 'Independent: the parts can run at the same time', 'decomp.1': 'Sequential: each step depends on the previous one', 'decomp.short': 'decomposable?',
      'par.q': 'Do the workers need to talk to each other while they work: agree on contracts, argue over hypotheses?',
      'par.hint': 'This is the key sign that sets a team apart from merely parallel workers.',
      'par.0': 'Yes, it can’t work without that', 'par.1': 'No, each does its own part', 'par.short': 'do they talk?',
      'scale.q': 'How many subtasks, and does repeatability matter?',
      'scale.hint': 'The answer decides who holds the plan: Claude as it goes, or a script.',
      'scale.0': 'A few, one-off', 'scale.1': 'Dozens or more, or you need a repeatable run you can resume', 'scale.2': 'One large, uniform change across the whole repo', 'scale.short': 'scale?',

      'L_call.short': 'One call', 'L_call.title': 'A single LLM call', 'L_call.why': 'No agents needed. A good prompt, examples and retrieval cover the task. Each step up adds latency, cost and points of failure.', 'L_call.cost': 'Baseline cost.',
      'L_workflow.short': 'Workflow', 'L_workflow.title': 'Workflow: chaining or routing', 'L_workflow.why': 'Code sets the path, the model runs the steps. It is predictable and cheap. Put programmatic gates between steps.', 'L_workflow.cost': 'Several calls, no agent loop.',
      'L_single.short': 'Single agent', 'L_single.title': 'Single agent + skills + tool search', 'L_single.why': 'The 2026 default. Knowledge loads through skills, tools load on demand through tool search. Don’t split without a reason: every split is a game of “telephone” plus extra tokens.', 'L_single.cost': 'Agent loop: per Anthropic, about 4× the tokens of a regular chat.',
      'L_sub_ctx.short': 'Subagent: context', 'L_sub_ctx.title': 'Research subagent', 'L_sub_ctx.why': 'The noise settles in a throwaway window, and a short summary comes back up. The point isn’t saving the window: with 1M and automatic compaction it rarely runs out. The point is that long output doesn’t ride along in main for the rest of the session. If you need the whole conversation and a shared cache, use a fork.', 'L_sub_ctx.cost': 'Tokens go up, sometimes time too: a fresh subagent has to gather context again.',
      'L_sub_tools.short': 'Subagent: tools', 'L_sub_tools.title': 'Subagent with a narrow tool set', 'L_sub_tools.why': 'Its own role, its own prompt, its own tool allowlist. Main stops getting confused by tools and contradictory instructions.', 'L_sub_tools.cost': 'Needs a self-contained brief: the subagent doesn’t see the conversation.',
      'L_verify.short': 'Verification', 'L_verify.title': 'Verification subagent', 'L_verify.why': 'A separate context and a skeptical prompt: it checks what someone else did. The change doesn’t get to edit its own checks. This pattern works almost everywhere.', 'L_verify.cost': 'One extra pass, usually pays for itself.',
      'L_harness.short': 'Harness', 'L_harness.title': 'Long-running task harness', 'L_harness.why': 'Initializer, progress file, feature list and a separate evaluator. Each session starts by reading state from files, not from memory.', 'L_harness.cost': 'Pays off on tasks that don’t fit in one window.',
      'L_seq.short': 'Single agent: chain', 'L_seq.title': 'Single agent for a sequential task', 'L_seq.why': 'The steps depend on each other, so there is nothing to parallelize. On such tasks a team loses to a single agent: Google/MIT measured −39 to −70% on sequential planning. You can still call a subagent for one job: a noisy search or an independent check.', 'L_seq.cost': 'The cost of one agent loop, with no coordination multiplier.',
      'L_team.short': 'Teams', 'L_team.title': 'Agent teams', 'L_team.why': 'Teammates are separate sessions with a shared task list and direct messaging. Worth it only when workers really need to talk to each other.', 'L_team.cost': 'Per the docs, about 7× tokens in plan mode; the feature is experimental.',
      'L_par_sub.short': 'Parallel', 'L_par_sub.title': 'Parallel subagents', 'L_par_sub.why': 'Several subagents in the background, each on its own part. Main holds the plan, turn by turn.', 'L_par_sub.cost': 'Multi-agent: 3–10× the tokens of a single agent.',
      'L_wf.short': 'Dynamic workflow', 'L_wf.title': 'Dynamic workflow', 'L_wf.why': 'The plan lives in a JS script: <code>parallel</code> and <code>pipeline</code>, dozens to hundreds of agents, deterministic replay and resume. Only the result reaches Claude’s context.', 'L_wf.cost': 'By default, up to 16 agents at once and up to 1,000 per run.',
      'L_batch.short': '/batch', 'L_batch.title': '/batch', 'L_batch.why': 'A skill that splits one large change across 5–30 subagents, each in its own worktree.', 'L_batch.cost': 'Parallel subagents, isolated through worktrees.',
      'L_boundary.short': 'Permission boundary', 'L_boundary.title': 'A separate agent at a permission boundary', 'L_boundary.why': 'A security boundary is a legitimate reason to split, even when quality doesn’t suffer. In Claude Code that is a subagent with its own <code>tools</code>, <code>permissionMode</code> and <code>isolation: worktree</code>: a reviewer with <code>tools: Read, Grep, Glob</code> can’t edit code, and Claude Code enforces that, not the prompt.', 'L_boundary.cost': 'Same as a subagent: the brief has to be self-contained.',
    },
    cs: {
      title: 'Potřebuju multi-agent?',
      blurb: 'Až šest otázek a doporučení: od jednoho volání LLM po dynamic workflow, s cenou a odkazem na kapitolu.',
      desc: 'Odpovídej na otázky o svém úkolu. Vpravo je celý strom: je vidět, jaké další výsledky byly poblíž.',
      tree: 'Rozhodovací strom', treeNote: 'Uzly jsou klikací: můžeš rovnou otevřít kterýkoli výsledek.',
      question: 'Otázka {n}', rec: 'Doporučení', chapter: 'Kapitola {num}: {title} →', sectionLink: 'Oddíl {num}: {title} →', labLink: '◈ {title} →', again: '⟲ Znovu',

      'start.q': 'Dá se úkol vyřešit jedním voláním modelu s dobrým promptem, příklady a vyhledáváním?',
      'start.hint': 'Žebříček složitosti: každá vyšší příčka je dražší, pomalejší a přidává místa selhání.',
      'start.0': 'Ano, nebo skoro', 'start.1': 'Ne, je potřeba víc kroků', 'start.short': 'jedno volání?',
      'steps.q': 'Jsou kroky známé předem a skoro se nemění od úkolu k úkolu?',
      'steps.hint': 'Pokud jde postup zapsat kódem, je to workflow, ne agent.',
      'steps.0': 'Ano, postup je pevný', 'steps.1': 'Ne, postup závisí na tom, co se najde cestou', 'steps.short': 'kroky známé?',
      'agent.q': 'Jeden agent se skills a tool search to zvládne. Co přesně mu brání?',
      'agent.hint': 'Postoj Anthropicu pro rok 2026: nejdřív jeden agentní cyklus. Dělit má smysl jen z konkrétního důvodu.',
      'agent.0': 'Nic mu nebrání', 'agent.1': 'Hlučný výstup překáží: logy, soubory, výsledky vyhledávání', 'agent.2': 'Hodně nezávislých podúkolů, chceš je paralelně',
      'agent.3': 'Příliš mnoho nástrojů nebo protichůdné instrukce', 'agent.4': 'Výsledek potřebuje nezávislou kontrolu', 'agent.5': 'Úkol na hodiny nebo dny, nevejde se do jednoho okna', 'agent.6': 'Části úkolu potřebují jiná oprávnění, data nebo přístup k síti',
      'agent.short': 'co brání?',
      'decomp.q': 'Jsou podúkoly opravdu nezávislé? Nebo každý čeká na výsledek předchozího?',
      'decomp.hint': 'Google/MIT: tým vyhrává na rozložitelných úkolech a prohrává na sekvenčních.',
      'decomp.0': 'Nezávislé: části jdou dělat současně', 'decomp.1': 'Sekvenční: krok závisí na předchozím', 'decomp.short': 'rozložitelný?',
      'par.q': 'Musí spolu workeři během práce mluvit: domlouvat se na kontraktech, přít se o hypotézy?',
      'par.hint': 'To je hlavní znak, který odlišuje tým od pouhých paralelních workerů.',
      'par.0': 'Ano, bez toho to nejde', 'par.1': 'Ne, každý dělá svou část', 'par.short': 'mluví spolu?',
      'scale.q': 'Kolik podúkolů a záleží na opakovatelnosti?',
      'scale.hint': 'Na odpovědi záleží, kdo drží plán: Claude průběžně, nebo skript.',
      'scale.0': 'Několik, jednorázově', 'scale.1': 'Desítky a víc, nebo potřebuješ opakovatelný běh, který jde obnovit', 'scale.2': 'Jedna velká stejnorodá úprava v celém repozitáři', 'scale.short': 'rozsah?',

      'L_call.short': 'Jedno volání', 'L_call.title': 'Jedno volání LLM', 'L_call.why': 'Agenti nejsou potřeba. Dobrý prompt, příklady a retrieval úkol pokryjí. Každá vyšší příčka přidává latenci, cenu a místa selhání.', 'L_call.cost': 'Základní cena.',
      'L_workflow.short': 'Workflow', 'L_workflow.title': 'Workflow: řetězení nebo routing', 'L_workflow.why': 'Postup určuje kód, model vykonává kroky. Je to předvídatelné a levné. Mezi kroky vlož programové gates.', 'L_workflow.cost': 'Několik volání, bez agentního cyklu.',
      'L_single.short': 'Jeden agent', 'L_single.title': 'Jeden agent + skills + tool search', 'L_single.why': 'Výchozí volba roku 2026. Znalosti se načítají přes skills, nástroje na požádání přes tool search. Nerozděluj bez důvodu: každé rozdělení znamená „tichou poštu“ a tokeny navíc.', 'L_single.cost': 'Agentní cyklus: podle Anthropicu zhruba 4× tokenů oproti běžnému chatu.',
      'L_sub_ctx.short': 'Subagent: kontext', 'L_sub_ctx.title': 'Subagent na průzkum', 'L_sub_ctx.why': 'Šum se usadí v jednorázovém okně, nahoru přijde krátké summary. Nejde o úsporu okna: s 1M a automatickou compaction dochází zřídka. Jde o to, aby dlouhý výstup nejel v main až do konce relace. Pokud potřebuješ celou konverzaci a sdílenou cache, vezmi fork.', 'L_sub_ctx.cost': 'Tokenů přibývá, někdy i času: čerstvý subagent musí kontext sesbírat znovu.',
      'L_sub_tools.short': 'Subagent: nástroje', 'L_sub_tools.title': 'Subagent s úzkou sadou nástrojů', 'L_sub_tools.why': 'Vlastní role, vlastní prompt, vlastní allowlist nástrojů. Main agent se přestane plést v nástrojích a protichůdných instrukcích.', 'L_sub_tools.cost': 'Je potřeba soběstačný brief: subagent konverzaci nevidí.',
      'L_verify.short': 'Ověření', 'L_verify.title': 'Verification subagent', 'L_verify.why': 'Samostatný kontext a skeptický prompt: kontroluje, co udělal někdo jiný. Změna neupravuje vlastní kontroly. Tento pattern funguje skoro všude.', 'L_verify.cost': 'Jeden průchod navíc, obvykle se vyplatí.',
      'L_harness.short': 'Harness', 'L_harness.title': 'Harness pro dlouhý úkol', 'L_harness.why': 'Initializer, progress file, feature list a samostatný evaluator. Každá relace začíná čtením stavu ze souborů, ne z paměti.', 'L_harness.cost': 'Vyplatí se u úkolů, které se nevejdou do jednoho okna.',
      'L_seq.short': 'Jeden agent: řetězec', 'L_seq.title': 'Jeden agent na sekvenční úkol', 'L_seq.why': 'Kroky na sobě závisí, není co paralelizovat. Na takových úkolech tým prohrává s jedním agentem: Google/MIT naměřili −39 až −70 % na sekvenčním plánování. Subagenta můžeš zavolat cíleně: na hlučné vyhledávání nebo nezávislou kontrolu.', 'L_seq.cost': 'Cena jednoho agentního cyklu, bez násobku za koordinaci.',
      'L_team.short': 'Teams', 'L_team.title': 'Agent teams', 'L_team.why': 'Teammates jsou samostatné relace se sdíleným task list a přímým posíláním zpráv. Má to smysl, jen když workeři opravdu potřebují mluvit spolu.', 'L_team.cost': 'Podle dokumentace zhruba 7× tokenů v plan mode; funkce je experimental.',
      'L_par_sub.short': 'Paralelně', 'L_par_sub.title': 'Paralelní subagenti', 'L_par_sub.why': 'Několik subagentů na pozadí, každý na svou část. Plán drží main agent, turn po turnu.', 'L_par_sub.cost': 'Multi-agent: 3–10× tokenů oproti jednomu agentovi.',
      'L_wf.short': 'Dynamic workflow', 'L_wf.title': 'Dynamic workflow', 'L_wf.why': 'Plán leží v JS skriptu: <code>parallel</code> a <code>pipeline</code>, desítky až stovky agentů, deterministický replay a obnovení. Do kontextu Clauda přijde jen výsledek.', 'L_wf.cost': 'Ve výchozím stavu až 16 agentů najednou a až 1 000 na běh.',
      'L_batch.short': '/batch', 'L_batch.title': '/batch', 'L_batch.why': 'Skill rozseká jednu velkou úpravu mezi 5–30 subagentů, každého ve vlastním worktree.', 'L_batch.cost': 'Paralelní subagenti, izolace přes worktree.',
      'L_boundary.short': 'Hranice oprávnění', 'L_boundary.title': 'Samostatný agent na hranici oprávnění', 'L_boundary.why': 'Bezpečnostní hranice je legitimní důvod dělit, i když kvalita netrpí. V Claude Code je to subagent s vlastními <code>tools</code>, <code>permissionMode</code> a <code>isolation: worktree</code>: reviewer s <code>tools: Read, Grep, Glob</code> nemůže upravovat kód a zajišťuje to Claude Code, ne prompt.', 'L_boundary.cost': 'Jako u subagenta: brief musí být soběstačný.',
    },
  };
  const t = A.makeT(T);

  // Questions: id → answer targets (texts are `${id}.q`, `${id}.hint`, `${id}.${i}`). Leaves: role + chapters to read.
  const Q = {
    start: ['L_call', 'steps'],
    steps: ['L_workflow', 'agent'],
    agent: ['L_single', 'L_sub_ctx', 'decomp', 'L_sub_tools', 'L_verify', 'L_harness', 'L_boundary'],
    decomp: ['par', 'L_seq'],
    par: ['L_team', 'scale'],
    scale: ['L_par_sub', 'L_wf', 'L_batch'],
  };
  // go: '<chapter>/<concept or section>' opens the section that holds it; 'lab:<id>' opens a lab.
  const L = {
    L_call: { role: 'state', go: ['basics/ladder'] },
    L_workflow: { role: 'code', go: ['patterns/workflows', 'loops/gates'] },
    L_single: { role: 'orch', go: ['split/single-loop'] },
    L_sub_ctx: { role: 'work', go: ['subagents/what', 'split/three-reasons'] },
    L_sub_tools: { role: 'work', go: ['subagents/tools', 'tools/design'] },
    L_verify: { role: 'eval', go: ['split/verifier', 'verification/checks'] },
    L_harness: { role: 'orch', go: ['longrun/harnesses', 'loops/goal'] },
    L_seq: { role: 'orch', go: ['split/scaling-data', 'lab:scaling'] },
    L_team: { role: 'work', go: ['teams/when-team', 'lab:teamflow'] },
    L_par_sub: { role: 'work', go: ['subagents/invoke'] },
    L_wf: { role: 'code', go: ['workflows/dynamic-workflows'] },
    L_batch: { role: 'work', go: ['workflows/five-ways'] },
    L_boundary: { role: 'work', go: ['split/split-axes', 'security/sandbox-identity'] },
  };
  function goLink(target) {
    if (target.startsWith('lab:')) {
      const lab = A.labs[target.slice(4)];
      return lab ? h('a', { class: 'btn small', href: `#/lab/${lab.id}` }, t('labLink', { title: lab.title })) : null;
    }
    const [id, focus] = target.split('/');
    const c = A.chapterById(id);
    if (!c) return null;
    const secs = A.sectionsOf(c);
    const sec = secs && focus ? secs[A.resolveSection(c, focus).idx] : null;
    return h('a', { class: 'btn small', href: focus ? `#/ch/${id}/${focus}` : `#/ch/${id}` },
      sec ? t('sectionLink', { num: sec.num, title: sec.title }) : t('chapter', { num: A.pad2(c.num), title: c.title }));
  }

  // Tree layout: DFS order of leaves gives rows; internal nodes sit at the mean of their children.
  function layout() {
    const pos = {}, edges = [];
    let row = 0;
    function walk(id, depth) {
      if (L[id]) { pos[id] = { depth, row: row++ }; return pos[id].row; }
      const rows = Q[id].map((to) => { edges.push([id, to]); return walk(to, depth + 1); });
      pos[id] = { depth, row: rows.reduce((a, b) => a + b, 0) / rows.length };
      return pos[id].row;
    }
    walk('start', 0);
    const depth = Math.max(...Object.values(pos).map((p) => p.depth));
    return { pos, edges, rows: row, depth };
  }

  function mount(root) {
    const { pos, edges, rows, depth } = layout();
    const COL = 70, ROW = 36, X0 = 14, Y0 = 20;
    const TW = X0 + depth * COL + 160, TH = Y0 * 2 + (rows - 1) * ROW;
    const xy = (id) => [X0 + pos[id].depth * COL, Y0 + pos[id].row * ROW];
    const svg = s('svg', { viewBox: `0 0 ${TW} ${TH}`, role: 'group', 'aria-label': t('tree') });
    const edgeEls = {}, nodeEls = {};
    edges.forEach(([a, b]) => {
      const [x1, y1] = xy(a), [x2, y2] = xy(b);
      const mx = (x1 + x2) / 2;
      const p = s('path', { class: 'wt-edge', d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}` });
      svg.appendChild(p);
      edgeEls[`${a}>${b}`] = p;
    });
    Object.keys(pos).forEach((id) => {
      const [x, y] = xy(id);
      const leaf = !!L[id];
      const g = s('g', { class: `wt-node${leaf ? ' leaf' : ''}${leaf ? ` role-${L[id].role}` : ''}`, transform: `translate(${x},${y})`, style: 'cursor:pointer' },
        s('circle', { r: leaf ? 6.5 : 5 }),
        leaf ? s('text', { x: 11, y: 3.5 }, t(`${id}.short`)) : null);
      A.clickable(g, () => jump(id));
      g.setAttribute('aria-label', A.strip(t(leaf ? `${id}.short` : `${id}.q`)));
      svg.appendChild(g);
      nodeEls[id] = g;
    });

    let path = ['start'];
    const card = h('div', { class: 'card wiz-card', style: { padding: '18px' } });
    const tree = h('div', { class: 'card wiz-tree', style: { padding: '12px' } }, h('div', { class: 'block-title' }, t('tree')), svg,
      h('div', { class: 'lab-note' }, t('treeNote')));
    root.appendChild(h('div', { class: 'wiz' }, card, tree));

    // parent map for jumping straight to a node
    const parent = {};
    edges.forEach(([a, b]) => { parent[b] = a; });
    function jump(id) {
      const p = [id];
      while (parent[p[0]]) p.unshift(parent[p[0]]);
      path = p; draw();
    }

    function draw() {
      const cur = path[path.length - 1];
      Object.values(edgeEls).forEach((e) => e.classList.remove('on'));
      Object.values(nodeEls).forEach((n) => n.classList.remove('on', 'cur'));
      path.forEach((id, i) => {
        nodeEls[id].classList.add('on');
        if (i) edgeEls[`${path[i - 1]}>${id}`].classList.add('on');
      });
      nodeEls[cur].classList.add('cur');

      card.innerHTML = '';
      const crumbs = h('div', { class: 'wiz-crumbs' });
      path.slice(0, -1).forEach((id, i) => {
        const b = h('button', { type: 'button' }, `${i + 1}. ${shortQ(id)}`);
        b.onclick = () => { path = path.slice(0, i + 1); draw(); };
        crumbs.appendChild(b);
      });
      const body = h('div', { class: 'wiz-anim' });
      if (Q[cur]) {
        body.append(
          h('div', { class: 'kicker', style: { marginBottom: '8px' } }, t('question', { n: path.length })),
          h('div', { class: 'wiz-q' }, t(`${cur}.q`)),
          h('div', { class: 'wiz-hint' }, t(`${cur}.hint`)),
          h('div', { class: 'wiz-opts' }, Q[cur].map((to, i) => h('button', { class: 'wiz-opt', type: 'button', onclick: () => { path = path.concat(to); draw(); } }, t(`${cur}.${i}`)))));
      } else {
        const l = L[cur];
        body.append(h('div', { class: `wiz-result role-${l.role}` },
          h('div', { class: 'kicker' }, t('rec')),
          h('h3', null, t(`${cur}.title`)),
          h('div', { class: 'why', html: t(`${cur}.why`) }),
          h('div', { class: 'cost' }, '⚖ ', t(`${cur}.cost`)),
          h('div', { class: 'go' },
            l.go.map(goLink),
            h('button', { class: 'btn small', type: 'button', onclick: () => { path = ['start']; draw(); } }, t('again')))));
      }
      card.append(crumbs, body);
    }
    function shortQ(id) {
      return t(`${id}.short`);
    }
    draw();
    return { destroy() {} };
  }

  A.addLab({ id: 'wizard', T, icon: '🧭', chapter: 'split', mount });
})();
