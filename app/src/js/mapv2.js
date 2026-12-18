/* Home page: the Execution visualization — one request followed through an AI agent, step by step. Route #/. */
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
  const ROLES = ['orch', 'work', 'eval', 'human', 'state', 'code', 'tool', 'bad', 'ok'];

  /* ------------------------------------------------------------------ */
  /* Scene: components, wires, payloads                                  */
  /* ------------------------------------------------------------------ */
  // Every connection shows its direction, also when paused. These two end in an inlet arrow drawn inside the
  // component instead (model input, loop decision), so they carry no head of their own.
  const NOHEAD = new Set(['in3', 'out3']);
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
      this.c = new Map(); this.w = new Map();
    }
    add(def) {
      const el = s('g', { class: `m2-c role-${def.role || 'state'}${def.frame ? ' m2-frame' : ''}` });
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
      const el = s('path', { class: `m2-w m2-w-${kind || 'data'}` });
      this.lWires.appendChild(el);
      const mark = NOHEAD.has(id) ? null : 'url(#m2-ar-mute)';
      if (mark) el.setAttribute('marker-end', mark);
      this.w.set(id, { id, from, to, kind, via, el, mark, a: from.split('.')[0], b: to.split('.')[0] });
    }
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
    routeAll() { this.w.forEach((w) => this.route(w)); }
    /** Place every component. All layouts are set first, then drawn: a redraw that re-routes a wire finds both of its ends placed. */
    layout(LAY) {
      const targets = [...this.c.values()].map((c) => [c, this.norm(c, LAY[c.id])]);
      targets.forEach(([c, L]) => { c.lay = Object.assign({}, L); });
      targets.forEach(([c, L]) => this.place(c, L));
      this.routeAll();
    }
    findWire(a, b) {
      for (const w of this.w.values()) if (w.a === a && w.b === b) return { w, rev: false };
      for (const w of this.w.values()) if (w.a === b && w.b === a) return { w, rev: true };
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
      const f = this.findWire(a, b);
      let path, temp = null, rev = false;
      if (f) { path = f.w.el; rev = f.rev; this.heat(f.w, o.role || 'state', rev); }
      else {
        const p = this.center(a), q = this.center(b);
        temp = s('path', { d: `M${p.x},${p.y} L${q.x},${q.y}`, fill: 'none' });
        this.lFx.appendChild(temp); path = temp;
      }
      const len = path.getTotalLength();
      const g = o.card ? this.card(Object.assign({ role: o.role }, o.card))
        : s('g', { class: `role-${o.role || 'state'}` }, s('circle', { class: 'm2-dot', r: 5 }));
      this.lFx.appendChild(g);
      const at = (q) => path.getPointAtLength((rev ? 1 - q : q) * len);
      const ms = (o.dur || 900) * SP();
      return this.clock.tween(ms, (e) => { const pt = at(e); g.setAttribute('transform', `translate(${pt.x},${pt.y})`); })
        .then(() => { if (temp) temp.remove(); g.remove(); },
          (err) => { g.remove(); if (temp) temp.remove(); throw err; });
    }
    heat(w, role, rev) {
      w.el.classList.add('hot');
      w.el.setAttribute('class', w.el.getAttribute('class').replace(/\brole-\w+/g, '').trim() + ` role-${role}`);
      w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
      if (!NOHEAD.has(w.id)) w.el.setAttribute(rev ? 'marker-start' : 'marker-end', `url(#m2-ar-${role})`);
    }
    /** Start of a step: hot wires cool down. */
    cool() {
      this.w.forEach((w) => {
        w.el.classList.remove('hot'); w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
        if (w.mark) w.el.setAttribute('marker-end', w.mark);
      });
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

  /** A group frame; its heading starts at tagX, clear of the user wires in the left margin. */
  function frameComp(id, role, label, tagX, dashed) {
    return {
      id, role, frame: true, size: [100, 100],
      render(g) {
        const r = s('rect', { class: `m2-frame-r${dashed ? ' dashed' : ''}`, x: 0, y: 0, rx: 18 });
        g.append(r, tag(tagX, 20, label));
        return { resize(w, h) { r.setAttribute('width', Math.max(0, w)); r.setAttribute('height', Math.max(0, h)); } };
      },
    };
  }

  /** The user's terminal above the agent: person on the left, a shallow terminal. */
  const USER = {
    id: 'user', role: 'human', size: [196, 214], resizable: true,
    // The request leaves on the left, the answer comes back left of it (both run down the margin).
    ports: { bCx: (W, H) => [142, H, 'b'], bAns2: (W, H) => [75, H, 'b'] },
    render(g, w0, h0) {
      let W = w0, H = h0, lines = [];
      /** Person and name, a divider, then the session — "$ agent" prompt, the question, the answer below. */
      function draw() {
        g.innerHTML = '';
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
    // The context arrives exactly at the top of the input tray; the response leaves the output tray.
    ports: { iT4: () => [197, 0, 't'], oT4: () => [612, 0, 't'] },
    render(g, w0, h0) {
      let W = w0, H = h0, lastIn = [], lastOut = [], req = null, res = null, outKind = null, callN = null, isBusy = false;
      // TOP: room for the "Model · inference" heading; GAP: room between the trays for the chip and its arrows.
      let ti, to, core, call, note = null, inl = null, outl = null, hotFlow = null;
      const TOP = 34, GAP = 168;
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
        // Empty trays after a call: the model keeps nothing.
        if (note && !(list && list.length)) { t2.lines.appendChild(T_(t2.w / 2, (H - TOP - 12) / 2 + 4, note, 'm2-tray-none')); return; }
        const all = list || [], max = 6;
        const shown = all.length > max ? all.slice(0, max - 1) : all;
        shown.forEach((l, i) => t2.lines.appendChild(T_(10, 38 + i * 16, clip(l.text || l, t2.chars), `m2-tray-t${l.cls ? ` ${l.cls}` : ''}`)));
        if (all.length > max) t2.lines.appendChild(T_(10, 38 + (max - 1) * 16, tx('more_n', { n: all.length - max + 1 }), 'm2-tray-t more'));
      };
      function draw() {
        g.innerHTML = ''; inl = null; outl = null;
        g.append(box(W, H, 'm2-llm', 16), tag(25, 21, tx('tag_model')));
        const cy = (TOP + H - 12) / 2;
        const trW = (W - GAP) / 2;
        ti = tray(10, trW, tx('tag_llm_in')); to = tray(W - 10 - trW, trW, tx('tag_llm_out'));
        core = s('g', { class: 'm2-core', transform: `translate(${W / 2},${cy})` });
        const pins = s('g', { class: 'm2-pins' });
        for (let i = -3; i <= 3; i++) pins.append(s('line', { x1: i * 9, y1: -52, x2: i * 9, y2: -44 }), s('line', { x1: i * 9, y1: 44, x2: i * 9, y2: 52 }));
        core.append(pins, s('rect', { class: 'm2-core-r', x: -50, y: -44, width: 100, height: 88, rx: 10 }),
          T_(0, -6, 'LLM', 'm2-core-t'), T_(0, 18, tx('core_note'), 'm2-core-n'));
        call = T_(W / 2, H - 2, '', 'm2-callno');
        // Direction arrows: input → core → output.
        const arrL = (x, len) => s('path', { class: 'm2-flow', d: `M${x},${cy} l${len},0 m-5,-5 l5,5 l-5,5` });
        const len = (GAP - 100) / 2 - 16;
        g.append(core, arrL(10 + trW + 7, len), arrL(W / 2 + 50 + 7, len), call);
        // Inlets through the group border: the context ends at the input tray, the response leaves the output tray.
        inl = s('path', { class: 'm2-inlet', d: `M197,0 V${TOP - 2}`, 'marker-end': 'url(#m2-ar-mute)' });
        outl = s('path', { class: 'm2-inlet', d: `M612,${TOP} V2` });
        g.append(inl, outl);
        api.flow(hotFlow);
        api.setIn(lastIn, callN); api.setOut(lastOut, outKind); api.busy(isBusy);
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        setIn(list, n) { notify(); lastIn = list || []; callN = n; fill(ti, list); ti.tg.classList.toggle('full', !!(list && list.length)); call.textContent = n ? tx('call_n', { n }) : ''; },
        /** Colour the inlet ('in') or outlet ('out') stub while data passes through it; null: both plain. */
        flow(which) {
          hotFlow = which;
          inl.classList.toggle('hot', which === 'in'); outl.classList.toggle('hot', which === 'out');
          inl.setAttribute('marker-end', which === 'in' ? 'url(#m2-ar-orch)' : 'url(#m2-ar-mute)');
        },
        /** Text shown in empty trays: nothing is retained between calls. */
        note(text) { note = text || null; fill(ti, lastIn); fill(to, lastOut); },
        setOut(list, kind) { notify(); lastOut = list || []; outKind = kind; fill(to, list); to.tg.classList.toggle('full', !!(list && list.length)); to.tg.classList.toggle('dashed', kind === 'call'); },
        /** Everything in both trays, untruncated (shown in the explanation card). */
        get full() { return { in: lastIn.map((l) => l.text || l), out: lastOut.map((l) => l.text || l), req, res }; },
        /** The complete simulated request and response (shown in the explanation card). */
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
    ports: { lMd: () => [0, AL.md - LAY.instr.y, 'l'] }, // meets the CLAUDE.md lane
    render(g, w0, h0) {
      let W = w0, H = h0;
      const text = tx('md_text');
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
      return { resize(w, h) { W = w; H = h; draw(); } };
    },
  };
  const ROW_ROLE = { user: 'human', assistant: 'orch', tool: 'tool' };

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

  /** Message history kept by the runtime: rows wrap so the whole text stays readable. */
  const HIST = {
    id: 'hist', role: 'state', size: [466, 232], resizable: true,
    // Appended to from the loop (top), copied into the context (left), backed up to storage (right).
    ports: { tRec5: () => [190, 0, 't'], lMsg: () => [0, MSGY.hist[MSGY.i] != null ? MSGY.hist[MSGY.i] : CA_MSG_Y, 'l'], rS3: (W) => [W, 202, 'r'] },
    render(g, w0, h0) {
      let W = w0, H = h0, data = [], open = false;
      const title = tx('tag_hist2');
      const bg = box(W, H, 'm2-hist', 12);
      const ttl = tag(12, 21, title);
      const btn = expandBtn(() => toggle());
      const rowsG = s('g');
      g.append(bg, ttl, btn.g, rowsG);
      const HPAD = 14;
      function draw() {
        rowsG.innerHTML = '';
        let y = 44;
        const cy = [];
        data.forEach((r) => {
          const rh = waRowH(r, W - 20, open, HPAD);
          r.el = waRow(rowsG, r, W - 20, open, HPAD);
          r.el.setAttribute('transform', `translate(10,${y})`);
          r.el.classList.toggle('flash', !!r.flash);
          cy.push(y + rh / 2);
          y += rh + 16;
        });
        bg.setAttribute('width', W);
        bg.setAttribute('height', open ? Math.max(H, y + 6) : H);
        ttl.textContent = clip(title, Math.floor((W - BTN_W - 30) / (11 * 0.68)));
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 8},5)`);
        btn.set(open);
        g.classList.toggle('open', open);
        MSGY.hist = cy; if (MSGY.onChange) MSGY.onChange();
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        reset(list) { data = (list || []).map((x) => Object.assign({}, x)); draw(); },
        relayout() { draw(); if (open) g.parentNode.appendChild(g); },
        /** Back to one line per message. */
        collapse() { if (open) { open = false; draw(); } },
        async add(r, row) {
          data.push(Object.assign({}, row)); draw();
          const el = data[data.length - 1].el;
          el.style.opacity = 0;
          await r.tween(320 * SP(), (e) => { el.style.opacity = e; });
          el.style.opacity = '';
        },
        flash(on, fn) { data.forEach((x, i) => { x.flash = !!on && (!fn || fn(x, i)); }); draw(); },
      };
      const toggle = () => { open = !open; api.relayout(); };
      draw();
      return api;
    },
  };

  // Wrapped rows: role pill width, line height, average glyph width of the row text.
  const CXR = { pillW: 78, lh: 17, cw: 7.55 };
  /* Message rows: padding is a parameter; explicit lines (a tool result) stay one value per line. */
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
  // Components report state changes here; a pinned inspector re-reads its data.
  const BUS = { fn: null };
  const notify = () => { if (BUS.fn) BUS.fn(); };
  // Where each message row sits right now (local y of its centre), so the copy wire links the actual rows.
  const MSGY = { hist: [], ctx: [], i: 0, onChange: null };

  /* ---------- The context assembled for one model call ---------- */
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
        const rt = LAY.runtime, me = LAY.sysp, bx = rt.x + rt.w - me.x, by = me.y - 24 - me.y;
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
   * Context · model input: four visibly different parts, filled one by one.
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

  /** Function cards; they stretch to the width and spread over the height. */
  const toolsGeo = (H) => { const step = (H - 32) / 3, ch = H >= 300 ? Math.min(66, step - 18) : Math.min(39, step - 5); return { step, ch }; };
  const TOOLS = {
    id: 'tools', role: 'tool', size: [250, 164], resizable: true,
    ports: { exA: () => [0, 62, 'l'], resA: () => [0, 84, 'l'], readR2: (W) => [W, 75, 'r'], bDef: (W, H) => [267, H, 'b'] },
    render(g, w0, h0) {
      let W = w0, H = h0, offered = false;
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
        Object.keys(cards).forEach((k) => {
          const c = cards[k], state = st8[k];
          ['offered', 'running', 'done', 'reading'].forEach((x) => c.cg.classList.toggle(x, x === state || (x === 'offered' && offered && !state)));
          c.st.textContent = state ? tx(`s_${state}`) : '';
          c.prog.setAttribute('width', state === 'done' ? W - 16 : (W - 16) * pr[k]);
        });
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        set(k, state) { st8[k] = state; pr[k] = 0; paint(); },
        prog(k, p) { pr[k] = p; paint(); },
        offer(on) { offered = !!on; paint(); },
        reset() { Object.keys(st8).forEach((k) => { st8[k] = null; pr[k] = 0; }); offered = false; paint(); },
      };
      draw();
      return api;
    },
  };

  const FILE = ['Sales: 120', 'Costs: 80', 'Profit: 40'];
  const ENV = {
    id: 'env', role: 'tool', size: [274, 280], resizable: true,
    ports: { fileA: () => [0, 75, 'l'] },
    render(g, w, h0) {
      let lines = [];
      const state = { hl: -1, all: false };
      const api = {
        resize(w2, h2) { w = w2; h0 = h2; draw(); },
        hl(i) { state.hl = i; lines.forEach((l, j) => l.classList.toggle('on', j === i)); },
        all(on) { state.all = !!on; lines.forEach((l) => l.classList.toggle('read', !!on)); },
        reset() { api.hl(-1); api.all(false); },
      };
      function draw() {
      g.innerHTML = '';
      g.append(box(w, h0, 'm2-box', 12), tag(12, 20, tx('tag_env')));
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
      // Other resources, one per row.
      g.append(f, T_(16, 184, `▤ ${tx('env_src')}`, 'm2-res'), T_(16, 212, `$ ${tx('env_shell')}`, 'm2-res'), T_(16, 240, `◍ ${tx('env_api')}`, 'm2-res'));
      api.hl(state.hl); api.all(state.all);
      }
      draw();
      return api;
    },
  };

  const STORAGE = {
    id: 'storage', role: 'state', size: [274, 164],
    ports: { lC: [0, 82, 'l'] },
    render(g, w, h) {
      g.append(box(w, h, 'm2-box', 12), tag(12, 20, tx('tag_storage')));
      const cx = 46, top = 44, ch = 90, rx = 28, ry = 9;
      g.append(s('path', { class: 'm2-cyl', d: `M${cx - rx},${top} V${top + ch} A${rx},${ry} 0 0 0 ${cx + rx},${top + ch} V${top} A${rx},${ry} 0 0 0 ${cx - rx},${top}` }),
        s('ellipse', { class: 'm2-cyl-top', cx, cy: top, rx, ry }),
        s('path', { class: 'm2-cyl-ln', d: `M${cx - rx},${top + 30} A${rx},${ry} 0 0 0 ${cx + rx},${top + 30} M${cx - rx},${top + 60} A${rx},${ry} 0 0 0 ${cx + rx},${top + 60}` }));
      [tx('sto_1'), tx('sto_2'), tx('sto_3')].forEach((text, i) => g.appendChild(s('g', { class: 'm2-sto', transform: `translate(90,${62 + i * 26})` }, T_(0, 0, clip(text, 22), 'm2-res'))));
      return {};
    },
  };

  /** Station boxes [x, y, w] and their height: the main path down the left, record and run on the right. */
  function loopGeo(W, H) {
    const top = 50, sh = 28, step = (H - top - 18 - sh) / 4, mw = 124, rw = 118, rx = W - 18 - rw;
    const row = (i) => top + i * step;
    return { sh, P: { recv: [18, row(0), mw], build: [18, row(1), mw], call: [18, row(2), mw], decide: [18, row(3), mw], deliver: [18, row(4), mw], record: [rx, row(1), rw], run: [rx, row(3), rw] } };
  }
  const loopMid = (G, k) => G.P[k][1] + G.sh / 2;
  const LOOP = {
    id: 'loop', role: 'code', size: [240, 172], resizable: true,
    ports: {
      recv: (W, H) => [0, loopMid(loopGeo(W, H), 'recv'), 'l'], deliver: (W, H) => [0, loopMid(loopGeo(W, H), 'deliver'), 'l'],
      exec: (W, H) => [W, loopMid(loopGeo(W, H), 'run'), 'r'], recR: (W, H) => [W, loopMid(loopGeo(W, H), 'record'), 'r'],
      bRec3: (W, H) => { const P = loopGeo(W, H).P.record; return [P[0] + P[2] / 2, H, 'b']; },
      // the model response comes back into the left side of the "tool call?" decision
      decL: (W, H) => [0, loopMid(loopGeo(W, H), 'decide'), 'l'],
    },
    render(g, w0, h0) {
      let W = w0, H = h0, at = null, els = {}, tok, shown = false, P = {}, SH = 28, inlet = null, inHot = false;
      const mid = (k) => { const [x, y, ww] = P[k]; return [x + ww / 2, y + SH / 2]; };
      const pos = (k) => { const [, y] = mid(k); return [P[k][0] - 6, y]; };
      function draw() {
        g.innerHTML = '';
        const G = loopGeo(W, H);
        P = G.P; SH = G.sh;
        g.append(box(W, H, 'm2-box', 12), tag(12, 20, tx('tag_loop')));
        const ar = (d, cls) => s('path', { class: cls, d });
        const [bx, by] = mid('build'), [cx2, cy2] = mid('call'), [dx, dy] = mid('decide'), [rx, ry] = mid('run'), [qx, qy] = mid('record'), ey = mid('deliver')[1], [ax, ay] = mid('recv');
        const h2 = SH / 2;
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
        els = {};
        Object.keys(P).forEach((k) => {
          const [x, y, ww] = P[k];
          const e = s('g', { class: `m2-st m2-st-l${k === 'decide' ? ' dec' : ''}` },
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
        /** The model response arriving at the decision (the end of the return wire, inside the loop). */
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

  /* ------------------------------------------------------------------ */
  /* Layouts                                                             */
  /* ------------------------------------------------------------------ */
  /* Approved reference Anatomy-wide.svg, our components at natural size: user on top; inside the agent,
     Runtime (two rows) above the Model group; resources on the right.
     Agent x 24–733; groups x 40–718; content x 56–706; headings start at x 65, leaving the left margin for the user wires.
     Runtime top row: the agent loop and the tools. Bottom row: Context · model input (left, above the input tray) and
     Message history (right, above the output tray); a band between the rows carries the copies into the context. */
  const AW = (() => {
    const LH = 340, R1 = 253, BAND = 124, PT = R1 + LH + BAND, PH = 610, PB = PT + PH, RB = PB + 44, MT = RB + 45, MB = MT + 210, AB = MB + 25;
    return { LH, R1, BAND, PT, PH, PB, RB, MT, MB, AB };
  })();
  // The canvas, and the room above the diagram where the fullscreen button sits.
  const VW = 1280, VH = AW.AB + 30, VY = 46;
  // Lanes in the band between the rows: the system prompt, the record wire, tool definitions, CLAUDE.md.
  // The record wire leaves the loop downwards, runs right at y rec and drops into the top of the history,
  // bridging the two lanes it crosses. Copies of messages cross the gap between the panels at x gap.
  // The model response runs along the bus under the runtime and up the left margin at x lx.
  const AL = { bus: AW.RB + 22, lx: 64, sys: AW.R1 + AW.LH + 15, defs: AW.R1 + AW.LH + 62, md: AW.R1 + AW.LH + 90, rec: AW.R1 + AW.LH + 31, gap: 455 };
  const LAY = {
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
  };
  // Which components sit inside which (hover shows the whole family). CLAUDE.md sits outside the agent.
  const PARENT = { llm: 'agent', runtime: 'agent', hist: 'runtime', loop: 'runtime', tools: 'runtime', sysp: 'runtime', ctxa: 'runtime', rx: 'runtime' };

  // Where each element is explained in depth: [kind, id, focus].
  const LINKS = {
    agent: [['ch', 'basics'], ['ch', 'patterns', 'agents']],
    user: [['ch', 'human', 'oversight']],
    llm: [['ch', 'basics']],
    runtime: [['ch', 'longrun', 'harnesses'], ['lab', 'harness']],
    loop: [['ch', 'patterns', 'agents'], ['lab', 'patterns']],
    tools: [['ch', 'tools']],
    env: [['ch', 'sandbox']],
    storage: [['ch', 'memory', 'memory']],
    ctxa: [['ch', 'ctxcost'], ['lab', 'context']], hist2: [['ch', 'ctxcost'], ['lab', 'context']], md: [['ch', 'subagents', 'config']], sysp: [['ch', 'longrun', 'harnesses']], rx: [['ch', 'longrun', 'harnesses']],
  };
  // The explanation of these components is told under another name: the message history, the CLAUDE.md file.
  const INFO = { hist: 'hist2', instr: 'md' };
  // Where the local label sits for each component: free space on one of its edges, never over its data.
  const LBL = {
    user: [883, 121, 'r'], loop: [300, AW.R1 - 20, 'l'], tools: [662, AW.R1 - 20, 'c'],
    sysp: [1256, AL.sys - 50, 'r'], ctxa: [262, AW.RB + 22, 'l'], hist: [700, AW.PT - 14, 'l'], rx: [530, AW.RB + 22, 'r'],
    llm: [450, AW.MB + 12, 'c'], env: [1256, AW.R1, 'r'], instr: [1256, AL.sys + 207, 'r'], storage: [1256, AW.PT + 120, 'r'], agent: [883, 144, 'r'], runtime: [858, 193, 'r'],
  };

  /* ------------------------------------------------------------------ */
  /* Page                                                                */
  /* ------------------------------------------------------------------ */
  A.renderHome = function () {
    const V = A.viz;
    const D = (ms) => ms * SP();

    // The viewBox leaves room above the diagram for the fullscreen button.
    const svg = s('svg', { class: 'm2-svg', viewBox: `0 ${-VY} ${VW} ${VH + VY}`, role: 'img', 'aria-label': A.t('home.title') });
    svg.style.aspectRatio = `${VW} / ${VH + VY}`;
    const info = h('div', { class: 'm2-info', hidden: true });
    const fsBtn = h('button', { type: 'button', class: 'm2-fs' });
    const stage = h('div', { class: 'm2-stage' }, svg, info, fsBtn);
    const playerHost = h('div', { class: 'm2-player' });
    // The diagram is taller than the screen: it keeps its size and the page scrolls; the player stays reachable.
    const page = h('div', { class: 'page m2 m2-tall' },
      h('header', { class: 'm2-head' }, h('h1', { class: 'm2-q' }, A.t('home.title')), h('p', { class: 'm2-intro' }, A.t('home.intro'))),
      stage, playerHost);

    // The real scenario is set at the end, once everything it uses exists.
    const player = V.player(playerHost, { observe: stage, autoplay: false, queueSteps: true, steps: 0, run: async () => {} });
    const S = new Scene(svg, player.clock);
    [frameComp('agent', 'orch', tx('tag_agent'), 69, true), frameComp('runtime', 'code', tx('tag_runtime'), 44),
      USER, LLM, INSTR, HIST, LOOP, TOOLS, ENV, STORAGE, SYSP, CTXA, RXPT].forEach((d) => S.add(d));
    [// The user wires run down the left margin; tools return results to "record result".
      ['req2', 'user.bCx', 'loop.recv', 'data', (a, b) => [[a.x, 121], [62, 121], [62, b.y]]],
      ['ans2', 'loop.deliver', 'user.bAns2', 'data', (a, b) => [[37, a.y], [37, 112], [b.x, 112]]],
      ['exec2', 'loop.exec', 'tools.exA', 'exec', (a, b) => [[454, a.y], [454, b.y]]],
      ['res2', 'tools.resA', 'loop.recR', 'data', (a, b) => [[440, a.y], [440, b.y]]],
      ['read2', 'tools.readR2', 'env.fileA', 'exec'],
      // The loop appends to the history over the tools; four sources are copied into the context.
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
      }],
      ['mem3', 'hist.rS3', 'storage.lC', 'store']].forEach(([id, a, b, k, via]) => S.wire(id, a, b, k, via));
    S.layout(LAY);
    const C = (id) => S.c.get(id).api;
    const user = C('user'), llm = C('llm'), hist = C('hist'), loop = C('loop'), tools = C('tools'), env = C('env'), ctxa = C('ctxa');
    // The copy wire follows the rows it links: re-route it whenever a row moves.
    MSGY.onChange = () => S.route(S.w.get('msg3'));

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
        if (w.a === id || w.b === id) { w.el.classList.add('m2-whl'); nb.add(w.a === id ? w.b : w.a); }
      });
      Object.keys(PARENT).forEach((k) => {
        if (PARENT[k] === id) nb.add(k); if (k === id) nb.add(PARENT[k]);
      });
      if (PARENT[PARENT[id]]) nb.add(PARENT[PARENT[id]]);
      nb.forEach((n) => { const c = S.c.get(n); if (c) c.el.classList.add('m2-nb'); });
    }
    /** Everything below the header: it depends on the simulation state and is re-read when that changes. */
    function infoBody(id) {
      const key = infoKey(id);
      const empty = id === 'llm' && !llm.full.req && !llm.full.in.length && !llm.full.out.length;
      return [
        h('p', { class: 'm2-info-text' }, tx(`i_${key}`)),
        id === 'llm' && llm.full.req
          ? h('div', null, h('div', { class: 'm2-info-sub' }, tx('req_h')), h('pre', { class: 'm2-info-pre' }, JSON.stringify(llm.full.req, null, 2)),
            llm.full.res ? h('div', { class: 'm2-info-sub' }, tx('res_h')) : null,
            llm.full.res ? h('pre', { class: 'm2-info-pre' }, JSON.stringify(llm.full.res, null, 2)) : null,
            h('p', { class: 'm2-info-note' }, tx('req_note2')))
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
    const wideCard = (id) => info.classList.toggle('wide', (id === 'llm' && !!llm.full.req) || (id === 'ctxa' && !!ctxa.req));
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
      if (!pinned) return;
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
     * The diagram is taller than the screen: the inspector opens inside the visible part of the diagram
     * (page or fullscreen stage scrolled). It prefers free space beside the selected component and takes that
     * width; only when there is none does it overlay the side and half away from the component.
     */
    function placeInfo() {
      ['top', 'bottom', 'left', 'right', 'maxHeight', 'width'].forEach((k) => { info.style[k] = ''; });
      if (!pinned || info.hidden || getComputedStyle(info).position === 'fixed') return;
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

    const onKey = (e) => {
      const tg = e.target || {};
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName || '') || document.querySelector('.palette-back')) return;
      if (e.key === 'Escape' && pinned) showInfo(null);
      else if (e.key === 'Escape' && isFull) { setFull(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    };
    document.addEventListener('keydown', onKey);

    /* ---- fullscreen: the page itself fills the screen; controls and state stay ---- */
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
    /* The run: still() draws the paused picture, run() animates it         */
    /* ------------------------------------------------------------------ */
    const ROWS = {
      user: { role: 'user', text: tx('q_text') },
      call: { role: 'assistant', text: 'tool_use read_file(path="report.txt")', tag: tx('t_proposed'), tagKind: 'proposed', body: ['{ "type": "tool_use", "name": "read_file",', '  "input": { "path": "report.txt" } }'] },
      result: { role: 'tool', text: 'Sales: 120 ⏎ Costs: 80 ⏎ Profit: 40', lines: FILE, tag: tx('t_executed'), tagKind: 'executed', body: ['{ "type": "tool_result", "content":', '  "Sales: 120\\nCosts: 80\\nProfit: 40" }'] },
      answer: { role: 'assistant', text: tx('a_text') },
    };
    const OUT1 = [{ text: 'tool_use', cls: 'call' }, { text: 'read_file', cls: 'call' }, { text: '{ "path": "report.txt" }', cls: 'call' }];
    const OUT2 = [{ text: 'text', cls: 'ans' }, ...wrap(`"${tx('a_text')}"`, 28).map((x) => ({ text: x, cls: 'ans' }))];
    const TERM0 = ['$ agent'];
    /* What the context holds for each call, and the matching simulated request. */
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

    function clean() {
      S.clearFx();
      S.c.forEach((c, id) => S.badge(id, null));
      FAST = false;
      loop.reset(); loop.inlet(false); tools.reset(); env.reset(); user.reset([]);
      llm.busy(false); llm.setIn([], null); llm.setOut([]); llm.setRequest(null, null); llm.note(null); llm.flow(null);
      hist.flash(false); hist.collapse(); hist.reset([]); MSGY.i = 0; ctxa.reset();
    }
    const send = (a, b, o) => S.send(a, b, o);
    /** A step: its caption; earlier hot wires cool down. The run paces itself with look() and hold(). */
    const beat = async (r, key) => { await r.step(tx(key)); FAST = !!r.stepping; S.cool(); };
    /** Anticipation: show where to look and name the operation, a moment before it happens. */
    const look = async (r, primary, secondary, lbl) => {
      S.focus(primary, secondary);
      S.label(lbl ? tx(lbl) : null, LBL[primary], S.c.get(primary).role);
      await r.wait(D(500));
    };
    /** Observation: hold the result; skipped while the user steps by hand. */
    const hold = (r, ms) => (r.stepping ? Promise.resolve() : r.wait(D(ms || 1200)));

    const EXEC = {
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
    };

    player.setScenario({
      steps: EXEC.steps,
      idle: `<b>${t('p_execution')}</b> · ${A.t('player.idle')}`,
      reset() { clean(); EXEC.still(); },
      async run(r) { clean(); EXEC.still(); await EXEC.run(r); },
    }, false);
    A._mounts.push(() => S.routeAll());
    A._cleanups.push(() => {
      player.destroy(); document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onView); window.removeEventListener('resize', onView); MSGY.onChange = null; BUS.fn = null;
      document.removeEventListener('fullscreenchange', onFs); document.body.classList.remove('m2-fullscreen');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    });
    return page;
  };
})();
