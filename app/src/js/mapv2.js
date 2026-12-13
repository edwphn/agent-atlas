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

  /* English-only strings for the redesigned Anatomy and Execution (experimental, not translated yet). */
  const NEW = {
    en: {
      n_agent: 'Agent', i_agent: 'The whole system that acts: runtime, model, instructions and tools together. The LLM is one part of it, not the agent itself. The boundary is logical: the parts need not be separate processes.',
      i_llm: 'The model. Input in, output out: it predicts text, nothing else. It runs no tools, reads no files and keeps no memory between calls. A tool call is only structured text that asks the runtime to act.',
      i_runtime: 'Ordinary code, also called the harness. It owns the loop: keeps the message history, builds each model input, calls the LLM, executes the tool calls it proposes and decides when to stop.',
      i_loop: 'The control flow inside the runtime: build the input, call the model, and if the reply contains a tool call, run it, record the result and go round again. No tool call means the answer is ready.',
      i_instr: 'The system prompt: rules and project notes such as CLAUDE.md. The runtime puts them at the top of every model input.',
      n_ctx: 'Context: message history', i_ctx: 'The conversation as the runtime stores it: user messages, the model’s replies including tool calls, and tool results. The model keeps none of it; every call receives the whole history again.',
      i_tools: 'Functions the runtime can call, each with a name, a description and parameters. Their definitions go to the model so it can ask for them; only the runtime executes them.',
      i_env: 'What the tools act on: files, the shell, external APIs. Here a workspace with report.txt.',
      i_storage: 'Files, git, memory notes, databases. It outlives the session; the context does not.',
      i_user: 'Types the request into a terminal and receives the answer.',

      tag_agent: 'Agent · logical boundary',
      tag_runtime: 'Runtime · harness code',
      tag_llm_in: 'Input · this call',
      tag_llm_out: 'Output',
      tag_hist: 'Context · message history kept by the runtime',
      tag_instr: 'Instructions',
      tag_tools: 'Tools · functions',
      tag_env: 'Environment',
      tag_storage: 'Persistent storage',
      tag_loop: 'Agent loop · control flow',
      tag_user: 'User',
      core_sub: 'inference',
      core_note: 'stateless',
      call_n: 'call {n}',
      expand: 'Show full messages',
      collapse: 'Show one line per message',

      st_recv: 'receive', st_build: 'build input', st_call: 'call LLM', st_decide: 'tool call?', st_run: 'run tool',
      st_record: 'record result', st_deliver: 'deliver answer', yes: 'yes', no: 'no',
      instr_text: 'You are a helpful agent. Use tools to read files; never guess their contents. Answer in one sentence.',
      fn_read: 'returns the text of a file', fn_write: 'writes text to a file', fn_run: 'runs a shell command',
      s_offered: 'offered', s_running: '▶ running', s_done: '✓ done', s_reading: 'reading…',
      env_src: 'src/ · 12 files', env_api: 'api.example.com', env_shell: 'shell',
      sto_1: 'memory.md', sto_2: 'sessions/', sto_3: 'git history',

      k_request: 'Request', k_input: 'Model input', k_call: 'Tool call · proposed', k_exec: 'Execute', k_result: 'Tool result', k_answer: 'Answer',
      k_system: 'system', k_tools: 'tools ×3', k_msgs: 'messages ×{n}',
      r_system: 'system', r_user: 'user', r_assistant: 'assistant', r_tool: 'tool', r_memory: 'memory', r_summary: 'worker',
      t_proposed: 'proposed', t_executed: 'executed',
      q_text: 'How many lines are in report.txt?',
      a_text: 'report.txt has 3 lines.',
      in_sys: 'system: instructions',
      in_tools: 'tools: read_file, write_file, run_command',
      in_user: 'user: How many lines are in report.txt?',
      in_call: 'assistant: tool_use read_file',
      in_res: 'tool: Sales 120 · Costs 80 · Profit 40',
      out_any: 'text, or a tool call',
      in_any: 'system + tools + all messages',

      'anatomy.1': 'The <b>agent</b> is the whole system inside the dashed boundary: runtime, model, instructions and tools.',
      'anatomy.2': 'The <b>LLM</b> turns an input into an output. It runs nothing and remembers nothing.',
      'anatomy.3': 'The <b>runtime</b> is code. Its loop decides what happens next.',
      'anatomy.4': 'The <b>context</b> is the message history. The runtime keeps it and sends it with every call.',
      'anatomy.5': '<b>Tools</b> are functions the runtime executes. The <b>environment</b> is what they touch.',
      'anatomy.6': '<b>Persistent storage</b> keeps what must outlive a session.',

      l_ask: 'Asking a question', l_recv: 'Receiving the request', l_build: 'Building model input', l_call: 'Calling the model',
      l_req: 'Requesting read_file()', l_decide_yes: 'Tool call? Yes', l_exec: 'Executing read_file()', l_read: 'Reading report.txt',
      l_append: 'Appending tool result', l_build2: 'Building model input again', l_call2: 'Calling the model again',
      l_answer: 'Answering in text', l_decide_no: 'Tool call? No', l_return: 'Returning the answer',
      l_agent: 'The agent', l_llm: 'The model', l_runtime: 'The runtime', l_ctx: 'The context', l_tools: 'Tools and environment', l_storage: 'Persistent storage',
      fs_open: 'Fullscreen', fs_close: 'Exit fullscreen',
      'execution.1': 'The user submits a question.',
      'execution.2': 'The runtime assembles the model input: instructions, tool definitions and the message history.',
      'execution.3': 'The runtime invokes the LLM. The model receives the whole input and remembers nothing from before.',
      'execution.4': 'The LLM returns a structured tool call. It is only a proposal: nothing has run yet.',
      'execution.5': 'The runtime, not the model, executes <code>read_file</code>.',
      'execution.6': 'The function reads the actual file: three lines.',
      'execution.7': 'The runtime receives the tool result and records it in the message history.',
      'execution.8': 'Second invocation: the whole history again, now with the tool call and its result.',
      'execution.9': 'The model now has the data and answers in plain text, with no tool call.',
      'execution.10': 'The runtime delivers the answer. Two model calls: one to ask for the file, one to answer.',
    },
  };
  const t = A.makeT(T);
  /** Lookup order: new strings in the current language, older translated strings, then English fallbacks. */
  const tx = (k, p) => {
    for (const d of [NEW[A.lang], T[A.lang], NEW.en, T.en]) if (d && d[k] !== undefined) return String(d[k]).replace(/\{(\w+)\}/g, (m, x) => (p && p[x] != null ? p[x] : m));
    return t(k, p);
  };

  /* ------------------------------------------------------------------ */
  /* Small SVG helpers                                                   */
  /* ------------------------------------------------------------------ */
  const MONO = 0.6; // average glyph width of the mono font, in em
  const tw = (str, fs) => String(str).length * fs * MONO;
  const T_ = (x, y, str, cls, extra) => s('text', Object.assign({ x, y, class: cls }, extra || {}), str);
  /** Greedy word wrap to at most `max` characters per line. */
  function wrap(str, max) {
    const out = []; let line = '';
    String(str).split(/\s+/).forEach((w) => {
      if (!line) line = w;
      else if ((line + ' ' + w).length <= max) line += ' ' + w;
      else { out.push(line); line = w; }
    });
    if (line) out.push(line);
    return out;
  }
  const clip = (str, max) => (String(str).length > max ? `${String(str).slice(0, max - 1)}…` : String(str));
  const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const ROLES = ['orch', 'work', 'eval', 'human', 'state', 'code', 'tool', 'bad', 'ok'];

  /* ------------------------------------------------------------------ */
  /* Scene: components with per-perspective layouts, wires, payloads     */
  /* ------------------------------------------------------------------ */
  class Scene {
    constructor(svg, clock) {
      this.svg = svg; this.clock = clock;
      const defs = s('defs');
      ROLES.forEach((r) => defs.appendChild(s('marker', { id: `m2-ar-${r}`, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,1 L9,5 L0,9 z', style: `fill:var(--c-${r})` }))));
      this.lFrames = s('g'); this.lWires = s('g'); this.lComps = s('g'); this.lFx = s('g', { class: 'm2-fx' });
      svg.append(defs, this.lFrames, this.lWires, this.lComps, this.lFx);
      this.c = new Map(); this.w = new Map(); this.raf = 0;
    }
    add(def) {
      const el = s('g', { class: `m2-c role-${def.role || 'state'}${def.frame ? ' m2-frame' : ''} m2-off` });
      (def.frame ? this.lFrames : this.lComps).appendChild(el);
      const [w, h] = def.size;
      const c = Object.assign({ ports: {}, parent: null }, def, { el, lay: null });
      c.api = def.render(el, w, h, c) || {};
      this.c.set(def.id, c);
      return c;
    }
    place(c, L) {
      c.lay = Object.assign({}, L);
      if (c.frame) { c.el.setAttribute('transform', `translate(${L.x},${L.y})`); if (c.api.resize) c.api.resize(L.w, L.h); return; }
      const k = L.w ? L.w / c.size[0] : 1;
      c.lay.k = k;
      c.el.setAttribute('transform', `translate(${L.x},${L.y}) scale(${k})`);
    }
    port(ref) {
      const [id, p] = ref.split('.');
      const c = this.c.get(id), L = c.lay;
      let d = c.ports[p];
      if (typeof d === 'function') d = d(L.w || c.size[0], L.h || c.size[1], c);
      const k = c.frame ? 1 : (L.k || 1);
      return { x: L.x + d[0] * k, y: L.y + d[1] * k, d: d[2] };
    }
    wire(id, from, to, kind, via) {
      const el = s('path', { class: `m2-w m2-w-${kind || 'data'} hid` });
      this.lWires.appendChild(el);
      this.w.set(id, { id, from, to, kind, via, el, a: from.split('.')[0], b: to.split('.')[0] });
    }
    route(w) {
      const a = this.port(w.from), b = this.port(w.to);
      // A routed wire: straight segments through fixed points (keeps it clear of other components).
      if (w.via) { w.el.setAttribute('d', `M${a.x},${a.y} ${w.via(a, b).map(([x, y]) => `L${x},${y}`).join(' ')} L${b.x},${b.y}`); return; }
      const V = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };
      const len = Math.hypot(b.x - a.x, b.y - a.y), k = Math.max(12, Math.min(90, len * 0.45));
      const va = V[a.d], vb = V[b.d];
      w.el.setAttribute('d', `M${a.x},${a.y} C${a.x + va[0] * k},${a.y + va[1] * k} ${b.x + vb[0] * k},${b.y + vb[1] * k} ${b.x},${b.y}`);
    }
    routeAll() { this.w.forEach((w) => { if (!w.el.classList.contains('hid')) this.route(w); }); }
    /** Move every component to its layout for a perspective; animated unless `instant`. */
    apply(P, instant) {
      cancelAnimationFrame(this.raf);
      const targets = new Map();
      this.c.forEach((c, id) => {
        const on = P.show.includes(id);
        c.el.classList.toggle('m2-off', !on);
        const L = P.lay[id];
        if (L) targets.set(c, L);
      });
      this.w.forEach((w, id) => w.el.classList.toggle('hid', !P.wires.includes(id)));
      const from = new Map();
      targets.forEach((L, c) => from.set(c, c.lay || L));
      const step = (p) => {
        targets.forEach((L, c) => {
          const F = from.get(c), e = ease(p);
          const mix = (a, b) => (a == null || b == null ? b : a + (b - a) * e);
          this.place(c, { x: mix(F.x, L.x), y: mix(F.y, L.y), w: mix(F.w, L.w), h: mix(F.h, L.h) });
        });
        this.routeAll();
      };
      if (instant || A.reducedMotion) { step(1); return; }
      const t0 = performance.now();
      const tick = (now) => { const p = Math.min(1, (now - t0) / 650); step(p); if (p < 1) this.raf = requestAnimationFrame(tick); };
      this.raf = requestAnimationFrame(tick);
    }
    findWire(a, b) {
      for (const w of this.w.values()) if (!w.el.classList.contains('hid') && w.a === a && w.b === b) return { w, rev: false };
      for (const w of this.w.values()) if (!w.el.classList.contains('hid') && w.a === b && w.b === a) return { w, rev: true };
      return null;
    }
    center(id) { const c = this.c.get(id), L = c.lay, k = c.frame ? 1 : L.k || 1; return { x: L.x + ((L.w || c.size[0] * k) / 2), y: L.y + ((L.h || c.size[1] * k) / 2) }; }
    /** A payload card: what travels between components. */
    card(o) {
      const fs = 12, hs = 9.5;
      const lines = o.lines || [];
      const width = Math.max(tw(o.head || '', hs) + 18, ...lines.map((l) => tw(l, fs) + 18), 40);
      const height = (o.head ? 17 : 6) + lines.length * 15 + 5;
      const g = s('g', { class: `m2-card role-${o.role || 'state'}${o.dashed ? ' dashed' : ''}` });
      g.append(s('rect', { class: 'm2-card-bg', x: -width / 2, y: -height / 2, width, height, rx: 7 }));
      let y = -height / 2 + 13;
      if (o.head) { g.appendChild(T_(-width / 2 + 9, y, o.head, 'm2-card-h')); y += 15; } else y += 2;
      lines.forEach((l) => { g.appendChild(T_(-width / 2 + 9, y, l, 'm2-card-t')); y += 15; });
      return g;
    }
    /** Send something along the wire between a and b (or a straight line). Resolves on arrival. */
    send(a, b, o) {
      o = o || {};
      const f = this.findWire(a, b);
      let path, temp = null, rev = false;
      if (f && !o.to) { path = f.w.el; rev = f.rev; this.heat(f.w, o.role || 'state', rev); }
      else {
        const p = this.center(a), q = o.to || this.center(b);
        temp = s('path', { d: `M${p.x},${p.y} L${q.x},${q.y}`, fill: 'none' });
        this.lFx.appendChild(temp); path = temp;
      }
      const len = path.getTotalLength();
      const g = o.card ? this.card(Object.assign({ role: o.role }, o.card))
        : o.label ? this.card({ role: o.role, lines: [o.label] })
          : s('g', { class: `role-${o.role || 'state'}` }, s('circle', { class: 'm2-dot', r: 5 }));
      this.lFx.appendChild(g);
      const at = (q) => path.getPointAtLength((rev ? 1 - q : q) * len);
      const ms = (o.dur || 900) * A.viz.BASE_SPEED;
      return this.clock.tween(ms, (e) => { const pt = at(e); g.setAttribute('transform', `translate(${pt.x},${pt.y})`); })
        .then(() => { if (temp) temp.remove(); if (o.keep) g.classList.add('parked'); else g.remove(); },
          (err) => { g.remove(); if (temp) temp.remove(); throw err; });
    }
    heat(w, role, rev) {
      w.el.classList.add('hot');
      w.el.setAttribute('class', w.el.getAttribute('class').replace(/\brole-\w+/g, '').trim() + ` role-${role}`);
      w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
      w.el.setAttribute(rev ? 'marker-start' : 'marker-end', `url(#m2-ar-${role})`);
    }
    /** Start of a step: earlier payloads and hot wires fade out. */
    cool() {
      this.w.forEach((w) => { w.el.classList.remove('hot'); w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start'); });
      this.lFx.querySelectorAll('.parked').forEach((x) => x.remove());
    }
    clearFx() { this.lFx.innerHTML = ''; this.cool(); this.focus(null); this.label(null); }
    /** Three levels of emphasis: primary (doing the work), secondary (source, destination), background. */
    focus(primary, secondary) {
      this.svg.querySelectorAll('.m2-f1,.m2-f2,.m2-wf').forEach((x) => x.classList.remove('m2-f1', 'm2-f2', 'm2-wf'));
      this.svg.classList.toggle('m2-focus', !!primary);
      if (!primary) return;
      const set = new Set([primary, ...(secondary || [])]);
      set.forEach((id) => { const c = this.c.get(id); if (c) c.el.classList.add(id === primary ? 'm2-f1' : 'm2-f2'); });
      this.w.forEach((w) => { if (set.has(w.a) && set.has(w.b)) w.el.classList.add('m2-wf'); });
    }
    /** A short label next to the active operation. align: l (starts at x), r (ends at x), c. */
    label(text, at, role) {
      if (this.lbl) { this.lbl.remove(); this.lbl = null; }
      if (!text) return;
      const [x, y, align] = at, fs = 13, w = tw(text, fs) * 0.92 + 30, x0 = align === 'l' ? x : align === 'r' ? x - w : x - w / 2;
      this.lbl = s('g', { class: `m2-lbl role-${role || 'state'}`, transform: `translate(${x0},${y - 13})` },
        s('rect', { x: 0, y: 0, width: w, height: 26, rx: 13 }),
        s('circle', { cx: 14, cy: 13, r: 4 }),
        T_(24, 13.5, text, 'm2-lbl-t'));
      this.svg.appendChild(this.lbl);
    }
    state(id, st) {
      const c = this.c.get(id); if (!c) return;
      ['m2-active', 'm2-busy', 'm2-fail', 'm2-done'].forEach((x) => c.el.classList.remove(x));
      if (st) c.el.classList.add(`m2-${st}`);
    }
    badge(id, text, role) {
      const c = this.c.get(id); if (!c) return;
      if (c.badgeEl) { c.badgeEl.remove(); c.badgeEl = null; }
      if (text == null) return;
      const w = Math.max(20, tw(text, 11) + 12), x = c.size[0] - 4;
      c.badgeEl = s('g', { class: `role-${role || c.role}`, transform: `translate(${x},4)` },
        s('rect', { class: 'm2-badge-bg', x: -w / 2, y: -10, width: w, height: 20, rx: 10 }),
        T_(0, 0.5, text, 'm2-badge'));
      c.el.appendChild(c.badgeEl);
    }
    ping(id, role) {
      const c = this.c.get(id); if (!c) return Promise.resolve();
      const p = this.center(id), R = Math.max(c.size[0], c.size[1]) * (c.lay.k || 1) * 0.42;
      const ring = s('circle', { class: `role-${role || c.role} m2-ping`, cx: p.x, cy: p.y, r: R });
      this.lFx.appendChild(ring);
      return this.clock.tween(350, (e) => { ring.setAttribute('r', R + e * 24); ring.setAttribute('opacity', 1 - e); })
        .then(() => ring.remove(), (err) => { ring.remove(); throw err; });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Components                                                          */
  /* ------------------------------------------------------------------ */
  const box = (w, h, cls, rx) => s('rect', { class: cls || 'm2-box', x: 0, y: 0, width: w, height: h, rx: rx == null ? 12 : rx });
  const tag = (x, y, str) => T_(x, y, str, 'm2-tag');

  function frameComp(id, role, label, dashed) {
    return {
      id, role, frame: true, size: [100, 100],
      render(g) {
        const r = s('rect', { class: `m2-frame-r${dashed ? ' dashed' : ''}`, x: 0, y: 0, rx: 18 });
        const l = tag(14, 20, label);
        g.append(r, l);
        return { resize(w, h) { r.setAttribute('width', Math.max(0, w)); r.setAttribute('height', Math.max(0, h)); } };
      },
    };
  }

  const USER = {
    id: 'user', role: 'human', size: [196, 214],
    ports: { out: [196, 112, 'r'], in: [196, 176, 'r'] },
    render(g, w, h) {
      const head = s('g', { class: 'm2-person', transform: 'translate(20,14)' },
        s('circle', { cx: 0, cy: 0, r: 7 }), s('path', { d: 'M-12,20 C-12,8 12,8 12,20 Z' }));
      g.append(head, T_(42, 26, tx('tag_user'), 'm2-name'));
      g.append(box(w, h - 44, 'm2-term', 10));
      g.lastChild.setAttribute('y', 44);
      const bar = s('g', { transform: 'translate(0,44)' },
        s('path', { class: 'm2-term-bar', d: `M0,10 Q0,0 10,0 H${w - 10} Q${w},0 ${w},10 V20 H0 Z` }),
        ...[12, 24, 36].map((x) => s('circle', { class: 'm2-term-dot', cx: x, cy: 10, r: 3.2 })),
        T_(w / 2, 14, 'terminal', 'm2-term-title'));
      const body = s('g');
      g.append(bar, body);
      let lines = [];
      const draw = () => {
        body.innerHTML = '';
        lines.forEach((l, i) => body.appendChild(T_(10, 86 + i * 17, l.text, `m2-term-t${l.cls ? ` ${l.cls}` : ''}`)));
      };
      const api = {
        reset(list) { lines = (list || []).map((x) => (typeof x === 'string' ? { text: x } : x)); draw(); },
        /** Typed text: appears character by character on the clock. */
        async type(r, prefix, text, cls) {
          const rows = wrap(text, 24);
          const base = lines.length;
          rows.forEach((row, i) => lines.push({ text: (i ? '  ' : prefix) + '', cls }));
          const full = rows.map((row, i) => (i ? '  ' : prefix) + row);
          const total = full.reduce((a, x) => a + x.length, 0);
          await r.tween(Math.min(1400, 40 * total) * A.viz.BASE_SPEED, (e) => {
            let n = Math.round(total * e);
            full.forEach((row, i) => { const take = Math.max(0, Math.min(row.length, n)); lines[base + i].text = row.slice(0, take); n -= row.length; });
            draw();
          });
        },
      };
      return api;
    },
  };

  const LLM = {
    id: 'llm', role: 'orch', size: [560, 156],
    ports: { in: [116, 156, 'b'], out: [446, 156, 'b'], inL: [0, 92, 'l'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-llm', 16));
      const tray = (x, label) => {
        const tg = s('g', { class: 'm2-tray', transform: `translate(${x},12)` });
        const r = box(212, h - 24, 'm2-tray-r', 10);
        tg.append(r, tag(10, 17, label));
        const lines = s('g');
        tg.appendChild(lines);
        g.appendChild(tg);
        return { tg, r, lines };
      };
      const ti = tray(10, tx('tag_llm_in')), to = tray(338, tx('tag_llm_out'));
      const core = s('g', { class: 'm2-core', transform: `translate(${w / 2},${h / 2})` });
      const pins = s('g', { class: 'm2-pins' });
      for (let i = -3; i <= 3; i++) {
        pins.append(s('line', { x1: i * 9, y1: -52, x2: i * 9, y2: -44 }), s('line', { x1: i * 9, y1: 44, x2: i * 9, y2: 52 }));
      }
      core.append(pins, s('rect', { class: 'm2-core-r', x: -50, y: -44, width: 100, height: 88, rx: 10 }),
        T_(0, -8, 'LLM', 'm2-core-t'), T_(0, 12, tx('core_sub'), 'm2-core-s'), T_(0, 28, tx('core_note'), 'm2-core-n'));
      const call = T_(w / 2, h - 2, '', 'm2-callno');
      // Direction arrows: input → core → output.
      const arr = (x) => s('path', { class: 'm2-flow', d: `M${x},${h / 2} l10,0 m-4,-4 l4,4 l-4,4` });
      g.append(core, arr(224), arr(326), call);
      const fill = (t2, list) => {
        t2.lines.innerHTML = '';
        (list || []).forEach((l, i) => t2.lines.appendChild(T_(10, 38 + i * 16, clip(l.text || l, 29), `m2-tray-t${l.cls ? ` ${l.cls}` : ''}`)));
      };
      return {
        setIn(list, n) { fill(ti, list); ti.tg.classList.toggle('full', !!(list && list.length)); call.textContent = n ? tx('call_n', { n }) : ''; },
        setOut(list, kind) { fill(to, list); to.tg.classList.toggle('full', !!(list && list.length)); to.tg.classList.toggle('dashed', kind === 'call'); },
        busy(on) { core.classList.toggle('busy', !!on); },
      };
    },
  };

  const INSTR = {
    id: 'instr', role: 'state', size: [170, 232],
    ports: { t: [85, 0, 't'], r: [170, 116, 'r'] },
    render(g, w, h) {
      const f = 16;
      g.append(s('path', { class: 'm2-doc', d: `M0,10 Q0,0 10,0 H${w - f} L${w},${f} V${h - 10} Q${w},${h} ${w - 10},${h} H10 Q0,${h} 0,${h - 10} Z` }),
        s('path', { class: 'm2-doc-fold', d: `M${w - f},0 V${f} H${w}` }),
        tag(12, 22, tx('tag_instr')), T_(12, 42, 'CLAUDE.md', 'm2-file'));
      wrap(tx('instr_text'), 21).forEach((l, i) => g.appendChild(T_(12, 66 + i * 17, l, 'm2-doc-t')));
      return {};
    },
  };

  const ROW_ROLE = { system: 'state', user: 'human', assistant: 'orch', tool: 'tool', memory: 'state', summary: 'work' };
  const HIST = {
    id: 'hist', role: 'state', size: [466, 232],
    ports: { t: [120, 0, 't'], t2: [330, 0, 't'], b: [30, null, 'b'], b2: [195, null, 'b'], r: [466, 64, 'r'], r2: [466, 150, 'r'], l: [0, 116, 'l'] },
    render(g, w, h, c) {
      const bg = box(w, h, 'm2-hist', 12);
      const total = T_(w - 40, 21, '', 'm2-total');
      const tog = s('g', { class: 'm2-tog', transform: `translate(${w - 20},16)` }, s('rect', { x: -11, y: -11, width: 22, height: 22, rx: 6 }), T_(0, 0.5, '⤢', 'm2-tog-t'));
      const rowsG = s('g');
      g.append(bg, tag(12, 21, tx('tag_hist')), total, tog, rowsG);
      let rows = [], open = false;
      const H0 = h;
      const ROWH = 32;
      c.ports.b = (W2, Hh) => [30, Hh, 'b'];
      c.ports.b2 = (W2, Hh) => [195, Hh, 'b'];
      const hOf = (r) => (open && r.body ? ROWH + r.body.length * 15 : ROWH);
      function layout() {
        let y = 32;
        rows.forEach((r) => { r.el.setAttribute('transform', `translate(10,${y})`); y += hOf(r) + 4; });
        const need = Math.max(H0, y + 6);
        bg.setAttribute('height', open ? need : H0);
        const sum = rows.reduce((a, r) => a + (r.k || 0), 0);
        total.textContent = sum ? t('tokens', { n: Number(sum).toLocaleString(A.lang, { maximumFractionDigits: 1 }) }) : '';
      }
      function make(r) {
        const role = ROW_ROLE[r.role] || 'state';
        const el = s('g', { class: `m2-row role-${role}${r.tagKind ? ` t-${r.tagKind}` : ''}` });
        const pillW = 76;
        el.append(s('rect', { class: 'm2-row-bg', x: 0, y: 0, width: w - 20, height: ROWH, rx: 7 }),
          s('rect', { class: 'm2-pill', x: 6, y: 6, width: pillW, height: ROWH - 12, rx: 5 }),
          T_(6 + pillW / 2, ROWH / 2 + 0.5, tx(`r_${r.role}`), 'm2-pill-t'));
        const right = r.tag || (r.k ? `${Number(r.k).toLocaleString(A.lang, { maximumFractionDigits: 1 })}k` : '');
        const maxc = Math.floor((w - 20 - pillW - 26 - (right ? tw(right, 10.5) + 16 : 0)) / (12.5 * MONO));
        el.appendChild(T_(pillW + 16, ROWH / 2 + 0.5, clip(r.text, maxc), 'm2-row-t'));
        if (right) el.appendChild(T_(w - 30, ROWH / 2 + 0.5, right, `m2-row-tag${r.tagKind ? ` ${r.tagKind}` : ''}`));
        if (r.body) {
          const b = s('g', { class: 'm2-row-body' });
          r.body.forEach((l, i) => b.appendChild(T_(pillW + 16, ROWH + 8 + i * 15, l, 'm2-row-b')));
          el.appendChild(b);
        }
        rowsG.appendChild(el);
        return Object.assign({}, r, { el });
      }
      const api = {
        reset(list) { rowsG.innerHTML = ''; rows = (list || []).map(make); api.relayout(); },
        relayout() {
          rows.forEach((r) => {
            const bgR = r.el.querySelector('.m2-row-bg'); bgR.setAttribute('height', hOf(r));
            const b = r.el.querySelector('.m2-row-body'); if (b) b.style.display = open ? '' : 'none';
          });
          layout();
          g.classList.toggle('open', open);
          tog.querySelector('text').textContent = open ? '⤡' : '⤢';
          tog.setAttribute('aria-label', open ? tx('collapse') : tx('expand'));
          if (open) g.parentNode.appendChild(g); // an open history draws over its neighbours
        },
        async add(r, row) {
          const x = make(row); rows.push(x); api.relayout();
          x.el.style.opacity = 0;
          await r.tween(320 * A.viz.BASE_SPEED, (e) => { x.el.style.opacity = e; });
          x.el.style.opacity = '';
        },
        flash(on) { rows.forEach((x) => x.el.classList.toggle('flash', !!on)); },
        async compact(r, row) {
          const old = rows.filter((x) => x.role === 'tool');
          await r.tween(500 * A.viz.BASE_SPEED, (e) => old.forEach((x) => { x.el.style.opacity = 1 - e; }));
          old.forEach((x) => x.el.remove());
          rows = rows.filter((x) => !old.includes(x));
          api.relayout();
          await api.add(r, row);
        },
        async clear(r) {
          await r.tween(450 * A.viz.BASE_SPEED, (e) => rows.forEach((x) => { x.el.style.opacity = 1 - e; }));
          api.reset([]);
        },
        get total() { return rows.reduce((a, x) => a + (x.k || 0), 0); },
        get count() { return rows.length; },
      };
      tog.addEventListener('click', (e) => { e.stopPropagation(); open = !open; api.relayout(); });
      tog.setAttribute('role', 'button'); tog.setAttribute('tabindex', '0');
      tog.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open = !open; api.relayout(); } });
      return api;
    },
  };

  const TOOLS = {
    id: 'tools', role: 'tool', size: [250, 164],
    ports: { readL: [0, 49, 'l'], readR: [250, 49, 'r'], t: [125, 0, 't'] },
    render(g, w) {
      g.append(box(w, 164, 'm2-box', 12), tag(12, 20, tx('tag_tools')));
      const FN = [['read', 'read_file(path)', 'fn_read'], ['write', 'write_file(path, text)', 'fn_write'], ['run', 'run_command(cmd)', 'fn_run']];
      const cards = {};
      FN.forEach(([k, sig, d], i) => {
        const cg = s('g', { class: 'm2-fn', transform: `translate(8,${30 + i * 44})` });
        const st = T_(w - 24, 15, '', 'm2-fn-st');
        const prog = s('rect', { class: 'm2-fn-prog', x: 0, y: 36, height: 3, width: 0, rx: 1.5 });
        cg.append(s('rect', { class: 'm2-fn-r', x: 0, y: 0, width: w - 16, height: 39, rx: 8 }),
          T_(10, 16, sig, 'm2-fn-sig'), T_(10, 31, tx(d), 'm2-fn-d'), st, prog);
        g.appendChild(cg);
        cards[k] = { cg, st, prog };
      });
      return {
        set(k, state) {
          const c = cards[k];
          ['offered', 'running', 'done', 'reading'].forEach((x) => c.cg.classList.toggle(x, x === state));
          c.st.textContent = state ? tx(`s_${state}`) : '';
          c.prog.setAttribute('width', state === 'done' ? w - 16 : 0);
        },
        prog(k, p) { cards[k].prog.setAttribute('width', (w - 16) * p); },
        offer(on) { Object.keys(cards).forEach((k) => cards[k].cg.classList.toggle('offered', !!on)); },
        reset() { Object.keys(cards).forEach((k) => this.set(k, null)); },
      };
    },
  };

  const FILE = ['Sales: 120', 'Costs: 80', 'Profit: 40'];
  const ENV = {
    id: 'env', role: 'tool', size: [274, 280],
    ports: { file: [0, 92, 'l'], t: [137, 0, 't'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(12, 20, tx('tag_env')));
      const f = s('g', { class: 'm2-file', transform: 'translate(12,34)' });
      f.append(s('rect', { class: 'm2-file-r', x: 0, y: 0, width: w - 24, height: 118, rx: 8 }),
        s('path', { class: 'm2-file-bar', d: `M0,8 Q0,0 8,0 H${w - 32} Q${w - 24},0 ${w - 24},8 V24 H0 Z` }),
        T_(10, 16.5, '▤ workspace/report.txt', 'm2-file-n'));
      const lines = FILE.map((l, i) => {
        const lg = s('g', { class: 'm2-line', transform: `translate(0,${36 + i * 26})` },
          s('rect', { class: 'm2-line-hl', x: 4, y: 0, width: w - 32, height: 22, rx: 4 }),
          T_(16, 15, String(i + 1), 'm2-ln'), T_(38, 15, l, 'm2-line-t'));
        f.appendChild(lg);
        return lg;
      });
      g.append(f,
        T_(16, 184, `▤ ${tx('env_src')}`, 'm2-res'),
        T_(16, 212, `$ ${tx('env_shell')}`, 'm2-res'),
        T_(16, 240, `◍ ${tx('env_api')}`, 'm2-res'));
      return {
        hl(i) { lines.forEach((l, j) => l.classList.toggle('on', j === i)); },
        all(on) { lines.forEach((l) => l.classList.toggle('read', !!on)); },
        reset() { this.hl(-1); this.all(false); },
      };
    },
  };

  const STORAGE = {
    id: 'storage', role: 'state', size: [274, 164],
    ports: { l: [0, 90, 'l'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(12, 20, tx('tag_storage')));
      const cx = 52, top = 44, ch = 90, rx = 34, ry = 10;
      g.append(s('path', { class: 'm2-cyl', d: `M${cx - rx},${top} V${top + ch} A${rx},${ry} 0 0 0 ${cx + rx},${top + ch} V${top} A${rx},${ry} 0 0 0 ${cx - rx},${top}` }),
        s('ellipse', { class: 'm2-cyl-top', cx, cy: top, rx, ry }),
        s('path', { class: 'm2-cyl-ln', d: `M${cx - rx},${top + 30} A${rx},${ry} 0 0 0 ${cx + rx},${top + 30} M${cx - rx},${top + 60} A${rx},${ry} 0 0 0 ${cx + rx},${top + 60}` }));
      [tx('sto_1'), tx('sto_2'), tx('sto_3')].forEach((l, i) => g.appendChild(T_(104, 62 + i * 26, l, 'm2-res')));
      return {};
    },
  };

  // Loop stations in local coordinates: [x, y, w].
  const ST = { recv: [10, 34, 108], build: [10, 62, 108], call: [10, 90, 108], decide: [10, 118, 108], deliver: [10, 146, 108], run: [134, 118, 96], record: [134, 62, 96] };
  const LOOP = {
    id: 'loop', role: 'code', size: [240, 172],
    ports: { recv: [0, 44, 'l'], deliver: [0, 156, 'l'], exec: [240, 128, 'r'], t: [216, 0, 't'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(12, 20, tx('tag_loop')));
      const mid = (k) => { const [x, y, ww] = ST[k]; return [x + ww / 2, y + 10]; };
      const ar = (d) => s('path', { class: 'm2-ctl', d });
      const [bx, by] = mid('build'), [cx2, cy2] = mid('call'), [dx, dy] = mid('decide'), [rx, ry] = mid('run'), [qx, qy] = mid('record'), [ex, ey] = mid('deliver'), [ax, ay] = mid('recv');
      g.append(
        ar(`M${ax},${ay + 10} V${by - 10}`), ar(`M${bx},${by + 10} V${cy2 - 10}`), ar(`M${cx2},${cy2 + 10} V${dy - 10}`),
        ar(`M${dx},${dy + 10} V${ey - 10}`), ar(`M${ST.decide[0] + ST.decide[2]},${dy} H${ST.run[0]}`),
        ar(`M${rx},${ry - 10} V${qy + 10}`), ar(`M${ST.record[0]},${qy} H${ST.build[0] + ST.build[2]}`),
        T_(ST.run[0] - 8, dy - 4, tx('yes'), 'm2-yn', { 'text-anchor': 'end' }), T_(dx + 6, dy + 22, tx('no'), 'm2-yn'));
      const els = {};
      Object.keys(ST).forEach((k) => {
        const [x, y, ww] = ST[k];
        const e = s('g', { class: `m2-st${k === 'decide' ? ' dec' : ''}` },
          s('rect', { x, y, width: ww, height: 20, rx: k === 'decide' ? 3 : 10 }), T_(x + ww / 2, y + 10.5, tx(`st_${k}`), 'm2-st-t'));
        els[k] = e; g.appendChild(e);
      });
      const tok = s('circle', { class: 'm2-tok', r: 4.5, cx: ax - 46, cy: ay });
      g.appendChild(tok);
      let at = null;
      const put = (k) => { Object.keys(els).forEach((x) => els[x].classList.toggle('on', x === k)); at = k; };
      const pos = (k) => { const [x, y] = mid(k); return [ST[k][0] - 6, y]; };
      return {
        reset() { put(null); tok.style.opacity = 0; },
        set(k) { put(k); const [x, y] = pos(k); tok.setAttribute('cx', x); tok.setAttribute('cy', y); tok.style.opacity = k ? 1 : 0; },
        /** Control token moves to a station. */
        async go(r, k) {
          const from = at ? pos(at) : pos(k), to = pos(k);
          tok.style.opacity = 1;
          await r.tween(260 * A.viz.BASE_SPEED, (e) => { tok.setAttribute('cx', from[0] + (to[0] - from[0]) * e); tok.setAttribute('cy', from[1] + (to[1] - from[1]) * e); });
          put(k);
        },
      };
    },
  };

  /* Components of the other perspectives: simpler shapes, same scene. */
  const roundComp = (id, role, glyph, size, nameKey) => ({
    id, role, size: [size, size + 18],
    ports: { l: [0, size / 2, 'l'], r: [size, size / 2, 'r'], t: [size / 2, 0, 't'], b: [size / 2, size, 'b'] },
    render(g) { g.append(s('circle', { class: 'm2-round', cx: size / 2, cy: size / 2, r: size / 2 }), T_(size / 2, size / 2 + 1, glyph, 'm2-glyph'), T_(size / 2, size + 15, tx(nameKey), 'm2-small')); return {}; },
  });
  const GATE = {
    id: 'gate', role: 'code', size: [56, 74],
    ports: { l: [0, 28, 'l'], r: [56, 28, 'r'], b: [50, 34, 'b'] },
    render(g) { g.append(s('path', { class: 'm2-round', d: 'M28,2 L52,10 V28 C52,42 42,51 28,56 C14,51 4,42 4,28 V10 Z' }), T_(28, 30, '⛨', 'm2-glyph'), T_(28, 70, tx('n_gate').split(' ')[0], 'm2-small')); return {}; },
  };
  const STOP = {
    id: 'stop', role: 'bad', size: [48, 66],
    ports: { l: [0, 24, 'l'] },
    render(g) { g.append(s('path', { class: 'm2-round', d: 'M14,0 H34 L48,14 V34 L34,48 H14 L0,34 V14 Z' }), T_(24, 25, 'STOP', 'm2-stop-t'), T_(24, 62, tx('n_stop').split(' ')[0], 'm2-small')); return {}; },
  };
  const worker = (i) => ({
    id: `w${i}`, role: 'work', size: [274, 76],
    ports: { l: [0, 38, 'l'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), T_(14, 24, `${tx('n_w')} ${i + 1}`, 'm2-name'), T_(14, 44, tx('n_wctx'), 'm2-small m2-left'));
      const track = s('rect', { class: 'm2-wtrack', x: 14, y: 54, width: w - 80, height: 10, rx: 3 });
      const bar = s('rect', { class: 'm2-wbar', x: 14, y: 54, width: 0, height: 10, rx: 3 });
      const val = T_(w - 14, 63, '', 'm2-wval');
      g.append(track, bar, val);
      const set = (k) => { bar.setAttribute('width', Math.min(w - 80, k * 4.6)); val.textContent = `${Math.round(k)}k`; };
      return { k: 0, set(k) { this.k = k; set(k); }, async to(r, k, ms) { const from = this.k; this.k = k; await r.tween((ms || 900) * A.viz.BASE_SPEED, (e) => set(from + (k - from) * e)); } };
    },
  });
  const TIMELINE = {
    id: 'timeline', role: 'state', size: [990, 140],
    render(g, w) {
      g.append(box(w, 140, 'm2-box', 12), tag(14, 22, t('tag_time')), s('line', { class: 'm2-axis', x1: 20, y1: 112, x2: w - 20, y2: 112 }));
      // Session 1 runs 30–420, the save point sits inside it, the cut follows, session 2 starts at 560.
      const X0 = 30, SC = 1.5, X2 = 560;
      const s1 = s('rect', { class: 'm2-sess', x: X0, y: 70, height: 26, rx: 7, width: 0 });
      const s2 = s('rect', { class: 'm2-sess', x: X2, y: 70, height: 26, rx: 7, width: 0 });
      const l1 = T_(X0 + 12, 84, t('s1'), 'm2-sess-t'), l2 = T_(X2 + 12, 84, t('s2'), 'm2-sess-t');
      const sx = 400;
      const save = s('g', { class: 'role-state' }, s('circle', { class: 'm2-tl-dot', cx: sx, cy: 83, r: 7 }), T_(sx, 130, t('saved'), 'm2-small'));
      const cx = 480;
      const cut = s('g', { class: 'role-bad' }, T_(cx, 84, '✕', 'm2-cut'), T_(cx, 130, t('lost'), 'm2-small'));
      const arc = s('g', { class: 'role-state' }, s('path', { class: 'm2-arc', d: `M${sx},72 C${sx + 30},30 ${X2 - 30},30 ${X2 + 4},68` }), T_((sx + X2) / 2, 38, t('carried'), 'm2-small'));
      g.append(s('g', { class: 'role-code' }, s1, s2), l1, l2, save, cut, arc);
      const parts = { save, cut, arc, l1, l2 };
      const show = (k, on) => parts[k].classList.toggle('m2-gone', !on);
      return {
        set(a, b, on) { s1.setAttribute('width', a * SC); s2.setAttribute('width', b * SC); ['save', 'cut', 'arc'].forEach((k) => show(k, on.includes(k))); show('l1', a > 40); show('l2', b > 40); },
        async grow(r, which, from, to, ms) { const el = which === 1 ? s1 : s2; await r.tween(ms * A.viz.BASE_SPEED, (e) => { const v = from + (to - from) * e; el.setAttribute('width', v * SC); show(which === 1 ? 'l1' : 'l2', v > 40); }); },
        show,
      };
    },
  };
  const CHART = {
    id: 'chart', role: 'state', size: [274, 164],
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(12, 20, t('tag_chart').split('·')[0].trim()), T_(12, 36, t('c_hint'), 'm2-small m2-left'),
        s('line', { class: 'm2-axis', x1: 14, y1: h - 18, x2: w - 14, y2: h - 18 }));
      const bars = [0, 1, 2, 3].map((i) => {
        const x = 26 + i * 60;
        const r = s('rect', { class: 'm2-bar', x, width: 40, y: h - 18, height: 0, rx: 3 });
        const v = T_(x + 20, h - 22, '', 'm2-bar-v');
        g.append(s('g', { class: 'role-orch' }, r), v);
        return { r, v };
      });
      const fmt = (k) => `${Number(k).toLocaleString(A.lang, { maximumFractionDigits: 1 })}k`;
      const set = (i, k) => { const hh = (k / 19) * 90; bars[i].r.setAttribute('y', h - 18 - hh); bars[i].r.setAttribute('height', hh); bars[i].v.setAttribute('y', h - 22 - hh); bars[i].v.textContent = k ? fmt(k) : ''; };
      return { reset(ks) { bars.forEach((b, i) => set(i, ks ? ks[i] : 0)); }, async grow(r, i, k) { await r.tween(500 * A.viz.BASE_SPEED, (e) => set(i, k * e)); set(i, k); } };
    },
  };

  /* ------------------------------------------------------------------ */
  /* Layouts                                                             */
  /* ------------------------------------------------------------------ */
  const W = 1240, H = 680;
  const LAY = {
    agent: { x: 222, y: 8, w: 712, h: 662 },
    runtime: { x: 238, y: 200, w: 680, h: 462 },
    sandbox: { x: 586, y: 368, w: 650, h: 300 },
    user: { x: 12, y: 290 },
    llm: { x: 300, y: 36 },
    instr: { x: 254, y: 236 },
    hist: { x: 440, y: 236 },
    loop: { x: 254, y: 484 },
    tools: { x: 510, y: 484 },
    env: { x: 954, y: 380 },
    storage: { x: 954, y: 196 },
    gate: { x: 524, y: 520 },
    approve: { x: 60, y: 560 },
    verify: { x: 1060, y: 214 },
    stop: { x: 860, y: 560 },
    w0: { x: 954, y: 236 }, w1: { x: 954, y: 352 }, w2: { x: 954, y: 468 },
    timeline: { x: 238, y: 524 },
    chart: { x: 954, y: 196 },
  };
  const over = (o) => Object.assign({}, LAY, o);
  const CORE = ['agent', 'runtime', 'user', 'llm', 'instr', 'hist'];
  const PERSP = [
    { id: 'anatomy', show: [...CORE, 'loop', 'tools', 'env', 'storage'], wires: ['req', 'ans', 'rec', 'in', 'sys', 'out', 'exec', 'read', 'res', 'mem'], lay: LAY },
    { id: 'execution', show: [...CORE, 'loop', 'tools', 'env', 'storage'], wires: ['req', 'ans', 'rec', 'in', 'sys', 'out', 'exec', 'read', 'res', 'mem'], lay: LAY },
    { id: 'context', show: [...CORE, 'loop', 'tools', 'env', 'storage'], wires: ['req', 'rec', 'in', 'sys', 'out', 'exec', 'read', 'res', 'mem'], lay: LAY },
    { id: 'coordination', show: [...CORE, 'loop', 'w0', 'w1', 'w2'], wires: ['req', 'ans', 'rec', 'in', 'sys', 'out', 'wk0', 'wk1', 'wk2'], lay: LAY },
    { id: 'lifecycle', show: [...CORE, 'storage', 'timeline'], wires: ['in', 'sys', 'out', 'mem'],
      lay: over({ agent: { x: 222, y: 8, w: 712, h: 496 }, runtime: { x: 238, y: 200, w: 680, h: 288 } }) },
    { id: 'control', show: [...CORE, 'loop', 'tools', 'env', 'gate', 'approve', 'verify', 'stop', 'sandbox'],
      wires: ['req', 'ans', 'rec', 'in', 'sys', 'out', 'g1', 'g2', 'g3', 'read', 'res', 'v1', 'v2'],
      lay: over({ tools: { x: 600, y: 484 } }) },
    { id: 'economics', show: [...CORE, 'loop', 'tools', 'env', 'chart'], wires: ['req', 'ans', 'rec', 'in', 'sys', 'out', 'exec', 'read', 'res'], lay: LAY },
  ];
  // Which components sit inside which (hover shows the whole family).
  const PARENT = { llm: 'agent', runtime: 'agent', instr: 'runtime', hist: 'runtime', loop: 'runtime', tools: 'runtime' };

  // Where each element is explained in depth: [kind, id, focus].
  const LINKS = {
    agent: [['ch', 'basics'], ['ch', 'patterns', 'agents']],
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
    gate: [['ch', 'security'], ['lab', 'sandbox']],
    approve: [['ch', 'human', 'oversight'], ['lab', 'oversight']],
    sandbox: [['ch', 'sandbox'], ['lab', 'sandbox']],
    verify: [['ch', 'verification'], ['lab', 'reviewloop']],
    stop: [['ch', 'loops', 'gates']],
    timeline: [['ch', 'longrun'], ['lab', 'harness']],
    chart: [['ch', 'ctxcost'], ['lab', 'ctxcost']],
  };
  const INFO = { hist: 'ctx', w0: 'w', w1: 'w', w2: 'w' };
  // Where the local label sits for each component: free space next to it, never over its data.
  const LBL = {
    user: [110, 272, 'c'], loop: [374, 668, 'c'], llm: [872, 112, 'l'], hist: [906, 218, 'r'], tools: [635, 668, 'c'],
    env: [1091, 370, 'c'], storage: [1091, 184, 'c'], instr: [339, 226, 'c'], agent: [580, 20, 'l'], runtime: [430, 218, 'l'],
  };

  /* ------------------------------------------------------------------ */
  /* Page                                                                */
  /* ------------------------------------------------------------------ */
  A.renderMapV2 = function () {
    const V = A.viz;
    let cur = Math.max(0, PERSP.findIndex((p) => p.id === A.store.get('mapv2', 'anatomy')));
    const D = (ms) => ms * V.BASE_SPEED;
    const kmt = (n) => Number(n).toLocaleString(A.lang, { maximumFractionDigits: 1 });

    const qEl = h('h1', { class: 'm2-q' });
    const tabs = h('div', { class: 'm2-tabs', role: 'tablist', 'aria-label': t('tabs') });
    const svg = s('svg', { class: 'm2-svg', viewBox: `0 0 ${W} ${H}`, role: 'img' });
    const info = h('div', { class: 'm2-info', hidden: true });
    const fsBtn = h('button', { type: 'button', class: 'm2-fs' });
    const stage = h('div', { class: 'm2-stage' }, svg, info, fsBtn);
    const playerHost = h('div', { class: 'm2-player' });
    const page = h('div', { class: 'page m2' },
      h('div', { class: 'm2-head' }, h('div', { class: 'kicker' }, t('kicker')), qEl),
      tabs, stage, playerHost);

    // The real scenario is set at the end, once everything it uses exists.
    const player = V.player(playerHost, { observe: stage, autoplay: false, steps: 0, run: async () => {} });
    const S = new Scene(svg, player.clock);
    [frameComp('agent', 'orch', tx('tag_agent'), true), frameComp('runtime', 'code', tx('tag_runtime')), frameComp('sandbox', 'code', t('tag_sandbox'), true),
      USER, LLM, INSTR, HIST, LOOP, TOOLS, ENV, STORAGE, GATE, STOP,
      roundComp('approve', 'human', '?', 56, 'n_approve'), roundComp('verify', 'eval', '✓', 64, 'n_verify'),
      worker(0), worker(1), worker(2), TIMELINE, CHART].forEach((d) => S.add(d));
    [['req', 'user.out', 'loop.recv'], ['ans', 'loop.deliver', 'user.in'], ['rec', 'loop.t', 'hist.b'],
      ['in', 'hist.t', 'llm.in'], ['sys', 'instr.t', 'llm.inL'], ['out', 'llm.out', 'hist.t2'],
      ['exec', 'loop.exec', 'tools.readL', 'exec'], ['read', 'tools.readR', 'env.file', 'exec'], ['res', 'tools.t', 'hist.b2'],
      ['mem', 'hist.r', 'storage.l', 'store'],
      ['g1', 'loop.exec', 'gate.l', 'exec'], ['g2', 'gate.r', 'tools.readL', 'exec'], ['g3', 'gate.b', 'approve.r', 'data', (a, b) => [[a.x, 674], [b.x + 34, 674], [b.x + 34, b.y]]],
      ['v1', 'env.t', 'verify.b'], ['v2', 'verify.l', 'hist.r2'],
      ['wk0', 'hist.r', 'w0.l'], ['wk1', 'hist.r', 'w1.l'], ['wk2', 'hist.r2', 'w2.l']].forEach(([id, a, b, k, via]) => S.wire(id, a, b, k, via));
    const C = (id) => S.c.get(id).api;
    const user = C('user'), llm = C('llm'), hist = C('hist'), loop = C('loop'), tools = C('tools'), env = C('env'), tl = C('timeline'), chart = C('chart');
    const workers = [C('w0'), C('w1'), C('w2')];

    /* ---- hover: the component and its immediate relationships; click: explanation ---- */
    const infoKey = (id) => INFO[id] || id;
    let pinned = null;
    function linkEl([kind, id, focus]) {
      if (kind === 'lab') { const l = A.labs[id]; return l ? h('a', { href: `#/lab/${id}` }, t('labLink', { title: l.title })) : null; }
      const c = A.chapterById(id);
      return c ? h('a', { href: `#/ch/${id}${focus ? `/${focus}` : ''}` }, t('chLink', { num: A.pad2(c.num), title: c.title })) : null;
    }
    function highlight(id) {
      svg.querySelectorAll('.m2-hl,.m2-nb,.m2-whl').forEach((x) => x.classList.remove('m2-hl', 'm2-nb', 'm2-whl'));
      svg.classList.toggle('m2-hov', !!id);
      if (!id) return;
      S.c.get(id).el.classList.add('m2-hl');
      const nb = new Set();
      S.w.forEach((w) => {
        if (w.el.classList.contains('hid')) return;
        if (w.a === id || w.b === id) { w.el.classList.add('m2-whl'); nb.add(w.a === id ? w.b : w.a); }
      });
      Object.keys(PARENT).forEach((k) => { if (PARENT[k] === id) nb.add(k); if (k === id) nb.add(PARENT[k]); });
      if (PARENT[PARENT[id]]) nb.add(PARENT[PARENT[id]]);
      nb.forEach((n) => { const c = S.c.get(n); if (c) c.el.classList.add('m2-nb'); });
    }
    function showInfo(id) {
      pinned = id;
      info.innerHTML = '';
      info.hidden = !id;
      if (!id) return;
      const key = infoKey(id), c = S.c.get(id);
      info.append(
        h('div', { class: 'm2-info-top' },
          h('b', { class: `m2-info-name role-${c.role}` }, h('i'), tx(`n_${key}`)),
          h('button', { type: 'button', class: 'm2-info-x', 'aria-label': t('close'), title: t('close'), onclick: () => showInfo(null) }, '✕')),
        h('p', { class: 'm2-info-text' }, tx(`i_${key}`)),
        h('div', { class: 'm2-info-links' }, (LINKS[key] || []).map(linkEl)));
    }
    S.c.forEach((c, id) => {
      const el = c.el;
      el.addEventListener('pointerenter', () => highlight(id));
      el.addEventListener('pointerleave', () => highlight(null));
      el.addEventListener('focus', () => highlight(id));
      el.addEventListener('blur', () => highlight(null));
      A.clickable(el, (e) => { e.stopPropagation(); showInfo(pinned === id ? null : id); });
      el.setAttribute('aria-label', tx(`n_${infoKey(id)}`));
    });
    // Frames sit behind everything: only their border and label take the pointer.
    svg.addEventListener('click', (e) => { if (e.target === svg) showInfo(null); });

    /* ---- perspectives ---- */
    function applyPersp(instant) {
      const p = PERSP[cur];
      S.apply(p, instant);
      qEl.textContent = t(`q_${p.id}`);
      svg.setAttribute('aria-label', t('svgLabel', { p: t(`p_${p.id}`) }));
      tabs.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-selected', i === cur ? 'true' : 'false'); b.tabIndex = i === cur ? 0 : -1; });
      showInfo(null); highlight(null);
    }
    function choose(i, focus) {
      if (i === cur) return;
      cur = i;
      A.store.set('mapv2', PERSP[i].id);
      player.setScenario(scenario(PERSP[i].id), false);
      applyPersp(false);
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
      else if (e.key === 'Escape' && pinned) showInfo(null);
      else if (e.key === 'Escape' && isFull) { setFull(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    };
    document.addEventListener('keydown', onKey);

    /* ---- fullscreen: the page itself fills the screen; perspectives, controls and state stay ---- */
    let isFull = false;
    function setFull(on) {
      isFull = on;
      page.classList.toggle('m2-full', on);
      document.body.classList.toggle('m2-fullscreen', on);
      fsBtn.textContent = on ? `✕ ${tx('fs_close')}` : `⛶ ${tx('fs_open')}`;
      fsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    fsBtn.onclick = () => {
      if (!isFull) { setFull(true); if (page.requestFullscreen) page.requestFullscreen().catch(() => {}); }
      else { setFull(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    };
    const onFs = () => { if (!document.fullscreenElement && isFull) setFull(false); };
    document.addEventListener('fullscreenchange', onFs);
    setFull(false);

    /* ------------------------------------------------------------------ */
    /* Scenarios: still() draws the paused picture, run() animates it       */
    /* ------------------------------------------------------------------ */
    const ROWS = {
      system: { role: 'system', text: tx('instr_text'), body: wrap(tx('instr_text'), 46) },
      user: { role: 'user', text: tx('q_text') },
      call: { role: 'assistant', text: 'tool_use read_file(path="report.txt")', tag: tx('t_proposed'), tagKind: 'proposed', body: ['{ "type": "tool_use", "name": "read_file",', '  "input": { "path": "report.txt" } }'] },
      result: { role: 'tool', text: 'Sales: 120 ⏎ Costs: 80 ⏎ Profit: 40', tag: tx('t_executed'), tagKind: 'executed', body: ['{ "type": "tool_result", "content":', '  "Sales: 120\\nCosts: 80\\nProfit: 40" }'] },
      answer: { role: 'assistant', text: tx('a_text') },
    };
    const IN1 = [{ text: tx('in_sys'), cls: 'sys' }, { text: tx('in_tools'), cls: 'tools' }, { text: tx('in_user'), cls: 'user' }];
    const IN2 = [...IN1, { text: tx('in_call'), cls: 'call' }, { text: tx('in_res'), cls: 'res' }];
    const OUT1 = [{ text: 'tool_use', cls: 'call' }, { text: 'read_file', cls: 'call' }, { text: '{ "path": "report.txt" }', cls: 'call' }];
    const OUT2 = [{ text: 'text', cls: 'ans' }, ...wrap(`"${tx('a_text')}"`, 28).map((x) => ({ text: x, cls: 'ans' }))];
    const TERM0 = ['$ agent'];
    const STAGE = { x: 600, y: 218 }; // where the runtime gathers a model input, just under the LLM
    const TERM_Q = ['$ agent', ...wrap(tx('q_text'), 24).map((l, i) => (i ? '  ' : '> ') + l)];
    const TERM_QA = [...TERM_Q, ...wrap(tx('a_text'), 24).map((l) => ({ text: l, cls: 'ans' }))];

    function clean() {
      S.clearFx();
      S.c.forEach((c, id) => { S.state(id, null); S.badge(id, null); });
      S.c.get('sandbox').el.classList.remove('m2-pulse');
      loop.reset(); tools.reset(); env.reset(); llm.busy(false); hist.flash(false);
    }
    function scenario(id) {
      const X = SCN[id];
      return {
        steps: X.steps,
        counters: X.counters ? X.counters() : null,
        done: X.done ? tx(X.done) : null,
        idle: `<b>${t(`p_${id}`)}</b> · ${A.t('player.idle')}`,
        reset() { clean(); X.still(); },
        async run(r) { clean(); (X.clear || X.still)(); await X.run(r); },
      };
    }
    /** One step: caption, then earlier payloads and hot wires make way. */
    // A short hold before each later step lets the previous state register.
    const step = async (r, key) => { if (!/\.1$/.test(key)) await r.wait(D(400)); await r.step(tx(key)); S.cool(); };
    const send = (a, b, o) => S.send(a, b, o);
    /** A step without the generic pre-pause: these scenarios pace themselves with look() and hold(). */
    const beat = async (r, key) => { await r.step(tx(key)); S.cool(); };
    /** Anticipation: show where to look and name the operation, a moment before it happens. */
    const look = async (r, primary, secondary, lbl) => {
      S.focus(primary, secondary);
      S.label(lbl ? tx(lbl) : null, LBL[primary] || LBL.loop, S.c.get(primary).role);
      await r.wait(D(r.stepping ? 200 : 500));
    };
    /** Observation: hold the result; skipped while the user steps by hand. */
    const hold = (r, ms) => (r.stepping ? Promise.resolve() : r.wait(D(ms || 1200)));
    const P = (k) => t(`pk_${k}`);

    const full = () => {
      user.reset(TERM_QA);
      hist.reset([ROWS.system, ROWS.user, ROWS.call, ROWS.result, ROWS.answer]);
      llm.setIn([{ text: tx('in_any') }], null); llm.setOut([{ text: tx('out_any') }]);
    };

    const SCN = {
      anatomy: {
        steps: 6,
        still() { full(); },
        async run(r) {
          await beat(r, 'anatomy.1'); await look(r, 'agent', ['llm', 'runtime'], 'l_agent'); await hold(r, 2200);
          await beat(r, 'anatomy.2'); await look(r, 'llm', [], 'l_llm'); llm.busy(true); await hold(r, 2200); llm.busy(false);
          await beat(r, 'anatomy.3'); await look(r, 'runtime', ['loop', 'instr', 'hist', 'tools'], 'l_runtime');
          for (const k of ['build', 'call', 'decide', 'run', 'record', 'build']) { await loop.go(r, k); await r.wait(D(200)); }
          await hold(r, 1000); loop.reset();
          await beat(r, 'anatomy.4'); await look(r, 'hist', ['instr', 'llm'], 'l_ctx'); hist.flash(true); await hold(r, 2200); hist.flash(false);
          await beat(r, 'anatomy.5'); await look(r, 'tools', ['env', 'loop'], 'l_tools'); await hold(r, 2200);
          await beat(r, 'anatomy.6'); await look(r, 'storage', ['hist'], 'l_storage'); await hold(r, 2000);
          S.focus(null); S.label(null);
        },
      },
      execution: {
        steps: 10,
        still() { user.reset(TERM0); hist.reset([ROWS.system]); llm.setIn([], null); llm.setOut([]); loop.reset(); },
        async run(r) {
          const chips = (n, dur) => r.all([
            send('instr', null, { to: STAGE, role: 'state', card: { lines: [tx('k_system')] }, dur }),
            send('hist', null, { to: STAGE, role: 'human', card: { lines: [tx('k_msgs', { n })] }, dur }),
            send('tools', null, { to: STAGE, role: 'tool', card: { lines: [tx('k_tools')] }, dur }),
          ]);
          // 1. The question.
          await beat(r, 'execution.1');
          await look(r, 'user', [], 'l_ask');
          await user.type(r, '> ', tx('q_text'));
          await look(r, 'loop', ['user', 'hist'], 'l_recv'); await loop.go(r, 'recv');
          await send('user', 'loop', { role: 'human', card: { head: tx('k_request'), lines: wrap(tx('q_text'), 22) }, dur: 1300, keep: true });
          await send('loop', 'hist', { role: 'human', dur: 600 }); await hist.add(r, ROWS.user);
          await hold(r, 1000);
          // 2. Assembling the model input: it gathers on the runtime side, nothing reaches the LLM yet.
          await beat(r, 'execution.2');
          await look(r, 'loop', ['instr', 'hist', 'tools'], 'l_build'); await loop.go(r, 'build'); hist.flash(true); tools.offer(true);
          await chips(1, 1200);
          hist.flash(false); tools.offer(false);
          await send('hist', null, { to: STAGE, role: 'state', card: { head: tx('k_input'), lines: [`${tx('k_system')} + ${tx('k_tools')} + ${tx('k_msgs', { n: 1 })}`] }, dur: 1, keep: true });
          await hold(r, 1200);
          // 3. First call: the assembled input travels into the model.
          await beat(r, 'execution.3');
          await look(r, 'llm', ['loop'], 'l_call'); await loop.go(r, 'call');
          await send('hist', 'llm', { role: 'state', card: { head: tx('k_input'), lines: [tx('call_n', { n: 1 })] }, dur: 1100 });
          llm.setIn(IN1, 1); llm.busy(true); await r.wait(D(1200)); llm.busy(false);
          await hold(r, 1000);
          // 4. A proposed tool call.
          await beat(r, 'execution.4');
          await look(r, 'llm', ['hist'], 'l_req'); llm.setOut(OUT1, 'call'); await r.wait(D(700));
          await send('llm', 'hist', { role: 'orch', card: { head: tx('k_call'), lines: ['read_file(', '  path="report.txt")'], dashed: true }, dur: 1300, keep: true });
          await hist.add(r, ROWS.call);
          await look(r, 'loop', ['hist'], 'l_decide_yes'); await loop.go(r, 'decide'); S.badge('loop', tx('yes'), 'orch');
          await hold(r, 1200);
          // 5. The runtime executes it.
          await beat(r, 'execution.5'); S.badge('loop', null);
          await look(r, 'tools', ['loop'], 'l_exec'); await loop.go(r, 'run'); tools.set('read', 'running');
          await send('loop', 'tools', { role: 'code', card: { head: tx('k_exec'), lines: ['read_file("report.txt")'] }, dur: 1200 });
          await hold(r, 1000);
          // 6. The function reads the file.
          await beat(r, 'execution.6');
          await look(r, 'env', ['tools'], 'l_read'); tools.set('read', 'reading');
          await send('tools', 'env', { role: 'code', card: { lines: ['open report.txt'] }, dur: 1200 });
          for (let i = 0; i < 3; i++) { env.hl(i); tools.prog('read', (i + 1) / 3); await r.wait(D(500)); }
          env.hl(-1); env.all(true);
          await hold(r, 1200);
          // 7. Result recorded.
          await beat(r, 'execution.7');
          await look(r, 'hist', ['tools', 'env', 'loop'], 'l_append'); await loop.go(r, 'record');
          await send('env', 'tools', { role: 'tool', card: { head: tx('k_result'), lines: FILE }, dur: 1300 });
          tools.set('read', 'done');
          await send('tools', 'hist', { role: 'tool', dur: 600 }); await hist.add(r, ROWS.result);
          await hold(r, 1500);
          // 8. Second call with the grown history.
          await beat(r, 'execution.8'); env.all(false);
          await look(r, 'loop', ['instr', 'hist', 'tools'], 'l_build2'); await loop.go(r, 'build'); hist.flash(true);
          await chips(3, 1000);
          hist.flash(false); llm.setOut([]);
          await look(r, 'llm', ['loop'], 'l_call2'); await loop.go(r, 'call');
          await send('hist', 'llm', { role: 'state', card: { head: tx('k_input'), lines: [tx('call_n', { n: 2 })] }, dur: 1100 });
          llm.setIn(IN2, 2); llm.busy(true); await r.wait(D(1200)); llm.busy(false);
          await hold(r, 1500);
          // 9. Final answer.
          await beat(r, 'execution.9');
          await look(r, 'llm', ['hist'], 'l_answer'); llm.setOut(OUT2, 'text'); await r.wait(D(700));
          await send('llm', 'hist', { role: 'orch', card: { head: tx('k_answer'), lines: wrap(tx('a_text'), 22) }, dur: 1300, keep: true });
          await hist.add(r, ROWS.answer);
          await look(r, 'loop', ['hist'], 'l_decide_no'); await loop.go(r, 'decide'); S.badge('loop', tx('no'), 'orch');
          await hold(r, 1200);
          // 10. Delivered.
          await beat(r, 'execution.10'); S.badge('loop', null);
          await look(r, 'user', ['loop'], 'l_return'); await loop.go(r, 'deliver');
          await send('loop', 'user', { role: 'orch', card: { head: tx('k_answer'), lines: wrap(tx('a_text'), 22) }, dur: 1300 });
          await user.type(r, '', tx('a_text'), 'ans');
          await hold(r, 1500); S.focus(null); S.label(null);
        },
      },
      context: {
        steps: 6,
        still() { user.reset(TERM_Q); hist.reset([{ role: 'system', text: 'instructions', k: 2 }, { role: 'user', text: tx('q_text'), k: 0.5 }, { role: 'memory', text: 'memory notes', k: 1.5 }, { role: 'tool', text: 'observation', k: 6 }, { role: 'tool', text: 'observation', k: 9 }]); },
        clear() { user.reset(TERM_Q); hist.reset([]); },
        async run(r) {
          await step(r, 'context.1'); S.state('hist', 'active');
          await send('instr', 'hist', { role: 'state', dur: 600 }); await hist.add(r, { role: 'system', text: 'instructions', k: 2 });
          await send('user', 'loop', { label: P('task'), role: 'human' }); await send('loop', 'hist', { role: 'human', dur: 350 }); await hist.add(r, { role: 'user', text: tx('q_text'), k: 0.5 });
          await step(r, 'context.2'); await send('storage', 'hist', { role: 'state', label: P('memory') }); await hist.add(r, { role: 'memory', text: 'memory notes', k: 1.5 });
          await step(r, 'context.3');
          for (const k of [6, 9]) {
            await send('loop', 'tools', { role: 'code', dur: 450 }); await send('tools', 'env', { role: 'code', dur: 600 });
            await send('env', 'tools', { role: 'tool', dur: 600 }); await send('tools', 'hist', { role: 'tool', dur: 350 });
            await hist.add(r, { role: 'tool', text: 'observation', k });
          }
          await step(r, 'context.4'); await send('hist', 'llm', { role: 'state', label: `${kmt(hist.total)}k`, dur: 800 }); llm.busy(true); await r.wait(D(800)); llm.busy(false);
          await step(r, 'context.5'); await hist.compact(r, { role: 'summary', text: 'summary of observations', k: 2 });
          await step(r, 'context.6'); await send('hist', 'storage', { role: 'state', label: P('notes') }); await S.ping('storage'); S.state('hist', null);
        },
      },
      coordination: {
        steps: 5,
        still() { user.reset(TERM_QA); hist.reset([{ role: 'system', text: 'instructions', k: 2 }, { role: 'user', text: 'task', k: 0.5 }, { role: 'summary', text: 'summary from worker 1', k: 1 }, { role: 'summary', text: 'summary from worker 2', k: 1 }, { role: 'summary', text: 'summary from worker 3', k: 1 }]); [31, 24, 36].forEach((k, i) => workers[i].set(k)); },
        clear() { user.reset(TERM0); hist.reset([]); workers.forEach((w) => w.set(0)); },
        async run(r) {
          await step(r, 'coordination.1'); await send('user', 'loop', { label: P('task'), role: 'human' });
          await hist.add(r, { role: 'system', text: 'instructions', k: 2 }); await hist.add(r, { role: 'user', text: 'task', k: 0.5 });
          await send('hist', 'llm', { role: 'state', dur: 600 }); llm.busy(true); await r.wait(D(500)); llm.busy(false); await send('llm', 'hist', { role: 'orch', dur: 600 });
          await step(r, 'coordination.2'); await r.all([0, 1, 2].map(async (i) => { await r.wait(D(i * 150)); await send('hist', `w${i}`, { role: 'orch', label: P('brief') }); S.state(`w${i}`, 'busy'); await workers[i].to(r, 2, 400); }));
          await step(r, 'coordination.3'); await r.all([31, 24, 36].map((k, i) => workers[i].to(r, k, 1400 + i * 250)));
          await step(r, 'coordination.4'); await r.all([0, 1, 2].map(async (i) => { await r.wait(D(i * 200)); S.state(`w${i}`, 'done'); await send(`w${i}`, 'hist', { role: 'work', label: P('summary') }); }));
          for (let i = 0; i < 3; i++) await hist.add(r, { role: 'summary', text: `summary from worker ${i + 1}`, k: 1 });
          await step(r, 'coordination.5'); await send('hist', 'llm', { role: 'state', dur: 600 }); llm.busy(true); await r.wait(D(500)); llm.busy(false);
          await send('llm', 'hist', { role: 'orch', label: P('answer'), dur: 600 }); await send('loop', 'user', { role: 'orch', label: P('answer') }); S.state('user', 'active');
        },
      },
      lifecycle: {
        steps: 5,
        still() { user.reset(TERM_Q); hist.reset([{ role: 'system', text: 'instructions', k: 2 }, { role: 'memory', text: 'progress notes', k: 1 }, { role: 'tool', text: 'observation', k: 5 }]); tl.set(260, 260, ['save', 'cut', 'arc']); },
        clear() { user.reset(TERM_Q); hist.reset([]); tl.set(0, 0, []); },
        async run(r) {
          await step(r, 'lifecycle.1'); S.state('runtime', 'active'); await hist.add(r, { role: 'system', text: 'instructions', k: 2 });
          await r.all([tl.grow(r, 1, 0, 220, 2200), (async () => { await hist.add(r, { role: 'user', text: 'task', k: 0.5 }); await hist.add(r, { role: 'tool', text: 'observation', k: 6 }); await hist.add(r, { role: 'tool', text: 'observation', k: 8 }); })()]);
          await step(r, 'lifecycle.2'); await send('hist', 'storage', { role: 'state', label: P('progress') }); tl.show('save', true); await S.ping('storage'); await tl.grow(r, 1, 220, 260, 400);
          await step(r, 'lifecycle.3'); tl.show('cut', true); S.state('runtime', 'fail'); await hist.clear(r); await r.wait(D(400));
          await step(r, 'lifecycle.4'); S.state('runtime', 'active'); await r.all([tl.grow(r, 2, 0, 70, 800), (async () => { await send('instr', 'hist', { role: 'state', dur: 600 }); await hist.add(r, { role: 'system', text: 'instructions', k: 2 }); })()]);
          await step(r, 'lifecycle.5'); tl.show('arc', true); await send('storage', 'hist', { role: 'state', label: P('progress') }); await hist.add(r, { role: 'memory', text: 'progress notes', k: 1 });
          await r.all([tl.grow(r, 2, 70, 260, 1600), hist.add(r, { role: 'tool', text: 'observation', k: 5 })]); S.state('runtime', null);
        },
      },
      control: {
        steps: 6,
        still() { user.reset(TERM_Q); hist.reset([ROWS.system, ROWS.user]); },
        async run(r) {
          await step(r, 'control.1'); await send('llm', 'hist', { role: 'orch', card: { head: tx('k_call'), lines: ['read_file("report.txt")'], dashed: true } });
          await send('loop', 'gate', { role: 'code', dur: 500 }); S.badge('gate', '✓', 'ok'); await r.wait(D(300));
          await send('gate', 'tools', { role: 'code', dur: 500 }); await send('tools', 'env', { role: 'code', dur: 700 }); S.badge('gate', null);
          await step(r, 'control.2'); await send('llm', 'hist', { role: 'orch', card: { head: tx('k_call'), lines: ['run_command("deploy")'], dashed: true } });
          await send('loop', 'gate', { role: 'code', dur: 500 }); S.badge('gate', '?', 'eval'); await send('gate', 'approve', { role: 'code', label: '?' }); S.state('approve', 'busy'); await r.wait(D(700));
          await step(r, 'control.3'); S.state('approve', null); await send('approve', 'gate', { role: 'human', label: '✕' }); S.state('gate', 'fail'); S.badge('gate', '✕', 'bad');
          await send('gate', 'loop', { role: 'bad', label: P('denied'), keep: true }); await r.wait(D(400));
          await step(r, 'control.4'); S.state('gate', null); S.badge('gate', null); S.c.get('sandbox').el.classList.add('m2-pulse');
          await send('tools', 'env', { role: 'code', dur: 700 }); await send('env', 'tools', { role: 'tool', dur: 700 }); await r.wait(D(400));
          await step(r, 'control.5'); S.c.get('sandbox').el.classList.remove('m2-pulse'); await send('env', 'verify', { role: 'eval', label: P('tests') }); S.badge('verify', '✕', 'bad');
          await send('verify', 'hist', { role: 'bad', label: P('fail') }); await hist.add(r, { role: 'tool', text: 'tests: 2 failed', tag: P('fail') }); S.badge('verify', null);
          await send('loop', 'gate', { role: 'code', dur: 450 }); await send('gate', 'tools', { role: 'code', dur: 450 }); await send('tools', 'env', { role: 'code', dur: 600 });
          await send('env', 'verify', { role: 'eval', label: P('tests') }); S.badge('verify', '✓', 'ok'); await r.wait(D(400));
          await step(r, 'control.6'); S.state('stop', 'active'); await r.wait(D(500)); await send('loop', 'user', { role: 'orch', label: P('answer') }); S.state('user', 'active');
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
        still() { user.reset(TERM_Q); hist.reset([{ role: 'system', text: 'instructions', k: 2 }, { role: 'user', text: tx('q_text'), k: 1 }, { role: 'tool', text: 'observation', k: 4 }, { role: 'tool', text: 'observation', k: 5 }, { role: 'tool', text: 'observation', k: 6 }]); chart.reset([3, 7.3, 12.6, 18.9]); },
        clear() { user.reset(TERM_Q); hist.reset([]); chart.reset(); },
        async run(r) {
          const tot = { calls: 0, in: 0, out: 0, tools: 0, time: 0 };
          const put = () => { r.setCount('calls', tot.calls); r.setCount('in', `${kmt(tot.in)}k`); r.setCount('out', `${kmt(tot.out)}k`); r.setCount('tools', tot.tools); r.setCount('time', tot.time); };
          const call = async (i, inK, outK, sec, last) => {
            await send('hist', 'llm', { role: 'state', label: `${kmt(inK)}k in`, dur: 700 }); llm.busy(true); await chart.grow(r, i, inK); llm.busy(false);
            await send('llm', 'hist', { role: 'orch', label: last ? P('answer') : 'tool_call', dur: 600 });
            tot.calls++; tot.in += inK; tot.out += outK; tot.time += sec; put();
          };
          const tool = async (k) => {
            await send('loop', 'tools', { role: 'code', dur: 400 }); await send('tools', 'env', { role: 'code', dur: 500 });
            await send('env', 'tools', { role: 'tool', dur: 500 }); await send('tools', 'hist', { role: 'tool', dur: 300 });
            await hist.add(r, { role: 'tool', text: 'observation', k }); tot.tools++; tot.time += 1; put();
          };
          put();
          await step(r, 'economics.1'); await hist.add(r, { role: 'system', text: 'instructions', k: 2 }); await hist.add(r, { role: 'user', text: tx('q_text'), k: 1 }); await call(0, 3, 0.3, 3);
          await step(r, 'economics.2'); await tool(4);
          await step(r, 'economics.3'); await call(1, 7.3, 0.3, 4); await tool(5);
          await step(r, 'economics.4'); await call(2, 12.6, 0.3, 5); await tool(6);
          await step(r, 'economics.5'); await call(3, 18.9, 0.5, 6, true); await send('loop', 'user', { role: 'orch', label: P('answer') });
        },
      },
    };

    applyPersp(true);
    player.setScenario(scenario(PERSP[cur].id), false);
    A._mounts.push(() => S.routeAll());
    A._cleanups.push(() => {
      cancelAnimationFrame(S.raf); player.destroy(); document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFs); document.body.classList.remove('m2-fullscreen');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    });
    return page;
  };
})();
