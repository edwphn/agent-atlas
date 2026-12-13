/* Map v2 (experimental prototype): one agent system seen from seven perspectives. Route #/map-v2. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;

  /* ------------------------------------------------------------------ */
  /* Strings                                                             */
  /* ------------------------------------------------------------------ */
  const T = {
    en: {
      kicker: 'Map v2 · experimental prototype',
      tabs: 'Perspectives',
      hint: 'Point at any element to see what it is.',
      close: 'Close',
      chLink: 'Chapter {num}: {title} →',
      labLink: '◈ {title} →',
      svgLabel: 'Diagram of an agent system, perspective: {p}',

      p_anatomy: 'Anatomy', q_anatomy: 'What is an agent made of?',
      p_execution: 'Execution', q_execution: 'How is work performed?',
      p_context: 'Context', q_context: 'What does an agent know and remember?',
      p_coordination: 'Coordination', q_coordination: 'How do multiple agents work together?',
      p_lifecycle: 'Lifecycle', q_lifecycle: 'How does the system persist over time?',
      p_control: 'Control', q_control: 'How is the system constrained and verified?',
      p_economics: 'Economics', q_economics: 'What resources does the system consume?',

      n_user: 'User', i_user: 'Gives the task, answers questions and receives the result.',
      n_llm: 'LLM', i_llm: 'The model. Text in, text out. It cannot run anything itself: a tool call is only a request written as text.',
      n_runtime: 'Agent runtime', i_runtime: 'Ordinary code around the model, also called the harness. It builds the context, calls the LLM in a loop, executes tool calls and decides when to stop.',
      n_loop: 'Agent loop', i_loop: 'The core of the runtime: call the model, run the requested tool, append the result, repeat until no tool call is left.',
      n_instr: 'Instructions', i_instr: 'System prompt, rules and project files such as CLAUDE.md. They go into the context on every call.',
      n_ctx: 'Context window', i_ctx: 'Everything the LLM sees in one call. The model keeps nothing between calls: the runtime sends the whole context again every time.',
      n_tools: 'Tools', i_tools: 'Functions with a name, a description and parameters. The LLM asks for them, the runtime runs them.',
      n_env: 'Environment', i_env: 'Files, shell, network, external services: the place where actions actually take effect.',
      n_storage: 'Persistent storage', i_storage: 'Files, git, memory notes, databases. It outlives the session; the context does not.',
      n_w: 'Worker', i_w: 'A separate agent with its own context window. It gets a brief, does the work and returns a short result.',
      n_wctx: 'Worker context', i_wctx: 'Independent of the coordinator’s context. The heavy reading stays here and never reaches the coordinator.',
      n_gate: 'Permission gate', i_gate: 'Code that checks every tool call before it runs: allow, deny or ask a person.',
      n_approve: 'Human approval', i_approve: 'A person confirms or rejects a risky action before it happens.',
      n_sandbox: 'Sandbox', i_sandbox: 'Limits what tools can reach: which folders, which network, which commands. Enforced by the operating system, not by the prompt.',
      n_verify: 'Verification', i_verify: 'Tests, linters or a separate checker agent. A result counts only after an independent check.',
      n_stop: 'Stop condition', i_stop: 'What ends the loop: the task is done, a turn limit is reached, or a time or money budget runs out.',
      n_timeline: 'Timeline', i_timeline: 'Time runs left to right. A session lasts as long as its context; work survives it only through storage.',
      n_chart: 'Input tokens per call', i_chart: 'One bar per model call, illustrative numbers. The whole context is sent every time, so input grows turn after turn.',

      tag_runtime: 'Agent runtime', tag_ctx: 'Context window', tag_sandbox: 'Sandbox', tag_time: 'Time →',
      tag_chart: 'Input tokens per call · illustrative',
      tokens: '{n}k tokens',
      s1: 'session 1', s2: 'session 2', saved: 'saved', lost: 'interrupted', carried: 'state from storage',
      seg_instr: 'instructions', seg_task: 'task', seg_mem: 'memory', seg_call: 'tool call', seg_obs: 'observation', seg_sum: 'summary', seg_ans: 'answer',
      pk_task: 'task', pk_context: 'context', pk_result: 'result', pk_answer: 'answer', pk_brief: 'brief', pk_summary: 'summary',
      pk_memory: 'memory', pk_progress: 'progress', pk_notes: 'notes', pk_text: 'text', pk_denied: 'denied', pk_tests: 'tests',
      pk_fail: 'fail', pk_stop: 'stop',
      turn: 'turn {n}',
      c_calls: 'model calls', c_in: 'input tokens', c_out: 'output tokens', c_tools: 'tool calls', c_time: 'seconds', c_hint: 'Illustrative numbers',

      'anatomy.1': 'The <b>LLM</b> takes text and returns text. It cannot act on its own.',
      'anatomy.2': 'The <b>runtime</b> is ordinary code. It calls the LLM in a loop and executes what the LLM asks for.',
      'anatomy.3': '<b>Instructions</b> go into the context on every call.',
      'anatomy.4': 'The <b>context window</b> holds everything the LLM sees in one call.',
      'anatomy.5': '<b>Tools</b> are functions the runtime runs at the LLM’s request.',
      'anatomy.6': 'The <b>environment</b> is where actions take effect: files, shell, network.',

      'execution.1': 'The user gives a task. The runtime puts it into the context next to the instructions.',
      'execution.2': 'The runtime sends the whole context to the LLM.',
      'execution.3': 'The LLM replies with a tool call. It is only text: nothing has run yet.',
      'execution.4': 'The runtime executes the tool in the environment.',
      'execution.5': 'The result comes back as an observation and is appended to the context.',
      'execution.6': 'Next turn: the LLM sees the observation and asks for one more tool.',
      'execution.7': 'No tool call this time: the answer goes to the user and the loop ends.',

      'context.1': 'At the start the context holds the instructions and the task.',
      'context.2': 'Memory notes from persistent storage are loaded too.',
      'context.3': 'Every tool result is appended as an observation. The context only grows.',
      'context.4': 'The model remembers nothing between calls: the runtime sends everything again.',
      'context.5': 'When the context fills up, old observations are compacted into a short summary.',
      'context.6': 'What must outlive the session is written to persistent storage.',

      'coordination.1': 'The coordinator gets the task and plans how to split it.',
      'coordination.2': 'Each worker gets a short brief and starts with its own empty context.',
      'coordination.3': 'The heavy reading happens in the workers’ contexts.',
      'coordination.4': 'Only short summaries come back to the coordinator.',
      'coordination.5': 'The coordinator’s context stays small. It combines the results and answers.',

      'lifecycle.1': 'Session 1: the agent works and its context fills up.',
      'lifecycle.2': 'Progress is saved outside the context: files, git, a progress note.',
      'lifecycle.3': 'An interruption: a crash, a timeout or a full context. The context is gone.',
      'lifecycle.4': 'Session 2 starts with an empty context: only the instructions.',
      'lifecycle.5': 'It reads the saved progress and continues where session 1 stopped.',

      'control.1': 'The LLM asks to read a file. The permission gate allows it.',
      'control.2': 'The LLM asks for a deploy. That needs a person, so the gate asks.',
      'control.3': 'The person rejects it. The command never runs.',
      'control.4': 'Whatever does run stays inside the sandbox: allowed folders, no open network.',
      'control.5': 'Before finishing, verification checks the result. A failure goes back into the context.',
      'control.6': 'A stop condition ends the loop: done, a turn limit or a budget.',

      'economics.1': 'Call 1: the context is small, about 3k tokens in.',
      'economics.2': 'A tool runs. Its output is appended to the context.',
      'economics.3': 'Call 2 sends everything again, about 7k tokens, and another tool runs.',
      'economics.4': 'Call 3: about 13k tokens in. Each call pays again for all the earlier text.',
      'economics.5': 'Call 4 answers: about 19k tokens in. Four calls, about 42k input tokens in total.',
      'economics.done': 'Illustrative numbers. Input grows every turn, so cost grows faster than the number of calls.',
    },
    ru: {
      kicker: 'Карта v2 · экспериментальный прототип',
      tabs: 'Ракурсы',
      hint: 'Наведите на любой элемент, чтобы узнать, что это.',
      close: 'Закрыть',
      chLink: 'Глава {num}: {title} →',
      labLink: '◈ {title} →',
      svgLabel: 'Схема агентной системы, ракурс: {p}',

      p_anatomy: 'Анатомия', q_anatomy: 'Из чего состоит агент?',
      p_execution: 'Исполнение', q_execution: 'Как выполняется работа?',
      p_context: 'Контекст', q_context: 'Что агент знает и помнит?',
      p_coordination: 'Координация', q_coordination: 'Как несколько агентов работают вместе?',
      p_lifecycle: 'Жизненный цикл', q_lifecycle: 'Как система живёт во времени?',
      p_control: 'Контроль', q_control: 'Как систему ограничивают и проверяют?',
      p_economics: 'Экономика', q_economics: 'Какие ресурсы система тратит?',

      n_user: 'Пользователь', i_user: 'Ставит задачу, отвечает на вопросы и получает результат.',
      n_llm: 'LLM', i_llm: 'Модель. На входе текст, на выходе текст. Сама ничего не запускает: tool call — это только просьба, записанная текстом.',
      n_runtime: 'Runtime агента', i_runtime: 'Обычный код вокруг модели, его ещё называют harness. Собирает контекст, вызывает LLM в цикле, выполняет tool calls и решает, когда остановиться.',
      n_loop: 'Цикл агента', i_loop: 'Сердце runtime: вызвать модель, запустить запрошенный инструмент, добавить результат, повторять, пока tool calls не кончатся.',
      n_instr: 'Инструкции', i_instr: 'System prompt, правила и файлы проекта вроде CLAUDE.md. Попадают в контекст при каждом вызове.',
      n_ctx: 'Context window', i_ctx: 'Всё, что LLM видит за один вызов. Между вызовами модель ничего не хранит: runtime каждый раз отправляет весь контекст заново.',
      n_tools: 'Инструменты', i_tools: 'Функции с именем, описанием и параметрами. LLM их запрашивает, runtime запускает.',
      n_env: 'Окружение', i_env: 'Файлы, shell, сеть, внешние сервисы: место, где действия по-настоящему что-то меняют.',
      n_storage: 'Постоянное хранилище', i_storage: 'Файлы, git, заметки памяти, базы данных. Переживает конец сессии, а контекст — нет.',
      n_w: 'Воркер', i_w: 'Отдельный агент со своим context window. Получает бриф, делает работу и возвращает короткий результат.',
      n_wctx: 'Контекст воркера', i_wctx: 'Не зависит от контекста координатора. Тяжёлое чтение остаётся здесь и до координатора не доходит.',
      n_gate: 'Проверка разрешений', i_gate: 'Код, который проверяет каждый tool call до запуска: разрешить, запретить или спросить человека.',
      n_approve: 'Одобрение человеком', i_approve: 'Человек подтверждает или отклоняет рискованное действие до того, как оно случится.',
      n_sandbox: 'Песочница', i_sandbox: 'Ограничивает, куда дотягиваются инструменты: какие папки, какая сеть, какие команды. Держится на операционной системе, а не на промпте.',
      n_verify: 'Проверка', i_verify: 'Тесты, линтеры или отдельный агент-проверяющий. Результат засчитывается только после независимой проверки.',
      n_stop: 'Условие остановки', i_stop: 'Что завершает цикл: задача сделана, достигнут лимит ходов, кончился бюджет времени или денег.',
      n_timeline: 'Шкала времени', i_timeline: 'Время идёт слева направо. Сессия живёт, пока жив её контекст; работа переживает её только через хранилище.',
      n_chart: 'Входные токены на вызов', i_chart: 'Столбец — один вызов модели, числа условные. Весь контекст отправляется каждый раз, поэтому вход растёт с каждым ходом.',

      tag_runtime: 'Runtime агента', tag_ctx: 'Context window', tag_sandbox: 'Песочница', tag_time: 'Время →',
      tag_chart: 'Входные токены на вызов · условно',
      tokens: '{n}k токенов',
      s1: 'сессия 1', s2: 'сессия 2', saved: 'сохранено', lost: 'прервано', carried: 'состояние из хранилища',
      seg_instr: 'инструкции', seg_task: 'задача', seg_mem: 'память', seg_call: 'tool call', seg_obs: 'наблюдение', seg_sum: 'сводка', seg_ans: 'ответ',
      pk_task: 'задача', pk_context: 'контекст', pk_result: 'результат', pk_answer: 'ответ', pk_brief: 'бриф', pk_summary: 'сводка',
      pk_memory: 'память', pk_progress: 'прогресс', pk_notes: 'заметки', pk_text: 'текст', pk_denied: 'отказ', pk_tests: 'тесты',
      pk_fail: 'провал', pk_stop: 'стоп',
      turn: 'ход {n}',
      c_calls: 'вызовы модели', c_in: 'входные токены', c_out: 'выходные токены', c_tools: 'tool calls', c_time: 'секунды', c_hint: 'Числа условные',

      'anatomy.1': '<b>LLM</b> принимает текст и возвращает текст. Сама она ничего не делает.',
      'anatomy.2': '<b>Runtime</b> — обычный код. Он вызывает LLM в цикле и выполняет то, о чём она просит.',
      'anatomy.3': '<b>Инструкции</b> попадают в контекст при каждом вызове.',
      'anatomy.4': '<b>Context window</b> — всё, что LLM видит за один вызов.',
      'anatomy.5': '<b>Инструменты</b> — функции, которые runtime запускает по просьбе LLM.',
      'anatomy.6': '<b>Окружение</b> — где действия меняют мир: файлы, shell, сеть.',

      'execution.1': 'Пользователь ставит задачу. Runtime кладёт её в контекст рядом с инструкциями.',
      'execution.2': 'Runtime отправляет LLM весь контекст.',
      'execution.3': 'LLM отвечает tool call. Это только текст: пока ничего не запущено.',
      'execution.4': 'Runtime выполняет инструмент в окружении.',
      'execution.5': 'Результат возвращается как наблюдение и добавляется в контекст.',
      'execution.6': 'Следующий ход: LLM видит наблюдение и просит ещё один инструмент.',
      'execution.7': 'На этот раз без tool call: ответ уходит пользователю, цикл заканчивается.',

      'context.1': 'В начале в контексте инструкции и задача.',
      'context.2': 'Из постоянного хранилища подгружаются заметки памяти.',
      'context.3': 'Каждый результат инструмента добавляется как наблюдение. Контекст только растёт.',
      'context.4': 'Между вызовами модель ничего не помнит: runtime отправляет всё заново.',
      'context.5': 'Когда контекст заполняется, старые наблюдения сжимаются в короткую сводку.',
      'context.6': 'То, что должно пережить сессию, записывается в постоянное хранилище.',

      'coordination.1': 'Координатор получает задачу и решает, как её разделить.',
      'coordination.2': 'Каждый воркер получает короткий бриф и начинает с собственного пустого контекста.',
      'coordination.3': 'Тяжёлое чтение идёт в контекстах воркеров.',
      'coordination.4': 'Координатору возвращаются только короткие сводки.',
      'coordination.5': 'Контекст координатора остаётся маленьким. Он сводит результаты и отвечает.',

      'lifecycle.1': 'Сессия 1: агент работает, контекст заполняется.',
      'lifecycle.2': 'Прогресс сохраняется вне контекста: файлы, git, заметка о прогрессе.',
      'lifecycle.3': 'Прерывание: сбой, тайм-аут или переполненный контекст. Контекст потерян.',
      'lifecycle.4': 'Сессия 2 начинается с пустого контекста: только инструкции.',
      'lifecycle.5': 'Она читает сохранённый прогресс и продолжает с места, где остановилась сессия 1.',

      'control.1': 'LLM просит прочитать файл. Проверка разрешений пропускает.',
      'control.2': 'LLM просит деплой. Для этого нужен человек, и проверка спрашивает его.',
      'control.3': 'Человек отказывает. Команда так и не запускается.',
      'control.4': 'Всё, что запускается, остаётся внутри песочницы: разрешённые папки, закрытая сеть.',
      'control.5': 'Перед завершением проверка смотрит результат. Провал возвращается в контекст.',
      'control.6': 'Условие остановки завершает цикл: готово, лимит ходов или бюджет.',

      'economics.1': 'Вызов 1: контекст маленький, на входе около 3k токенов.',
      'economics.2': 'Работает инструмент. Его вывод добавляется в контекст.',
      'economics.3': 'Вызов 2 снова отправляет всё, около 7k токенов, и запускается ещё инструмент.',
      'economics.4': 'Вызов 3: около 13k токенов на входе. Каждый вызов снова оплачивает весь прежний текст.',
      'economics.5': 'Вызов 4 даёт ответ: около 19k токенов на входе. Четыре вызова, всего около 42k входных токенов.',
      'economics.done': 'Числа условные. Вход растёт с каждым ходом, поэтому стоимость растёт быстрее числа вызовов.',
    },
    cs: {
      kicker: 'Mapa v2 · experimentální prototyp',
      tabs: 'Pohledy',
      hint: 'Najeď na libovolný prvek a uvidíš, co to je.',
      close: 'Zavřít',
      chLink: 'Kapitola {num}: {title} →',
      labLink: '◈ {title} →',
      svgLabel: 'Schéma agentního systému, pohled: {p}',

      p_anatomy: 'Anatomie', q_anatomy: 'Z čeho se agent skládá?',
      p_execution: 'Provádění', q_execution: 'Jak se práce vykonává?',
      p_context: 'Kontext', q_context: 'Co agent ví a pamatuje si?',
      p_coordination: 'Koordinace', q_coordination: 'Jak spolu pracuje více agentů?',
      p_lifecycle: 'Životní cyklus', q_lifecycle: 'Jak systém přetrvává v čase?',
      p_control: 'Kontrola', q_control: 'Jak se systém omezuje a ověřuje?',
      p_economics: 'Ekonomika', q_economics: 'Jaké zdroje systém spotřebovává?',

      n_user: 'Uživatel', i_user: 'Zadává úkol, odpovídá na otázky a dostává výsledek.',
      n_llm: 'LLM', i_llm: 'Model. Dovnitř text, ven text. Sám nic nespouští: tool call je jen žádost zapsaná textem.',
      n_runtime: 'Runtime agenta', i_runtime: 'Obyčejný kód kolem modelu, říká se mu také harness. Skládá kontext, volá LLM ve smyčce, provádí tool calls a rozhoduje, kdy skončit.',
      n_loop: 'Smyčka agenta', i_loop: 'Jádro runtime: zavolat model, spustit požadovaný nástroj, přidat výsledek, opakovat, dokud nezbude žádný tool call.',
      n_instr: 'Instrukce', i_instr: 'System prompt, pravidla a soubory projektu jako CLAUDE.md. Do kontextu jdou při každém volání.',
      n_ctx: 'Context window', i_ctx: 'Vše, co LLM vidí v jednom volání. Mezi voláními si model nic nedrží: runtime pokaždé posílá celý kontext znovu.',
      n_tools: 'Nástroje', i_tools: 'Funkce s názvem, popisem a parametry. LLM o ně žádá, runtime je spouští.',
      n_env: 'Prostředí', i_env: 'Soubory, shell, síť, externí služby: místo, kde akce opravdu něco mění.',
      n_storage: 'Trvalé úložiště', i_storage: 'Soubory, git, poznámky paměti, databáze. Přežije konec session, kontext ne.',
      n_w: 'Worker', i_w: 'Samostatný agent s vlastním context window. Dostane zadání, udělá práci a vrátí krátký výsledek.',
      n_wctx: 'Kontext workera', i_wctx: 'Nezávisí na kontextu koordinátora. Těžké čtení zůstává tady a ke koordinátorovi se nedostane.',
      n_gate: 'Kontrola oprávnění', i_gate: 'Kód, který před spuštěním prověří každý tool call: povolit, zakázat, nebo se zeptat člověka.',
      n_approve: 'Schválení člověkem', i_approve: 'Člověk potvrdí nebo odmítne riskantní akci dřív, než se stane.',
      n_sandbox: 'Sandbox', i_sandbox: 'Omezuje, kam nástroje dosáhnou: které složky, jaká síť, které příkazy. Hlídá ho operační systém, ne prompt.',
      n_verify: 'Ověření', i_verify: 'Testy, lintery nebo samostatný kontrolní agent. Výsledek platí až po nezávislé kontrole.',
      n_stop: 'Podmínka zastavení', i_stop: 'Co ukončí smyčku: úkol je hotový, došel limit tahů, nebo rozpočet času či peněz.',
      n_timeline: 'Časová osa', i_timeline: 'Čas běží zleva doprava. Session žije, dokud žije její kontext; práce ji přežije jen přes úložiště.',
      n_chart: 'Vstupní tokeny na volání', i_chart: 'Sloupec je jedno volání modelu, čísla jsou ilustrační. Celý kontext se posílá pokaždé, takže vstup roste s každým tahem.',

      tag_runtime: 'Runtime agenta', tag_ctx: 'Context window', tag_sandbox: 'Sandbox', tag_time: 'Čas →',
      tag_chart: 'Vstupní tokeny na volání · ilustrační',
      tokens: '{n}k tokenů',
      s1: 'session 1', s2: 'session 2', saved: 'uloženo', lost: 'přerušeno', carried: 'stav z úložiště',
      seg_instr: 'instrukce', seg_task: 'úkol', seg_mem: 'paměť', seg_call: 'tool call', seg_obs: 'pozorování', seg_sum: 'shrnutí', seg_ans: 'odpověď',
      pk_task: 'úkol', pk_context: 'kontext', pk_result: 'výsledek', pk_answer: 'odpověď', pk_brief: 'zadání', pk_summary: 'shrnutí',
      pk_memory: 'paměť', pk_progress: 'postup', pk_notes: 'poznámky', pk_text: 'text', pk_denied: 'zamítnuto', pk_tests: 'testy',
      pk_fail: 'selhání', pk_stop: 'stop',
      turn: 'tah {n}',
      c_calls: 'volání modelu', c_in: 'vstupní tokeny', c_out: 'výstupní tokeny', c_tools: 'tool calls', c_time: 'sekundy', c_hint: 'Ilustrační čísla',

      'anatomy.1': '<b>LLM</b> přijímá text a vrací text. Sám nic neudělá.',
      'anatomy.2': '<b>Runtime</b> je obyčejný kód. Volá LLM ve smyčce a provádí, o co LLM požádá.',
      'anatomy.3': '<b>Instrukce</b> jdou do kontextu při každém volání.',
      'anatomy.4': '<b>Context window</b> obsahuje vše, co LLM vidí v jednom volání.',
      'anatomy.5': '<b>Nástroje</b> jsou funkce, které runtime spouští na žádost LLM.',
      'anatomy.6': '<b>Prostředí</b> je místo, kde akce mají účinek: soubory, shell, síť.',

      'execution.1': 'Uživatel zadá úkol. Runtime ho vloží do kontextu vedle instrukcí.',
      'execution.2': 'Runtime pošle LLM celý kontext.',
      'execution.3': 'LLM odpoví tool callem. Je to jen text: zatím nic neběží.',
      'execution.4': 'Runtime provede nástroj v prostředí.',
      'execution.5': 'Výsledek se vrátí jako pozorování a přidá se do kontextu.',
      'execution.6': 'Další tah: LLM vidí pozorování a žádá ještě jeden nástroj.',
      'execution.7': 'Tentokrát bez tool callu: odpověď jde uživateli a smyčka končí.',

      'context.1': 'Na začátku jsou v kontextu instrukce a úkol.',
      'context.2': 'Z trvalého úložiště se načtou i poznámky paměti.',
      'context.3': 'Každý výsledek nástroje se přidá jako pozorování. Kontext jen roste.',
      'context.4': 'Mezi voláními si model nic nepamatuje: runtime posílá všechno znovu.',
      'context.5': 'Když se kontext zaplní, stará pozorování se zhustí do krátkého shrnutí.',
      'context.6': 'Co má přežít session, se zapíše do trvalého úložiště.',

      'coordination.1': 'Koordinátor dostane úkol a naplánuje, jak ho rozdělit.',
      'coordination.2': 'Každý worker dostane krátké zadání a začíná s vlastním prázdným kontextem.',
      'coordination.3': 'Těžké čtení probíhá v kontextech workerů.',
      'coordination.4': 'Ke koordinátorovi se vracejí jen krátká shrnutí.',
      'coordination.5': 'Kontext koordinátora zůstává malý. Spojí výsledky a odpoví.',

      'lifecycle.1': 'Session 1: agent pracuje a jeho kontext se plní.',
      'lifecycle.2': 'Postup se ukládá mimo kontext: soubory, git, poznámka o postupu.',
      'lifecycle.3': 'Přerušení: pád, timeout nebo plný kontext. Kontext je pryč.',
      'lifecycle.4': 'Session 2 začíná s prázdným kontextem: jen instrukce.',
      'lifecycle.5': 'Přečte uložený postup a pokračuje tam, kde session 1 skončila.',

      'control.1': 'LLM chce přečíst soubor. Kontrola oprávnění to povolí.',
      'control.2': 'LLM chce deploy. K tomu je potřeba člověk, takže se kontrola zeptá.',
      'control.3': 'Člověk odmítne. Příkaz se nikdy nespustí.',
      'control.4': 'Co se spustí, zůstává uvnitř sandboxu: povolené složky, zavřená síť.',
      'control.5': 'Před dokončením ověření zkontroluje výsledek. Selhání se vrací do kontextu.',
      'control.6': 'Podmínka zastavení ukončí smyčku: hotovo, limit tahů nebo rozpočet.',

      'economics.1': 'Volání 1: kontext je malý, na vstupu asi 3k tokenů.',
      'economics.2': 'Běží nástroj. Jeho výstup se přidá do kontextu.',
      'economics.3': 'Volání 2 posílá všechno znovu, asi 7k tokenů, a běží další nástroj.',
      'economics.4': 'Volání 3: asi 13k tokenů na vstupu. Každé volání znovu platí za celý dřívější text.',
      'economics.5': 'Volání 4 odpoví: asi 19k tokenů na vstupu. Čtyři volání, celkem asi 42k vstupních tokenů.',
      'economics.done': 'Ilustrační čísla. Vstup roste s každým tahem, takže cena roste rychleji než počet volání.',
    },
  };
  A.mapV2T = T; // read by tools/validate.mjs
  const t = A.makeT(T);

  /* ------------------------------------------------------------------ */
  /* Model: elements, positions, links                                   */
  /* ------------------------------------------------------------------ */
  const W = 1000, H = 540;
  const WORKER_Y = [140, 262, 384];
  const NODES = [
    { id: 'user', x: 70, y: 300, r: 26, role: 'human', glyph: '☺', label: () => t('n_user') },
    { id: 'llm', x: 390, y: 62, r: 34, role: 'orch', glyph: 'LLM' },
    { id: 'loop', x: 390, y: 205, shape: 'box', w: 96, h: 40, role: 'code', glyph: '⟳', glyphSize: 20, label: () => t('n_loop') },
    { id: 'stop', x: 250, y: 175, r: 16, role: 'bad', glyph: '■', label: () => t('n_stop') },
    { id: 'instr', x: 250, y: 300, shape: 'doc', w: 40, h: 50, role: 'state', glyph: '≡', label: () => t('n_instr') },
    { id: 'ctx', x: 440, y: 322, shape: 'box', w: 200, h: 116, rx: 12, role: 'state' },
    { id: 'gate', x: 630, y: 205, shape: 'box', w: 32, h: 32, rx: 8, role: 'code', glyph: '⛨', glyphSize: 15 },
    { id: 'approve', x: 630, y: 82, r: 20, role: 'human', glyph: '?', label: () => t('n_approve') },
    { id: 'tools', x: 740, y: 205, shape: 'box', w: 120, h: 40, role: 'tool', glyph: 'read · edit · bash', glyphSize: 10.5, label: () => t('n_tools') },
    { id: 'env', x: 890, y: 205, shape: 'box', w: 84, h: 40, role: 'tool', glyph: '▤ $ ◍', glyphSize: 13, label: () => t('n_env') },
    { id: 'storage', x: 790, y: 360, shape: 'box', w: 140, h: 40, role: 'state', glyph: '▤  ⎇  ✎', glyphSize: 14, label: () => t('n_storage') },
    { id: 'verify', x: 890, y: 360, r: 22, role: 'eval', glyph: '✓', label: () => t('n_verify') },
    ...WORKER_Y.flatMap((y, i) => [
      { id: `w${i}`, x: 760, y, r: 22, role: 'work', glyph: String(i + 1), label: () => `${t('n_w')} ${i + 1}`, info: 'w' },
      { id: `wc${i}`, x: 885, y, shape: 'box', w: 110, h: 24, rx: 6, role: 'state', info: 'wctx' },
    ]),
  ];
  const EDGES = [
    ['user', 'loop'], ['loop', 'llm'], ['instr', 'ctx'], ['loop', 'ctx'], ['loop', 'tools'], ['tools', 'env'],
    ['loop', 'gate'], ['gate', 'tools'], ['gate', 'approve'], ['ctx', 'storage'], ['env', 'verify'], ['verify', 'ctx'], ['stop', 'loop'],
    ['loop', 'w0'], ['loop', 'w1'], ['loop', 'w2', -60], ['w0', 'wc0'], ['w1', 'wc1'], ['w2', 'wc2'],
  ];
  const BASE = ['user', 'llm', 'loop', 'instr', 'ctx'];
  const BASE_E = ['user>loop', 'loop>llm', 'instr>ctx', 'loop>ctx'];
  const WORK = ['w0', 'w1', 'w2', 'wc0', 'wc1', 'wc2'];
  const PERSP = [
    { id: 'anatomy', nodes: [...BASE, 'tools', 'env'], edges: [...BASE_E, 'loop>tools', 'tools>env'], frames: ['runtime'] },
    { id: 'execution', nodes: [...BASE, 'tools', 'env'], edges: [...BASE_E, 'loop>tools', 'tools>env'], frames: ['runtime'] },
    { id: 'context', nodes: [...BASE, 'tools', 'env', 'storage'], edges: [...BASE_E, 'loop>tools', 'tools>env', 'ctx>storage'], frames: ['runtime'] },
    { id: 'coordination', nodes: [...BASE, ...WORK], edges: [...BASE_E, 'loop>w0', 'loop>w1', 'loop>w2', 'w0>wc0', 'w1>wc1', 'w2>wc2'], frames: ['runtime'] },
    { id: 'lifecycle', nodes: [...BASE, 'storage'], edges: [...BASE_E, 'ctx>storage'], frames: ['runtime', 'timeline'] },
    { id: 'control', nodes: [...BASE, 'tools', 'env', 'gate', 'approve', 'verify', 'stop'], edges: [...BASE_E, 'loop>gate', 'gate>tools', 'tools>env', 'gate>approve', 'env>verify', 'verify>ctx', 'stop>loop'], frames: ['runtime', 'sandbox'] },
    { id: 'economics', nodes: [...BASE, 'tools', 'env'], edges: [...BASE_E, 'loop>tools', 'tools>env'], frames: ['runtime', 'chart'] },
  ];
  // Where each element is explained in depth: [kind, id, focus].
  const LINKS = {
    user: [['ch', 'human', 'oversight']],
    llm: [['ch', 'basics']],
    runtime: [['ch', 'longrun', 'harnesses'], ['lab', 'harness']],
    loop: [['ch', 'patterns', 'agents'], ['lab', 'patterns']],
    instr: [['ch', 'subagents', 'config']],
    ctx: [['ch', 'ctxcost'], ['lab', 'context']],
    tools: [['ch', 'tools']],
    env: [['ch', 'sandbox']],
    storage: [['ch', 'memory', 'memory']],
    w: [['ch', 'subagents'], ['lab', 'topologies']],
    wctx: [['ch', 'split'], ['lab', 'context']],
    gate: [['ch', 'security'], ['lab', 'sandbox']],
    approve: [['ch', 'human', 'oversight'], ['lab', 'oversight']],
    sandbox: [['ch', 'sandbox'], ['lab', 'sandbox']],
    verify: [['ch', 'verification'], ['lab', 'reviewloop']],
    stop: [['ch', 'loops', 'gates']],
    timeline: [['ch', 'longrun'], ['lab', 'harness']],
    chart: [['ch', 'ctxcost'], ['lab', 'ctxcost']],
  };
  const ROLE_OF = { runtime: 'code', sandbox: 'code', timeline: 'state', chart: 'state', w: 'work', wctx: 'state' };

  /* ------------------------------------------------------------------ */
  /* Page                                                                */
  /* ------------------------------------------------------------------ */
  A.renderMapV2 = function () {
    const V = A.viz;
    let cur = Math.max(0, PERSP.findIndex((p) => p.id === A.store.get('mapv2', 'anatomy')));
    const kmt = (n) => `${Number(n).toLocaleString(A.lang, { maximumFractionDigits: 1 })}`;

    const qEl = h('h1', { class: 'm2-q' });
    const tabs = h('div', { class: 'm2-tabs', role: 'tablist', 'aria-label': t('tabs') });
    const svg = s('svg', { class: 'm2-svg', viewBox: `0 0 ${W} ${H}`, role: 'img' });
    const stage = h('div', { class: 'm2-stage' }, svg);
    const info = h('div', { class: 'm2-info', 'aria-live': 'polite' });
    const playerHost = h('div', { class: 'm2-player' });
    const page = h('div', { class: 'page m2' },
      h('div', { class: 'm2-head' }, h('div', { class: 'kicker' }, t('kicker')), qEl),
      tabs, stage, info, playerHost);

    /* ---- player first: the graph runs on its clock ---- */
    // The real scenario is set at the end, once everything it uses exists.
    const player = V.player(playerHost, { observe: stage, steps: 0, run: async () => {} });
    const g = new V.Graph(svg, player.clock, {
      nodes: NODES.map((n) => Object.assign({}, n, { label: n.label ? n.label() : null })),
      edges: EDGES.map(([from, to, bend]) => ({ from, to, bend })),
    });

    /* ---- frames: runtime, sandbox, timeline, chart (below the graph layers) ---- */
    const fLayer = s('g');
    svg.insertBefore(fLayer, svg.firstChild);
    const frame = (id, role, x, y, w, hh, tag) => {
      const el = s('g', { class: `m2-frame role-${role}` },
        s('rect', { class: 'vz-group', x, y, width: w, height: hh, rx: 16 }),
        tag ? s('text', { class: 'vz-tag', x: x + 12, y: y + 18 }, tag) : null);
      fLayer.appendChild(el);
      return el;
    };
    const frames = {
      runtime: frame('runtime', 'code', 180, 128, 420, 300, t('tag_runtime')),
      sandbox: frame('sandbox', 'code', 664, 166, 292, 94, t('tag_sandbox')),
      timeline: s('g', { class: 'm2-frame m2-tl' }),
      chart: s('g', { class: 'm2-frame m2-chart' }),
    };
    fLayer.append(frames.timeline, frames.chart);

    /* ---- context window contents ---- */
    const SEG_ROLE = { instr: 'state', task: 'human', mem: 'state', call: 'orch', obs: 'tool', sum: 'work', ans: 'orch' };
    const ctx = (() => {
      const n = g.nodes.get('ctx');
      const box = s('g', { class: 'm2-ctx' });
      const total = s('text', { class: 'm2-ctx-total', x: 92, y: -42 });
      const rows = s('g');
      box.append(s('text', { class: 'vz-tag', x: -90, y: -42 }, t('tag_ctx')), total, rows);
      n.el.querySelector('.vz-inner').appendChild(box);
      let list = [];
      const PX = 6, MAX = 108, ROW = 11, TOP = -34;
      const sum = () => list.reduce((a, x) => a + x.k, 0);
      const drawTotal = () => { total.textContent = t('tokens', { n: kmt(sum()) }); };
      const layout = () => list.forEach((x, i) => x.el.setAttribute('transform', `translate(-90,${TOP + i * ROW})`));
      function make(kind, k) {
        const w = Math.max(3, Math.min(MAX, k * PX));
        const bar = s('rect', { class: 'm2-seg', width: 0, height: ROW - 2, rx: 2 });
        const lbl = s('text', { class: 'm2-seg-lbl', x: 4, y: ROW / 2 - 0.5 }, `${t(`seg_${kind}`)} · ${kmt(k)}k`);
        const el = s('g', { class: `role-${SEG_ROLE[kind]}` }, bar, lbl);
        rows.appendChild(el);
        const x = { kind, k, el, bar, lbl, w };
        list.push(x);
        layout();
        return x;
      }
      const grow = (x, p) => { x.bar.setAttribute('width', x.w * p); x.lbl.setAttribute('x', x.w * p + 4); };
      return {
        reset(items) {
          rows.innerHTML = ''; list = [];
          (items || []).forEach(([kind, k]) => grow(make(kind, k), 1));
          drawTotal();
        },
        async add(r, kind, k) {
          const x = make(kind, k);
          drawTotal();
          grow(x, 0);
          await r.tween(500, (e) => grow(x, e));
        },
        /** Observations shrink away and one summary row takes their place. */
        async compact(r, k) {
          const old = list.filter((x) => x.kind === 'obs' || x.kind === 'call');
          await r.tween(700, (e) => old.forEach((x) => { grow(x, 1 - e); x.el.style.opacity = 1 - e; }));
          old.forEach((x) => x.el.remove());
          list = list.filter((x) => !old.includes(x));
          layout();
          await this.add(r, 'sum', k);
        },
        async clear(r) {
          const all = list.slice();
          await r.tween(600, (e) => all.forEach((x) => { x.el.style.opacity = 1 - e; }));
          this.reset();
        },
        get total() { return sum(); },
      };
    })();

    /* ---- worker contexts: one fill bar each ---- */
    const wbars = [0, 1, 2].map((i) => {
      const n = g.nodes.get(`wc${i}`);
      const bar = s('rect', { class: 'm2-wbar', x: -50, y: -6, height: 12, width: 0, rx: 3 });
      const txt = s('text', { class: 'm2-wtxt', x: 50, y: 0.5 });
      const el = s('g', { class: 'role-work' }, s('rect', { class: 'm2-wtrack', x: -50, y: -6, width: 100, height: 12, rx: 3 }), bar);
      n.el.querySelector('.vz-inner').append(el, txt);
      const set = (k) => { bar.setAttribute('width', Math.min(100, k * 2.5)); txt.textContent = `${kmt(Math.round(k))}k`; };
      return { set, async to(r, k, ms) { const from = this.k || 0; this.k = k; await r.tween(ms || 900, (e) => set(from + (k - from) * e)); }, k: 0 };
    });
    const wReset = (ks) => wbars.forEach((b, i) => { b.k = ks ? ks[i] : 0; b.set(b.k); });

    /* ---- timeline (lifecycle) ---- */
    const tl = (() => {
      const el = frames.timeline;
      const s1 = s('rect', { class: 'm2-sess', x: 200, y: 486, height: 20, rx: 6, width: 0 });
      const s2 = s('rect', { class: 'm2-sess', x: 490, y: 486, height: 20, rx: 6, width: 0 });
      const l1 = s('text', { class: 'm2-sess-lbl', x: 210, y: 496.5 }, t('s1'));
      const l2 = s('text', { class: 'm2-sess-lbl', x: 500, y: 496.5 }, t('s2'));
      const save = s('g', { class: 'role-state' }, s('circle', { class: 'm2-dot', cx: 410, cy: 496, r: 6 }), s('text', { class: 'm2-tl-note', x: 410, y: 525 }, t('saved')));
      const cut = s('g', { class: 'role-bad' }, s('text', { class: 'm2-cut', x: 462, y: 497 }, '✕'), s('text', { class: 'm2-tl-note', x: 462, y: 525 }, t('lost')));
      const arc = s('g', { class: 'role-state' }, s('path', { class: 'm2-arc', d: 'M410 488 C 420 456, 480 456, 494 484' }), s('text', { class: 'm2-tl-note', x: 452, y: 458 }, t('carried')));
      el.append(
        s('rect', { class: 'm2-hit', x: 180, y: 452, width: 780, height: 82 }),
        s('text', { class: 'vz-tag', x: 192, y: 470 }, t('tag_time')),
        s('line', { class: 'm2-axis', x1: 190, y1: 512, x2: 950, y2: 512 }),
        s('g', { class: 'role-code' }, s1, s2), l1, l2, save, cut, arc);
      const parts = { save, cut, arc, l1, l2 };
      const show = (k, on) => parts[k].classList.toggle('m2-gone', !on);
      return {
        set(a, b, on) { s1.setAttribute('width', a); s2.setAttribute('width', b); ['save', 'cut', 'arc'].forEach((k) => show(k, on.includes(k))); show('l1', a > 70); show('l2', b > 70); },
        async grow(r, which, from, to, ms) { const el2 = which === 1 ? s1 : s2; await r.tween(ms, (e) => { const w = from + (to - from) * e; el2.setAttribute('width', w); show(which === 1 ? 'l1' : 'l2', w > 70); }); },
        show,
      };
    })();

    /* ---- chart (economics) ---- */
    const chart = (() => {
      const el = frames.chart;
      el.append(
        s('rect', { class: 'm2-hit', x: 180, y: 440, width: 440, height: 96 }),
        s('text', { class: 'vz-tag', x: 192, y: 456 }, t('tag_chart')),
        s('line', { class: 'm2-axis', x1: 190, y1: 528, x2: 560, y2: 528 }));
      const bars = [0, 1, 2, 3].map((i) => {
        const x = 214 + i * 84;
        const r = s('rect', { class: 'm2-bar', x, width: 44, y: 528, height: 0, rx: 3 });
        const v = s('text', { class: 'm2-bar-v', x: x + 22, y: 524 });
        el.append(s('g', { class: 'role-orch' }, r), v);
        return { r, v };
      });
      const set = (i, k) => { const hh = (k / 19) * 52; bars[i].r.setAttribute('y', 528 - hh); bars[i].r.setAttribute('height', hh); bars[i].v.setAttribute('y', 524 - hh); bars[i].v.textContent = k ? `${kmt(k)}k` : ''; };
      return { set, reset(ks) { bars.forEach((b, i) => set(i, ks ? ks[i] : 0)); }, async grow(r, i, k) { await r.tween(600, (e) => set(i, k * e)); set(i, k); } };
    })();

    /* ---- element lookup, spotlight, info ---- */
    const elOf = (id) => frames[id] || (g.nodes.get(id) || {}).el;
    const infoKey = (id) => { const n = NODES.find((x) => x.id === id); return (n && n.info) || id; };
    function lit(ids) {
      svg.classList.toggle('m2-spot', !!ids);
      svg.querySelectorAll('.m2-lit').forEach((x) => x.classList.remove('m2-lit'));
      (ids || []).forEach((id) => { const e = elOf(id); if (e) e.classList.add('m2-lit'); });
    }
    let pinned = null;
    function linkEl([kind, id, focus]) {
      if (kind === 'lab') { const l = A.labs[id]; return l ? h('a', { href: `#/lab/${id}` }, t('labLink', { title: l.title })) : null; }
      const c = A.chapterById(id);
      return c ? h('a', { href: `#/ch/${id}${focus ? `/${focus}` : ''}` }, t('chLink', { num: A.pad2(c.num), title: c.title })) : null;
    }
    function showInfo(id) {
      info.innerHTML = '';
      svg.querySelectorAll('.m2-hl').forEach((x) => x.classList.remove('m2-hl'));
      svg.classList.toggle('m2-hover', !!id);
      if (!id) { info.appendChild(h('span', { class: 'muted' }, t('hint'))); return; }
      const e = elOf(id); if (e) e.classList.add('m2-hl');
      const key = infoKey(id);
      const role = ROLE_OF[key] || (NODES.find((x) => x.id === id) || {}).role || 'state';
      info.append(
        h('b', { class: `m2-info-name role-${role}` }, h('i'), t(`n_${key}`)),
        h('span', { class: 'm2-info-text' }, t(`i_${key}`)),
        h('span', { class: 'm2-info-links' }, (LINKS[key] || []).map(linkEl)),
        pinned ? h('button', { type: 'button', class: 'm2-info-x', 'aria-label': t('close'), title: t('close'), onclick: () => { pinned = null; showInfo(null); } }, '✕') : null);
    }
    const bindInfo = (el, id) => {
      el.addEventListener('pointerenter', () => { if (!pinned) showInfo(id); });
      el.addEventListener('pointerleave', () => { if (!pinned) showInfo(null); });
      el.addEventListener('focus', () => showInfo(id));
      el.addEventListener('blur', () => { if (!pinned) showInfo(null); });
      A.clickable(el, () => { pinned = pinned === id ? null : id; showInfo(pinned || id); });
      el.setAttribute('aria-label', t(`n_${infoKey(id)}`));
    };
    g.nodes.forEach((n, id) => bindInfo(n.el, id));
    Object.keys(frames).forEach((id) => bindInfo(frames[id], id));

    /* ---- perspective visibility ---- */
    function applyPersp() {
      const p = PERSP[cur];
      g.nodes.forEach((n, id) => n.el.classList.toggle('m2-off', !p.nodes.includes(id)));
      g.edges.forEach((e, id) => e.el.classList.toggle('hid', !p.edges.includes(id)));
      Object.keys(frames).forEach((id) => frames[id].classList.toggle('m2-off', !p.frames.includes(id)));
      qEl.textContent = t(`q_${p.id}`);
      svg.setAttribute('aria-label', t('svgLabel', { p: t(`p_${p.id}`) }));
      tabs.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-selected', i === cur ? 'true' : 'false'); b.tabIndex = i === cur ? 0 : -1; });
      pinned = null; showInfo(null);
    }
    function choose(i, focus) {
      if (i === cur) return;
      cur = i;
      A.store.set('mapv2', PERSP[i].id);
      applyPersp();
      player.setScenario(scenario(PERSP[i].id), !A.reducedMotion);
      if (focus) tabs.children[i].focus();
    }
    PERSP.forEach((p, i) => tabs.appendChild(h('button', { type: 'button', role: 'tab', onclick: () => choose(i) },
      h('span', { class: 'm2-num' }, A.pad2(i + 1)), h('span', null, t(`p_${p.id}`)))));
    tabs.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); e.stopPropagation();
      choose((cur + (e.key === 'ArrowRight' ? 1 : PERSP.length - 1)) % PERSP.length, true);
    });
    const onKey = (e) => {
      const tg = e.target || {};
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName || '') || document.querySelector('.palette-back')) return;
      const k = Number(e.key);
      if (k >= 1 && k <= PERSP.length) choose(k - 1);
      else if (e.key === 'Escape' && pinned) { pinned = null; showInfo(null); }
    };
    document.addEventListener('keydown', onKey);

    /* ------------------------------------------------------------------ */
    /* Scenarios: reset() draws a still picture, run() animates it          */
    /* ------------------------------------------------------------------ */
    function clean() {
      lit(null);
      g.clearFx();
      g.nodes.forEach((n, id) => { g.state(id, null); g.badge(id, null); });
      frames.sandbox.classList.remove('m2-pulse');
    }
    function scenario(id) {
      const S = SCN[id];
      return {
        steps: S.steps,
        counters: S.counters ? S.counters() : null,
        done: S.done ? t(S.done) : null,
        idle: `<b>${t(`p_${id}`)}</b> · ${A.t('player.idle')}`,
        reset() { clean(); S.still(); },
        async run(r) { clean(); S.clear(); await S.run(r); },
      };
    }
    const go = (a, b, o) => g.send(a, b, Object.assign({ dur: 850 }, o));
    const P = (k) => t(`pk_${k}`);

    const SCN = {
      anatomy: {
        steps: 6,
        still() { ctx.reset([['instr', 2], ['task', 0.5]]); },
        clear() { ctx.reset(); },
        async run(r) {
          await r.step(t('anatomy.1')); lit(['llm', 'loop']); g.state('llm', 'active');
          await go('loop', 'llm', { label: P('text'), role: 'code' }); await go('llm', 'loop', { label: P('text') }); await r.wait(500);
          await r.step(t('anatomy.2')); g.state('llm', null); lit(['runtime', 'loop', 'llm']); g.state('loop', 'busy'); await r.wait(1600);
          await r.step(t('anatomy.3')); g.state('loop', null); lit(['instr', 'ctx']); await go('instr', 'ctx', { role: 'state' }); await ctx.add(r, 'instr', 2); await r.wait(500);
          await r.step(t('anatomy.4')); lit(['ctx', 'user', 'loop']); await go('user', 'loop', { label: P('task') }); await go('loop', 'ctx', { role: 'human' }); await ctx.add(r, 'task', 0.5); await r.wait(600);
          await r.step(t('anatomy.5')); lit(['tools', 'loop']); g.state('tools', 'active'); await go('loop', 'tools', { role: 'code' }); await r.wait(600);
          await r.step(t('anatomy.6')); g.state('tools', null); lit(['env', 'tools']); g.state('env', 'active'); await go('tools', 'env', { role: 'tool' }); await r.wait(900);
          g.state('env', null); lit(null);
        },
      },
      execution: {
        steps: 7,
        still() { ctx.reset([['instr', 2], ['task', 0.5], ['call', 0.2], ['obs', 4]]); },
        clear() { ctx.reset(); },
        async run(r) {
          const toolTrip = async (lbl) => {
            await go('loop', 'tools', { role: 'code', label: lbl }); await go('tools', 'env', { role: 'tool' });
            g.state('env', 'busy'); await r.wait(500); g.state('env', null);
          };
          const back = async () => { await go('env', 'tools', { role: 'tool', label: P('result') }); await go('tools', 'loop', { role: 'tool' }); await go('loop', 'ctx', { role: 'tool', dur: 600 }); };
          await r.step(t('execution.1')); g.state('user', 'active'); await go('user', 'loop', { label: P('task') }); g.state('user', null);
          await ctx.add(r, 'instr', 2); await go('loop', 'ctx', { role: 'human', dur: 600 }); await ctx.add(r, 'task', 0.5);
          await r.step(t('execution.2')); g.badge('loop', t('turn', { n: 1 })); await go('loop', 'llm', { role: 'state', label: P('context') }); g.state('llm', 'busy'); await r.wait(700);
          await r.step(t('execution.3')); g.state('llm', null); await go('llm', 'loop', { label: 'tool_call' }); await ctx.add(r, 'call', 0.2);
          await r.step(t('execution.4')); await toolTrip('read');
          await r.step(t('execution.5')); await back(); await ctx.add(r, 'obs', 4);
          await r.step(t('execution.6')); g.badge('loop', t('turn', { n: 2 })); await go('loop', 'llm', { role: 'state', label: P('context') });
          g.state('llm', 'busy'); await r.wait(500); g.state('llm', null); await go('llm', 'loop', { label: 'tool_call' }); await ctx.add(r, 'call', 0.2);
          await toolTrip('edit'); await back(); await ctx.add(r, 'obs', 1);
          await r.step(t('execution.7')); g.badge('loop', t('turn', { n: 3 })); await go('loop', 'llm', { role: 'state', label: P('context') });
          g.state('llm', 'busy'); await r.wait(500); g.state('llm', null); await go('llm', 'loop', { label: P('answer') }); await ctx.add(r, 'ans', 0.3);
          await go('loop', 'user', { role: 'orch', label: P('answer') }); g.state('user', 'active'); g.badge('loop', '✓', 'ok');
        },
      },
      context: {
        steps: 6,
        still() { ctx.reset([['instr', 2], ['task', 0.5], ['mem', 1.5], ['obs', 6], ['obs', 9]]); },
        clear() { ctx.reset(); },
        async run(r) {
          await r.step(t('context.1')); lit(['ctx', 'instr', 'user', 'loop']);
          await go('instr', 'ctx', { role: 'state' }); await ctx.add(r, 'instr', 2);
          await go('user', 'loop', { label: P('task') }); await go('loop', 'ctx', { role: 'human', dur: 600 }); await ctx.add(r, 'task', 0.5);
          await r.step(t('context.2')); lit(['ctx', 'storage']); await go('storage', 'ctx', { role: 'state', label: P('memory') }); await ctx.add(r, 'mem', 1.5);
          await r.step(t('context.3')); lit(['ctx', 'loop', 'tools', 'env']);
          for (const k of [6, 9]) {
            await go('loop', 'tools', { role: 'code', dur: 600 }); await go('tools', 'env', { role: 'tool', dur: 600 });
            await go('env', 'tools', { role: 'tool', dur: 600 }); await go('tools', 'loop', { role: 'tool', dur: 600 });
            await go('loop', 'ctx', { role: 'tool', dur: 500 }); await ctx.add(r, 'obs', k);
          }
          await r.step(t('context.4')); lit(['ctx', 'loop', 'llm']); await go('loop', 'llm', { role: 'state', label: `${kmt(ctx.total)}k` }); g.state('llm', 'busy'); await r.wait(600); g.state('llm', null);
          await r.step(t('context.5')); lit(['ctx', 'runtime', 'loop']); await ctx.compact(r, 2); await r.wait(400);
          await r.step(t('context.6')); lit(['ctx', 'storage']); await go('ctx', 'storage', { role: 'state', label: P('notes') }); await g.ping('storage'); lit(null);
        },
      },
      coordination: {
        steps: 5,
        still() { ctx.reset([['instr', 2], ['task', 0.5], ['sum', 1], ['sum', 1], ['sum', 1]]); wReset([31, 24, 36]); },
        clear() { ctx.reset(); wReset(); },
        async run(r) {
          const ws = [0, 1, 2];
          await r.step(t('coordination.1')); await go('user', 'loop', { label: P('task') }); await ctx.add(r, 'instr', 2); await ctx.add(r, 'task', 0.5);
          await go('loop', 'llm', { role: 'state' }); g.state('llm', 'busy'); await r.wait(500); g.state('llm', null); await go('llm', 'loop', {});
          await r.step(t('coordination.2')); await r.all(ws.map(async (i) => { await r.wait(i * 150); await go('loop', `w${i}`, { role: 'orch', label: i === 0 ? P('brief') : null }); g.state(`w${i}`, 'busy'); await wbars[i].to(r, 2, 400); }));
          await r.step(t('coordination.3')); lit(['w0', 'w1', 'w2', 'wc0', 'wc1', 'wc2']); await r.all([31, 24, 36].map((k, i) => wbars[i].to(r, k, 1600 + i * 300)));
          await r.step(t('coordination.4')); lit(null); await r.all(ws.map(async (i) => { await r.wait(i * 200); g.state(`w${i}`, 'done'); await go(`w${i}`, 'loop', { role: 'work', label: i === 0 ? P('summary') : null }); }));
          for (let i = 0; i < ws.length; i++) await ctx.add(r, 'sum', 1);
          await r.step(t('coordination.5')); lit(['ctx', 'loop', 'llm', 'user']); await go('loop', 'llm', { role: 'state' }); g.state('llm', 'busy'); await r.wait(500); g.state('llm', null);
          await go('llm', 'loop', { label: P('answer') }); await go('loop', 'user', { role: 'orch', label: P('answer') }); g.state('user', 'active'); lit(null);
        },
      },
      lifecycle: {
        steps: 5,
        still() { ctx.reset([['instr', 2], ['mem', 1], ['obs', 5]]); tl.set(240, 300, ['save', 'cut', 'arc']); },
        clear() { ctx.reset(); tl.set(0, 0, []); },
        async run(r) {
          await r.step(t('lifecycle.1')); lit(['timeline', 'ctx', 'loop']); g.state('loop', 'busy'); await ctx.add(r, 'instr', 2);
          await r.all([tl.grow(r, 1, 0, 200, 2400), (async () => { await ctx.add(r, 'task', 0.5); await go('loop', 'ctx', { role: 'tool' }); await ctx.add(r, 'obs', 6); await go('loop', 'ctx', { role: 'tool' }); await ctx.add(r, 'obs', 8); })()]);
          await r.step(t('lifecycle.2')); lit(['ctx', 'storage', 'timeline']); await go('ctx', 'storage', { role: 'state', label: P('progress') }); tl.show('save', true); await g.ping('storage'); await tl.grow(r, 1, 200, 240, 500);
          await r.step(t('lifecycle.3')); lit(['timeline', 'ctx', 'loop']); tl.show('cut', true); g.state('loop', 'fail'); await ctx.clear(r); await r.wait(500);
          await r.step(t('lifecycle.4')); g.state('loop', null); await r.all([tl.grow(r, 2, 0, 90, 900), (async () => { await go('instr', 'ctx', { role: 'state' }); await ctx.add(r, 'instr', 2); })()]);
          await r.step(t('lifecycle.5')); lit(['storage', 'ctx', 'timeline']); tl.show('arc', true); await go('storage', 'ctx', { role: 'state', label: P('progress') }); await ctx.add(r, 'mem', 1);
          lit(null); g.state('loop', 'busy'); await r.all([tl.grow(r, 2, 90, 300, 1800), (async () => { await go('loop', 'ctx', { role: 'tool' }); await ctx.add(r, 'obs', 5); })()]); g.state('loop', null);
        },
      },
      control: {
        steps: 6,
        still() { ctx.reset([['instr', 2], ['task', 0.5]]); },
        clear() { ctx.reset([['instr', 2], ['task', 0.5]]); },
        async run(r) {
          await r.step(t('control.1')); lit(['llm', 'loop', 'gate', 'tools', 'env']); await go('llm', 'loop', { label: 'read' }); await go('loop', 'gate', { role: 'code' });
          g.badge('gate', '✓', 'ok'); await r.wait(400); await go('gate', 'tools', { role: 'code' }); await go('tools', 'env', { role: 'tool' }); g.badge('gate', null);
          await r.step(t('control.2')); lit(['llm', 'loop', 'gate', 'approve']); await go('llm', 'loop', { label: 'deploy' }); await go('loop', 'gate', { role: 'code' });
          g.badge('gate', '?', 'eval'); await go('gate', 'approve', { role: 'code', label: '?' }); g.state('approve', 'busy'); await r.wait(900);
          await r.step(t('control.3')); g.state('approve', null); await go('approve', 'gate', { role: 'human', label: '✕' }); g.state('gate', 'fail'); g.badge('gate', '✕', 'bad');
          await go('gate', 'loop', { role: 'bad', label: P('denied') }); await r.wait(500); g.state('gate', null); g.badge('gate', null);
          await r.step(t('control.4')); lit(['sandbox', 'tools', 'env']); frames.sandbox.classList.add('m2-pulse'); await go('tools', 'env', { role: 'tool' }); await go('env', 'tools', { role: 'tool' }); await r.wait(700); frames.sandbox.classList.remove('m2-pulse');
          await r.step(t('control.5')); lit(['env', 'verify', 'ctx', 'loop', 'gate', 'tools']); await go('env', 'verify', { role: 'eval', label: P('tests') }); g.badge('verify', '✕', 'bad');
          await go('verify', 'ctx', { role: 'bad', label: P('fail') }); await ctx.add(r, 'obs', 0.6); g.badge('verify', null);
          await go('loop', 'gate', { role: 'code', dur: 600 }); await go('gate', 'tools', { role: 'code', dur: 600 }); await go('tools', 'env', { role: 'tool', dur: 600 });
          await go('env', 'verify', { role: 'eval', label: P('tests') }); g.badge('verify', '✓', 'ok'); await r.wait(500);
          await r.step(t('control.6')); lit(['stop', 'loop', 'user']); g.state('stop', 'active'); await go('stop', 'loop', { role: 'bad', label: P('stop') });
          await go('loop', 'user', { role: 'orch', label: P('answer') }); g.state('user', 'active'); lit(null);
        },
      },
      economics: {
        steps: 5,
        done: 'economics.done',
        counters: () => [
          { id: 'calls', label: t('c_calls'), role: 'orch', hint: t('c_hint') },
          { id: 'in', label: t('c_in'), role: 'state', hint: t('c_hint') },
          { id: 'out', label: t('c_out'), role: 'orch', hint: t('c_hint') },
          { id: 'tools', label: t('c_tools'), role: 'tool', hint: t('c_hint') },
          { id: 'time', label: t('c_time'), role: 'code', hint: t('c_hint') },
        ],
        still() { ctx.reset([['instr', 2], ['task', 1], ['obs', 4], ['obs', 5], ['obs', 6]]); chart.reset([3, 7.3, 12.6, 18.9]); },
        clear() { ctx.reset(); chart.reset(); },
        async run(r) {
          const tot = { calls: 0, in: 0, out: 0, tools: 0, time: 0 };
          const put = () => { r.setCount('calls', tot.calls); r.setCount('in', `${kmt(tot.in)}k`); r.setCount('out', `${kmt(tot.out)}k`); r.setCount('tools', tot.tools); r.setCount('time', tot.time); };
          const call = async (i, inK, outK, sec, last) => {
            await go('loop', 'llm', { role: 'state', label: `${kmt(inK)}k` }); g.state('llm', 'busy'); await chart.grow(r, i, inK); g.state('llm', null);
            await go('llm', 'loop', { label: last ? P('answer') : 'tool_call' });
            tot.calls++; tot.in += inK; tot.out += outK; tot.time += sec; put();
          };
          const tool = async (k) => {
            await go('loop', 'tools', { role: 'code', dur: 600 }); await go('tools', 'env', { role: 'tool', dur: 600 });
            await go('env', 'tools', { role: 'tool', dur: 600 }); await go('tools', 'loop', { role: 'tool', dur: 600 });
            await ctx.add(r, 'obs', k); tot.tools++; tot.time += 1; put();
          };
          put();
          await r.step(t('economics.1')); await ctx.add(r, 'instr', 2); await ctx.add(r, 'task', 1); await call(0, 3, 0.3, 3);
          await r.step(t('economics.2')); await tool(4);
          await r.step(t('economics.3')); await call(1, 7.3, 0.3, 4); await tool(5);
          await r.step(t('economics.4')); await call(2, 12.6, 0.3, 5); await tool(6);
          await r.step(t('economics.5')); await call(3, 18.9, 0.5, 6, true); await go('loop', 'user', { role: 'orch', label: P('answer') });
        },
      },
    };

    applyPersp();
    player.setScenario(scenario(PERSP[cur].id), false);
    A._cleanups.push(() => { player.destroy(); document.removeEventListener('keydown', onKey); });
    return page;
  };
})();
