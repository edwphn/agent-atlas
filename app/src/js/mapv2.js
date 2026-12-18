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
      tag_model: 'Model · inference', lp_result: 'result', lp_next: 'next call',
      cx_orig: 'Originals kept', cx_notsent: 'NOT SENT', cx_hist_sub: '{n} messages kept · ~{k}', cx_window: 'Context window', cx_illus: 'Illustrative token count',
      cx_sent: 'sent', cl_build: 'build input', cl_call: 'call LLM', cl_answer: 'answer', cl_run: 'run tool', cl_record: 'record result', cl_toolcall: 'tool call', cl_next: 'next call',
      ct_off: 'No tools for this call', ct_on: 'Offered to the model:', s_offered: 'offered',
      cs_mem: 'Memory note', cs_loaded: 'loaded', cs_notloaded: 'not loaded', cs_cur: 'current session', cs_prev: 'previous session',
      env_off: 'File access disabled', env_on: 'File access: read_file', cx_unknown: 'Costs unknown',
      n_sc: 'Scenario', i_sc: 'Six controlled experiments with the same question. Each changes one variable: session, memory, compaction or tools.',
      n_sent: 'Sent to the model', i_sent: 'Each arrow links a stored message to its copy in this call’s input. Stored rows without an arrow are not sent.',
      btn_more: 'details', btn_less: 'collapse', tip_expand: 'Expand message details', tip_collapse: 'Collapse message details',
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
      r_system: 'system', r_user: 'user', r_assistant: 'assistant', r_tool: 'tool', r_memory: 'memory', r_summary: 'summary',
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

      'anatomy.1': 'The <b>agent</b> is the system inside the dashed boundary: a runtime and a model. CLAUDE.md, the environment and storage are outside sources it uses.',
      'anatomy.2': 'The <b>LLM</b> turns an input into an output and returns it to the runtime. It runs nothing and remembers nothing.',
      'anatomy.3': 'The <b>runtime</b> is code. Its loop decides what happens next.',
      'anatomy.4': 'The <b>message history</b> is the conversation the runtime stores. Model responses return to the runtime, and the runtime appends them here.',
      'anatomy.5': 'The <b>context</b> is the model input for one call. The runtime assembles it from four sources and sends it to the model’s input.',
      'anatomy.6': '<b>Tools</b> are functions the runtime executes. The <b>environment</b> is what they touch.',
      'anatomy.7': '<b>CLAUDE.md</b> holds project instructions the runtime loads. <b>Persistent storage</b> keeps what must outlive a session.',

      l_ask: 'Asking a question', l_recv: 'Receiving the request', l_build: 'Building model input', l_call: 'Calling the model',
      l_req: 'Requesting read_file()', l_decide_yes: 'Tool call? Yes', l_exec: 'Executing read_file()', l_read: 'Reading report.txt',
      l_append: 'Appending tool result', l_build2: 'Building model input again', l_call2: 'Calling the model again',
      l_answer: 'Answering in text', l_decide_no: 'Tool call? No', l_return: 'Returning the answer',
      l_agent: 'The agent', l_llm: 'The model', l_runtime: 'The runtime', l_ctx: 'The context', l_tools: 'Tools and environment', l_storage: 'Persistent storage',
      fs_open: 'Fullscreen', fs_close: 'Exit fullscreen',
      r_task: 'task', r_message: 'message', r_result: 'result', r_verdict: 'verdict',
      ag_coord: 'Coordinator', ag_reader: 'Reader', ag_checker: 'Checker', ag_task: 'Task', ag_ctx: 'Context · own messages',
      ag_notools: 'no file access', ag_state_h: 'Agent state at this step (simulated)',
      ag_hist_h: 'Stored message history · {n} messages', ag_call_h: 'Input of the latest model call (call {n}) · {m} messages',
      ag_nocall: 'No model call yet', ag_resp_h: 'Output of that call', ag_resp_pending: '(not produced yet at this step)',
      ag_after: '{n} message(s) arrived after this call: stored, not yet sent to the model.',
      loc_reader: '✓ local: costs extracted', loc_checker: '✓ local: limit extracted', st_ag_incomplete: 'incomplete',
      gap_1: 'no channel', gap_2: 'Costs: 80 never', gap_3: 'reaches Checker',
      co_r_local: 'Local tasks', co_local_all: 'Reader ✓ · Checker ✓ (both read their file)',
      st_ag_idle: 'idle', st_ag_working: 'working', st_ag_waiting: 'waiting', st_ag_done: 'done', st_ag_blocked: 'blocked',
      n_coord: 'Coordinator', i_coord: 'Receives the request, delegates two tasks and reports the verdict. It cannot read either file and does not do the comparison itself.',
      n_reader: 'Reader', i_reader: 'An agent that may read report.txt only. Its context holds only what it read and what it was told.',
      n_checker: 'Checker', i_checker: 'An agent that may read policy.txt only. It decides compliance, but needs the actual costs from somewhere.',
      n_shared: 'Shared artifact', i_shared: 'findings.json: a file both workers may use. Writing a value here does not put it into anyone’s context; an agent has to read it.',
      n_frep: 'report.txt', i_frep: 'The source of Costs: 80. Only Reader may read it.',
      n_fpol: 'policy.txt', i_fpol: 'The source of the limit, 100. Only Checker may read it.',
      n_cres: 'Result', i_cres: 'The outcome, how the cost value reached Checker, whether Coordinator saw it, and whether a shared artifact was used.',
      tag_shared: 'Shared state', sh_empty: 'empty', sh_written: 'written by Reader',
      f_rep_access: 'readable by: Reader only', f_pol_access: 'readable by: Checker only',
      co_sc_title: 'Channel Reader → Checker', co_sc_A: 'A · Isolated', co_sc_B: 'B · Through coordinator', co_sc_C: 'C · Direct message', co_sc_D: 'D · Shared state',
      co_req: 'Check whether the costs in report.txt comply with policy.txt.',
      co_task_r: 'Extract the costs from report.txt.', co_task_k: 'Decide whether the actual costs comply with policy.txt.',
      co_task_r_A: ' Reply "done" when finished.', co_task_r_B: ' Return the value to me.', co_task_r_C: ' Send the value to Checker.', co_task_r_D: ' Write the value to findings.json.',
      co_task_k_A: '', co_task_k_B: ' I will send you the costs.', co_task_k_C: ' Reader will message you the costs.', co_task_k_D: ' Read the costs from findings.json.',
      co_ack_A: 'done', co_ack_C: 'done · sent to Checker', co_ack_D: 'done · written to findings.json',
      co_verdict_ok: 'Compliant.', co_verdict_no: 'Cannot decide: the actual costs are not available.',
      co_answer_ok: 'Compliant: the costs are within the policy limit.', co_answer_no: 'Incomplete: Checker could not get the actual costs.',
      co_cmp_ok: '◆ 80 ≤ ▲ 100  →  compliant', co_cmp_no: '? ≤ ▲ 100  →  cannot decide', co_keep: 'finding stays here: ◆ Costs: 80',
      co_r_outcome: 'Outcome', co_r_path: 'How Costs: 80 reached Checker', co_r_coord: 'Coordinator saw Costs: 80', co_r_shared: 'Shared artifact',
      co_o_ok: 'Compliant', co_o_no: 'Incomplete: Costs: 80 never reached Checker', co_p_none: 'it did not', co_p_coordinator: 'relayed by Coordinator', co_p_reader: 'direct message from Reader', co_p_shared: 'read from findings.json',
      co_yes: 'yes', co_no: 'no', co_sh_yes: 'findings.json', co_sh_no: 'none',
      k_task: 'Task', k_return: 'Result', k_msg: 'Message', k_write: 'Write', k_read: 'Read',
      l_co_req: 'User asks', l_co_recv: 'Coordinator receives', l_co_deleg: 'Delegating two tasks', l_co_read: 'Reading report.txt', l_co_pol: 'Reading policy.txt',
      l_co_none: 'No channel to Checker', l_co_return: 'Returning Costs: 80', l_co_fwd: 'Forwarding to Checker', l_co_direct: 'Messaging Checker directly',
      l_co_write: 'Writing findings.json', l_co_readsh: 'Reading findings.json', l_co_cmp: 'Comparing', l_co_verdict: 'Returning the verdict', l_co_answer: 'Answering the user',
      'co.1': 'The user asks the coordinator to check the costs against the policy.',
      'co.2': 'The coordinator delegates two tasks. Delegation sends a task, not its own context.',
      'co.3': 'Reader reads report.txt. Costs: 80 now exists in Reader’s context, and nowhere else.',
      'co.4': 'Checker reads policy.txt and learns the limit, 100. It still lacks the actual costs.',
      'co.5A': 'Both agents did their own part. But no channel exists: the value stays in Reader’s context, so the system as a whole fails.',
      'co.5B': 'Reader returns the value to the coordinator, which forwards it to Checker. Now the coordinator’s context holds it too.',
      'co.5C': 'Reader messages Checker directly. The coordinator only hears “done”.',
      'co.5D': 'Reader writes the value to findings.json. Writing does not put it into Checker’s context.',
      'co.6D': 'Checker reads findings.json. Only now does the value enter Checker’s context.',
      'co.cmp': 'Checker compares what it holds.',
      'co.ret': 'Checker returns its verdict. No numbers travel back.',
      'co.fin': 'The coordinator answers the user.',
      more_n: '+{n} more · click the LLM to inspect',
      stored_k: 'stored ≈{n}',
      t_sent: '→ in input', t_unsent: 'stored · not sent', t_lost: '✕ discarded', t_absent: 'not loaded',
      t_insum: 'in summary', t_omitted: '✕ not in summary', t_retrieved: 'retrieved', s_off: '⊘ off',
      miss_note: 'annotation · not part of the input',
      req_note: 'Illustrative request in a simplified Messages-API shape. Token counts in the diagram are estimates for a realistic conversation, not the length of this sample text.',
      req_h: 'Request', res_h: 'Response',
      r_earlier: 'earlier', r_instructions: 'system', r_tools: 'tools', r_missing: 'missing',
      s_disabled: '⊘ disabled',
      win_label: 'Context window · illustrative',
      win_used: '≈{n} / {m}k tokens',
      mi_title: 'Model input · call {n}', mi_building: 'selecting…', mi_sent: '✓ sent to model',
      tag_hist_stored: 'Stored history',
      tag_result: 'Result', res_ok: 'Answered', res_no: 'Missing information',
      n_minput: 'Model input', i_minput: 'What the runtime selects and sends for one call: instructions, tool definitions and the chosen messages. It must fit the context window. This is all the model can see.',
      n_result: 'Result', i_result: 'The answer and where the information came from, or what was missing from the model input.',
      sc_title: 'Scenario',
      sc_A: 'A · Full history', sc_B: 'B · New session', sc_C: 'C · Persistent memory', sc_D: 'D · Compaction: kept', sc_E: 'E · Compaction: lost', sc_F: 'F · Retrieve from file',
      q2_text: 'What were the costs in report.txt?',
      a2_ok: 'The costs were 80.',
      a2_no: 'I don’t have that information in this conversation.',
      a2_no_e: 'The summary says only that report.txt has 3 lines.',
      src_A: 'Source: the tool result in the message history.',
      src_B: 'In the file, transcript and memory note, but not in the input.',
      src_C: 'Source: a memory note the runtime retrieved.',
      src_D: 'Source: the summary, sent instead of the originals.',
      src_E: 'Originals stored, not sent; the summary omits costs.',
      src_F: 'From read_file; the filename came from the question.',
      miss_B: 'Costs: ? not in this input',
      miss_E: 'Costs: ? not in the summary',
      ghost: 'previous session',
      earlier12: 'earlier work · 12 messages',
      sum_ok: 'Read report.txt (3 lines): Sales 120, Costs 80, Profit 40.',
      sum_lost: 'Read report.txt; it has 3 lines.',
      mem_note: 'report.txt: Sales 120, Costs 80, Profit 40',
      instr_row: 'system prompt',
      tools_row: 'read_file(path)',
      tools_none: 'none · file access off',
      sto_mem: 'memory.md', sto_mem_none: 'no note about the report', sto_mem_note: 'note: report.txt, Costs 80 · not loaded',
      sto_sess: 'sessions/prev.jsonl', sto_sess_sub: 'saved transcript · not loaded',
      st_loaded: 'retrieved into the input',
      l_q2: 'Asking a follow-up', l_hist: 'Message history', l_none: 'Nothing loaded', l_mem: 'Retrieving a memory note',
      l_compact: 'Compacting: summary keeps the costs', l_compact_lost: 'Compacting: summary omits the costs', l_select: 'Selecting model input',
      l_missing: 'Costs not in the input', l_tools_on: 'read_file is available', l_append2: 'Appending tool result',
      l_select2: 'Selecting input for call 2',
      'cx.1': 'The user asks a follow-up question. The runtime appends it to the stored history.',
      'cx.2A': 'Same session. The earlier messages, including the tool result with Costs: 80, are in the stored history. No memory is loaded, no tools are offered.',
      'cx.2B': 'New session. The previous transcript and a memory note both exist in storage, but neither is loaded. No tools are offered. The file still exists.',
      'cx.2C': 'Same start as B, but the runtime loads the memory note into the input. The model would never fetch it by itself.',
      'cx.2D': 'Same session, compacted (one common strategy): the original messages stay stored but are left out of the input. A summary that keeps Costs: 80 is sent instead.',
      'cx.2E': 'Same as D, but the summary omits Costs: 80. The originals are still stored, just not sent.',
      'cx.2F': 'Same start as B, but read_file is offered as the only tool. The question names the file.',
      'cx.3': 'The runtime selects what goes into this call. Everything must fit the context window; stored history can be larger than what is sent.',
      'cx.4': 'The runtime calls the model. The model sees only this input.',
      'cx.5ok': 'Costs: 80 is in the input, so the model answers 80.',
      'cx.5no': 'Costs: 80 exists elsewhere, but not in the input. The model cannot know it.',
      'cx.F5': 'The model asks for report.txt, the file named in the question: a proposed read_file call.',
      'cx.F6': 'The runtime executes read_file. The file has been there all along.',
      'cx.F7': 'The tool result with Costs: 80 is appended to the history.',
      'cx.F8': 'The runtime selects the input for a second call, now with the tool result.',
      'cx.F9': 'Second call: the model now sees the costs.',
      'cx.F10': 'The answer is 80, taken from the file through a tool call.',
      'execution.1': 'The user submits a question. The runtime receives it and appends it to the message history.',
      'execution.2': 'The runtime assembles the context for call 1, copying each part from its source: system prompt, CLAUDE.md, tool definitions, messages.',
      'execution.3': 'The runtime sends the assembled context to the model input. The model sees nothing else.',
      'execution.4': 'The LLM returns a tool call to the runtime. The runtime processes it and appends it to the history. Nothing has run yet.',
      'execution.5': 'Nothing is retained by the model. The runtime, not the model, executes <code>read_file</code>.',
      'execution.6': 'The function reads the actual file: three lines.',
      'execution.7': 'The runtime receives the tool result and appends it to the message history.',
      'execution.8': 'The runtime assembles a new, larger context for call 2: the same sources, now with the tool call and its result.',
      'execution.9': 'Second invocation: the model receives the whole new context. It remembers nothing from call 1.',
      'execution.10': 'The model answers in plain text. The answer returns to the runtime, which appends it to the history.',
      'execution.11': 'The runtime delivers the answer. Two model calls, each with its own freshly assembled context.',
      rx_label: 'Model response',
      n_rx: 'Model response · back to the loop', i_rx: 'The path of the model’s output back into the runtime: to the agent loop’s “tool call?” decision, not to the history. The runtime examines the response, appends it to the message history and takes the next branch.',
      l_resp_ret: 'Returning model response', l_processing: 'Processing response', l_append_asst: 'Appending assistant message',
      llm_empty: 'No call in progress. Nothing is retained between calls.',
      tag_hist2: 'Message history', tag_ctxa: 'Context · model input', tag_sysp: 'System prompt', own_rt: 'Runtime',
      sysp_sub: 'built into the runtime',
      sp_text: 'You are an agent. When you need data, call a tool; the runtime runs it and returns the result.',
      md_text: 'Read files with read_file; never guess their contents. Answer in one sentence.',
      ca_sys: 'System prompt', ca_sys_src: 'built-in · runtime', ca_md: 'Project instructions', ca_md_src: 'CLAUDE.md',
      ca_tools: 'Tool definitions', ca_tools_src: 'from Tools', ca_msgs: 'Conversation messages', ca_msgs_src: 'from history',
      ca_new: 'new since call 1', ca_empty: 'Empty · assembled before each call',
      ca_st_building: 'Call {n} · assembling…', ca_st_done: 'Call {n} · complete', ca_st_sent: 'Call {n} · sent to the model', ca_st_last: 'Call {n} · last assembled input',
      ca_schema: 'input_schema',
      in_sp: 'system prompt (built-in)', in_md: 'CLAUDE.md: project instructions', in_tl: 'tools: read_file, write_file, run_command',
      llm_none: 'Nothing retained between calls',
      n_sysp: 'System prompt · built-in', i_sysp: 'Instructions that ship with the runtime itself: how to behave and how to use tools. The runtime adds them to every context it assembles.',
      n_ctxa: 'Context · model input', i_ctxa: 'Everything the model receives in one call, assembled by the runtime: the system prompt, project instructions, tool definitions and the conversation messages. It is rebuilt before every call; the model keeps none of it.',
      n_hist2: 'Message history', i_hist2: 'The conversation the runtime stores: user messages, the model’s replies including tool calls, and tool results. The runtime appends to it; the model never writes to it. It is one source of each context.',
      n_md: 'Instructions · CLAUDE.md', i_md: 'Project instructions in a file. The runtime loads them and copies them into every context it assembles; it need not reread the file for each call.',
      ctx_req_h: 'Assembled context (simulated request)',
      req_note2: 'Illustrative request, simplified. Runtimes differ in where they place project instructions: in the system prompt or in a message.',
      l_copy_sys: 'Copying the system prompt', l_copy_md: 'Copying CLAUDE.md', l_copy_tools: 'Copying tool definitions', l_copy_msgs: 'Copying the messages',
      l_ctx_done: 'Context assembled', l_ctx_done2: 'New context assembled', l_rt_append: 'Runtime appends the response', l_rt_append_q: 'Runtime appends the request',
      l_ctx2: 'Context · model input', l_hist2: 'Message history', l_md: 'Outside sources', l_send_ctx: 'Sending the context', l_cleared: 'Nothing retained',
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
  /** Clock units per real millisecond. A manual step runs about 16× faster so it settles in ~0.3 s. */
  let FAST = false;
  const SP = () => A.viz.BASE_SPEED * (FAST ? 0.06 : 1);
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
  /** Like wrap, but a token longer than a line breaks after "(" or "," (or hard), so text never leaves its box. */
  function wrapW(str, max) {
    const toks = [];
    String(str).split(/\s+/).forEach((w) => {
      while (w.length > max) {
        const k0 = Math.max(w.lastIndexOf('(', max - 1), w.lastIndexOf(',', max - 1));
        const k = k0 > 0 ? k0 + 1 : max;
        toks.push(w.slice(0, k)); w = w.slice(k);
      }
      if (w) toks.push(w);
    });
    const out = []; let line = '';
    toks.forEach((w) => {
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
  // Anatomy / Execution: every connection shows its direction, also when paused.
  const MARKED = new Set(['req2', 'ans2', 'exec2', 'res2', 'read2', 'rec3', 'sysA', 'defs3', 'md3', 'msg3', 'mem3']); // in3 and out3 end in inlet arrows drawn inside the model and the loop
  const NOHEAD = new Set(['in3', 'out3']); // both end in an inlet arrow drawn inside the component (model input, loop decision)
  class Scene {
    constructor(svg, clock) {
      this.svg = svg; this.clock = clock;
      const defs = s('defs');
      defs.appendChild(s('marker', { id: 'm2-ar-mute', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,1 L9,5 L0,9 z', style: 'fill:var(--muted)' })));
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
    /** A layout entry is either fitted (frames and resizable components redraw at w×h) or scaled by k. */
    norm(c, L) {
      if (c.frame || (c.resizable && !L.k)) return { x: L.x, y: L.y, w: L.w == null ? c.size[0] : L.w, h: L.h == null ? c.size[1] : L.h, fit: true };
      return { x: L.x, y: L.y, k: L.k || (L.w ? L.w / c.size[0] : 1), fit: false };
    }
    place(c, L) {
      c.lay = Object.assign({}, L);
      const draw = (w, h) => { if (c.api.resize && (c.drawnW !== w || c.drawnH !== h)) { c.drawnW = w; c.drawnH = h; c.api.resize(w, h); } };
      if (L.fit) {
        c.el.setAttribute('transform', `translate(${L.x},${L.y})`);
        draw(L.w, L.h);
        return;
      }
      if (c.resizable) draw(c.size[0], c.size[1]); // a scaled resizable component is drawn at its natural size
      c.el.setAttribute('transform', `translate(${L.x},${L.y}) scale(${L.k})`);
    }
    port(ref) {
      const [id, p] = ref.split('.');
      const c = this.c.get(id), L = c.lay;
      let d = c.ports[p];
      if (typeof d === 'function') d = L.fit ? d(L.w, L.h, c) : d(c.size[0], c.size[1], c);
      const k = L.fit ? 1 : (L.k || 1);
      return { x: L.x + d[0] * k, y: L.y + d[1] * k, d: d[2] };
    }
    wire(id, from, to, kind, via) {
      const el = s('path', { class: `m2-w m2-w-${kind || 'data'} hid` });
      this.lWires.appendChild(el);
      // Channels between agents always show their direction, hot or not.
      const mark = ['deleg', 'result', 'msg', 'write', 'read'].includes(kind) || MARKED.has(id) ? 'url(#m2-ar-mute)' : null;
      if (mark) el.setAttribute('marker-end', mark);
      this.w.set(id, { id, from, to, kind, via, el, mark, a: from.split('.')[0], b: to.split('.')[0] });
    }
    /** Show or hide wires outside the perspective's own list (scenario-specific channels). */
    setWires(ids, on) { ids.forEach((id) => { const w = this.w.get(id); if (!w) return; w.el.classList.toggle('hid', !on); if (on) this.route(w); }); }
    setVisible(id, on) { const c = this.c.get(id); if (c) c.el.classList.toggle('m2-off', !on); }
    route(w) {
      const a = this.port(w.from), b = this.port(w.to);
      // A routed wire: straight segments through fixed points (keeps it clear of other components).
      // A string piece is drawn as is: a hop where the wire crosses another one without joining it.
      if (w.via) { w.el.setAttribute('d', `M${a.x},${a.y} ${w.via(a, b).map((q) => (typeof q === 'string' ? q : `L${q[0]},${q[1]}`)).join(' ')} L${b.x},${b.y}`); return; }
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
        if (L) targets.set(c, this.norm(c, L));
      });
      this.w.forEach((w, id) => w.el.classList.toggle('hid', !P.wires.includes(id)));
      // A component that was never placed (the page opened in a perspective without it) gets its target layout now,
      // before anything else runs: the scenario reset and the first animation frame route wires to it right away.
      // All layouts are set first, then drawn, so a redraw that re-routes a wire finds both of its ends placed.
      const fresh = [...targets].filter(([c]) => !c.lay);
      fresh.forEach(([c, L]) => { c.lay = Object.assign({}, L); });
      fresh.forEach(([c, L]) => this.place(c, L));
      const from = new Map();
      targets.forEach((L, c) => from.set(c, c.lay || L));
      const step = (p) => {
        targets.forEach((L, c) => {
          const F = from.get(c), e = ease(p);
          const mix = (a, b) => (a == null || b == null ? b : a + (b - a) * e);
          // Same kind of layout: everything glides. Fitted ↔ scaled: the position glides, the size switches.
          if (F.fit === L.fit) this.place(c, { x: mix(F.x, L.x), y: mix(F.y, L.y), w: mix(F.w, L.w), h: mix(F.h, L.h), k: mix(F.k, L.k), fit: L.fit });
          else this.place(c, Object.assign({}, L, { x: mix(F.x, L.x), y: mix(F.y, L.y) }));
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
    center(id) {
      const c = this.c.get(id), L = c.lay;
      const w = L.fit ? L.w : c.size[0] * (L.k || 1), h = L.fit ? L.h : c.size[1] * (L.k || 1);
      return { x: L.x + w / 2, y: L.y + h / 2 };
    }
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
      if (this.instant) return Promise.resolve(); // drawing a still picture: no travel
      const f = this.findWire(a, b);
      let path, temp = null, rev = false;
      if (f && !o.to) { path = f.w.el; rev = f.rev; this.heat(f.w, o.role || 'state', rev); }
      else {
        const p = this.center(a), q = o.to || this.center(b);
        temp = s('path', { d: `M${p.x},${p.y} L${q.x},${q.y}`, fill: 'none' });
        this.lFx.appendChild(temp); path = temp;
      }
      const len = path.getTotalLength();
      let g = o.card ? this.card(Object.assign({ role: o.role }, o.card))
        : o.label ? this.card({ role: o.role, lines: [o.label] })
          : s('g', { class: `role-${o.role || 'state'}` }, s('circle', { class: 'm2-dot', r: 5 }));
      // side 'r': the card rides beside the wire instead of on it (short wires, a labelled end point)
      if (o.side === 'r' && o.card) {
        const cw = g.querySelector('rect').width.baseVal.value;
        g.setAttribute('transform', `translate(${cw / 2 + 12},0)`);
        g = s('g', { class: g.getAttribute('class') }, g);
      }
      this.lFx.appendChild(g);
      const at = (q) => path.getPointAtLength((rev ? 1 - q : q) * len);
      const ms = (o.dur || 900) * SP();
      return this.clock.tween(ms, (e) => { const pt = at(e); g.setAttribute('transform', `translate(${pt.x},${pt.y})`); })
        .then(() => { if (temp) temp.remove(); if (o.keep) g.classList.add('parked'); else g.remove(); },
          (err) => { g.remove(); if (temp) temp.remove(); throw err; });
    }
    heat(w, role, rev) {
      w.el.classList.add('hot');
      w.el.setAttribute('class', w.el.getAttribute('class').replace(/\brole-\w+/g, '').trim() + ` role-${role}`);
      w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
      if (!NOHEAD.has(w.id)) w.el.setAttribute(rev ? 'marker-start' : 'marker-end', `url(#m2-ar-${role})`);
    }
    /** Start of a step: earlier payloads and hot wires fade out. */
    cool() {
      this.w.forEach((w) => {
        w.el.classList.remove('hot'); w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
        if (w.mark) w.el.setAttribute('marker-end', w.mark);
      });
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
      const c = this.c.get(id); if (!c || this.instant) return Promise.resolve();
      const p = this.center(id), R = (c.lay.fit ? Math.max(c.lay.w, c.lay.h) : Math.max(c.size[0], c.size[1]) * (c.lay.k || 1)) * 0.42;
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
        return {
          resize(w, h) { r.setAttribute('width', Math.max(0, w)); r.setAttribute('height', Math.max(0, h)); },
          tagX(x) { l.setAttribute('x', x); },
        };
      },
    };
  }

  /** The user's terminal. Narrow: person above a tall terminal. Wide (above the agent): person on the left, a shallow terminal. */
  const USER = {
    id: 'user', role: 'human', size: [196, 214], resizable: true,
    ports: {
      out: (W) => [W, 112, 'r'], in: (W) => [W, 176, 'r'],
      // wide layout: the request leaves on the left, the answer comes back left of it (both run down the margin)
      bReq: (W, H) => [86, H, 'b'], bAns: (W, H) => [37, H, 'b'],
      bCx: (W, H) => [142, H, 'b'], bDel: (W, H) => [342, H, 'b'], bAns2: (W, H) => [75, H, 'b'],
    },
    render(g, w0, h0) {
      let W = w0, H = h0, lines = [];
      const LH = 17;
      function draw() {
        g.innerHTML = '';
        if (W > 400) return drawWide();
        const tx0 = 0, ty0 = 44, tw0 = W, th0 = H - ty0;
        const head = s('g', { class: 'm2-person', transform: 'translate(20,14)' },
          s('circle', { cx: 0, cy: 0, r: 7 }), s('path', { d: 'M-12,20 C-12,8 12,8 12,20 Z' }));
        g.append(head, T_(42, 26, tx('tag_user'), 'm2-name'));
        const term = box(tw0, th0, 'm2-term', 10);
        term.setAttribute('x', tx0); term.setAttribute('y', ty0);
        const bar = s('g', { transform: `translate(${tx0},${ty0})` },
          s('path', { class: 'm2-term-bar', d: `M0,10 Q0,0 10,0 H${tw0 - 10} Q${tw0},0 ${tw0},10 V20 H0 Z` }),
          ...[12, 24, 36].map((x) => s('circle', { class: 'm2-term-dot', cx: x, cy: 10, r: 3.2 })),
          T_(tw0 / 2, 14, 'terminal', 'm2-term-title'));
        g.append(term, bar);
        const max = Math.max(12, Math.floor((tw0 - 20) / 7.3));
        const rows = [];
        lines.forEach((l) => wrap(l.text, max).forEach((t2, k) => rows.push({ text: (k ? '  ' : '') + t2, cls: l.cls })));
        const fit = Math.max(1, Math.floor((th0 - 28) / LH));
        rows.slice(-fit).forEach((l, k) => g.appendChild(T_(tx0 + 10, ty0 + 35 + k * LH, l.text, `m2-term-t${l.cls ? ` ${l.cls}` : ''}`)));
      }
      /** Wide: person and name, a divider, then the session — "$ agent" prompt, the question, the answer below. */
      function drawWide() {
        const term = box(W, H, 'm2-term', 10);
        const head = s('g', { class: 'm2-person', transform: `translate(30,${H / 2 - 9})` },
          s('circle', { cx: 0, cy: 0, r: 6 }), s('path', { d: 'M-10,17 C-10,7 10,7 10,17 Z' }));
        g.append(term, head, T_(52, H / 2 + 1, tx('tag_user'), 'm2-name m2-term-name', { 'dominant-baseline': 'central' }),
          s('path', { class: 'm2-term-div', d: `M105,12 V${H - 12}` }));
        const x0 = 125, prompt = '$ agent', pw = (prompt.length + 2) * 7.6;
        const body = lines.filter((l) => l.text !== prompt);
        const has = lines.some((l) => l.text === prompt);
        const rows = [];
        body.forEach((l, i) => {
          const off = has && !rows.length ? pw : 0;
          wrap(l.text, Math.max(12, Math.floor((W - x0 - 16 - off) / 7.6))).forEach((t2) => rows.push({ text: t2, cls: l.cls, off: has && !rows.length ? pw : 0 }));
        });
        const fit = Math.max(1, Math.floor((H - 12) / 21));
        const shown = rows.slice(-fit);
        if (has && rows.length <= fit) g.appendChild(T_(x0, H / 2 - 10.5 * (Math.max(1, shown.length) - 1), prompt, 'm2-term-t m2-prompt', { 'dominant-baseline': 'central' }));
        shown.forEach((l, k) => g.appendChild(T_(x0 + l.off, H / 2 - 10.5 * (shown.length - 1) + k * 21, l.text, `m2-term-t m2-term-w${l.cls ? ` ${l.cls}` : ''}`, { 'dominant-baseline': 'central' })));
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        /** Logical lines; wrapping happens at draw time. */
        reset(list) { lines = (list || []).map((x) => (typeof x === 'string' ? { text: x } : Object.assign({}, x))); draw(); },
        /** Typed text: appears character by character on the clock. */
        async type(r, prefix, text, cls) {
          const full = prefix + text, line = { text: '', cls };
          lines.push(line);
          await r.tween(Math.min(1400, 40 * full.length) * SP(), (e) => { line.text = full.slice(0, Math.round(full.length * e)); draw(); });
        },
      };
      draw();
      return api;
    },
  };

  /** The model: input tray, the LLM chip (fixed size), output tray. Extra width goes to the trays. */
  const LLM = {
    id: 'llm', role: 'orch', size: [560, 156], resizable: true,
    ports: {
      in: (W) => [10 + (W - 136) / 4, 156, 'b'], out: (W) => [W - 10 - (W - 136) / 4, 156, 'b'], inL: () => [0, 92, 'l'],
      // wide layout, Runtime above: instructions and history enter the input tray, the output goes up to the history
      iT: () => [240, 0, 't'], oT: () => [536, 0, 't'], iT2: () => [226, 0, 't'], oT2: () => [750, 0, 't'], iT3: () => [320, 0, 't'], oT3: () => [650, 0, 't'],
      // Anatomy / Execution: the context arrives exactly at the top of the input tray; the response leaves the output tray
      iT4: () => [197, 0, 't'], oT4: () => [612, 0, 't'],
    },
    render(g, w0, h0) {
      let W = w0, H = h0, lastIn = [], lastOut = [], req = null, res = null, outKind = null, callN = null, isBusy = false;
      let ti, to, core, call, TOP = 12, headCall = false, GAP = 136, note = null, inl = null, outl = null, hotFlow = null;
      const tray = (x, tw2, label) => {
        const tg = s('g', { class: 'm2-tray', transform: `translate(${x},${TOP})` });
        tg.append(box(tw2, H - TOP - 12, 'm2-tray-r', 10), tag(10, 17, label));
        const lines = s('g');
        tg.appendChild(lines);
        g.appendChild(tg);
        return { tg, lines, w: tw2, chars: Math.max(12, Math.floor((tw2 - 20) / 7.25)) };
      };
      const fill = (t2, list) => {
        t2.lines.innerHTML = '';
        // Empty trays after a call: the model keeps nothing (Anatomy / Execution).
        if (note && !(list && list.length)) { t2.lines.appendChild(T_(t2.w / 2, (H - TOP - 12) / 2 + 4, note, 'm2-tray-none')); return; }
        const all = list || [], max = 6;
        const shown = all.length > max ? all.slice(0, max - 1) : all;
        shown.forEach((l, i) => t2.lines.appendChild(T_(10, 38 + i * 16, clip(l.text || l, t2.chars), `m2-tray-t${l.cls ? ` ${l.cls}` : ''}`)));
        if (all.length > max) t2.lines.appendChild(T_(10, 38 + (max - 1) * 16, tx('more_n', { n: all.length - max + 1 }), 'm2-tray-t more'));
      };
      function draw() {
        g.innerHTML = ''; inl = null; outl = null;
        g.append(box(W, H, 'm2-llm', 16));
        // Tall enough for a heading: this box is the "Model · inference" group.
        TOP = H >= 175 ? 34 : 12;
        if (TOP > 12) g.appendChild(tag(25, 21, tx('tag_model')));
        const cy = (TOP + H - 12) / 2;
        const trW = (W - GAP) / 2;
        ti = tray(10, trW, tx('tag_llm_in')); to = tray(W - 10 - trW, trW, tx('tag_llm_out'));
        core = s('g', { class: 'm2-core', transform: `translate(${W / 2},${cy})` });
        const pins = s('g', { class: 'm2-pins' });
        for (let i = -3; i <= 3; i++) pins.append(s('line', { x1: i * 9, y1: -52, x2: i * 9, y2: -44 }), s('line', { x1: i * 9, y1: 44, x2: i * 9, y2: 52 }));
        core.append(pins, s('rect', { class: 'm2-core-r', x: -50, y: -44, width: 100, height: 88, rx: 10 }),
          T_(0, -6, 'LLM', 'm2-core-t'), T_(0, 18, tx('core_note'), 'm2-core-n'));
        call = headCall && TOP > 12 ? T_(W - 25, 21, '', 'm2-callno m2-callno-h') : T_(W / 2, H - 2, '', 'm2-callno');
        // Direction arrows: input → core → output. A wider gap gets longer arrows.
        const arr = (x) => s('path', { class: 'm2-flow', d: `M${x},${cy} l10,0 m-4,-4 l4,4 l-4,4` });
        const arrL = (x, len) => s('path', { class: 'm2-flow', d: `M${x},${cy} l${len},0 m-5,-5 l5,5 l-5,5` });
        const len = (GAP - 100) / 2 - 16;
        if (GAP === 136) g.append(core, arr(12 + trW), arr(W - 22 - trW), call);
        else {
          g.append(core, arrL(10 + trW + 7, len), arrL(W / 2 + 50 + 7, len), call);
          // Inlets through the group border: the context ends at the input tray, the response leaves the output tray.
          inl = s('path', { class: 'm2-inlet', d: `M197,0 V${TOP - 2}`, 'marker-end': 'url(#m2-ar-mute)' });
          outl = s('path', { class: 'm2-inlet', d: `M612,${TOP} V2` });
          g.append(inl, outl);
          api.flow(hotFlow);
        }
        api.setIn(lastIn, callN); api.setOut(lastOut, outKind); api.busy(isBusy);
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        setIn(list, n) { notify(); lastIn = list || []; callN = n; fill(ti, list); ti.tg.classList.toggle('full', !!(list && list.length)); call.textContent = n ? (headCall && TOP > 12 ? tx('call_n', { n }).toUpperCase() : tx('call_n', { n })) : ''; },
        /** Room between the trays for the chip and its arrows (Anatomy / Execution use a wider gap). */
        gap(px) { if (GAP !== px) { GAP = px; draw(); } },
        /** Colour the inlet ('in') or outlet ('out') stub while data passes through it; null: both plain. */
        flow(which) {
          hotFlow = which;
          if (!inl) return;
          inl.classList.toggle('hot', which === 'in'); outl.classList.toggle('hot', which === 'out');
          inl.setAttribute('marker-end', which === 'in' ? 'url(#m2-ar-orch)' : 'url(#m2-ar-mute)');
        },
        /** Text shown in empty trays: nothing is retained between calls. */
        note(text) { note = text || null; fill(ti, lastIn); fill(to, lastOut); },
        /** Show the call number in the heading instead of under the chip (Context). */
        head(on) { if (headCall !== !!on) { headCall = !!on; draw(); } },
        setOut(list, kind) { notify(); lastOut = list || []; outKind = kind; fill(to, list); to.tg.classList.toggle('full', !!(list && list.length)); to.tg.classList.toggle('dashed', kind === 'call'); },
        /** Everything in both trays, untruncated (shown in the explanation card). */
        get full() { return { in: lastIn.map((l) => l.text || l), out: lastOut.map((l) => l.text || l), req, res }; },
        /** The complete simulated request and response (Context). */
        setRequest(q, a) { req = q; res = a; notify(); },
        busy(on) { isBusy = !!on; core.classList.toggle('busy', isBusy); },
      };
      draw();
      return api;
    },
  };

  /** Instructions document; text wraps to the width. */
  const INSTR = {
    id: 'instr', role: 'state', size: [170, 232], resizable: true,
    ports: { t: () => [85, 0, 't'], r: (W) => [W, 116, 'r'], rM: (W) => [W, 96, 'r'], lMd: () => [0, AL.md - LAY_WIDE.instr.y, 'l'] }, // meets the CLAUDE.md lane
    render(g, w0, h0) {
      let W = w0, H = h0, text = tx('instr_text');
      function draw() {
        g.innerHTML = '';
        const f = 16;
        g.append(s('path', { class: 'm2-doc', d: `M0,10 Q0,0 10,0 H${W - f} L${W},${f} V${H - 10} Q${W},${H} ${W - 10},${H} H10 Q0,${H} 0,${H - 10} Z` }),
          s('path', { class: 'm2-doc-fold', d: `M${W - f},0 V${f} H${W}` }),
          tag(12, 22, tx('tag_instr')), T_(12, 42, 'CLAUDE.md', 'm2-file'));
        const fit = Math.floor((H - 66) / 17) + 1;
        wrap(text, Math.max(14, Math.floor((W - 24) / 7.1))).slice(0, fit).forEach((l, i) => g.appendChild(T_(12, 66 + i * 17, l, 'm2-doc-t')));
      }
      draw();
      return {
        resize(w, h) { W = w; H = h; draw(); },
        /** The file's text (Anatomy / Execution: project instructions only, the system prompt is built in). */
        text(t2) { if (text !== t2) { text = t2; draw(); } },
      };
    },
  };
  const ROW_ROLE = { system: 'state', user: 'human', assistant: 'orch', tool: 'tool', memory: 'state', summary: 'work', earlier: 'state', instructions: 'state', tools: 'tool', missing: 'bad', task: 'orch', message: 'human', result: 'work', verdict: 'ok' };
  // Row availability: stored only (none), selected for the input, not sent, discarded, not loaded.
  const STATE_TAG = { sent: 't_sent', unsent: 't_unsent', lost: 't_lost', absent: 't_absent' };
  const fmtK = (k) => `${Number(k).toLocaleString(A.lang, { maximumFractionDigits: 1 })}k`;
  /** One message row: role pill, text, a tag on the right; the fact marker ◆ and the state are also drawn as shapes. */
  function messageRow(parent, r, W, ROWH, pillW, extra) {
    const role = ROW_ROLE[r.role] || 'state';
    const el = s('g', { class: `m2-row role-${role}${r.tagKind ? ` t-${r.tagKind}` : ''}${r.state ? ` st-${r.state}` : ''}${r.fact ? ' m2-hasfact' : ''}` });
    // `extra`: room for the expanded details under the header line (the header keeps its own height).
    el.append(s('rect', { class: 'm2-row-bg', x: 0, y: 0, width: W, height: ROWH + (extra || 0), rx: 7 }),
      s('rect', { class: 'm2-pill', x: 6, y: ROWH < 24 ? 3 : 5, width: pillW, height: ROWH - (ROWH < 24 ? 6 : 10), rx: 5 }),
      T_(6 + pillW / 2, ROWH / 2 + 0.5, clip(tx(`r_${r.role}`), Math.floor(pillW / 6.2)), 'm2-pill-t'));
    const right = r.tag || (r.sumTag ? tx(r.sumTag) : '') || (r.state && STATE_TAG[r.state] ? tx(STATE_TAG[r.state]) : '') || (r.k ? fmtK(r.k) : '');
    const small = ROWH < 30 || W < 330;
    let x = pillW + 14;
    if (r.fact) { el.appendChild(s('path', { class: 'm2-fact-d', d: `M${x + 5},${ROWH / 2 - 6} l6,6 l-6,6 l-6,-6 z` })); x += 16; }
    // The policy limit has its own marker: a triangle, so the two facts never look alike.
    if (r.lim) { el.appendChild(s('path', { class: 'm2-lim-d', d: `M${x + 5},${ROWH / 2 - 6} l6,11 h-12 z` })); x += 16; }
    const maxc = Math.max(6, Math.floor((W - x - 12 - (right ? tw(right, 10.5) + 12 : 0)) / ((small ? 11.5 : 12.5) * MONO)));
    const text = clip(W < 330 && r.short ? r.short : r.text, maxc);
    el.appendChild(T_(x, ROWH / 2 + 0.5, text, `m2-row-t${small ? ' sm' : ''}`));
    if (r.state === 'lost') el.appendChild(s('line', { class: 'm2-strike', x1: x - 2, y1: ROWH / 2, x2: x + tw(text, 12.5) + 2, y2: ROWH / 2 }));
    if (right) el.appendChild(T_(W - 10, ROWH / 2 + 0.5, right, `m2-row-tag${r.tagKind ? ` ${r.tagKind}` : ''}${r.sumTag ? ` ${r.sumTag}` : r.state ? ` ${r.state}` : ''}`));
    if (r.body) {
      const b = s('g', { class: 'm2-row-body' });
      r.body.forEach((l, i) => b.appendChild(T_(pillW + 14, ROWH + 8 + i * 15, clip(l, Math.floor((W - pillW - 24) / (10.5 * MONO))), 'm2-row-b')));
      el.appendChild(b);
    }
    parent.appendChild(el);
    return el;
  }

  /** A visible expand/collapse button: icon + word, a tooltip, keyboard access. Width BTN_W, anchored at its top-left. */
  const BTN_W = 86;
  function expandBtn(onToggle) {
    const tip = s('title');
    const word = T_(BTN_W / 2 + 8, 11.5, '', 'm2-tog-w');
    const icon = T_(15, 11.5, '', 'm2-tog-t');
    const g = s('g', { class: 'm2-tog', role: 'button', tabindex: '0' }, tip, s('rect', { x: 0, y: 0, width: BTN_W, height: 23, rx: 11.5 }), icon, word);
    g.addEventListener('click', (e) => { e.stopPropagation(); onToggle(); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onToggle(); } });
    return {
      g,
      set(open) {
        icon.textContent = open ? '⤡' : '⤢';
        word.textContent = tx(open ? 'btn_less' : 'btn_more');
        tip.textContent = tx(open ? 'tip_collapse' : 'tip_expand');
        g.setAttribute('aria-label', tip.textContent);
        g.setAttribute('aria-expanded', open ? 'true' : 'false');
      },
    };
  }

  const HIST = {
    id: 'hist', role: 'state', size: [466, 232], resizable: true,
    ports: {
      t: () => [120, 0, 't'], t2: (W) => [W < 400 ? W - 40 : W - 136, 0, 't'], b: (W, H) => [30, H, 'b'], b2: (W, H) => [195, H, 'b'], b3: (W, H) => [W / 2, H, 'b'],
      r: (W) => [W, 64, 'r'], r2: (W) => [W, 150, 'r'], l: () => [0, 110, 'l'], l2: () => [0, 170, 'l'],
      // wide layout: loop and tools above, the model below, storage to the right
      tRec: () => [59, 0, 't'], lM: () => [0, 96, 'l'], bIn: (W, H) => [39, H, 'b'], bOut: (W, H) => [335, H, 'b'], rS: (W) => [W, 145, 'r'],
      tRec2: () => [52, 0, 't'], bIn2: (W, H) => [42, H, 'b'], bOut2: (W, H) => [372, H, 'b'],
      // Anatomy / Execution: appended to from the loop (right), copied into the context (left), the response below
      tRec5: () => [190, 0, 't'], lMsg: () => [0, MSGY.hist[MSGY.i] != null ? MSGY.hist[MSGY.i] : CA_MSG_Y, 'l'], bOut4: (W, H) => [169, H, 'b'], rS3: (W) => [W, 202, 'r'],
    },
    render(g, w0, h0) {
      let W = w0, H = h0, data = [], open = false, title = tx('tag_hist'), wrapM = false;
      const bg = box(W, H, 'm2-hist', 12);
      const ttl = tag(12, 21, title);
      const total = T_(W - 40, 21, '', 'm2-total');
      const btn = expandBtn(() => toggle());
      const rowsG = s('g');
      g.append(bg, ttl, total, btn.g, rowsG);
      const ROWH = 32;
      const ext = (r) => (open && r.body ? r.body.length * 15 + 6 : 0);
      const hOf = (r) => ROWH + ext(r);
      function draw() {
        rowsG.innerHTML = '';
        let y = wrapM ? 44 : 32;
        const cy = [];
        data.forEach((r) => {
          // Wrapped rows (Anatomy / Execution): the whole text stays readable in a narrower panel.
          if (wrapM) {
            const rh = waRowH(r, W - 20, open, HPAD);
            r.el = waRow(rowsG, r, W - 20, open, HPAD);
            r.el.setAttribute('transform', `translate(10,${y})`);
            r.el.classList.toggle('flash', !!r.flash);
            cy.push(y + rh / 2);
            y += rh + 16;
            return;
          }
          r.el = messageRow(rowsG, r, W - 20, ROWH, W < 400 ? 62 : 76, ext(r));
          r.el.setAttribute('transform', `translate(10,${y})`);
          const b = r.el.querySelector('.m2-row-body'); if (b) b.style.display = open ? '' : 'none';
          r.el.classList.toggle('flash', !!r.flash);
          y += hOf(r) + 4;
        });
        bg.setAttribute('width', W);
        bg.setAttribute('height', open ? Math.max(H, y + 6) : H);
        const sum = data.reduce((a, r) => a + (r.k || 0), 0);
        total.setAttribute('x', W - BTN_W - 18);
        total.textContent = sum ? tx('stored_k', { n: fmtK(sum) }) : '';
        ttl.textContent = clip(title, Math.floor((W - BTN_W - (sum ? 120 : 30)) / (11 * 0.68)));
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 8},5)`);
        btn.set(open);
        g.classList.toggle('open', open);
        if (wrapM) { MSGY.hist = cy; if (MSGY.onChange) MSGY.onChange(); }
      }
      const HPAD = 14;
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        title(t2) { title = t2; draw(); },
        /** Rows that wrap their text (Anatomy / Execution). */
        wrap(on) { if (wrapM !== !!on) { wrapM = !!on; draw(); } },
        reset(list) { data = (list || []).map((x) => Object.assign({}, x)); draw(); },
        relayout() { draw(); if (open) g.parentNode.appendChild(g); },
        /** Back to one line per message (each perspective starts collapsed). */
        collapse() { if (open) { open = false; draw(); } },
        async add(r, row) {
          data.push(Object.assign({}, row)); draw();
          const el = data[data.length - 1].el;
          el.style.opacity = 0;
          await r.tween(320 * SP(), (e) => { el.style.opacity = e; });
          el.style.opacity = '';
        },
        /** Change the state of rows matching `fn` (sent, unsent, lost, absent). */
        mark(fn, state) { data.forEach((x, i) => { if (fn(x, i)) x.state = state; }); draw(); },
        /** Set any fields on rows matching `fn` (state, summary tag). */
        patch(fn, props) { data.forEach((x, i) => { if (fn(x, i)) Object.assign(x, props); }); draw(); },
        flash(on, fn) { data.forEach((x, i) => { x.flash = !!on && (!fn || fn(x, i)); }); draw(); },
        async compact(r, row) {
          const old = data.filter((x) => x.role === 'tool');
          await r.tween(500 * SP(), (e) => old.forEach((x) => { x.el.style.opacity = 1 - e; }));
          data = data.filter((x) => !old.includes(x));
          draw();
          await api.add(r, row);
        },
        async clear(r) {
          await r.tween(450 * SP(), (e) => data.forEach((x) => { x.el.style.opacity = 1 - e; }));
          api.reset([]);
        },
        get rows() { return data; },
        get total() { return data.reduce((a, x) => a + (x.k || 0), 0); },
        get count() { return data.length; },
      };
      const toggle = () => { open = !open; api.relayout(); };
      draw();
      return api;
    },
  };

  /* ---------- Context (03): spaced layout, rows that grow, aligned "sent" links ---------- */
  // One Context row: role pill, real text that wraps (nothing educational is cut), a tag or token count on the right.
  const CXR = { pillW: 78, lh: 17, pad: 9, cw: 7.55 };
  function cxRight(r, kind) {
    if (kind === 'input') return r.k ? fmtK(r.k) : '';
    return r.tag || (r.sumTag ? tx(r.sumTag) : '') || (r.state === 'absent' || r.state === 'lost' ? tx(STATE_TAG[r.state]) : '');
  }
  function cxWrap(r, max) {
    if (!r.fact) return wrap(r.text, max);
    const parts = r.text.split(/\s+(?=Costs\b|Profit:)/);
    const lines = parts.flatMap((part) => wrap(part, max));
    // A "⏎" alone on a line reads as noise; the lines already show the breaks, so drop the marks for this row.
    return lines.includes('⏎') ? parts.flatMap((part) => wrap(part.replace(/\s*⏎$/, ''), max)) : lines;
  }
  const cxFactLine = (lines) => Math.max(0, lines.findIndex((line) => /^Costs\b/.test(line)));
  function cxLines(r, W, kind) {
    const right = cxRight(r, kind);
    const x0 = 8 + CXR.pillW + 10 + (r.fact ? 17 : 0) + (r.lim ? 17 : 0);
    const avail = W - x0 - 10 - (right ? tw(right, 10.5) + 12 : 0);
    return cxWrap(r, Math.max(8, Math.floor(avail / CXR.cw)));
  }
  const cxBodyH = (r, open) => (open && r.body ? r.body.length * 15 + 8 : 0);
  const cxRowH = (r, W, kind, open) => Math.max(34, 2 * CXR.pad + cxLines(r, W, kind).length * CXR.lh) + cxBodyH(r, open);
  function cxRow(parent, r, W, kind, open) {
    const role = ROW_ROLE[r.role] || 'state';
    const lines = cxLines(r, W, kind), right = cxRight(r, kind);
    const H = cxRowH(r, W, kind, open), top = Math.max(34, 2 * CXR.pad + lines.length * CXR.lh);
    const el = s('g', { class: `m2-row m2-cxrow role-${role}${r.tagKind ? ` t-${r.tagKind}` : ''}${r.state ? ` st-${r.state}` : ''}${r.fact ? ' m2-hasfact' : ''}` });
    el.append(s('rect', { class: 'm2-row-bg', x: 0, y: 0, width: W, height: H, rx: 7 }),
      s('rect', { class: 'm2-pill', x: 7, y: 8, width: CXR.pillW, height: 18, rx: 5 }),
      T_(7 + CXR.pillW / 2, 17.5, clip(tx(`r_${r.role}`), 12), 'm2-pill-t'));
    let x = 8 + CXR.pillW + 10;
    if (r.fact) { el.appendChild(s('path', { class: 'm2-fact-d', d: `M${x + 6},${11 + cxFactLine(lines) * CXR.lh} l6,6 l-6,6 l-6,-6 z` })); x += 17; }
    if (r.lim) { el.appendChild(s('path', { class: 'm2-lim-d', d: `M${x + 6},${11} l6,11 h-12 z` })); x += 17; }
    lines.forEach((l, i) => el.appendChild(T_(x, 17.5 + i * CXR.lh, l, 'm2-row-t')));
    if (right) el.appendChild(T_(W - 10, 17.5, right, `m2-row-tag${r.tagKind ? ` ${r.tagKind}` : ''}${r.sumTag ? ` ${r.sumTag}` : r.state ? ` ${r.state}` : ''}`));
    if (open && r.body) r.body.forEach((l, i) => el.appendChild(T_(8 + CXR.pillW + 10, top + 6 + i * 15, clip(l, Math.floor((W - CXR.pillW - 30) / 6.3)), 'm2-row-b')));
    parent.appendChild(el);
    return el;
  }
  /* Anatomy / Execution rows: padding is a parameter; explicit lines (a tool result) stay one value per line. */
  function waLines(r, W, right) {
    const avail = W - (8 + CXR.pillW + 10) - 12 - (right ? tw(right, 10.5) + 12 : 0);
    const max = Math.max(8, Math.floor(avail / CXR.cw));
    return (r.lines || [r.text]).flatMap((l) => wrapW(l, max));
  }
  const waRight = (r) => r.tag || '';
  const waRowH = (r, W, open, pad) => Math.max(36, 2 * pad + waLines(r, W, waRight(r)).length * CXR.lh) + (open && r.body ? r.body.length * 15 + 8 : 0);
  function waRow(parent, r, W, open, pad) {
    const role = ROW_ROLE[r.role] || 'state', right = waRight(r), lines = waLines(r, W, right);
    const H = waRowH(r, W, open, pad), top = Math.max(36, 2 * pad + lines.length * CXR.lh), c0 = pad + 8.5;
    const el = s('g', { class: `m2-row m2-cxrow role-${role}${r.tagKind ? ` t-${r.tagKind}` : ''}${r.pending ? ' m2-pending' : ''}` });
    el.append(s('rect', { class: 'm2-row-bg', x: 0, y: 0, width: W, height: H, rx: 7 }),
      s('rect', { class: 'm2-pill', x: 7, y: c0 - 9, width: CXR.pillW, height: 18, rx: 5 }),
      T_(7 + CXR.pillW / 2, c0, clip(tx(`r_${r.role}`), 12), 'm2-pill-t'));
    const x = 8 + CXR.pillW + 10;
    lines.forEach((l, i) => el.appendChild(T_(x, c0 + i * CXR.lh, l, 'm2-row-t')));
    if (right) el.appendChild(T_(W - 10, c0, right, `m2-row-tag${r.tagKind ? ` ${r.tagKind}` : ''}`));
    if (open && r.body) r.body.forEach((l, i) => el.appendChild(T_(x, top + 6 + i * 15, clip(l, Math.floor((W - CXR.pillW - 30) / 6.3)), 'm2-row-b')));
    parent.appendChild(el);
    return el;
  }
  // Components report state changes here; a pinned inspector re-reads its data (Anatomy / Execution).
  const BUS = { fn: null };
  const notify = () => { if (BUS.fn) BUS.fn(); };
  // Where each message row sits right now (local y of its centre), so the copy wire links the actual rows.
  const MSGY = { hist: [], ctx: [], i: 0, onChange: null };

  // The two panels share one vertical rhythm: a history row sent to the model sits level with its copy in the input.
  const CXLINK = { align: null };
  const CX_GAP = 7;

  /** Stored history (Context): rows in the runtime; originals replaced by a summary are grouped and marked "not sent". */
  const CXHIST = {
    id: 'chist', role: 'state', size: [338, 520], resizable: true,
    ports: { tRec: () => [302, 0, 't'], bOut: (W, H) => [252, H, 'b'], r: (W) => [W, 120, 'r'] },
    render(g, w0, h0) {
      let W = w0, H = h0, data = [], open = false, title = tx('tag_hist_stored');
      const bg = box(W, H, 'm2-hist', 12), ttl = tag(14, 24, title), sub = T_(14, 46, '', 'm2-cx-sub');
      const btn = expandBtn(() => { open = !open; api.relayout(); });
      const rowsG = s('g');
      g.append(bg, ttl, sub, btn.g, rowsG);
      const TOP = 66;
      // Originals: compact lines inside a dashed box.
      const oLines = (r) => cxWrap(r, Math.max(8, Math.floor((W - 20 - 24 - 84 - (r.sumTag ? tw(tx(r.sumTag), 10.5) + 14 : 0) - (r.fact ? 16 : 0)) / 6.7)));
      const oH = (rows) => 30 + rows.reduce((a, r) => a + oLines(r).length * 16 + 8, 0) + 6;
      function blocks() {
        const out = [];
        data.forEach((r) => {
          const last = out[out.length - 1];
          if (r.orig) { if (last && last.group) last.rows.push(r); else out.push({ group: true, rows: [r] }); } else out.push({ group: false, rows: [r] });
        });
        out.forEach((b) => { b.h = b.group ? oH(b.rows) : cxRowH(b.rows[0], W - 20, 'hist', open); b.after = b.group ? 34 : CX_GAP; });
        return out;
      }
      function draw(silent) {
        const bl = blocks();
        if (!silent && CXLINK.align) CXLINK.align('hist');
        rowsG.innerHTML = '';
        let y = TOP;
        bl.forEach((b) => {
          const yy = b.rows[0]._y != null ? b.rows[0]._y : y;
          if (b.group) {
            const gg = s('g', { class: 'm2-orig', transform: `translate(10,${yy})` });
            gg.append(T_(2, 9, tx('cx_orig'), 'm2-orig-h'), T_(W - 22, 9, tx('cx_notsent'), 'm2-orig-n'),
              s('rect', { class: 'm2-orig-r', x: 0, y: 20, width: W - 20, height: b.h - 20, rx: 8 }));
            let oy = 32;
            b.rows.forEach((r) => {
              const role = ROW_ROLE[r.role] || 'state';
              const ls = oLines(r);
              const e = s('g', { class: `m2-orig-l role-${role}${r.fact ? ' m2-hasfact' : ''}`, transform: `translate(12,${oy})` });
              e.appendChild(T_(0, 8, tx(`r_${r.role}`).toUpperCase(), 'm2-orig-role'));
              let x = 84;
              if (r.fact) { e.appendChild(s('path', { class: 'm2-fact-d', d: `M${x + 5},${2 + cxFactLine(ls) * 16} l6,6 l-6,6 l-6,-6 z` })); x += 16; }
              ls.forEach((l, k) => e.appendChild(T_(x, 8 + k * 16, l, 'm2-orig-t')));
              if (r.sumTag) e.appendChild(T_(W - 44, 8, tx(r.sumTag), `m2-row-tag ${r.sumTag}`));
              gg.appendChild(e);
              r.el = e;
              oy += ls.length * 16 + 8;
            });
            // the summary replaces them: an arrow from the box to the next row
            gg.appendChild(s('path', { class: 'm2-orig-ar', d: `M${(W - 20) / 2},${b.h + 3} V${b.h + b.after - 6} m-5,-6 l5,6 l5,-6` }));
            rowsG.appendChild(gg);
          } else {
            const r = b.rows[0];
            r.el = cxRow(rowsG, r, W - 20, 'hist', open);
            r.el.setAttribute('transform', `translate(10,${yy})`);
            r.el.classList.toggle('flash', !!r.flash);
          }
          y = yy + b.h + b.after;
        });
        bg.setAttribute('width', W);
        bg.setAttribute('height', Math.max(H, y + 8));
        const sum = data.reduce((a, r) => a + (r.k || 0), 0);
        ttl.textContent = clip(title, Math.floor((W - BTN_W - 30) / 7.5));
        sub.textContent = data.length ? tx('cx_hist_sub', { n: data.filter((r) => r.role !== 'earlier').length, k: fmtK(sum) }) : '';
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 10},8)`);
        btn.set(open);
        g.classList.toggle('open', open);
        if (open) g.parentNode && g.parentNode.appendChild(g);
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        redraw() { draw(true); },
        title(t2) { title = t2; draw(); },
        reset(list) { data = (list || []).map((x) => Object.assign({}, x)); draw(); },
        relayout() { draw(); },
        collapse() { if (open) { open = false; draw(); } },
        /** Append a row, or insert it at index `at` (a summary takes the place of the originals). */
        async add(r, row, at) {
          const x = Object.assign({}, row);
          if (at == null) data.push(x); else data.splice(at, 0, x);
          draw();
          const el = x.el;
          el.style.opacity = 0;
          await r.tween(320 * SP(), (e) => { el.style.opacity = e; });
          el.style.opacity = '';
        },
        mark(fn, state) { data.forEach((x, i) => { if (fn(x, i)) x.state = state; }); draw(); },
        patch(fn, props) { data.forEach((x, i) => { if (fn(x, i)) Object.assign(x, props); }); draw(); },
        flash(on, fn) { data.forEach((x, i) => { x.flash = !!on && (!fn || fn(x, i)); }); draw(); },
        blocks,
        get top() { return TOP; },
        get rows() { return data; },
        get total() { return data.reduce((a, x) => a + (x.k || 0), 0); },
      };
      draw();
      return api;
    },
  };

  /** Model input: what the runtime selects for one call, measured against the context window. */
  const WINDOW_K = 4;
  const MINPUT = {
    id: 'minput', role: 'orch', size: [338, 520], resizable: true,
    ports: { t: (W) => [W * 0.25, 0, 't'], l: () => [0, 64, 'l'], r: (W) => [W, 64, 'r'], rM: (W, H) => [W, H - 209, 'r'], bIn: (W, H) => [27, H, 'b'] },
    render(g, w0, h0) {
      let W = w0, H = h0, data = [], plan = [], call = 1, status = '', open = false;
      const bg = box(W, H, 'm2-minput', 12);
      const ttl = tag(14, 24, '');
      const capL = T_(14, 52, tx('cx_window'), 'm2-cx-cap');
      const used = T_(W - 14, 52, '', 'm2-cap-u');
      const track = s('rect', { class: 'm2-cap-track', x: 14, y: 62, height: 10, rx: 5 });
      const segs = s('g');
      const note = T_(14, 92, tx('cx_illus'), 'm2-cx-sub');
      const st = T_(W - 14, 92, '', 'm2-mi-st');
      const rowsG = s('g');
      const btn = expandBtn(() => { open = !open; draw(); });
      g.append(bg, ttl, capL, used, track, segs, note, st, btn.g, rowsG);
      const TOP = 112;
      const measure = (r) => cxRowH(r, W - 20, 'input', open);
      function draw(silent) {
        if (!silent && CXLINK.align) CXLINK.align('input');
        bg.setAttribute('width', W);
        ttl.textContent = tx('mi_title', { n: call });
        st.setAttribute('x', W - 14); st.textContent = status ? tx(`mi_${status}`) : '';
        st.setAttribute('class', `m2-mi-st ${status}`);
        used.setAttribute('x', W - 14);
        const sum = data.reduce((a, r) => a + (r.k || 0), 0);
        used.textContent = tx('win_used', { n: fmtK(sum), m: WINDOW_K });
        const TW = W - 28;
        track.setAttribute('width', TW);
        segs.innerHTML = '';
        let x = 14;
        data.forEach((r) => {
          if (!r.k) return;
          const w = (r.k / WINDOW_K) * TW;
          segs.appendChild(s('rect', { class: `m2-cap-seg role-${ROW_ROLE[r.role] || 'state'}${r.fact ? ' m2-hasfact' : ''}`, x, y: 62, width: Math.max(1.5, w - 1), height: 10, rx: 2 }));
          x += w;
        });
        segs.classList.toggle('high', sum / WINDOW_K > 0.8);
        rowsG.innerHTML = '';
        let y = TOP;
        data.forEach((r) => {
          const pr = plan.find((p2) => p2.text === r.text);
          const yy = pr && pr._y != null ? pr._y : y;
          const el = cxRow(rowsG, Object.assign({}, r, { state: null, tag: null, sumTag: null }), W - 20, 'input', open);
          el.setAttribute('transform', `translate(10,${yy})`);
          r.el = el;
          y = yy + measure(r) + CX_GAP;
        });
        bg.setAttribute('height', Math.max(H, y + 8));
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 10},8)`);
        btn.set(open);
        g.classList.toggle('open', open);
        if (open) g.parentNode && g.parentNode.appendChild(g);
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        redraw() { draw(true); },
        /** o.plan: every row this call will contain (places are reserved); o.rows: rows already in it. */
        reset(o) {
          o = o || {}; open = false;
          plan = (o.plan || o.rows || []).map((x) => Object.assign({}, x));
          data = (o.rows || []).map((x) => Object.assign({}, x)); call = o.call || 1; status = o.status || ''; draw();
        },
        async add(r, row) {
          data.push(Object.assign({}, row)); draw();
          const el = data[data.length - 1].el;
          el.style.opacity = 0;
          await r.tween(260 * SP(), (e) => { el.style.opacity = e; });
          el.style.opacity = '';
        },
        status(x) { status = x; draw(); },
        missing() {},
        measure,
        get top() { return TOP; },
        get plan() { return plan; },
        get rows() { return data; },
        get total() { return data.reduce((a, x) => a + (x.k || 0), 0); },
      };
      draw();
      return api;
    },
  };

  /* ---------- Anatomy / Execution: the context assembled for one model call ---------- */
  // The y (local) where copied messages enter the context; the history sends them level with it.
  const CA_MSG_Y = 422;
  // Three tool definitions: name and parameters, a description, the parameter schema (shown in details).
  const CA_TOOLS = [
    ['read_file(path)', 'fn_read', '{ "path": "string" }'],
    ['write_file(path, text)', 'fn_write', '{ "path": "string", "text": "string" }'],
    ['run_command(cmd)', 'fn_run', '{ "cmd": "string" }'],
  ];
  const CA_SEC = { sys: ['code', 'ca_sys', 'ca_sys_src'], md: ['state', 'ca_md', 'ca_md_src'], tools: ['tool', 'ca_tools', 'ca_tools_src'], msgs: ['human', 'ca_msgs', 'ca_msgs_src'] };

  /** Label of the model response path (output → bus under the runtime → the loop's decision), right where it leaves the model. */
  const RXPT = {
    id: 'rx', role: 'code', size: [160, 16],
    ports: {},
    render(g) {
      g.append(s('rect', { x: 0, y: 0, width: 160, height: 16, fill: 'transparent' }), T_(160, 12, tx('rx_label'), 'm2-rx-t', { 'text-anchor': 'end' }));
      return { on(b) { g.classList.toggle('m2-rx-on', !!b); } };
    },
  };

  /**
   * System prompt: built into the runtime, drawn on the right as a callout of the Runtime container. No folded corner
   * (CLAUDE.md is the external document), a RUNTIME marker, and a thin leader to the runtime border (no arrowhead,
   * not a flow). It is the source of the first context part.
   */
  const SYSP = {
    id: 'sysp', role: 'code', size: [196, 50], resizable: true,
    ports: { l: (W, H) => [0, H / 2, 'l'] },
    render(g, w0, h0) {
      const draw = (w, h) => {
        g.innerHTML = '';
        const rt = LAY_WIDE.runtime, me = LAY_WIDE.sysp, bx = rt.x + rt.w - me.x, by = me.y - 24 - me.y;
        const own = tx('own_rt'), ow = tw(own, 9.5) + 16;
        g.append(s('path', { class: 'm2-leader', d: `M${bx},${by} L24,0` }), s('circle', { class: 'm2-leader-d', cx: bx, cy: by, r: 3 }),
          s('rect', { class: 'm2-doc', x: 0, y: 0, width: w, height: h, rx: 8 }),
          tag(12, h / 2 - 4, tx('tag_sysp')), T_(12, h / 2 + 14, tx('sysp_sub'), 'm2-doc-t'),
          s('rect', { class: 'm2-own', x: w - 12 - ow, y: h / 2 - 9, width: ow, height: 18, rx: 9 }), T_(w - 12 - ow / 2, h / 2 + 3.5, own, 'm2-own-t'));
      };
      draw(w0, h0);
      return { resize: draw };
    },
  };

  /**
   * Context · model input (Anatomy / Execution): four visibly different parts, filled one by one.
   * Parts: sys (built-in system prompt), md (CLAUDE.md), tools (definitions), msgs (conversation messages).
   */
  const CTXA = {
    id: 'ctxa', role: 'orch', size: [338, 560], resizable: true,
    ports: {
      tSys: () => [98, 0, 't'], tDefs: () => [252, 0, 't'], tMd: () => [317, 0, 't'],
      rMsg: (W) => [W, MSGY.ctx[MSGY.i] != null ? MSGY.ctx[MSGY.i] : CA_MSG_Y, 'r'], bIn: (W, H) => [169, H, 'b'],
    },
    render(g, w0, h0) {
      let W = w0, H = h0, parts = [], call = 0, status = '', open = false, req = null;
      const bg = box(W, H, 'm2-minput', 12);
      const ttl = tag(14, 22, tx('tag_ctxa'));
      const st = T_(14, 44, '', 'm2-ca-st');
      const btn = expandBtn(() => { open = !open; draw(); });
      const body = s('g');
      g.append(bg, ttl, st, btn.g, body);
      const IW = () => W - 20;
      const chars = (px, cw) => Math.max(10, Math.floor(px / cw));
      let cy = [];
      function section(p, y) {
        const [role, lab, src] = CA_SEC[p.kind], iw = IW();
        const sg = s('g', { class: `m2-ca-sec role-${role}`, transform: `translate(10,${y})` });
        const bgR = s('rect', { class: 'm2-ca-bg', x: 0, y: 0, width: iw, rx: 8 });
        const stripe = s('rect', { class: 'm2-ca-stripe', x: 0, y: 0, width: 4, rx: 2 });
        sg.append(bgR, stripe, T_(14, 18, tx(lab), 'm2-ca-h'), T_(iw - 10, 18, tx(src), 'm2-ca-src'));
        let yy = 30;
        if (p.kind === 'sys' || p.kind === 'md') {
          wrap(tx(p.kind === 'sys' ? 'sp_text' : 'md_text'), chars(iw - 26, 6.9)).forEach((l, i) => sg.appendChild(T_(14, yy + 12 + i * 16, l, 'm2-ca-t')));
          yy += wrap(tx(p.kind === 'sys' ? 'sp_text' : 'md_text'), chars(iw - 26, 6.9)).length * 16 + 8;
        } else if (p.kind === 'tools') {
          CA_TOOLS.forEach(([sig, d, sch]) => {
            sg.append(T_(14, yy + 12, sig, 'm2-ca-sig'), T_(14, yy + 27, tx(d), 'm2-ca-d'));
            yy += 32;
            if (open) wrap(`${tx('ca_schema')}: ${sch}`, chars(iw - 26, 6.4)).forEach((l) => { sg.appendChild(T_(14, yy + 8, l, 'm2-ca-b')); yy += 14; });
            if (open) yy += 2;
          });
          yy += 2;
        } else {
          (p.rows || []).forEach((r, i) => {
            if (p.newFrom != null && i === p.newFrom) {
              sg.append(s('path', { class: 'm2-ca-newl', d: `M8,${yy + 9} H${iw - 8}` }),
                s('rect', { class: 'm2-ca-newb', x: iw / 2 - 62, y: yy + 1, width: 124, height: 16, rx: 8 }), T_(iw / 2, yy + 9.5, tx('ca_new'), 'm2-ca-new'));
              yy += 22;
            }
            const rh = waRowH(r, iw - 16, open, 9);
            const el = waRow(sg, r, iw - 16, open, 9);
            el.setAttribute('transform', `translate(8,${yy})`);
            if (p.newFrom != null && i >= p.newFrom) el.classList.add('m2-ca-isnew');
            el.classList.toggle('flash', !!r.flash);
            r.el = el;
            cy.push(y + yy + rh / 2);
            yy += rh + 6;
          });
        }
        bgR.setAttribute('height', yy); stripe.setAttribute('height', yy);
        p.el = sg;
        body.appendChild(sg);
        return yy;
      }
      function draw() {
        bg.setAttribute('width', W);
        st.textContent = call ? tx(`ca_st_${status || 'done'}`, { n: call }) : tx('ca_empty');
        st.setAttribute('class', `m2-ca-st ${status || ''}`);
        body.innerHTML = '';
        let y = 56;
        cy = [];
        parts.forEach((p) => { y += section(p, y) + 6; });
        bg.setAttribute('height', Math.max(H, y + 4));
        MSGY.ctx = cy; if (MSGY.onChange) MSGY.onChange();
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 10},8)`);
        btn.set(open);
        g.classList.toggle('open', open);
        if (open && g.parentNode) g.parentNode.appendChild(g);
      }
      const fade = async (r, el) => {
        if (!el) return;
        el.style.opacity = 0;
        await r.tween(300 * SP(), (e) => { el.style.opacity = e; });
        el.style.opacity = '';
      };
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        /** o: { call, status, parts: [{ kind, rows, newFrom }], req }. Without o: empty. */
        reset(o) {
          o = o || {}; open = false;
          parts = (o.parts || []).map((p) => Object.assign({}, p, { rows: (p.rows || []).map((x) => Object.assign({}, x)) }));
          call = o.call || 0; status = o.status || ''; req = o.req || null; draw(); notify();
        },
        /** One part arrives (a copy: the source keeps its original). */
        async add(r, kind, newFrom) {
          parts.push({ kind, rows: [], newFrom }); draw();
          await fade(r, parts[parts.length - 1].el);
        },
        /** The destination of a copy: an outlined, highlighted slot where the message will appear. */
        slot(row) {
          const p = parts.find((x) => x.kind === 'msgs');
          p.rows.forEach((x) => { x.flash = false; });
          p.rows.push(Object.assign({}, row, { pending: true, flash: true })); draw();
        },
        /** The copy has arrived: the slot fills in. */
        async fill(r) {
          const p = parts.find((x) => x.kind === 'msgs'), row = p.rows[p.rows.length - 1];
          row.pending = false; draw();
          await fade(r, row.el);
        },
        unflash() { parts.forEach((p) => (p.rows || []).forEach((x) => { x.flash = false; })); draw(); },
        async clear(r) {
          const els = parts.map((p) => p.el).filter(Boolean);
          await r.tween(400 * SP(), (e) => els.forEach((el) => { el.style.opacity = 1 - e; }));
          parts = []; draw();
        },
        status(x, n) { status = x; if (n) call = n; draw(); },
        setReq(q) { req = q; notify(); },
        get req() { return req; },
        get parts() { return parts; },
        collapse() { if (open) { open = false; draw(); } },
      };
      draw();
      return api;
    },
  };

  /** The gap between the panels: one "sent" arrow per history row that is in the model input. */
  const CXGAP = {
    id: 'cxgap', role: 'state', size: [77, 520], resizable: true,
    render(g, w0) {
      let W = w0;
      return {
        resize(w) { W = w; },
        draw(pairs) {
          g.innerHTML = '';
          pairs.forEach((p2) => {
            const e = s('g', { class: `m2-sent role-${p2.role}` },
              s('path', { class: 'm2-sent-l', d: `M3,${p2.y} H${W - 9}` }),
              s('path', { class: 'm2-sent-h', d: `M${W - 11},${p2.y - 5} l8,5 l-8,5 z` }),
              T_(W / 2, p2.y - 9, tx('cx_sent'), 'm2-sent-t'));
            g.appendChild(e);
          });
        },
      };
    },
  };

  /** Scenario selector drawn in the diagram: six letters, the current name, n / 6. */
  const CXSEL = {
    id: 'cxsel', role: 'state', size: [288, 120],
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 14), tag(18, 26, tx('sc_title')));
      const cnt = T_(w - 18, 26, '', 'm2-cx-cnt');
      const name = T_(18, 100, '', 'm2-cx-name');
      g.append(cnt, name);
      const btns = {};
      let onPick = null;
      ['A', 'B', 'C', 'D', 'E', 'F'].forEach((k, i) => {
        const b = s('g', { class: 'm2-cx-b', role: 'radio', tabindex: '0', transform: `translate(${18 + i * 43},40)` },
          s('title', null, tx(`sc_${k}`)), s('rect', { x: 0, y: 0, width: 36, height: 36, rx: 8 }), T_(18, 18.5, k, 'm2-cx-bt'));
        const go = (e) => { e.stopPropagation(); if (onPick) onPick(k); };
        b.addEventListener('click', go);
        b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } });
        g.appendChild(b); btns[k] = b;
      });
      return {
        onPick(fn) { onPick = fn; },
        set(k) {
          Object.keys(btns).forEach((x) => { btns[x].classList.toggle('on', x === k); btns[x].setAttribute('aria-checked', x === k ? 'true' : 'false'); });
          cnt.textContent = `${'ABCDEF'.indexOf(k) + 1} / 6`;
          name.textContent = tx(`sc_${k}`).replace(/^[A-F] · /, '');
        },
      };
    },
  };

  /** Compact agent loop: build input → call LLM → answer; with tools, the cycle run tool → record result → build input. */
  const CLOOP = {
    id: 'cloop', role: 'code', size: [338, 150],
    ports: { buildL: [0, 61, 'l'], ansT: [289, 0, 't'], bRec: [302, 150, 'b'], runR: [338, 120, 'r'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(14, 24, tx('tag_loop')));
      const ST2 = { build: [16, 47, 100], call: [140, 47, 92], answer: [256, 47, 66], record: [16, 106, 100], run: [140, 106, 92] };
      const ar = (d, cls) => s('path', { class: `m2-ctl2${cls ? ` ${cls}` : ''}`, d });
      const toolG = s('g', { class: 'm2-cl-tools' });
      g.append(ar('M116,61 H136'), ar('M232,61 H252'));
      toolG.append(ar('M186,75 V102'), ar('M140,120 H120'), ar('M66,106 V79'),
        T_(192, 91, tx('cl_toolcall'), 'm2-yn'), T_(72, 95, tx('cl_next'), 'm2-yn'));
      g.appendChild(toolG);
      const els = {};
      Object.keys(ST2).forEach((k) => {
        const [x, y, ww] = ST2[k];
        const e = s('g', { class: `m2-st${['record', 'run'].includes(k) ? ' m2-cl-t' : ''}` },
          s('rect', { x, y, width: ww, height: 28, rx: 14 }), T_(x + ww / 2, y + 14.5, tx(`cl_${k}`), 'm2-st-t'));
        els[k] = e; g.appendChild(e);
      });
      return {
        tools(on) { g.classList.toggle('m2-cl-off', !on); },
        set(k) { Object.keys(els).forEach((x) => els[x].classList.toggle('on', x === k)); },
        reset() { this.set(null); },
      };
    },
  };

  /** Compact tools: whether any function is offered to the model, and the one call in F. */
  const CTOOLS = {
    id: 'ctools', role: 'tool', size: [338, 150],
    ports: { exL: [0, 120, 'l'], readR: [338, 120, 'r'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(14, 24, tx('tag_tools')));
      const line = T_(16, 61, '', 'm2-ct-line');
      const pill = s('g', { transform: `translate(${w - 78},47)` });
      const pr = s('rect', { class: 'm2-ct-pill', x: 0, y: 0, width: 62, height: 28, rx: 8 }), pt = T_(31, 14.5, '', 'm2-ct-pt');
      pill.append(pr, pt);
      const card = s('g', { class: 'm2-fn m2-ct-card', transform: 'translate(16,100)' });
      const cst = T_(w - 44, 20, '', 'm2-fn-st');
      const prog = s('rect', { class: 'm2-fn-prog', x: 0, y: 37, height: 3, width: 0, rx: 1.5 });
      card.append(s('rect', { class: 'm2-fn-r', x: 0, y: 0, width: w - 32, height: 40, rx: 8 }), T_(12, 20, 'read_file(path)', 'm2-fn-sig'), cst, prog);
      g.append(line, pill, card);
      const api = {
        mode(on) {
          line.textContent = on ? tx('ct_on') : tx('ct_off');
          pt.textContent = on ? 'ON' : 'OFF';
          pill.setAttribute('class', `m2-ct-p${on ? ' on' : ''}`);
          card.style.display = on ? '' : 'none';
          api.set(null);
        },
        set(state) {
          ['running', 'done', 'reading'].forEach((x) => card.classList.toggle(x, x === state));
          cst.textContent = state ? tx(`s_${state}`) : tx('s_offered');
          prog.setAttribute('width', state === 'done' ? w - 32 : 0);
        },
        prog(p) { prog.setAttribute('width', (w - 32) * p); },
        reset() { api.mode(false); },
      };
      api.mode(false);
      return api;
    },
  };

  /** Persistent storage (Context): what is saved, how it relates to this session, and whether it was loaded. */
  const CSTORE = {
    id: 'cstore', role: 'state', size: [288, 310],
    ports: { memL: [0, 101, 'l'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(18, 26, tx('tag_storage')));
      const body = s('g');
      g.appendChild(body);
      const card = (y, hh, name, pills) => {
        const c = s('g', { transform: `translate(18,${y})` });
        c.append(s('rect', { class: 'm2-cs-r', x: 0, y: 0, width: w - 36, height: hh, rx: 9 }),
          T_(14, 22, name, 'm2-cs-n'),
          s('path', { class: 'm2-fact-d', d: 'M20,38 l6,6 l-6,6 l-6,-6 z' }), T_(34, 45, 'Costs: 80', 'm2-cs-f'));
        let px = 14;
        pills.forEach(([text, cls]) => {
          const pw = tw(text, 10.5) + 18;
          c.append(s('rect', { class: `m2-cs-p ${cls}`, x: px, y: hh - 32, width: pw, height: 22, rx: 11 }), T_(px + pw / 2, hh - 20.5, text, `m2-cs-pt ${cls}`));
          px += pw + 6;
        });
        body.appendChild(c);
        return c;
      };
      return {
        /** o = { memLoaded, session: 'current' | 'previous' } */
        set(o) {
          body.innerHTML = '';
          if (!o) return;
          card(46, 112, 'memory.md', [[tx('cs_mem'), ''], [tx(o.memLoaded ? 'cs_loaded' : 'cs_notloaded'), o.memLoaded ? 'loaded' : 'idle']]);
          card(172, 120, 'sessions/report.jsonl', [[tx(o.session === 'current' ? 'cs_cur' : 'cs_prev'), o.session === 'current' ? 'cur' : 'prev'], [tx('cs_notloaded'), 'idle']]);
        },
      };
    },
  };

  /** Result (Context): the answer in large type and why. */
  const CXRES = {
    id: 'cxres', role: 'ok', size: [288, 199],
    render(g, w, h) {
      const bg = box(w, h, 'm2-box m2-cxres', 14);
      const body = s('g');
      g.append(bg, tag(18, 28, tx('tag_result')), body);
      return {
        set(o) {
          body.innerHTML = '';
          g.setAttribute('class', g.getAttribute('class').replace(/role-\w+/, `role-${o ? (o.ok ? 'ok' : 'bad') : 'state'}`));
          if (!o) return;
          const head = wrap(o.head, 24).slice(0, 2);
          head.forEach((l, i) => body.appendChild(T_(18, 62 + i * 24, l, 'm2-cx-rh')));
          const y0 = 62 + (head.length - 1) * 24 + 22;
          body.appendChild(s('path', { class: 'm2-cx-div', d: `M18,${y0} H${w - 18}` }));
          let y = y0 + 24;
          o.lines.forEach((t2, k) => wrap(t2, 34).forEach((l) => { body.appendChild(T_(18, y, l, k ? 'm2-cx-rs2' : 'm2-cx-rs')); y += 17; }));
        },
      };
    },
  };

  /* ---------- Coordination: compact agents, files, a shared artifact, a result table ---------- */
  /** A compact agent: the same anatomy as the big diagram, scaled down. */
  function agentComp(id, role, size, ports) {
    return {
      id, role, size, ports,
      render(g, w, h) {
        g.append(box(w, h, 'm2-box m2-agent', 14),
          s('circle', { class: 'm2-ag-ic', cx: 22, cy: 21, r: 11 }), T_(22, 21.5, tx(`ag_${id}`)[0], 'm2-ag-ini'),
          T_(40, 26, tx(`ag_${id}`), 'm2-name'));
        // the model it calls: same illustrative model for every agent
        const chip = s('g', { class: 'm2-ag-chip', transform: `translate(${w - 92},7)` });
        for (let i = 0; i < 5; i++) chip.append(s('line', { x1: 14 + i * 9, y1: -3, x2: 14 + i * 9, y2: 0 }), s('line', { x1: 14 + i * 9, y1: 28, x2: 14 + i * 9, y2: 31 }));
        const calls = T_(70, 15, '', 'm2-ag-calls');
        chip.append(s('rect', { x: 0, y: 0, width: 84, height: 28, rx: 7 }), T_(26, 15, 'LLM', 'm2-ag-llm'), calls);
        const task = T_(12, 52, '', 'm2-ag-task');
        const toolsG = s('g', { transform: 'translate(12,62)' });
        const stBg = s('rect', { class: 'm2-ag-st', x: w - 184, y: 11, width: 84, height: 20, rx: 10 });
        const stT = T_(w - 142, 21.5, '', 'm2-ag-st-t');
        const rowsG = s('g');
        const outBg = s('rect', { class: 'm2-ag-out', x: 12, y: h - 34, width: w - 24, height: 26, rx: 8 });
        const outT = T_(22, h - 20.5, '', 'm2-ag-out-t');
        const locG = s('g', { class: 'm2-ag-loc', transform: `translate(${w - 12},88)` });
        g.append(chip, task, toolsG, stBg, stT, tag(12, 122, tx('ag_ctx')), locG, rowsG, outBg, outT);
        let rows = [], n = 0, lastIn = 0;
        const draw = () => {
          rowsG.innerHTML = '';
          rows.forEach((r, i) => { r.el = messageRow(rowsG, r, w - 24, 20, 66); r.el.setAttribute('transform', `translate(12,${128 + i * 21})`); });
          calls.textContent = n ? `×${n}` : '';
        };
        const api = {
          reset(o) {
            o = o || {}; rows = []; n = 0; lastIn = 0; api.local(null);
            task.textContent = clip(`${tx('ag_task')}: ${o.task || ''}`, Math.floor((w - 24) / 6.6));
            api.tools(o.tools || []); api.status(o.status || 'idle'); api.out(o.out || '', o.outCls); draw();
          },
          tools(list) {
            toolsG.innerHTML = '';
            let x = 0;
            (list.length ? list : [tx('ag_notools')]).forEach((t2) => {
              const ww = tw(t2, 10.5) + 14;
              toolsG.append(s('rect', { class: `m2-ag-tool${list.length ? '' : ' none'}`, x, y: 0, width: ww, height: 20, rx: 6 }), T_(x + 7, 10.5, t2, 'm2-ag-tool-t'));
              x += ww + 5;
            });
          },
          status(st) { g.setAttribute('data-st', st); stT.textContent = tx(`st_ag_${st}`); },
          /** Local execution: did this agent finish its own part? Separate from the system outcome. */
          local(text) {
            locG.innerHTML = '';
            if (!text) return;
            const ww = tw(text, 10.5) + 16;
            locG.append(s('rect', { x: -ww, y: 0, width: ww, height: 18, rx: 9 }), T_(-ww / 2, 9.5, text, 'm2-ag-loc-t'));
          },
          out(text, cls) { outT.textContent = text ? clip(text, Math.floor((w - 40) / 6.9)) : ''; outBg.setAttribute('class', `m2-ag-out${cls ? ` ${cls}` : ''}${text ? '' : ' empty'}`); },
          async add(r, row) {
            rows.push(Object.assign({}, row)); draw();
            const el = rows[rows.length - 1].el;
            el.style.opacity = 0;
            await r.tween(300 * SP(), (e) => { el.style.opacity = e; });
            el.style.opacity = '';
          },
          /** One model invocation: the chip lights up for a moment. */
          async call(r) { n++; lastIn = rows.length; draw(); chip.classList.add('busy'); await r.wait(500 * SP()); chip.classList.remove('busy'); },
          get rows() { return rows; },
          get lastIn() { return lastIn; },
          get calls() { return n; },
        };
        return api;
      },
    };
  }
  function fileComp(id, role, name, lines, marks, access) {
    return {
      id, role, size: [196, 150], ports: { l: [0, 75, 'l'], r: [196, 75, 'r'] },
      render(g, w, h) {
        g.append(box(w, h, 'm2-box', 12),
          s('path', { class: 'm2-file-bar', d: `M0,12 Q0,0 12,0 H${w - 12} Q${w},0 ${w},12 V26 H0 Z` }),
          T_(10, 17, `▤ ${name}`, 'm2-file-n'));
        const els = lines.map((l, i) => {
          const lg = s('g', { class: 'm2-line', transform: `translate(0,${34 + i * 24})` },
            s('rect', { class: 'm2-line-hl', x: 4, y: 0, width: w - 8, height: 21, rx: 4 }),
            T_(10, 14.5, String(i + 1), 'm2-ln'), T_(36, 14.5, l, 'm2-line-t xs'));
          if (marks[i] === 'fact') lg.appendChild(s('path', { class: 'm2-fact-d', d: 'M27,4 l6,6 l-6,6 l-6,-6 z' }));
          if (marks[i] === 'lim') lg.appendChild(s('path', { class: 'm2-lim-d', d: 'M27,4 l6,11 h-12 z' }));
          g.appendChild(lg);
          return lg;
        });
        g.appendChild(T_(10, h - 12, access, 'm2-small m2-left'));
        return { hl(i) { els.forEach((e, j) => e.classList.toggle('on', j === i)); }, reset() { this.hl(-1); } };
      },
    };
  }
  const SHARED = {
    id: 'shared', role: 'state', size: [112, 120], ports: { l: [0, 60, 'l'], r: [112, 60, 'r'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box m2-shared', 12), tag(10, 18, tx('tag_shared')), T_(10, 38, 'findings.json', 'm2-file-n'));
      const body = s('g');
      g.appendChild(body);
      return {
        set(v) {
          body.innerHTML = '';
          if (!v) { body.appendChild(T_(10, 66, '{ }', 'm2-line-t sm')); body.appendChild(T_(10, 104, tx('sh_empty'), 'm2-small m2-left')); return; }
          body.append(s('path', { class: 'm2-fact-d', d: 'M15,56 l6,6 l-6,6 l-6,-6 z' }), T_(26, 66, '{"costs": 80}', 'm2-line-t sm'), T_(10, 104, tx('sh_written'), 'm2-small m2-left'));
        },
      };
    },
  };
  const GAP = {
    id: 'gap', role: 'bad', size: [150, 120], ports: { l: [0, 60, 'l'], r: [150, 60, 'r'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box m2-gap', 12),
        s('path', { class: 'm2-gap-x', d: `M${w / 2 - 11},14 l22,22 M${w / 2 + 11},14 l-22,22` }),
        T_(w / 2, 56, tx('gap_1'), 'm2-gap-t'), T_(w / 2, 76, tx('gap_2'), 'm2-gap-s'), T_(w / 2, 94, tx('gap_3'), 'm2-gap-s'));
      return {};
    },
  };
  const CO_RES = {
    id: 'cres', role: 'state', size: [362, 236],
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(12, 20, tx('tag_result')));
      const body = s('g');
      g.appendChild(body);
      return {
        set(o) {
          body.innerHTML = '';
          if (!o) return;
          const rows = [[tx('co_r_local'), o.local, 'ok'], [tx('co_r_outcome'), o.outcome, o.ok ? 'ok' : 'bad'], [tx('co_r_path'), o.path, o.path === tx('co_p_none') ? 'bad' : ''],
            [tx('co_r_coord'), o.coord, ''], [tx('co_r_shared'), o.shared, '']];
          rows.forEach(([k, v, cls], i) => {
            const y = 50 + i * 34;
            body.append(T_(14, y, k, 'm2-cr-k'), T_(14, y + 16, v, `m2-cr-v${cls ? ` ${cls}` : ''}`));
          });
          if (o.ok != null) body.appendChild(o.ok ? s('path', { class: 'm2-res-mark ok', d: `M${w - 46},40 l7,7 l14,-15` }) : s('path', { class: 'm2-res-mark bad', d: `M${w - 46},30 l16,16 M${w - 30},30 l-16,16` }));
        },
      };
    },
  };

  const RESULT = {
    id: 'result', role: 'ok', size: [196, 158],
    render(g, w, h) {
      const bg = box(w, h, 'm2-box', 12);
      const body = s('g');
      g.append(bg, tag(12, 20, tx('tag_result')), body);
      return {
        set(o) {
          body.innerHTML = '';
          g.setAttribute('class', g.getAttribute('class').replace(/role-\w+/, `role-${o ? (o.ok ? 'ok' : 'bad') : 'state'}`));
          if (!o) return;
          const mark = o.ok ? s('path', { class: 'm2-res-mark', d: 'M14,44 l7,7 l14,-15' }) : s('path', { class: 'm2-res-mark', d: 'M15,36 l16,16 M31,36 l-16,16' });
          body.append(mark, T_(46, 50, o.ok ? tx('res_ok') : tx('res_no'), 'm2-res-h'));
          const ans = wrap(o.answer, 25).slice(0, 3);
          ans.forEach((l, i) => body.appendChild(T_(14, 76 + i * 15, l, 'm2-res-a')));
          const y0 = 76 + ans.length * 15 + 6;
          wrap(o.source, 30).slice(0, 3).forEach((l, i) => body.appendChild(T_(14, y0 + i * 13, l, 'm2-res-s')));
        },
      };
    },
  };

  /** Function cards; they stretch to the width and spread over the height. */
  const toolsGeo = (H) => { const step = (H - 32) / 3, ch = H >= 300 ? Math.min(66, step - 18) : Math.min(39, step - 5); return { step, ch }; };
  const TOOLS = {
    id: 'tools', role: 'tool', size: [250, 164], resizable: true,
    ports: {
      readL: (W, H) => [0, 30 + toolsGeo(H).ch / 2, 'l'], readR: (W, H) => [W, 30 + toolsGeo(H).ch / 2, 'r'], t: (W) => [W / 2, 0, 't'],
      exL: () => [0, 56, 'l'], resL: () => [0, 43, 'l'], exA: () => [0, 62, 'l'], resA: () => [0, 84, 'l'], readR2: (W) => [W, 75, 'r'],
      bDef: (W, H) => [267, H, 'b'],
    },
    render(g, w0, h0) {
      let W = w0, H = h0, allowed = null, offered = false;
      const FN = [['read', 'read_file(path)', 'fn_read'], ['write', 'write_file(path, text)', 'fn_write'], ['run', 'run_command(cmd)', 'fn_run']];
      const st8 = { read: null, write: null, run: null }, pr = { read: 0, write: 0, run: 0 };
      const cards = {};
      function draw() {
        g.innerHTML = '';
        g.append(box(W, H, 'm2-box', 12), tag(12, 20, tx('tag_tools')));
        const { step, ch } = toolsGeo(H);
        FN.forEach(([k, sig, d], i) => {
          const cg = s('g', { class: 'm2-fn', transform: `translate(8,${30 + i * step})` });
          const st = T_(W - 24, 15, '', 'm2-fn-st');
          const prog = s('rect', { class: 'm2-fn-prog', x: 0, y: ch - 3, height: 3, width: 0, rx: 1.5 });
          const ty = ch > 50 ? ch / 2 - 6 : 16;
          cg.append(s('rect', { class: 'm2-fn-r', x: 0, y: 0, width: W - 16, height: ch, rx: 8 }),
            T_(12, ty, sig, 'm2-fn-sig'), T_(12, ty + 17, tx(d), 'm2-fn-d'), st, prog);
          g.appendChild(cg);
          cards[k] = { cg, st, prog };
        });
        paint();
      }
      function paint() {
        g.classList.toggle('m2-disabled', !!allowed && !allowed.length);
        Object.keys(cards).forEach((k) => {
          const c = cards[k], off = !!allowed && !allowed.includes(k), state = st8[k];
          ['offered', 'running', 'done', 'reading'].forEach((x) => c.cg.classList.toggle(x, x === state || (x === 'offered' && offered && !state)));
          c.cg.classList.toggle('off', off);
          c.st.textContent = off ? tx('s_off') : state ? tx(`s_${state}`) : '';
          c.prog.setAttribute('width', state === 'done' ? W - 16 : (W - 16) * pr[k]);
        });
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        set(k, state) { st8[k] = state; pr[k] = 0; paint(); },
        prog(k, p) { pr[k] = p; paint(); },
        offer(on) { offered = !!on; paint(); },
        /** File access switched off for an experiment: the functions are not offered to the model. */
        disable(on) { api.allow(on ? [] : null); },
        /** Which functions this experiment offers: null = all, [] = none, ['read'] = read_file only. */
        allow(keys) { allowed = keys; paint(); },
        reset() { Object.keys(st8).forEach((k) => { st8[k] = null; pr[k] = 0; }); offered = false; allowed = null; paint(); },
      };
      draw();
      return api;
    },
  };

  const FILE = ['Sales: 120', 'Costs: 80', 'Profit: 40'];
  const ENV = {
    id: 'env', role: 'tool', size: [274, 280], resizable: true,
    ports: { file: () => [0, 92, 'l'], fileH: () => [0, 81, 'l'], fileX: () => [0, 119, 'l'], fileA: () => [0, 75, 'l'], t: () => [137, 0, 't'] },
    render(g, w, h0) {
      let lines = [], state = { hl: -1, all: false, fact: false }, note = null;
      const api = {
        resize(w2, h2) { w = w2; h0 = h2; draw(); },
        /** A one-line status instead of the other resources (Context: file access on or off). */
        note(text) { note = text; draw(); },
        hl(i) { state.hl = i; lines.forEach((l, j) => l.classList.toggle('on', j === i)); },
        all(on) { state.all = !!on; lines.forEach((l) => l.classList.toggle('read', !!on)); },
        /** Mark the line that holds the fact (Costs: 80). */
        fact(on) { state.fact = !!on; lines[1].classList.toggle('m2-hasfact', !!on); },
        reset() { api.hl(-1); api.all(false); api.fact(false); },
      };
      function draw() {
      g.innerHTML = '';
      const h = h0;
      g.append(box(w, h, 'm2-box', 12), tag(12, 20, tx('tag_env')));
      const f = s('g', { class: 'm2-file', transform: 'translate(12,34)' });
      f.append(s('rect', { class: 'm2-file-r', x: 0, y: 0, width: w - 24, height: 118, rx: 8 }),
        s('path', { class: 'm2-file-bar', d: `M0,8 Q0,0 8,0 H${w - 32} Q${w - 24},0 ${w - 24},8 V24 H0 Z` }),
        T_(10, 16.5, '▤ workspace/report.txt', 'm2-file-n'));
      lines = FILE.map((l, i) => {
        const lg = s('g', { class: 'm2-line', transform: `translate(0,${36 + i * 26})` },
          s('rect', { class: 'm2-line-hl', x: 4, y: 0, width: w - 32, height: 22, rx: 4 }),
          T_(16, 15, String(i + 1), 'm2-ln'), T_(38, 15, l, 'm2-line-t'),
          s('path', { class: 'm2-fact-d', d: `M${w - 52},5 l6,6 l-6,6 l-6,-6 z` }));
        f.appendChild(lg);
        return lg;
      });
      // Other resources: a column when there is height, two short rows when the box is shallow.
      if (note) g.append(f, T_(16, h - 26, note, 'm2-env-note'));
      else if (h >= 240) g.append(f, T_(16, 184, `▤ ${tx('env_src')}`, 'm2-res'), T_(16, 212, `$ ${tx('env_shell')}`, 'm2-res'), T_(16, 240, `◍ ${tx('env_api')}`, 'm2-res'));
      else g.append(f, T_(16, 174, `▤ ${tx('env_src')}`, 'm2-res'), T_(170, 174, `$ ${tx('env_shell')}`, 'm2-res'), T_(16, 196, `◍ ${tx('env_api')}`, 'm2-res'));
      api.hl(state.hl); api.all(state.all); api.fact(state.fact);
      }
      draw();
      return api;
    },
  };

  const STORAGE = {
    id: 'storage', role: 'state', size: [274, 164],
    ports: { l: [0, 90, 'l'], lM: [0, 65, 'l'], lC: [0, 82, 'l'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(12, 20, tx('tag_storage')));
      const cx = 46, top = 44, ch = 90, rx = 28, ry = 9;
      g.append(s('path', { class: 'm2-cyl', d: `M${cx - rx},${top} V${top + ch} A${rx},${ry} 0 0 0 ${cx + rx},${top + ch} V${top} A${rx},${ry} 0 0 0 ${cx - rx},${top}` }),
        s('ellipse', { class: 'm2-cyl-top', cx, cy: top, rx, ry }),
        s('path', { class: 'm2-cyl-ln', d: `M${cx - rx},${top + 30} A${rx},${ry} 0 0 0 ${cx + rx},${top + 30} M${cx - rx},${top + 60} A${rx},${ry} 0 0 0 ${cx + rx},${top + 60}` }));
      const list = s('g');
      g.appendChild(list);
      const DEF = [{ text: tx('sto_1') }, { text: tx('sto_2') }, { text: tx('sto_3') }];
      const api = {
        /** Items: { text, sub, fact, state: 'loaded' | 'idle' }. */
        set(items) {
          list.innerHTML = '';
          const two = items.some((x) => x.sub);
          items.forEach((it, i) => {
            const y = two ? 48 + i * 50 : 62 + i * 26;
            const e = s('g', { class: `m2-sto${it.fact ? ' m2-hasfact' : ''}${it.state ? ` ${it.state}` : ''}`, transform: `translate(90,${y})` });
            let x = 0;
            if (it.fact) { e.appendChild(s('path', { class: 'm2-fact-d', d: 'M5,-10 l6,6 l-6,6 l-6,-6 z' })); x = 16; }
            e.appendChild(T_(x, 0, clip(it.text, 22), 'm2-res'));
            if (it.sub) wrap(it.sub, 28).slice(0, 2).forEach((l, j) => e.appendChild(T_(0, 15 + j * 13, l, 'm2-sto-sub')));
            list.appendChild(e);
          });
        },
        reset() { api.set(DEF); },
      };
      api.reset();
      return api;
    },
  };

  // Loop stations in local coordinates at the natural size 240×172: [x, y, w]. Larger boxes spread them proportionally.
  const ST = { recv: [10, 34, 108], build: [10, 62, 108], call: [10, 90, 108], decide: [10, 118, 108], deliver: [10, 146, 108], run: [134, 118, 96], record: [134, 62, 96] };
  /** Station boxes [x, y, w] and height. Small boxes scale the original drawing; tall boxes get generous rows and columns. */
  function loopGeo(W, H) {
    if (W >= 300 && H >= 300) {
      const top = 50, sh = 28, step = (H - top - 18 - sh) / 4, mw = 124, rw = 118, rx = W - 18 - rw;
      const row = (i) => top + i * step;
      return { sh, wide: true, P: { recv: [18, row(0), mw], build: [18, row(1), mw], call: [18, row(2), mw], decide: [18, row(3), mw], deliver: [18, row(4), mw], record: [rx, row(1), rw], run: [rx, row(3), rw] } };
    }
    const sx = W / 240, sy = H / 172, P = {};
    Object.keys(ST).forEach((k) => { const [x, y, ww] = ST[k]; P[k] = [x * sx, y * sy, ww * sx]; });
    return { sh: 20, wide: false, P };
  }
  const loopMid = (G, k) => G.P[k][1] + G.sh / 2;
  const LOOP = {
    id: 'loop', role: 'code', size: [240, 172], resizable: true,
    ports: {
      recv: (W, H) => [0, loopMid(loopGeo(W, H), 'recv'), 'l'], deliver: (W, H) => [0, loopMid(loopGeo(W, H), 'deliver'), 'l'],
      exec: (W, H) => [W, loopMid(loopGeo(W, H), 'run'), 'r'], t: (W) => [W * 0.9, 0, 't'],
      // wide layout: the user terminal is above, the history below
      recR: (W, H) => [W, loopMid(loopGeo(W, H), 'record'), 'r'], bRec: (W, H) => [244, H, 'b'], bRec2: (W, H) => [302, H, 'b'],
      bRec3: (W, H) => { const P = loopGeo(W, H).P.record; return [P[0] + P[2] / 2, H, 'b']; },
      // wide layout: the model response comes back into the left side of the "tool call?" decision
      decL: (W, H) => [0, loopMid(loopGeo(W, H), 'decide'), 'l'],
    },
    render(g, w0, h0) {
      let W = w0, H = h0, at = null, els = {}, tok, shown = false, P = {}, SH = 20, inlet = null, inHot = false;
      const mid = (k) => { const [x, y, ww] = P[k]; return [x + ww / 2, y + SH / 2]; };
      const pos = (k) => { const [, y] = mid(k); return [P[k][0] - 6, y]; };
      function draw() {
        g.innerHTML = '';
        const G = loopGeo(W, H);
        P = G.P; SH = G.sh;
        g.append(box(W, H, 'm2-box', 12), tag(12, 20, tx('tag_loop')));
        const ar = (d, cls) => s('path', { class: cls || 'm2-ctl', d });
        const [bx, by] = mid('build'), [cx2, cy2] = mid('call'), [dx, dy] = mid('decide'), [rx, ry] = mid('run'), [qx, qy] = mid('record'), [ex, ey] = mid('deliver'), [ax, ay] = mid('recv');
        const h2 = SH / 2;
        if (G.wide) {
          // Spacious flowchart: every arrow has room for its head, every branch label its own space.
          const A2 = (d) => ar(d, 'm2-ctl2');
          const L2 = (x, y, t2, anchor) => T_(x, y, t2, 'm2-yn2', { 'text-anchor': anchor || 'middle' });
          const decR = P.decide[0] + P.decide[2], recL = P.record[0], runL = P.run[0];
          g.append(
            // "call LLM" to "tool call?" is a dashed step link with no arrowhead: it keeps the order readable,
            // while the only arrow into the decision is the model's response, which enters it from the left.
            A2(`M${ax},${ay + h2} V${by - h2 - 3}`), A2(`M${bx},${by + h2} V${cy2 - h2 - 3}`),
            ar(`M${cx2},${cy2 + h2} V${dy - h2}`, 'm2-ctl2 m2-wait'),
            A2(`M${dx},${dy + h2} V${ey - h2 - 3}`),
            (inlet = s('path', { class: `m2-inlet${inHot ? ' hot' : ''}`, d: `M0,${dy} H${P.decide[0] - 3}`, 'marker-end': 'url(#m2-ar-mute)' })), L2(dx + 10, (dy + ey) / 2 + 4, tx('no'), 'start'),
            A2(`M${decR},${dy} H${runL - 3}`), L2((decR + runL) / 2, dy - 8, tx('yes')),
            A2(`M${rx},${ry - h2} V${qy + h2 + 3}`), L2(rx + 8, (ry + qy) / 2 + 4, tx('lp_result'), 'start'),
            A2(`M${recL},${qy} H${P.build[0] + P.build[2] + 3}`), L2((recL + P.build[0] + P.build[2]) / 2, qy - 8, tx('lp_next')));
        } else {
          g.append(
            ar(`M${ax},${ay + 10} V${by - 10}`), ar(`M${bx},${by + 10} V${cy2 - 10}`), ar(`M${cx2},${cy2 + 10} V${dy - 10}`),
            ar(`M${dx},${dy + 10} V${ey - 10}`), ar(`M${P.decide[0] + P.decide[2]},${dy} H${P.run[0]}`),
            ar(`M${rx},${ry - 10} V${qy + 10}`), ar(`M${P.record[0]},${qy} H${P.build[0] + P.build[2]}`),
            T_(P.run[0] - 8, dy - 4, tx('yes'), 'm2-yn', { 'text-anchor': 'end' }), T_(dx + 6, dy + (ey - dy) / 2 + 4, tx('no'), 'm2-yn'));
        }
        els = {};
        Object.keys(P).forEach((k) => {
          const [x, y, ww] = P[k];
          const e = s('g', { class: `m2-st${k === 'decide' ? ' dec' : ''}${G.wide ? ' m2-st-l' : ''}` },
            s('rect', { x, y, width: ww, height: SH, rx: k === 'decide' ? 4 : SH / 2 }), T_(x + ww / 2, y + SH / 2 + 0.5, tx(`st_${k}`), 'm2-st-t'));
          els[k] = e; g.appendChild(e);
        });
        tok = s('circle', { class: 'm2-tok', r: 4.5 });
        g.appendChild(tok);
        put(at);
        if (at) { const [x, y] = pos(at); tok.setAttribute('cx', x); tok.setAttribute('cy', y); }
        tok.style.opacity = shown && at ? 1 : 0;
      }
      const put = (k) => { Object.keys(els).forEach((x) => els[x].classList.toggle('on', x === k)); at = k; };
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        reset() { put(null); shown = false; tok.style.opacity = 0; },
        /** Wide layout: the model response arriving at the decision (the end of the return wire, inside the loop). */
        inlet(on) { inHot = !!on; if (inlet) inlet.classList.toggle('hot', inHot); },
        set(k) { put(k); shown = !!k; if (k) { const [x, y] = pos(k); tok.setAttribute('cx', x); tok.setAttribute('cy', y); } tok.style.opacity = k ? 1 : 0; },
        /** Control token moves to a station. */
        async go(r, k) {
          const from = at ? pos(at) : pos(k), to = pos(k);
          shown = true; tok.style.opacity = 1;
          await r.tween(260 * SP(), (e) => { tok.setAttribute('cx', from[0] + (to[0] - from[0]) * e); tok.setAttribute('cy', from[1] + (to[1] - from[1]) * e); });
          put(k);
        },
      };
      draw();
      return api;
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
      return { k: 0, set(k) { this.k = k; set(k); }, async to(r, k, ms) { const from = this.k; this.k = k; await r.tween((ms || 900) * SP(), (e) => set(from + (k - from) * e)); } };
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
        async grow(r, which, from, to, ms) { const el = which === 1 ? s1 : s2; await r.tween(ms * SP(), (e) => { const v = from + (to - from) * e; el.setAttribute('width', v * SC); show(which === 1 ? 'l1' : 'l2', v > 40); }); },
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
      return { reset(ks) { bars.forEach((b, i) => set(i, ks ? ks[i] : 0)); }, async grow(r, i, k) { await r.tween(500 * SP(), (e) => set(i, k * e)); set(i, k); } };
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
    hist: { x: 440, y: 236, w: 466, h: 232 },
    minput: { x: 590, y: 236, w: 316, h: 290 },
    result: { x: 12, y: 510 },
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
    coord: { x: 404, y: 10 }, cres: { x: 866, y: 60 }, reader: { x: 214, y: 316 }, checker: { x: 708, y: 316 },
    shared: { x: 564, y: 476 }, gap: { x: 541, y: 440 }, frep: { x: 6, y: 340 }, fpol: { x: 1030, y: 340 },
  };
  const over = (o) => Object.assign({}, LAY, o);
  /* Anatomy and Execution (approved reference Anatomy-wide.svg, our components at natural size):
     user on top; inside the agent, Runtime (two rows) above the Model group; resources on the right.
     Agent x 24–733; groups x 40–718; content x 56–706; headings start at x 65, leaving the left margin for the user wires. */
  // TASK 05.4: the Context grid (1280 wide) with generous gaps; a tall agent loop; the canvas scrolls.
  // TASK 05.5: Runtime bottom row = Context · model input (left, above the input tray) and Message history
  // (right, above the output tray); a band between the rows carries the copies into the context.
  const AW = (() => {
    const LH = 340, R1 = 253, BAND = 124, PT = R1 + LH + BAND, PH = 610, PB = PT + PH, RB = PB + 44, MT = RB + 45, MB = MT + 210, AB = MB + 25;
    return { LH, R1, BAND, PT, PH, PB, RB, MT, MB, AB, R2: PT, RH: PH };
  })();
  const VW_WIDE = 1280, VH_WIDE = AW.AB + 30;
  // Lanes in the band between the rows: tool definitions above, CLAUDE.md below. The record wire runs down the
  // left of the context and under it (x lx, y rb): it crosses only the context → model wire, with a hop.
  // The record wire leaves the loop downwards, runs right at y rec and drops into the top of the history at x hx,
  // bridging the two lanes it crosses. Copies of messages cross the gap between the panels at x gap.
  const AL = { bus: AW.RB + 22, lx: 64, sys: AW.R1 + AW.LH + 15, defs: AW.R1 + AW.LH + 62, md: AW.R1 + AW.LH + 90, rec: AW.R1 + AW.LH + 31, hx: 493 + 190, gap: 455 };
  const LAY_WIDE = over({
    user: { x: 25, y: 19, w: 858, h: 79 },
    agent: { x: 25, y: 144, w: 858, h: AW.AB - 144 },
    runtime: { x: 50, y: 193, w: 808, h: AW.RB - 193 },
    loop: { x: 78, y: AW.R1, w: 338, h: AW.LH }, tools: { x: 493, y: AW.R1, w: 338, h: AW.LH },
    rx: { x: 50 + 612 - 10 - 160, y: AW.RB + 22 - 17 },
    ctxa: { x: 78, y: AW.PT, w: 338, h: AW.PH }, hist: { x: 493, y: AW.PT, w: 338, h: AW.PH },
    llm: { x: 50, y: AW.MT, w: 808, h: 210 },
    env: { x: 968, y: AW.R1, w: 288, h: 280 },
    sysp: { x: 968, y: AL.sys - 28, w: 288, h: 56 },
    instr: { x: 968, y: AL.sys + 48, w: 288, h: 136 },
    storage: { x: 968, y: AW.PT + 202 - 82, w: 288, h: 164 },
  });
  /* Context (approved reference Context-*-spaced.svg, ×1.25): same frame as Anatomy, generous gaps.
     The canvas grows downward; the panels are tall enough for the longest input (A, F). */
  const CXL = (() => {
    const LH = 150, PT = 253 + LH + 72, PH = 520;
    const PB = PT + PH, RB = PB + 44, MT = RB + 45, MB = MT + 199, AB = MB + 25;
    return { LH, PT, PH, PB, RB, MT, MB, AB, VW: 1280, VH: AB + 30 };
  })();
  const LAY_CX = over({
    user: { x: 25, y: 19, w: 858, h: 79 }, cxsel: { x: 968, y: 19 },
    agent: { x: 25, y: 144, w: 858, h: CXL.AB - 144 },
    runtime: { x: 50, y: 193, w: 808, h: CXL.RB - 193 },
    cloop: { x: 78, y: 253 }, ctools: { x: 493, y: 253 },
    chist: { x: 78, y: CXL.PT, w: 338, h: CXL.PH }, cxgap: { x: 416, y: CXL.PT, w: 77, h: CXL.PH }, minput: { x: 493, y: CXL.PT, w: 338, h: CXL.PH },
    llm: { x: 50, y: CXL.MT, w: 808, h: 199 },
    env: { x: 968, y: 253, w: 288, h: 245 }, cstore: { x: 968, y: CXL.PB - 310 }, cxres: { x: 968, y: CXL.MT },
  });
  const WIRES_WIDE = ['req2', 'ans2', 'exec2', 'res2', 'read2', 'rec3', 'sysA', 'defs3', 'md3', 'msg3', 'in3', 'out3', 'mem3'];
  const CORE = ['agent', 'runtime', 'user', 'llm', 'instr', 'hist'];
  const PERSP = [
    { id: 'anatomy', show: [...CORE, 'loop', 'tools', 'env', 'storage', 'sysp', 'ctxa', 'rx'], wires: WIRES_WIDE, lay: LAY_WIDE, vw: VW_WIDE, vh: VH_WIDE, vy: 46, tall: true },
    { id: 'execution', show: [...CORE, 'loop', 'tools', 'env', 'storage', 'sysp', 'ctxa', 'rx'], wires: WIRES_WIDE, lay: LAY_WIDE, vw: VW_WIDE, vh: VH_WIDE, vy: 46, tall: true },
    { id: 'context', show: ['agent', 'runtime', 'user', 'cxsel', 'cloop', 'ctools', 'chist', 'cxgap', 'minput', 'llm', 'env', 'cstore', 'cxres'],
      wires: ['cxreq', 'cxdel', 'cxrec', 'cxexec', 'cxread', 'cxmem', 'cxin', 'cxout'],
      lay: LAY_CX, vw: CXL.VW, vh: CXL.VH, vy: 46, tall: true },
    { id: 'coordination', show: ['user', 'coord', 'reader', 'checker', 'frep', 'fpol', 'shared', 'gap', 'cres'],
      wires: ['u2c', 'c2u', 'c2r', 'r2c', 'c2k', 'k2c', 'rf', 'kf', 'r2k', 'r2s', 's2k', 'gapL', 'gapR'],
      lay: over({ user: { x: 236, y: 20, k: 150 / 196 } }) },
    { id: 'lifecycle', show: [...CORE, 'storage', 'timeline'], wires: ['in', 'sys', 'out', 'mem'],
      lay: over({ agent: { x: 222, y: 8, w: 712, h: 496 }, runtime: { x: 238, y: 200, w: 680, h: 288 } }) },
    { id: 'control', show: [...CORE, 'loop', 'tools', 'env', 'gate', 'approve', 'verify', 'stop', 'sandbox'],
      wires: ['req', 'ans', 'rec', 'in', 'sys', 'out', 'g1', 'g2', 'g3', 'read', 'res', 'v1', 'v2'],
      lay: over({ tools: { x: 600, y: 484 } }) },
    { id: 'economics', show: [...CORE, 'loop', 'tools', 'env', 'chart'], wires: ['req', 'ans', 'rec', 'in', 'sys', 'out', 'exec', 'read', 'res'], lay: LAY },
  ];
  // Which components sit inside which (hover shows the whole family).
  const PARENT = { llm: 'agent', runtime: 'agent', instr: 'runtime', hist: 'runtime', loop: 'runtime', tools: 'runtime', chist: 'runtime', minput: 'runtime', cloop: 'runtime', ctools: 'runtime', sysp: 'runtime', ctxa: 'runtime', rx: 'runtime' };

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
    coord: [['ch', 'subagents'], ['lab', 'topologies']], reader: [['ch', 'split'], ['lab', 'telephone']], checker: [['ch', 'split'], ['lab', 'telephone']],
    shared: [['ch', 'teams']], frep: [['ch', 'sandbox']], fpol: [['ch', 'sandbox']], cres: [['lab', 'topologies']],
    chart: [['ch', 'ctxcost'], ['lab', 'ctxcost']],
    minput: [['ch', 'ctxcost'], ['lab', 'ctxcost']],
    ctxa: [['ch', 'ctxcost'], ['lab', 'context']], hist2: [['ch', 'ctxcost'], ['lab', 'context']], md: [['ch', 'subagents', 'config']], sysp: [['ch', 'longrun', 'harnesses']], rx: [['ch', 'longrun', 'harnesses']],
    result: [['ch', 'memory', 'memory']],
  };
  const INFO = { hist: 'ctx', w0: 'w', w1: 'w', w2: 'w', modelf: 'llm', chist: 'ctx', cloop: 'loop', ctools: 'tools', cstore: 'storage', cxres: 'result', cxsel: 'sc', cxgap: 'sent' };
  /**
   * Context experiments: four variables, and related scenarios differ in exactly one.
   * B→C: memory, D→E: compaction, B→F: tools. Read by the checks in the smoke tooling.
   */
  const CX_CFG = {
    A: { session: 'same', memory: false, compaction: 'none', tools: 'none' },
    B: { session: 'new', memory: false, compaction: 'none', tools: 'none' },
    C: { session: 'new', memory: true, compaction: 'none', tools: 'none' },
    D: { session: 'same', memory: false, compaction: 'kept', tools: 'none' },
    E: { session: 'same', memory: false, compaction: 'lost', tools: 'none' },
    F: { session: 'new', memory: false, compaction: 'none', tools: 'read_file' },
  };
  A.mapV2Scenarios = CX_CFG;
  // Where the local label sits for each component: free space next to it, never over its data.
  const LBL = {
    user: [110, 272, 'c'], loop: [374, 668, 'c'], llm: [872, 112, 'l'], hist: [906, 218, 'r'], tools: [635, 668, 'c'],
    env: [1091, 370, 'c'], storage: [1091, 184, 'c'], instr: [339, 226, 'c'], agent: [580, 20, 'l'], runtime: [430, 218, 'l'],
  };
  // Context perspective: the history sits on the left, the model input on the right.
  const LBL_CO = { user: [311, 200, 'c'], coord: [624, 298, 'c'], reader: [369, 672, 'c'], checker: [863, 672, 'c'], shared: [620, 612, 'c'], frep: [104, 504, 'c'], fpol: [1128, 504, 'c'] };
  // Anatomy / Execution (wide layout): labels sit on a free edge of each component.
  const LBL_AN = {
    user: [883, 121, 'r'], loop: [300, AW.R1 - 20, 'l'], tools: [662, AW.R1 - 20, 'c'],
    sysp: [1256, AL.sys - 50, 'r'], ctxa: [262, AW.RB + 22, 'l'], hist: [700, AW.PT - 14, 'l'], rx: [530, AW.RB + 22, 'r'],
    llm: [450, AW.MB + 12, 'c'], env: [1256, AW.R1, 'r'], instr: [1256, AL.sys + 207, 'r'], storage: [1256, AW.PT + 120, 'r'], agent: [883, 144, 'r'], runtime: [858, 193, 'r'],
  };
  const LBL_CX = {
    user: [883, 121, 'r'], cloop: [200, 253 + CXL.LH + 18, 'c'], ctools: [662, 253 + CXL.LH + 18, 'c'],
    chist: [200, CXL.PT - 18, 'c'], minput: [662, CXL.PT - 18, 'c'], llm: [450, CXL.MB + 12, 'c'],
    env: [1256, 253, 'r'], cstore: [1256, CXL.PB - 310, 'r'], cxres: [1256, CXL.MT, 'r'], agent: [883, 144, 'r'], runtime: [858, 193, 'r'],
  };

  /* ------------------------------------------------------------------ */
  /* Page                                                                */
  /* ------------------------------------------------------------------ */
  A.renderHome = function () {
    const V = A.viz;
    let cur = PERSP.findIndex((p) => p.id === 'execution');
    const D = (ms) => ms * SP();
    const kmt = (n) => Number(n).toLocaleString(A.lang, { maximumFractionDigits: 1 });

    const qEl = h('h1', { class: 'm2-q' });
    const tabs = h('div', { class: 'm2-tabs', role: 'tablist', 'aria-label': t('tabs') });
    const svg = s('svg', { class: 'm2-svg', viewBox: `0 0 ${W} ${H}`, role: 'img' });
    const info = h('div', { class: 'm2-info', hidden: true });
    const fsBtn = h('button', { type: 'button', class: 'm2-fs' });
    const CX_IDS = ['A', 'B', 'C', 'D', 'E', 'F'];
    let ctxSc = CX_IDS.includes(A.store.get('mapv2ctx')) ? A.store.get('mapv2ctx') : 'A';
    const scSel = h('div', { class: 'm2-sc', role: 'radiogroup', 'aria-label': tx('sc_title'), hidden: true },
      h('div', { class: 'm2-sc-h' }, tx('sc_title')),
      CX_IDS.map((k) => h('button', { type: 'button', role: 'radio', dataset: { k }, onclick: () => pickCtx(k) }, tx(`sc_${k}`))));
    const CO_IDS = ['A', 'B', 'C', 'D'];
    let coSc = CO_IDS.includes(A.store.get('mapv2co')) ? A.store.get('mapv2co') : 'A';
    const coSel = h('div', { class: 'm2-sc', role: 'radiogroup', 'aria-label': tx('sc_title'), hidden: true },
      h('div', { class: 'm2-sc-h' }, tx('co_sc_title')),
      CO_IDS.map((k) => h('button', { type: 'button', role: 'radio', dataset: { k }, onclick: () => pickCo(k) }, tx(`co_sc_${k}`))));
    const stage = h('div', { class: 'm2-stage' }, svg, info, fsBtn, scSel, coSel);
    const playerHost = h('div', { class: 'm2-player' });
    const page = h('div', { class: 'page m2' },
      h('header', { class: 'm2-head' }, h('h1', { class: 'm2-q' }, A.t('home.title')), h('p', { class: 'm2-intro' }, A.t('home.intro'))),
      stage, playerHost);

    // The real scenario is set at the end, once everything it uses exists.
    const player = V.player(playerHost, { observe: stage, autoplay: false, queueSteps: true, steps: 0, run: async () => {} });
    const S = new Scene(svg, player.clock);
    [frameComp('agent', 'orch', tx('tag_agent'), true), frameComp('runtime', 'code', tx('tag_runtime')), frameComp('modelf', 'orch', tx('tag_model')), frameComp('sandbox', 'code', t('tag_sandbox'), true),
      USER, LLM, INSTR, HIST, MINPUT, RESULT, LOOP, TOOLS, ENV, STORAGE, GATE, STOP,
      roundComp('approve', 'human', '?', 56, 'n_approve'), roundComp('verify', 'eval', '✓', 64, 'n_verify'),
      worker(0), worker(1), worker(2), TIMELINE, CHART,
      agentComp('coord', 'orch', [440, 270], { l: [0, 90, 'l'], l2: [0, 140, 'l'], bl: [90, 270, 'b'], bl2: [160, 270, 'b'], br: [280, 270, 'b'], br2: [350, 270, 'b'] }),
      agentComp('reader', 'work', [310, 350], { t: [250, 0, 't'], t2: [300, 0, 't'], l: [0, 120, 'l'], r: [310, 94, 'r'], r2: [310, 220, 'r'] }),
      agentComp('checker', 'work', [310, 350], { t: [60, 0, 't'], t2: [140, 0, 't'], l: [0, 94, 'l'], l2: [0, 220, 'l'], r: [310, 120, 'r'] }),
      fileComp('frep', 'tool', 'report.txt', FILE, [null, 'fact', null], tx('f_rep_access')),
      fileComp('fpol', 'tool', 'policy.txt', ['Maximum allowed costs: 100'], ['lim'], tx('f_pol_access')),
      SHARED, GAP, CO_RES, CXHIST, CXGAP, CXSEL, CLOOP, CTOOLS, CSTORE, CXRES, SYSP, CTXA, RXPT].forEach((d) => S.add(d));
    [['req', 'user.out', 'loop.recv'], ['ans', 'loop.deliver', 'user.in'], ['rec', 'loop.t', 'hist.b'],
      ['in', 'hist.t', 'llm.in'], ['sys', 'instr.t', 'llm.inL'], ['out', 'llm.out', 'hist.t2'],
      ['exec', 'loop.exec', 'tools.readL', 'exec'], ['read', 'tools.readR', 'env.file', 'exec'], ['res', 'tools.t', 'hist.b2'],
      ['mem', 'hist.r', 'storage.l', 'store'],
      // wide layout: the user wires run down the left margin; tools return results to "record result"
      ['req2', 'user.bCx', 'loop.recv', 'data', (a, b) => [[a.x, 121], [62, 121], [62, b.y]]],
      ['ans2', 'loop.deliver', 'user.bAns2', 'data', (a, b) => [[37, a.y], [37, 112], [b.x, 112]]],
      ['exec2', 'loop.exec', 'tools.exA', 'exec', (a, b) => [[454, a.y], [454, b.y]]],
      ['res2', 'tools.resA', 'loop.recR', 'data', (a, b) => [[440, a.y], [440, b.y]]],
      ['read2', 'tools.readR2', 'env.fileA', 'exec'],
      // TASK 05.5: the loop appends to the history over the tools; four sources are copied into the context.
      ['rec3', 'loop.bRec3', 'hist.tRec5', 'data', (a, b) => [[a.x, AL.rec], [b.x, AL.rec],
        [b.x, AL.defs - 7], `A7,7 0 0 1 ${b.x},${AL.defs + 7}`, [b.x, AL.md - 7], `A7,7 0 0 1 ${b.x},${AL.md + 7}`]],
      // The system prompt comes in from the right column along the top lane, bridging the record and definitions wires.
      ['sysA', 'sysp.l', 'ctxa.tSys', 'data', (a, b) => [S.port('tools.bDef').x, S.port('loop.bRec3').x]
        .flatMap((x) => [[x + 7, a.y], `A7,7 0 0 1 ${x - 7},${a.y}`]).concat([[b.x, a.y]])],
      ['defs3', 'tools.bDef', 'ctxa.tDefs', 'data', (a, b) => [[a.x, AL.defs], [b.x, AL.defs]]],
      ['md3', 'instr.lMd', 'ctxa.tMd', 'data', (a, b) => [[b.x, a.y]]],
      ['msg3', 'hist.lMsg', 'ctxa.rMsg', 'data', (a, b) => [[AL.gap, a.y], [AL.gap, b.y]]],
      ['in3', 'ctxa.bIn', 'llm.iT4'],
      // The model response returns to the loop's decision: up out of the model, left along the bus under the runtime,
      // up the runtime's left margin, into "tool call?". It bridges the context → model wire and the answer wire.
      ['out3', 'llm.oT4', 'loop.decL', 'data', (a, b) => {
        const xi = S.port('llm.iT4').x, yd = S.port('loop.deliver').y;
        return [[a.x, AL.bus], [xi + 7, AL.bus], `A7,7 0 0 1 ${xi - 7},${AL.bus}`, [AL.lx, AL.bus], [AL.lx, yd + 7], `A7,7 0 0 1 ${AL.lx},${yd - 7}`, [AL.lx, b.y]];
      }], ['mem3', 'hist.rS3', 'storage.lC', 'store'],
      ['g1', 'loop.exec', 'gate.l', 'exec'], ['g2', 'gate.r', 'tools.readL', 'exec'], ['g3', 'gate.b', 'approve.r', 'data', (a, b) => [[a.x, 674], [b.x + 34, 674], [b.x + 34, b.y]]],
      ['v1', 'env.t', 'verify.b'], ['v2', 'verify.l', 'hist.r2'],
      ['q', 'user.out', 'hist.l'], ['a', 'hist.l2', 'user.in'], ['sel', 'hist.r', 'minput.l'], ['send', 'minput.t', 'llm.in'],
      ['mret', 'storage.l', 'minput.r', 'store'], ['x1', 'hist.b3', 'tools.readL', 'exec'],
      ['u2c', 'user.out', 'coord.l', 'deleg'], ['c2u', 'coord.l2', 'user.in', 'result'],
      ['c2r', 'coord.bl', 'reader.t', 'deleg'], ['r2c', 'reader.t2', 'coord.bl2', 'result'],
      ['c2k', 'coord.br', 'checker.t', 'deleg'], ['k2c', 'checker.t2', 'coord.br2', 'result'],
      ['rf', 'reader.l', 'frep.r', 'exec'], ['kf', 'checker.r', 'fpol.l', 'exec'],
      ['r2k', 'reader.r', 'checker.l', 'msg'], ['gapL', 'reader.r', 'gap.l', 'gap'], ['gapR', 'gap.r', 'checker.l', 'gap'], ['r2s', 'reader.r2', 'shared.l', 'write'], ['s2k', 'shared.r', 'checker.l2', 'read'],
      // Context: the user wire runs down the left margin into "build input"; output returns to the history.
      ['cxreq', 'user.bCx', 'cloop.buildL', 'data', (a, b) => [[a.x, 121], [62, 121], [62, b.y]]],
      ['cxdel', 'cloop.ansT', 'user.bDel'], ['cxrec', 'cloop.bRec', 'chist.tRec'],
      ['cxexec', 'cloop.runR', 'ctools.exL', 'exec'], ['cxread', 'ctools.readR', 'env.fileX', 'exec'],
      ['cxmem', 'cstore.memL', 'minput.rM', 'store'],
      ['cxin', 'minput.bIn', 'llm.iT2', 'data', (a, b) => [[a.x, CXL.RB + 15], [b.x, CXL.RB + 15]]],
      ['cxout', 'llm.oT2', 'chist.bOut', 'data', (a, b) => [[a.x, CXL.RB + 30], [b.x, CXL.RB + 30]]],
      ['wk0', 'hist.r', 'w0.l'], ['wk1', 'hist.r', 'w1.l'], ['wk2', 'hist.r2', 'w2.l']].forEach(([id, a, b, k, via]) => S.wire(id, a, b, k, via));
    const C = (id) => S.c.get(id).api;
    const user = C('user'), llm = C('llm'), hist = C('hist'), loop = C('loop'), tools = C('tools'), env = C('env'), tl = C('timeline'), chart = C('chart');
    const workers = [C('w0'), C('w1'), C('w2')];
    const minput = C('minput'), result = C('result'), storage = C('storage'), ctxa = C('ctxa'), instr = C('instr'), rx = C('rx');
    // Anatomy and Execution share the wide layout: history and context are separate, CLAUDE.md sits outside the agent.
    const isWide = () => !!PERSP[cur] && PERSP[cur].lay === LAY_WIDE;
    // The copy wire follows the rows it links: re-route it whenever a row moves.
    MSGY.onChange = () => { const w = S.w.get('msg3'); if (w && !w.el.classList.contains('hid')) S.route(w); };
    // Read by the smoke tooling: what the context, the history and the model hold right now.
    A.mapV2Wide = {
      ctx: () => ({ call: ctxa.req && ctxa.req.messages ? ctxa.req.messages.length : 0, parts: ctxa.parts.map((p) => p.kind), msgs: (ctxa.parts.find((p) => p.kind === 'msgs') || { rows: [] }).rows.map((x) => x.text) }),
      hist: () => hist.rows.map((x) => x.text),
      llm: () => llm.full,
    };
    const AG = { coord: C('coord'), reader: C('reader'), checker: C('checker') };
    let aligning = false;
    // Context: reserve every planned input row's place, then line up each sent history row with its copy.
    CXLINK.align = (from) => {
      if (aligning || !PERSP[cur] || PERSP[cur].id !== 'context') return;
      aligning = true;
      try {
        const bl = ch.blocks(), I = minput.plan, added = new Set(minput.rows.map((x) => x.text));
        let yh = ch.top, yi = minput.top, ii = 0;
        const pairs = [];
        const place = (k) => { I[k]._y = yi; yi += minput.measure(I[k]) + CX_GAP; };
        bl.forEach((b) => {
          const r = b.rows[0];
          const can = !b.group && !['unsent', 'absent'].includes(r.state) && r.role !== 'earlier';
          const j = can ? I.findIndex((x, k) => k >= ii && x.text === r.text) : -1;
          if (j < 0) { r._y = yh; yh += b.h + b.after; return; }
          while (ii < j) place(ii++);
          const iH = minput.measure(I[j]), first = Math.min(b.h, 34) / 2;
          let hy = yh, iy = yi;
          if (hy + first < iy + 17) hy = iy + 17 - first;
          else if (hy + first > iy + iH - 12) iy = hy + first - (iH - 12);
          r._y = hy; I[j]._y = iy;
          if (added.has(r.text)) pairs.push({ y: hy + first, role: r.fact || I[j].fact ? 'eval' : (ROW_ROLE[r.role] || 'state') });
          yh = hy + b.h + b.after; yi = iy + iH + CX_GAP; ii = j + 1;
        });
        while (ii < I.length) place(ii++);
        if (from !== 'hist') ch.redraw();
        if (from !== 'input') minput.redraw();
        cgap.draw(pairs);
      } finally { aligning = false; }
    };
    const ch = C('chist'), cgap = C('cxgap'), csel = C('cxsel'), cloop = C('cloop'), ctools = C('ctools'), cstore = C('cstore'), cxres = C('cxres');
    const frep = C('frep'), fpol = C('fpol'), shared = C('shared'), cres = C('cres');

    /* ---- hover: the component and its immediate relationships; click: explanation ---- */
    const WIDE_INFO = { hist: 'hist2', instr: 'md' };
    const infoKey = (id) => (isWide() && WIDE_INFO[id]) || INFO[id] || id;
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
      Object.keys(PARENT).forEach((k) => {
        if (k === 'instr' && isWide()) return; // outside the agent here
        if (PARENT[k] === id) nb.add(k); if (k === id) nb.add(PARENT[k]);
      });
      if (PARENT[PARENT[id]]) nb.add(PARENT[PARENT[id]]);
      nb.forEach((n) => { const c = S.c.get(n); if (c) c.el.classList.add('m2-nb'); });
    }
    /** Everything below the header: it depends on the simulation state and is re-read when that changes. */
    function infoBody(id) {
      const key = infoKey(id);
      const empty = id === 'llm' && isWide() && !llm.full.req && !llm.full.in.length && !llm.full.out.length;
      return [
        h('p', { class: 'm2-info-text' }, tx(`i_${key}`)),
        AG[id] ? (() => {
          const st = agentState(id);
          return h('div', null,
            h('div', { class: 'm2-info-sub' }, tx('ag_hist_h', { n: st.history.stored_messages.length })),
            h('pre', { class: 'm2-info-pre' }, JSON.stringify(st.history.stored_messages, null, 2)),
            h('div', { class: 'm2-info-sub' }, st.call ? tx('ag_call_h', { n: st.call.call, m: st.call.request.messages.length }) : tx('ag_nocall')),
            st.call ? h('pre', { class: 'm2-info-pre' }, JSON.stringify(st.call.request, null, 2)) : null,
            st.call ? h('div', { class: 'm2-info-sub' }, tx('ag_resp_h')) : null,
            st.call ? h('pre', { class: 'm2-info-pre' }, st.call.response ? JSON.stringify(st.call.response, null, 2) : tx('ag_resp_pending')) : null,
            st.call && st.call.arrived_after_this_call ? h('div', { class: 'm2-info-note' }, tx('ag_after', { n: st.call.arrived_after_this_call })) : null);
        })() : null,
        id === 'llm' && llm.full.req
          ? h('div', null, h('div', { class: 'm2-info-sub' }, tx('req_h')), h('pre', { class: 'm2-info-pre' }, JSON.stringify(llm.full.req, null, 2)),
            llm.full.res ? h('div', { class: 'm2-info-sub' }, tx('res_h')) : null,
            llm.full.res ? h('pre', { class: 'm2-info-pre' }, JSON.stringify(llm.full.res, null, 2)) : null,
            h('p', { class: 'm2-info-note' }, tx(isWide() ? 'req_note2' : 'req_note')))
          : id === 'llm' && (llm.full.in.length || llm.full.out.length)
            ? h('pre', { class: 'm2-info-pre' }, [tx('tag_llm_in').toUpperCase(), ...llm.full.in.map((l) => `  ${l}`), '', tx('tag_llm_out').toUpperCase(), ...llm.full.out.map((l) => `  ${l}`)].join('\n'))
            : null,
        empty ? h('p', { class: 'm2-info-note' }, tx('llm_empty')) : null,
        id === 'ctxa' && ctxa.req
          ? h('div', null, h('div', { class: 'm2-info-sub' }, tx('ctx_req_h')), h('pre', { class: 'm2-info-pre' }, JSON.stringify(ctxa.req, null, 2)),
            h('p', { class: 'm2-info-note' }, tx('req_note2')))
          : null,
        h('div', { class: 'm2-info-links' }, (LINKS[key] || []).map(linkEl))].filter(Boolean);
    }
    /** What a state-dependent inspector shows: when this is unchanged, the open card is left alone. */
    const infoSig = (id) => (id === 'llm' ? JSON.stringify(llm.full) : id === 'ctxa' ? JSON.stringify(ctxa.req) : '');
    const wideCard = (id) => info.classList.toggle('wide', (id === 'llm' && !!llm.full.req) || !!AG[id] || (id === 'ctxa' && !!ctxa.req));
    let shownSig = null;
    function showInfo(id) {
      pinned = id;
      info.innerHTML = '';
      info.hidden = !id;
      wideCard(id);
      if (!id) return;
      const key = infoKey(id), c = S.c.get(id);
      info.append(h('div', { class: 'm2-info-top' },
        h('b', { class: `m2-info-name role-${c.role}` }, h('i'), tx(`n_${key}`)),
        h('button', { type: 'button', class: 'm2-info-x', 'aria-label': t('close'), title: t('close'), onclick: () => showInfo(null) }, '✕')),
      ...infoBody(id));
      shownSig = infoSig(id);
      placeInfo();
    }
    /** A pinned inspector follows playback (forward, back, autoplay, restart): it never shows a later step. */
    function refreshInfo() {
      if (!pinned || !isWide()) return;
      const c = S.c.get(pinned);
      if (!c || c.el.classList.contains('m2-off')) { showInfo(null); return; }
      const sig = infoSig(pinned);
      if (sig === shownSig) return;
      shownSig = sig;
      const keep = info.scrollTop;
      [...info.children].slice(1).forEach((n) => n.remove());
      wideCard(pinned);
      info.append(...infoBody(pinned));
      info.scrollTop = keep;
      placeInfo();
    }
    let infoRaf = 0;
    BUS.fn = () => { if (pinned && !infoRaf) infoRaf = requestAnimationFrame(() => { infoRaf = 0; refreshInfo(); }); };
    /**
     * Anatomy / Execution are taller than the screen: the inspector opens inside the visible part of the diagram
     * (page or fullscreen stage scrolled). It prefers free space beside the selected component and takes that
     * width; only when there is none does it overlay the side and half away from the component.
     */
    function placeInfo() {
      ['top', 'bottom', 'left', 'right', 'maxHeight', 'width'].forEach((k) => { info.style[k] = ''; });
      if (!pinned || info.hidden || !isWide() || getComputedStyle(info).position === 'fixed') return;
      const sr = stage.getBoundingClientRect();
      let vt = sr.top, vb = sr.bottom;
      if (!isFull) {
        const bar = document.querySelector('.topbar');
        const tb = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().bottom : 0;
        const pl = playerHost.getBoundingClientRect();
        vt = Math.max(sr.top, tb, 0);
        vb = Math.min(sr.bottom, window.innerHeight, pl.top > vt + 100 ? pl.top : window.innerHeight);
      }
      if (vb - vt < 120) return;
      const off = isFull ? stage.scrollTop : 0; // the fullscreen stage scrolls itself
      const PAD = 12, MIN_W = 280, MIN_H = 220, maxW = info.classList.contains('wide') ? 620 : 400;
      const c = S.c.get(pinned).el.getBoundingClientRect();
      const spaceR = sr.right - c.right - 2 * PAD, spaceL = c.left - sr.left - 2 * PAD;
      const spaceT = Math.min(c.top, vb) - vt - 2 * PAD, spaceB = vb - Math.max(c.bottom, vt) - 2 * PAD;
      const away = (c.left + c.right) / 2 < (sr.left + sr.right) / 2; // true: the component is on the left
      let x, w, y, maxH = vb - vt - 2 * PAD, mode;
      // 1. beside the component, as wide as the free space allows
      if (spaceR >= MIN_W || spaceL >= MIN_W) {
        mode = 'side';
        const right = spaceR >= spaceL;
        w = Math.min(maxW, right ? spaceR : spaceL);
        x = right ? c.right - sr.left + PAD : c.left - sr.left - PAD - w;
      } else {
        // 2. above or below it, over the inactive part of the diagram; 3. otherwise overlay away from it
        w = Math.min(maxW, sr.width - 2 * PAD);
        x = away ? sr.width - PAD - w : PAD;
        mode = Math.max(spaceT, spaceB) >= MIN_H ? (spaceT >= spaceB ? 'above' : 'below') : 'over';
        if (mode === 'above') maxH = spaceT; else if (mode === 'below') maxH = spaceB;
      }
      info.style.width = `${w}px`; info.style.left = `${x}px`; info.style.right = 'auto';
      info.style.maxHeight = `${maxH}px`;
      const ih = info.offsetHeight;
      if (mode === 'side') y = Math.min(Math.max(vt + PAD, c.top), vb - PAD - ih); // level with the component
      else if (mode === 'above') y = Math.min(c.top, vb) - PAD - ih;
      else if (mode === 'below') y = Math.max(c.bottom, vt) + PAD;
      else y = (c.top + c.bottom) / 2 > (vt + vb) / 2 ? vt + PAD : vb - PAD - ih;
      info.style.bottom = 'auto';
      info.style.top = `${Math.max(vt + PAD, y) - sr.top + off}px`;
    }
    const onView = () => { if (pinned) placeInfo(); };
    window.addEventListener('scroll', onView, { passive: true });
    window.addEventListener('resize', onView);
    stage.addEventListener('scroll', onView, { passive: true });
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
    function syncSel() {
      scSel.hidden = true; // Context picks its scenario in the diagram (cxsel)
      csel.set(ctxSc);
      coSel.hidden = PERSP[cur].id !== 'coordination';
      [[scSel, ctxSc], [coSel, coSc]].forEach(([el, k]) => el.querySelectorAll('button').forEach((b) => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); }));
    }
    function pickCo(k) {
      coSc = k; A.store.set('mapv2co', k); syncSel(); showInfo(null);
      player.setScenario(scenario('coordination'), false);
    }
    csel.onPick((k) => pickCtx(k));
    function pickCtx(k) {
      ctxSc = k; A.store.set('mapv2ctx', k); syncSel();
      player.setScenario(scenario('context'), false);
    }
    function applyPersp(instant) {
      const p = PERSP[cur];
      syncSel();
      const vw = p.vw || W, vh = p.vh || H, wide = p.lay === LAY_WIDE || p.lay === LAY_CX;
      // Tall perspectives keep their size and scroll; the player stays reachable.
      page.classList.toggle('m2-tall', !!p.tall);
      // vy: room above the diagram (the fullscreen button sits there in tall perspectives)
      const vy = p.vy || 0;
      svg.setAttribute('viewBox', `0 ${-vy} ${vw} ${vh + vy}`);
      svg.style.aspectRatio = `${vw} / ${vh + vy}`;
      // In the wide layout the group headings line up at x 65, clear of the user wires in the margin.
      const cx = p.lay === LAY_CX;
      S.c.get('agent').api.tagX(wide ? 69 : 14); S.c.get('runtime').api.tagX(wide ? 44 : 14);
      S.apply(p, instant);
      // Names depend on the perspective (history vs context, CLAUDE.md inside or outside the agent).
      S.c.forEach((c, id) => c.el.setAttribute('aria-label', tx(`n_${infoKey(id)}`)));
      qEl.textContent = t(`q_${p.id}`);
      svg.setAttribute('aria-label', t('svgLabel', { p: t(`p_${p.id}`) }));
      tabs.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-selected', i === cur ? 'true' : 'false'); b.tabIndex = i === cur ? 0 : -1; });
      showInfo(null); highlight(null);
    }
    function choose(i, focus) {
      if (i === cur) return;
      cur = i;
      A.store.set('mapv2', PERSP[i].id);
      applyPersp(false);
      player.setScenario(scenario(PERSP[i].id), false);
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
      result: { role: 'tool', text: 'Sales: 120 ⏎ Costs: 80 ⏎ Profit: 40', lines: FILE, tag: tx('t_executed'), tagKind: 'executed', body: ['{ "type": "tool_result", "content":', '  "Sales: 120\\nCosts: 80\\nProfit: 40" }'] },
      answer: { role: 'assistant', text: tx('a_text') },
    };
    const IN1 = [{ text: tx('in_sys'), cls: 'sys' }, { text: tx('in_tools'), cls: 'tools' }, { text: tx('in_user'), cls: 'user' }];
    const IN2 = [...IN1, { text: tx('in_call'), cls: 'call' }, { text: tx('in_res'), cls: 'res' }];
    const OUT1 = [{ text: 'tool_use', cls: 'call' }, { text: 'read_file', cls: 'call' }, { text: '{ "path": "report.txt" }', cls: 'call' }];
    const OUT2 = [{ text: 'text', cls: 'ans' }, ...wrap(`"${tx('a_text')}"`, 28).map((x) => ({ text: x, cls: 'ans' }))];
    const TERM0 = ['$ agent'];
    /* Anatomy / Execution: what the context holds for each call, and the matching simulated request. */
    const CU = { role: 'user', text: tx('q_text') };
    const CC = { role: 'assistant', text: 'tool_use read_file(path="report.txt")', body: ROWS.call.body };
    const CR = { role: 'tool', text: 'Sales: 120 ⏎ Costs: 80 ⏎ Profit: 40', lines: FILE, body: ROWS.result.body };
    const msgsOf = (n) => (n === 1 ? [CU] : [CU, CC, CR]);
    const partsOf = (n) => [{ kind: 'sys' }, { kind: 'md' }, { kind: 'tools' }, { kind: 'msgs', rows: msgsOf(n), newFrom: n === 2 ? 1 : null }];
    // The model's input tray lists exactly the parts of the context, in the same order.
    const INA = [{ text: tx('in_sp'), cls: 'sp' }, { text: tx('in_md'), cls: 'sys' }, { text: tx('in_tl'), cls: 'tools' }, { text: tx('in_user'), cls: 'user' }];
    const INB = [...INA, { text: tx('in_call'), cls: 'call' }, { text: tx('in_res'), cls: 'res' }];
    const inOf = (n) => (n === 1 ? INA : INB);
    const DEFS = CA_TOOLS.map(([sig, d, sch]) => {
      const props = JSON.parse(sch);
      Object.keys(props).forEach((k) => { props[k] = { type: props[k] }; });
      return { name: sig.split('(')[0], description: tx(d), input_schema: { type: 'object', properties: props, required: Object.keys(props) } };
    });
    const W_CALL = { type: 'tool_use', id: 'toolu_01', name: 'read_file', input: { path: 'report.txt' } };
    const wideReq = (n) => ({
      model: 'illustrative-model',
      system: tx('sp_text'),
      project_instructions: { source: 'CLAUDE.md', text: tx('md_text') },
      tools: DEFS,
      messages: [{ role: 'user', content: tx('q_text') },
        ...(n === 2 ? [{ role: 'assistant', content: [W_CALL] }, { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'toolu_01', content: FILE.join('\n') }] }] : [])],
    });
    const wideRes = (n) => (n === 1 ? { role: 'assistant', content: [W_CALL], stop_reason: 'tool_use' }
      : { role: 'assistant', content: [{ type: 'text', text: tx('a_text') }], stop_reason: 'end_turn' });
    // Whole lines: the terminal wraps them to its own width.
    const TERM_Q = ['$ agent', `> ${tx('q_text')}`];
    const TERM_QA = [...TERM_Q, { text: tx('a_text'), cls: 'ans' }];

    function clean() {
      S.clearFx();
      S.c.forEach((c, id) => { S.state(id, null); S.badge(id, null); });
      S.c.get('sandbox').el.classList.remove('m2-pulse');
      loop.reset(); tools.reset(); env.reset(); llm.busy(false); hist.flash(false);
      FAST = false; storage.reset(); hist.collapse(); hist.title(tx('tag_hist')); minput.reset(); result.set(null); llm.setRequest(null, null);
      // Every perspective draws its own state: nothing from the previous one stays visible.
      llm.setIn([], null); llm.setOut([]); user.reset([]); hist.reset([]); chart.reset(); tl.set(0, 0, []);
      workers.forEach((w2) => w2.set(0)); Object.values(AG).forEach((a) => a.reset()); frep.reset(); fpol.reset(); shared.set(null); cres.set(null);
      llm.head(false); env.note(null); ch.collapse(); ch.reset([]); minput.reset(); cgap.draw([]); cloop.reset(); ctools.reset(); cstore.set(null); cxres.set(null);
      // Anatomy / Execution: a message history without the system prompt, a separate context, a wider model gap.
      const wide = isWide();
      hist.wrap(wide); if (wide) hist.title(tx('tag_hist2'));
      instr.text(tx(wide ? 'md_text' : 'instr_text'));
      llm.gap(wide ? 168 : 136); llm.note(null); llm.flow(null); MSGY.i = 0; ctxa.reset(); rx.on(false); loop.inlet(false);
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
    const step = async (r, key) => { if (!/\.1$/.test(key)) await r.wait(D(400)); await r.step(tx(key)); FAST = !!r.stepping; S.cool(); };
    const send = (a, b, o) => S.send(a, b, o);
    /** A step without the generic pre-pause: these scenarios pace themselves with look() and hold(). */
    const beat = async (r, key) => { await r.step(tx(key)); FAST = !!r.stepping; S.cool(); };
    /** Anticipation: show where to look and name the operation, a moment before it happens. */
    const look = async (r, primary, secondary, lbl) => {
      S.focus(primary, secondary);
      const pid = PERSP[cur].id;
      const own = { context: LBL_CX, coordination: LBL_CO, anatomy: LBL_AN, execution: LBL_AN }[pid] || {};
      const at = own[primary] || LBL[primary] || LBL.loop;
      S.label(lbl ? tx(lbl) : null, at, S.c.get(primary).role);
      await r.wait(D(500));
    };
    /** Observation: hold the result; skipped while the user steps by hand. */
    const hold = (r, ms) => (r.stepping ? Promise.resolve() : r.wait(D(ms || 1200)));
    const P = (k) => t(`pk_${k}`);

    // Anatomy overview: the conversation after the run, the context of the last call, that call's input and output.
    const full = () => {
      user.reset(TERM_QA);
      hist.reset([ROWS.user, ROWS.call, ROWS.result, ROWS.answer]);
      ctxa.reset({ call: 2, status: 'last', parts: partsOf(2), req: wideReq(2) });
      llm.setIn(INB, 2); llm.setOut(OUT2, 'text'); llm.setRequest(wideReq(2), wideRes(2));
    };

    /* ---- Context scenarios: rows carry both the display text and the simulated message ---- */
    const RES_TEXT = 'Sales: 120 ⏎ Costs: 80 ⏎ Profit: 40';
    const FILE_TEXT = FILE.join('\n');
    const READ_DEF = { name: 'read_file', description: 'Returns the text of a file.', input_schema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] } };
    const mUser = (text) => ({ role: 'user', content: text });
    const mCall = (id) => ({ role: 'assistant', content: [{ type: 'tool_use', id, name: 'read_file', input: { path: 'report.txt' } }] });
    const mRes = (id) => ({ role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: FILE_TEXT }] });
    const mText = (text) => ({ role: 'assistant', content: text });
    const Q2 = () => ({ role: 'user', text: tx('q2_text'), short: 'costs in report.txt?', k: 0.1, msg: mUser(tx('q2_text')) });
    const PREV = () => [
      { role: 'user', text: tx('q_text'), short: 'How many lines…?', k: 0.1, msg: mUser(tx('q_text')) },
      { role: 'assistant', text: 'tool_use read_file(path="report.txt")', short: 'tool_use read_file', k: 0.15, body: ROWS.call.body, msg: mCall('toolu_01') },
      { role: 'tool', text: RES_TEXT, short: 'Costs: 80 …', k: 0.3, fact: true, body: ROWS.result.body, msg: mRes('toolu_01') },
      { role: 'assistant', text: tx('a_text'), short: '3 lines.', k: 0.1, msg: mText(tx('a_text')) },
    ];
    const GHOST = () => ({ role: 'earlier', text: tx('ghost'), state: 'absent' });
    const INR = () => ({ role: 'instructions', text: tx('instr_row'), k: 0.4, body: wrap(tx('instr_text'), 40) });
    const TDR = () => ({ role: 'tools', text: tx('tools_row'), k: 0.3 });
    const SUMOK = () => ({ role: 'summary', text: tx('sum_ok'), short: 'Costs 80 …', k: 0.2, fact: true, msg: mUser(`Summary of the earlier conversation: ${tx('sum_ok')}`) });
    const SUMLOST = () => ({ role: 'summary', text: tx('sum_lost'), short: 'report: 3 lines', k: 0.15, msg: mUser(`Summary of the earlier conversation: ${tx('sum_lost')}`) });
    const MEMR = () => ({ role: 'memory', text: tx('mem_note'), short: 'Costs 80 …', k: 0.1, fact: true, tag: tx('t_retrieved'), tagKind: 'retrieved' });
    const CALLR = () => ({ role: 'assistant', text: 'tool_use read_file(path="report.txt")', short: 'tool_use read_file', k: 0.15, tag: tx('t_proposed'), tagKind: 'proposed', msg: mCall('toolu_02') });
    const RESR = () => ({ role: 'tool', text: RES_TEXT, short: 'Costs: 80 …', k: 0.3, fact: true, tag: tx('t_executed'), tagKind: 'executed', msg: mRes('toolu_02') });
    const STO = {
      memNote: (loaded) => ({ text: tx('sto_mem'), sub: loaded ? tx('st_loaded') : tx('sto_mem_note'), fact: true, state: loaded ? 'loaded' : '' }),
      sess: { text: tx('sto_sess'), sub: tx('sto_sess_sub'), fact: true },
      cur: { text: tx('sto_2'), sub: tx('sto_3') },
    };
    /** Everything a scenario shows follows from its four variables. */
    function derive(id) {
      const c = CX_CFG[id];
      const same = c.session === 'same', tools = c.tools !== 'none';
      const sum = c.compaction === 'kept' ? SUMOK : c.compaction === 'lost' ? SUMLOST : null;
      const input1 = () => [INR(), ...(tools ? [TDR()] : []), ...(c.memory ? [MEMR()] : []), ...(same && !sum ? PREV() : []), ...(sum ? [sum()] : []), Q2()];
      const ok = (same && !sum) || c.memory || c.compaction === 'kept' || tools;
      return {
        cfg: c, fresh: !same, tools, sum, ok, input1,
        input: tools ? () => [...input1(), CALLR(), RESR()] : input1,
        start: () => (same ? PREV() : [GHOST()]),
        store: (loaded) => [STO.memNote(c.memory && loaded), same ? STO.cur : STO.sess],
        miss: ok ? null : c.compaction === 'lost' ? 'miss_E' : 'miss_B',
        sumTag: (x) => (c.compaction === 'lost' && x.fact ? 't_omitted' : 't_insum'),
      };
    }
    const CX = {};
    Object.keys(CX_CFG).forEach((k) => { CX[k] = derive(k); });
    const answerOf = (id) => (CX[id].ok ? tx('a2_ok') : CX_CFG[id].compaction === 'lost' ? tx('a2_no_e') : tx('a2_no'));
    const ANSR = (id) => ({ role: 'assistant', text: answerOf(id), short: CX[id].ok ? '80.' : 'don’t know', k: 0.1, msg: mText(answerOf(id)) });
    const inLines = (rows) => rows.map((x) => ({ text: `${x.fact ? '◆ ' : ''}${tx(`r_${x.role}`)}: ${x.short || x.text}`, cls: x.fact ? 'm2-hasfact' : (x.role === 'user' ? 'user' : x.role === 'tools' ? 'tools' : 'sys') }));
    /** The simulated API request for a set of input rows, and the model's reply. */
    function request(rows) {
      const mem = rows.find((x) => x.role === 'memory');
      return {
        model: 'illustrative-model',
        system: tx('instr_text') + (mem ? `\n\nMemory note (memory.md): ${tx('mem_note')}` : ''),
        tools: rows.some((x) => x.role === 'tools') ? [READ_DEF] : [],
        messages: rows.filter((x) => x.msg).map((x) => x.msg),
      };
    }
    const replyText = (id) => ({ role: 'assistant', content: [{ type: 'text', text: answerOf(id) }], stop_reason: 'end_turn' });
    const replyCall = () => ({ role: 'assistant', content: [{ type: 'tool_use', id: 'toolu_02', name: 'read_file', input: { path: 'report.txt' } }], stop_reason: 'tool_use' });
    // Whole lines: the wide terminal shows the prompt, the question and the answer.
    const ctxTerm = (id, answered) => ['$ agent', `> ${tx('q2_text')}`, ...(answered ? [{ text: answerOf(id), cls: 'ans' }] : [])];
    const storeOf = (id, loaded) => ({ memLoaded: CX_CFG[id].memory && loaded, session: CX[id].fresh ? 'previous' : 'current' });
    // The explanation of missing data lives here, outside the actual model input.
    const cxResult = (id) => (CX[id].ok ? { ok: true, head: answerOf(id), lines: [tx(`src_${id}`)] } : { ok: false, head: tx('cx_unknown'), lines: [tx(`src_${id}`), tx(CX[id].miss)] });
    /** Rows of the stored history after the scenario ran, with their availability marked. */
    function histFinal(id) {
      const X = CX[id], inTexts = new Set(X.input().map((x) => x.text));
      let rows = X.start();
      if (X.sum) rows = rows.map((x) => Object.assign(x, { state: 'unsent', orig: true, sumTag: X.sumTag(x) })).concat([Object.assign(X.sum(), { state: 'sent' })]);
      rows.push(Q2());
      if (X.tools) rows.push(Object.assign(CALLR(), {}), Object.assign(RESR(), {}));
      rows.forEach((x) => { if (!x.state && inTexts.has(x.text)) x.state = 'sent'; });
      rows.push(ANSR(id));
      return rows;
    }
    function cxStart(id) {
      const X = CX[id];
      user.reset(['$ agent']);
      ch.title(tx('tag_hist_stored')); ch.reset(X.start());
      minput.reset({ call: 1, plan: X.input1() });
      llm.head(true); llm.setIn([], null); llm.setOut([]); llm.setRequest(null, null);
      cstore.set(storeOf(id, false)); env.fact(true); env.note(tx(X.tools ? 'env_on' : 'env_off'));
      ctools.mode(X.tools); cloop.tools(X.tools); cloop.reset(); cxres.set(null); csel.set(id);
      // Only the channels this experiment uses are drawn: tools in F, the memory note in C.
      S.setWires(['cxexec', 'cxread'], X.tools); S.setWires(['cxmem'], !!CX_CFG[id].memory);
    }
    function cxFinal(id) {
      const X = CX[id];
      cxStart(id);
      user.reset(ctxTerm(id, true));
      ch.reset(histFinal(id));
      const rows = X.input(), call = X.tools ? 2 : 1;
      minput.reset({ call, rows, plan: rows, status: 'sent' });
      llm.setIn(inLines(rows), call); llm.setOut([{ text: `text: ${answerOf(id)}`, cls: 'ans' }]);
      llm.setRequest(request(rows), replyText(id));
      cstore.set(storeOf(id, true));
      if (X.tools) ctools.set('done');
      cloop.set('answer');
      cxres.set(cxResult(id));
    }
    /** The runtime (re)builds the input for one call; history rows travel as one card, then appear in their reserved places. */
    async function cxSelect(r, id, rows, call) {
      await look(r, 'minput', id === 'C' ? ['chist', 'cstore'] : ['chist', 'cloop'], call === 2 ? 'l_select2' : 'l_select');
      cloop.set('build');
      minput.reset({ call, status: 'building', plan: rows });
      const fromHist = rows.filter((x) => !['instructions', 'tools', 'memory'].includes(x.role));
      for (const x of rows) {
        if (x === fromHist[0]) {
          ch.flash(true, (h2) => fromHist.some((f) => f.text === h2.text));
          await send('chist', 'minput', { role: 'state', card: { lines: [tx('k_msgs', { n: fromHist.length })] }, dur: 900 });
          ch.flash(false);
          const texts = new Set(fromHist.map((f) => f.text));
          ch.mark((h2) => !h2.state && texts.has(h2.text), 'sent');
        }
        await minput.add(r, x);
      }
      await hold(r, 1200);
    }
    async function cxCall(r, id, rows, call) {
      await look(r, 'llm', ['minput', 'cloop'], call === 2 ? 'l_call2' : 'l_call');
      cloop.set('call'); minput.status('sent');
      await send('minput', 'llm', { role: 'orch', card: { head: tx('k_input'), lines: [`${tx('call_n', { n: call })} · ${fmtK(minput.total)}`] }, dur: 1200 });
      llm.setIn(inLines(rows), call); llm.setRequest(request(rows), null); llm.busy(true); await r.wait(D(1100)); llm.busy(false);
      await hold(r, 900);
    }
    async function cxAnswer(r, id) {
      const X = CX[id], a = answerOf(id);
      if (!X.ok) {
        await look(r, 'minput', ['env', 'cstore'], 'l_missing');
        await r.all([S.ping('env', 'eval'), X.fresh ? S.ping('cstore', 'eval') : Promise.resolve()]);
        await hold(r, 900);
      }
      await look(r, 'llm', ['chist'], 'l_answer');
      llm.setOut([{ text: `text: ${a}`, cls: 'ans' }]); llm.setRequest(llm.full.req, replyText(id));
      await send('llm', 'chist', { role: 'orch', card: { head: tx('k_answer'), lines: wrap(a, 24).slice(0, 3) }, dur: 1300 });
      await ch.add(r, ANSR(id));
      await look(r, 'user', ['cloop', 'chist'], 'l_return'); cloop.set('answer');
      await send('chist', 'cloop', { role: 'orch', dur: 600 });
      await send('cloop', 'user', { role: 'orch', card: { head: tx('k_answer'), lines: wrap(a, 24).slice(0, 2) }, dur: 1000 });
      await user.type(r, '', a, 'ans');
      cxres.set(cxResult(id));
      await hold(r, 1500); S.focus(null); S.label(null);
    }
    async function cxRun(r, id) {
      const X = CX[id];
      // 1. The follow-up question: into the loop, appended to the stored history.
      await beat(r, 'cx.1');
      await look(r, 'user', [], 'l_q2');
      await user.type(r, '> ', tx('q2_text'));
      await look(r, 'chist', ['user', 'cloop'], 'l_hist'); cloop.set('build');
      await send('user', 'cloop', { role: 'human', card: { head: tx('k_request'), lines: wrap(tx('q2_text'), 24) }, dur: 1200 });
      await send('cloop', 'chist', { role: 'human', dur: 600 });
      await ch.add(r, Q2()); await hold(r, 800);
      // 2. What is stored, loaded or compacted before the call.
      await beat(r, `cx.2${id}`);
      if (id === 'A') { await look(r, 'chist', [], 'l_hist'); ch.flash(true, (x) => x.fact); await hold(r, 1500); ch.flash(false); }
      if (id === 'B') { await look(r, 'chist', ['cstore', 'env', 'ctools'], 'l_none'); ch.flash(true, (x) => x.state === 'absent'); await hold(r, 1800); ch.flash(false); }
      if (id === 'C') {
        await look(r, 'cstore', ['minput'], 'l_mem'); cstore.set(storeOf(id, true));
        await send('cstore', 'minput', { role: 'state', card: { head: tx('r_memory'), lines: wrap(tx('mem_note'), 24) }, dur: 1200, keep: true });
        await hold(r, 1200);
      }
      if (id === 'D' || id === 'E') {
        await look(r, 'chist', [], id === 'D' ? 'l_compact' : 'l_compact_lost');
        ch.rows.forEach((x) => { if (x.text !== tx('q2_text')) Object.assign(x, { state: 'unsent', orig: true, sumTag: X.sumTag(x) }); });
        ch.relayout(); await r.wait(D(600));
        await ch.add(r, X.sum(), ch.rows.findIndex((x) => x.text === tx('q2_text'))); await hold(r, 1500);
      }
      if (X.tools) { await look(r, 'ctools', ['chist', 'env'], 'l_tools_on'); await hold(r, 1500); }
      // 3–4. Build the input and call.
      await beat(r, 'cx.3'); await cxSelect(r, id, X.input1(), 1);
      await beat(r, 'cx.4'); await cxCall(r, id, X.input1(), 1);
      if (!X.tools) { await beat(r, X.ok ? 'cx.5ok' : 'cx.5no'); await cxAnswer(r, id); return; }
      // F: the whole tool cycle — proposal, execution, result recorded, input rebuilt, second call.
      await beat(r, 'cx.F5');
      await look(r, 'llm', ['chist', 'cloop'], 'l_req'); llm.setOut(OUT1, 'call'); llm.setRequest(llm.full.req, replyCall()); await r.wait(D(600));
      await send('llm', 'chist', { role: 'orch', card: { head: tx('k_call'), lines: ['read_file(', '  path="report.txt")'], dashed: true }, dur: 1300, keep: true });
      await ch.add(r, Object.assign(CALLR(), { state: 'sent' })); await hold(r, 1000);
      await beat(r, 'cx.F6');
      await look(r, 'ctools', ['cloop', 'env'], 'l_exec'); cloop.set('run'); ctools.set('running');
      await send('cloop', 'ctools', { role: 'code', card: { head: tx('k_exec'), lines: ['read_file("report.txt")'] }, dur: 1100 });
      ctools.set('reading'); await send('ctools', 'env', { role: 'code', card: { lines: ['open report.txt'] }, dur: 1000 });
      for (let i = 0; i < 3; i++) { env.hl(i); ctools.prog((i + 1) / 3); await r.wait(D(450)); }
      env.hl(-1); await hold(r, 900);
      await beat(r, 'cx.F7');
      await look(r, 'chist', ['ctools', 'cloop'], 'l_append2');
      await send('env', 'ctools', { role: 'tool', card: { head: tx('k_result'), lines: FILE }, dur: 1100 }); ctools.set('done');
      cloop.set('record');
      await send('ctools', 'cloop', { role: 'tool', card: { head: tx('k_result'), lines: ['◆ Costs: 80 …'] }, dur: 1000 });
      await send('cloop', 'chist', { role: 'tool', dur: 600 }); await ch.add(r, Object.assign(RESR(), { state: 'sent' })); await hold(r, 1200);
      await beat(r, 'cx.F8'); await cxSelect(r, id, X.input(), 2);
      await beat(r, 'cx.F9'); await cxCall(r, id, X.input(), 2);
      await beat(r, 'cx.F10'); await cxAnswer(r, id);
    }

    /* ---- Coordination: one task, one communication policy per scenario ---- */
    const CO_TASK = {
      request: tx('co_req'),
      perms: { coord: [], reader: ['report.txt'], checker: ['policy.txt'] },
      files: { 'report.txt': FILE_TEXT_CO(), 'policy.txt': 'Maximum allowed costs: 100' },
    };
    function FILE_TEXT_CO() { return FILE.join('\n'); }
    const CO_POLICY = { A: 'isolated', B: 'coordinator', C: 'direct', D: 'shared' };
    const CO_SYS = {
      coord: 'You coordinate. Delegate reading and checking to the workers. You cannot read files and must not judge compliance yourself.',
      reader: 'You may read report.txt only.',
      checker: 'You may read policy.txt only. You decide whether costs comply with the policy.',
    };
    const coTools = (who, p) => ({
      coord: p === 'B' ? ['delegate', 'send_message'] : ['delegate'],
      reader: ['read · report.txt', ...(p === 'C' ? ['send_message'] : p === 'D' ? ['write · findings.json'] : [])],
      checker: ['read · policy.txt', ...(p === 'D' ? ['read · findings.json'] : [])],
    }[who]);
    const coTask = (who, p) => (who === 'reader' ? tx('co_task_r') + tx(`co_task_r_${p}`) : tx('co_task_k') + tx(`co_task_k_${p}`));
    // What actually happened, for the checks: who received which fact, through what, at which step.
    let coLog = { got: [], shared: [], denied: [], verdict: null, answer: null };
    A.mapV2Coord = { task: CO_TASK, policy: CO_POLICY, get log() { return coLog; } };
    let coStepN = 0;
    const coAdd = async (r, who, row, via) => {
      await AG[who].add(r, row);
      if (row.fact) coLog.got.push({ step: coStepN, who, fact: 'costs', via: via || 'self' });
      if (row.lim) coLog.got.push({ step: coStepN, who, fact: 'limit', via: via || 'self' });
    };
    /** Tools check their permissions; a denied read never returns data. */
    const coRead = (who, file, p) => {
      const ok = CO_TASK.perms[who].includes(file) || (p === 'D' && file === 'findings.json' && who === 'checker');
      if (!ok) { coLog.denied.push({ who, file }); throw new Error(`${who} may not read ${file}`); }
    };
    const coHas = (who, fact) => coLog.got.some((g2) => g2.who === who && g2.fact === fact);
    const tu = (id, name, input) => ({ role: 'assistant', content: [{ type: 'tool_use', id, name, input }] });
    const tr = (id, content) => ({ role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content }] });
    /** Stored history (everything this agent holds now) versus the input and output of its latest model call. */
    function agentState(who) {
      const a = AG[who], msgs = (rows) => rows.map((r2) => r2.msg).filter(Boolean);
      const after = a.rows.slice(a.lastIn);
      const outRow = after.find((r2) => r2.msg && r2.msg.role === 'assistant');
      return {
        history: { agent: tx(`ag_${who}`), stored_messages: msgs(a.rows) },
        call: a.calls ? {
          call: a.calls,
          request: { model: 'illustrative-model', system: CO_SYS[who], tools: [...new Set(coTools(who, coSc).map((t2) => ({ read: 'read_file', write: 'write_file' }[t2.split(' ')[0]] || t2)))], messages: msgs(a.rows.slice(0, a.lastIn)) },
          response: outRow ? outRow.msg : null,
          arrived_after_this_call: msgs(after.filter((r2) => r2 !== outRow)).length,
        } : null,
      };
    }
    function coStart(p) {
      coLog = { got: [], shared: [], denied: [], verdict: null, answer: null }; coStepN = 0;
      user.reset(['$ agent']);
      AG.coord.reset({ task: tx('co_req'), tools: coTools('coord', p) });
      AG.reader.reset({ task: '—', tools: coTools('reader', p) });
      AG.checker.reset({ task: '—', tools: coTools('checker', p) });
      frep.reset(); fpol.reset(); shared.set(null); cres.set(null);
      S.setVisible('shared', p === 'D');
      S.setWires(['r2k'], p === 'C'); S.setWires(['r2s', 's2k'], p === 'D');
      S.setVisible('gap', false); S.setWires(['gapL', 'gapR'], false);
    }
    function coResult() {
      const ok = coHas('checker', 'costs'), via = (coLog.got.find((g2) => g2.who === 'checker' && g2.fact === 'costs') || {}).via;
      cres.set({
        ok, outcome: tx(ok ? 'co_o_ok' : 'co_o_no'), local: tx('co_local_all'),
        path: tx(via ? `co_p_${via}` : 'co_p_none'),
        coord: tx(coHas('coord', 'costs') ? 'co_yes' : 'co_no'),
        shared: tx(coLog.shared.length ? 'co_sh_yes' : 'co_sh_no'),
      });
    }
    async function coRun(r, p) {
      const step2 = async (key) => { coStepN++; await beat(r, key); };
      const REQ = tx('co_req');
      // 1. The request.
      await step2('co.1');
      await look(r, 'user', [], 'l_co_req'); await user.type(r, '> ', REQ);
      await look(r, 'coord', ['user'], 'l_co_recv');
      await send('user', 'coord', { role: 'human', card: { head: tx('k_request'), lines: wrap(REQ, 28) }, dur: 1100 });
      await coAdd(r, 'coord', { role: 'user', text: REQ, short: 'check costs vs policy', msg: { role: 'user', content: REQ } });
      AG.coord.status('working'); await hold(r, 800);
      // 2. Delegation: a task goes out, the coordinator's context does not.
      await step2('co.2');
      await look(r, 'coord', ['reader', 'checker'], 'l_co_deleg'); await AG.coord.call(r);
      const tR = coTask('reader', p), tK = coTask('checker', p);
      await coAdd(r, 'coord', { role: 'assistant', text: `delegate → Reader: ${tR}`, short: '→ Reader: extract costs', msg: tu('d1', 'delegate', { agent: 'reader', task: tR }) });
      await coAdd(r, 'coord', { role: 'assistant', text: `delegate → Checker: ${tK}`, short: '→ Checker: check policy', msg: tu('d2', 'delegate', { agent: 'checker', task: tK }) });
      await r.all([
        send('coord', 'reader', { role: 'orch', card: { head: tx('k_task'), lines: wrap(tR, 26) }, dur: 1200 }),
        send('coord', 'checker', { role: 'orch', card: { head: tx('k_task'), lines: wrap(tK, 26) }, dur: 1200 }),
      ]);
      AG.reader.reset({ task: tR, tools: coTools('reader', p), status: 'working' });
      AG.checker.reset({ task: tK, tools: coTools('checker', p), status: 'working' });
      await coAdd(r, 'reader', { role: 'task', text: tR, msg: { role: 'user', content: tR } });
      await coAdd(r, 'checker', { role: 'task', text: tK, msg: { role: 'user', content: tK } });
      AG.coord.status('waiting'); await hold(r, 1000);
      // 3. Reader reads its file.
      await step2('co.3');
      await look(r, 'reader', ['frep'], 'l_co_read'); await AG.reader.call(r);
      await coAdd(r, 'reader', { role: 'assistant', text: 'read_file("report.txt")', tag: 'tool call', msg: tu('r1', 'read_file', { path: 'report.txt' }) });
      coRead('reader', 'report.txt', p);
      await send('reader', 'frep', { role: 'code', card: { lines: ['read_file("report.txt")'] }, dur: 900 });
      for (let i = 0; i < 3; i++) { frep.hl(i); await r.wait(D(300)); }
      frep.hl(-1);
      await send('frep', 'reader', { role: 'tool', card: { head: tx('k_result'), lines: FILE }, dur: 1000 });
      await coAdd(r, 'reader', { role: 'tool', text: 'Sales: 120 ⏎ Costs: 80 ⏎ Profit: 40', short: 'Costs: 80 …', fact: true, msg: tr('r1', FILE_TEXT_CO()) });
      AG.reader.local(tx('loc_reader'));
      await hold(r, 1000);
      // 4. Checker reads its file.
      await step2('co.4');
      await look(r, 'checker', ['fpol'], 'l_co_pol'); await AG.checker.call(r);
      await coAdd(r, 'checker', { role: 'assistant', text: 'read_file("policy.txt")', tag: 'tool call', msg: tu('k1', 'read_file', { path: 'policy.txt' }) });
      coRead('checker', 'policy.txt', p);
      await send('checker', 'fpol', { role: 'code', card: { lines: ['read_file("policy.txt")'] }, dur: 900 });
      fpol.hl(0); await r.wait(D(400)); fpol.hl(-1);
      await send('fpol', 'checker', { role: 'tool', card: { head: tx('k_result'), lines: ['Maximum allowed costs: 100'] }, dur: 1000 });
      await coAdd(r, 'checker', { role: 'tool', text: 'Maximum allowed costs: 100', short: 'max costs: 100', lim: true, msg: tr('k1', CO_TASK.files['policy.txt']) });
      AG.checker.local(tx('loc_checker'));
      await hold(r, 1000);
      // 5. The variable: how Costs: 80 travels from Reader to Checker.
      await step2(`co.5${p}`);
      if (p === 'A') {
        await look(r, 'reader', ['coord'], 'l_co_none'); await AG.reader.call(r);
        await coAdd(r, 'reader', { role: 'assistant', text: 'done', short: 'done', msg: { role: 'assistant', content: 'done' } });
        AG.reader.out(tx('co_keep'), 'keep');
        S.setVisible('gap', true); S.setWires(['gapL', 'gapR'], true); await S.ping('gap', 'bad');
        await send('reader', 'coord', { role: 'work', card: { head: tx('k_return'), lines: [tx('co_ack_A')] }, dur: 1100 });
        await coAdd(r, 'coord', { role: 'result', text: `Reader: ${tx('co_ack_A')}`, msg: tr('d1', tx('co_ack_A')) });
        AG.reader.status('done');
      }
      if (p === 'B') {
        await look(r, 'reader', ['coord'], 'l_co_return'); await AG.reader.call(r);
        await coAdd(r, 'reader', { role: 'assistant', text: 'Costs: 80', fact: true, msg: { role: 'assistant', content: 'Costs: 80' } });
        await send('reader', 'coord', { role: 'work', card: { head: tx('k_return'), lines: ['◆ Costs: 80'] }, dur: 1100 });
        await coAdd(r, 'coord', { role: 'result', text: 'Reader: Costs: 80', fact: true, msg: tr('d1', 'Costs: 80') }, 'reader');
        AG.reader.status('done');
        await look(r, 'coord', ['checker'], 'l_co_fwd'); await AG.coord.call(r);
        await coAdd(r, 'coord', { role: 'assistant', text: 'send_message → Checker: "Costs: 80"', short: '→ Checker: Costs: 80', fact: true, msg: tu('d3', 'send_message', { to: 'checker', text: 'Costs: 80' }) });
        await send('coord', 'checker', { role: 'human', card: { head: tx('k_msg'), lines: ['◆ Costs: 80'] }, dur: 1100 });
        await coAdd(r, 'checker', { role: 'message', text: 'Coordinator: Costs: 80', short: 'from Coordinator', fact: true, msg: { role: 'user', content: 'Message from Coordinator: Costs: 80' } }, 'coordinator');
      }
      if (p === 'C') {
        await look(r, 'reader', ['checker'], 'l_co_direct'); await AG.reader.call(r);
        await coAdd(r, 'reader', { role: 'assistant', text: 'send_message(to: Checker, "Costs: 80")', short: 'send_message → Checker', fact: true, msg: tu('r2', 'send_message', { to: 'checker', text: 'Costs: 80' }) });
        await send('reader', 'checker', { role: 'human', card: { head: tx('k_msg'), lines: ['◆ Costs: 80'] }, dur: 1200 });
        await coAdd(r, 'checker', { role: 'message', text: 'Reader: Costs: 80', short: 'from Reader', fact: true, msg: { role: 'user', content: 'Message from Reader: Costs: 80' } }, 'reader');
        await coAdd(r, 'reader', { role: 'tool', text: 'delivered', msg: tr('r2', 'delivered') });
        await send('reader', 'coord', { role: 'work', card: { head: tx('k_return'), lines: [tx('co_ack_C')] }, dur: 1000 });
        await coAdd(r, 'coord', { role: 'result', text: `Reader: ${tx('co_ack_C')}`, msg: tr('d1', tx('co_ack_C')) });
        AG.reader.status('done');
      }
      if (p === 'D') {
        await look(r, 'shared', ['reader'], 'l_co_write'); await AG.reader.call(r);
        await coAdd(r, 'reader', { role: 'assistant', text: 'write_file("findings.json", {"costs": 80})', short: 'write findings.json', fact: true, msg: tu('r2', 'write_file', { path: 'findings.json', content: '{"costs": 80}' }) });
        await send('reader', 'shared', { role: 'state', card: { head: tx('k_write'), lines: ['◆ {"costs": 80}'] }, dur: 1100 });
        shared.set({ costs: 80 }); coLog.shared.push({ step: coStepN, value: 80 });
        await coAdd(r, 'reader', { role: 'tool', text: 'written', msg: tr('r2', 'written') });
        await send('reader', 'coord', { role: 'work', card: { head: tx('k_return'), lines: [tx('co_ack_D')] }, dur: 1000 });
        await coAdd(r, 'coord', { role: 'result', text: `Reader: ${tx('co_ack_D')}`, msg: tr('d1', tx('co_ack_D')) });
        AG.reader.status('done'); await hold(r, 1000);
        await step2('co.6D');
        await look(r, 'checker', ['shared'], 'l_co_readsh'); await AG.checker.call(r);
        await coAdd(r, 'checker', { role: 'assistant', text: 'read_file("findings.json")', tag: 'tool call', msg: tu('k2', 'read_file', { path: 'findings.json' }) });
        coRead('checker', 'findings.json', p);
        await send('checker', 'shared', { role: 'state', card: { lines: ['read_file("findings.json")'] }, dur: 700 });
        await send('shared', 'checker', { role: 'state', card: { head: tx('k_read'), lines: ['◆ {"costs": 80}'] }, dur: 1000 });
        await coAdd(r, 'checker', { role: 'tool', text: '{"costs": 80}', fact: true, msg: tr('k2', '{"costs": 80}') }, 'shared');
      }
      await hold(r, 1100);
      // Compare: only with both facts in its own context.
      await step2('co.cmp');
      await look(r, 'checker', [], 'l_co_cmp'); await AG.checker.call(r);
      const ok = coHas('checker', 'costs') && coHas('checker', 'limit');
      if (ok) {
        await coAdd(r, 'checker', { role: 'assistant', text: '80 ≤ 100 → compliant', fact: true, lim: true, msg: { role: 'assistant', content: '80 ≤ 100, so the costs comply. Verdict: Compliant.' } });
        AG.checker.out(tx('co_cmp_ok'), 'cmp-ok');
      } else {
        await coAdd(r, 'checker', { role: 'assistant', text: 'cannot decide: costs unknown', lim: true, msg: { role: 'assistant', content: tx('co_verdict_no') } });
        AG.checker.out(tx('co_cmp_no'), 'cmp-no');
      }
      await hold(r, 1500);
      // The verdict carries no numbers.
      await step2('co.ret');
      const verdict = tx(ok ? 'co_verdict_ok' : 'co_verdict_no');
      await look(r, 'coord', ['checker'], 'l_co_verdict');
      await send('checker', 'coord', { role: 'work', card: { head: tx('k_return'), lines: wrap(verdict, 26) }, dur: 1100 });
      await coAdd(r, 'coord', { role: 'result', text: `Checker: ${verdict}`, msg: tr('d2', verdict) });
      AG.checker.status(ok ? 'done' : 'incomplete'); coLog.verdict = verdict; await hold(r, 1000);
      // Answer.
      await step2('co.fin');
      const answer = tx(ok ? 'co_answer_ok' : 'co_answer_no');
      await look(r, 'user', ['coord'], 'l_co_answer'); await AG.coord.call(r);
      AG.coord.out(answer, ok ? 'cmp-ok' : 'cmp-no');
      await send('coord', 'user', { role: 'orch', card: { head: tx('k_answer'), lines: wrap(answer, 26) }, dur: 1100 });
      await user.type(r, '', answer, 'ans');
      AG.coord.status('done'); coLog.answer = answer; coResult();
      await hold(r, 1500); S.focus(null); S.label(null);
    }
    /** A still picture is the same script run instantly, so it always agrees with the animation. */
    const INSTANT_R = { tween: (ms, fn) => { if (fn) fn(1, 1); return Promise.resolve(); }, wait: () => Promise.resolve(), step: async () => {}, all: (l) => Promise.all(l), stepping: false, setCount() {}, count() {} };
    // Instant runs are queued: a new still picture or a real run starts only after the previous one finished.
    let coStillP = Promise.resolve();
    function coStill(p) {
      coStillP = coStillP.then(() => {
        coStart(p); S.instant = true;
        return coRun(INSTANT_R, p).catch((e) => console.error(e));
      }).then(() => { S.instant = false; S.focus(null); S.label(null); S.cool(); });
    }

    const SCN = {
      anatomy: {
        steps: 7,
        still() { full(); },
        async run(r) {
          await beat(r, 'anatomy.1'); await look(r, 'agent', ['llm', 'runtime'], 'l_agent'); await hold(r, 2200);
          await beat(r, 'anatomy.2'); await look(r, 'llm', ['loop'], 'l_llm'); llm.busy(true); await hold(r, 1400); llm.busy(false);
          await send('ctxa', 'llm', { role: 'orch', dur: 700 }); await send('llm', 'loop', { role: 'orch', dur: 1300 });
          loop.inlet(true); loop.set('decide'); await S.ping('loop', 'orch'); await hold(r, 1200); loop.reset(); loop.inlet(false); S.cool();
          await beat(r, 'anatomy.3'); await look(r, 'runtime', ['loop', 'tools', 'sysp', 'ctxa', 'hist'], 'l_runtime');
          // "call LLM" has no shortcut to "tool call?": the turn goes through the model and its response comes back.
          for (const k of ['build', 'call']) { await loop.go(r, k); await r.wait(D(200)); }
          await send('ctxa', 'llm', { role: 'orch', dur: 500 }); await send('llm', 'loop', { role: 'orch', dur: 1000 }); loop.set('decide'); await r.wait(D(200)); S.cool();
          for (const k of ['run', 'record', 'build']) { await loop.go(r, k); await r.wait(D(200)); }
          await hold(r, 1000); loop.reset();
          await beat(r, 'anatomy.4'); await look(r, 'hist', ['loop'], 'l_hist2'); hist.flash(true);
          await send('loop', 'hist', { role: 'orch', dur: 1100 }); await hold(r, 1600); hist.flash(false);
          await beat(r, 'anatomy.5'); await look(r, 'ctxa', ['sysp', 'instr', 'tools', 'hist', 'llm'], 'l_ctx2');
          await r.all([send('sysp', 'ctxa', { role: 'code', dur: 900 }), send('instr', 'ctxa', { role: 'state', dur: 1300 }),
            send('tools', 'ctxa', { role: 'tool', dur: 1100 }), send('hist', 'ctxa', { role: 'human', dur: 800 })]);
          await send('ctxa', 'llm', { role: 'orch', dur: 900 });
          await hold(r, 2000);
          await beat(r, 'anatomy.6'); await look(r, 'tools', ['env', 'loop'], 'l_tools'); await hold(r, 2200);
          await beat(r, 'anatomy.7'); await look(r, 'instr', ['env', 'storage'], 'l_md'); await hold(r, 2200);
          S.focus(null); S.label(null);
        },
      },
      execution: {
        steps: 11,
        still() { user.reset(TERM0); hist.reset([]); ctxa.reset(); llm.setIn([], null); llm.setOut([]); loop.reset(); },
        async run(r) {
          /** The runtime copies each part from its source; the originals stay where they are. */
          const assemble = async (n) => {
            env.all(false);
            await look(r, 'loop', ['ctxa'], n === 1 ? 'l_build' : 'l_build2'); await loop.go(r, 'build');
            if (n === 2) await ctxa.clear(r);
            ctxa.reset({ call: n, status: 'building' });
            await hold(r, 500);
            await look(r, 'sysp', ['ctxa'], 'l_copy_sys');
            await send('sysp', 'ctxa', { role: 'code', card: { head: tx('ca_sys'), lines: [tx('sysp_sub')] }, dur: 1000 });
            await ctxa.add(r, 'sys'); await hold(r, 500);
            await look(r, 'instr', ['ctxa'], 'l_copy_md');
            await send('instr', 'ctxa', { role: 'state', card: { head: 'CLAUDE.md', lines: [tx('ca_md')] }, dur: 1600 });
            await ctxa.add(r, 'md'); await hold(r, 500);
            await look(r, 'tools', ['ctxa'], 'l_copy_tools'); tools.offer(true);
            await send('tools', 'ctxa', { role: 'tool', card: { head: tx('ca_tools'), lines: CA_TOOLS.map((x) => x[0]) }, dur: 1400 });
            tools.offer(false);
            await ctxa.add(r, 'tools'); await hold(r, 500);
            await look(r, 'hist', ['ctxa'], 'l_copy_msgs');
            await ctxa.add(r, 'msgs', n === 2 ? 1 : null);
            const ms = msgsOf(n);
            for (let i = 0; i < ms.length; i++) {
              MSGY.i = i;
              hist.flash(true, (x, j) => j === i); ctxa.slot(ms[i]);
              await hold(r, 400);
              await send('hist', 'ctxa', { role: ROW_ROLE[ms[i].role], card: { lines: [clip(`${tx(`r_${ms[i].role}`)}: ${ms[i].text}`, 30)] }, dur: 1100 });
              await ctxa.fill(r);
              await hold(r, 500);
            }
            hist.flash(false); ctxa.unflash();
            ctxa.status('done'); ctxa.setReq(wideReq(n));
            await look(r, 'ctxa', [], n === 1 ? 'l_ctx_done' : 'l_ctx_done2');
            await hold(r, 2000);
          };
          /** The assembled context travels into the model's input tray. */
          const invoke = async (n) => {
            await look(r, 'llm', ['ctxa', 'loop'], n === 1 ? 'l_call' : 'l_call2'); await loop.go(r, 'call');
            llm.note(null); ctxa.status('sent'); llm.flow('in');
            await send('ctxa', 'llm', { role: 'orch', card: { head: `${tx('tag_ctxa')} · ${tx('call_n', { n })}`, lines: [`${tx('ca_sys')} · CLAUDE.md · ${tx('ca_tools')}`, tx('k_msgs', { n: msgsOf(n).length })] }, dur: 1500 });
            llm.setIn(inOf(n), n); llm.setRequest(wideReq(n), null);
            llm.busy(true); await r.wait(D(1400)); llm.busy(false);
            await hold(r, 1000);
          };
          /**
           * The response returns to the runtime, never straight into the history: A the model generates,
           * B the response travels the whole return path to the loop's "tool call?" decision, C the loop processes it,
           * D the loop appends it (once).
           * Both trays stay full until then.
           */
          const respond = async (n) => {
            const card = n === 1 ? { head: tx('k_call'), lines: ['read_file(', '  path="report.txt")'], dashed: true } : { head: tx('k_answer'), lines: wrap(tx('a_text'), 22) };
            await look(r, 'llm', [], n === 1 ? 'l_req' : 'l_answer');
            llm.busy(true); llm.setOut(n === 1 ? OUT1 : OUT2, n === 1 ? 'call' : 'text'); llm.setRequest(wideReq(n), wideRes(n));
            await r.wait(D(900)); llm.busy(false);
            await hold(r, 600);
            await look(r, 'loop', ['llm', 'rx'], 'l_resp_ret'); llm.flow('out');
            await send('llm', 'loop', { role: 'orch', card, dur: 2200 }); loop.inlet(true);
            loop.set('decide'); await S.ping('loop', 'orch');
            await hold(r, 700);
            S.cool(); llm.flow(null); loop.inlet(false);
            await look(r, 'loop', ['llm'], 'l_processing');
            await hold(r, 1100);
            await look(r, 'hist', ['loop'], 'l_append_asst');
            await send('loop', 'hist', { role: 'orch', card, dur: 1400 });
            await hist.add(r, n === 1 ? ROWS.call : ROWS.answer);
            await hold(r, 1600);
          };
          /** Only after the response is recorded: the model's trays empty, nothing is kept. */
          const forget = async () => {
            await look(r, 'llm', [], 'l_cleared');
            llm.setIn([], null); llm.setOut([]); llm.setRequest(null, null); llm.note(tx('llm_none'));
            await hold(r, 1500);
          };
          // 1. The question, appended to the history by the runtime.
          await beat(r, 'execution.1');
          await look(r, 'user', [], 'l_ask');
          await user.type(r, '> ', tx('q_text'));
          await look(r, 'loop', ['user'], 'l_recv'); await loop.go(r, 'recv');
          await send('user', 'loop', { role: 'human', card: { head: tx('k_request'), lines: wrap(tx('q_text'), 22) }, dur: 1300 });
          await look(r, 'hist', ['loop'], 'l_rt_append_q');
          await send('loop', 'hist', { role: 'human', card: { lines: [clip(`user: ${tx('q_text')}`, 30)] }, dur: 1500 });
          await hist.add(r, ROWS.user);
          await hold(r, 1000);
          // 2–4. First call: assemble, invoke, record the response.
          await beat(r, 'execution.2'); await assemble(1);
          await beat(r, 'execution.3'); await invoke(1);
          await beat(r, 'execution.4'); await respond(1);
          // 5. The model forgets; the runtime executes the tool call.
          await beat(r, 'execution.5'); await forget();
          await look(r, 'loop', ['hist'], 'l_decide_yes'); await loop.go(r, 'decide'); S.badge('loop', tx('yes'), 'orch');
          await hold(r, 900); S.badge('loop', null);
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
          // 7. The result goes back to the runtime, which appends it to the history.
          await beat(r, 'execution.7');
          await look(r, 'tools', ['env'], 'l_read');
          await send('env', 'tools', { role: 'tool', card: { head: tx('k_result'), lines: FILE }, dur: 1300 });
          tools.set('read', 'done');
          await look(r, 'hist', ['tools', 'loop'], 'l_append');
          await send('tools', 'loop', { role: 'tool', dur: 600 }); await loop.go(r, 'record');
          await send('loop', 'hist', { role: 'tool', card: { head: tx('k_result'), lines: FILE }, dur: 1400 });
          await hist.add(r, ROWS.result);
          await hold(r, 1500);
          // 8–10. Second call: a new, larger context.
          await beat(r, 'execution.8'); await assemble(2);
          await beat(r, 'execution.9'); await invoke(2);
          await beat(r, 'execution.10'); await respond(2);
          // 11. Delivered.
          await beat(r, 'execution.11'); await forget();
          await look(r, 'loop', ['hist'], 'l_decide_no'); await loop.go(r, 'decide'); S.badge('loop', tx('no'), 'orch');
          await hold(r, 900); S.badge('loop', null);
          await look(r, 'user', ['loop'], 'l_return'); await loop.go(r, 'deliver');
          await send('loop', 'user', { role: 'orch', card: { head: tx('k_answer'), lines: wrap(tx('a_text'), 22) }, dur: 1300 });
          await user.type(r, '', tx('a_text'), 'ans');
          await hold(r, 1500); S.focus(null); S.label(null);
        },
      },
      // Context: six deterministic scenarios around one follow-up question; ctxSc picks which.
      context: {
        get steps() { return CX_CFG[ctxSc].tools !== 'none' ? 10 : 5; },
        still() { cxFinal(ctxSc); },
        clear() { cxStart(ctxSc); },
        run(r) { return cxRun(r, ctxSc); },
      },
      coordination: {
        get steps() { return coSc === 'D' ? 9 : 8; },
        still() { coStill(coSc); },
        clear() {},
        async run(r) { await coStillP; coStart(coSc); return coRun(r, coSc); },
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
      window.removeEventListener('scroll', onView); window.removeEventListener('resize', onView); MSGY.onChange = null; BUS.fn = null;
      document.removeEventListener('fullscreenchange', onFs); document.body.classList.remove('m2-fullscreen');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    });
    return page;
  };
})();
