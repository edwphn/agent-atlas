/* Lab D: three topologies side by side — subagents (star), agent teams (mesh), dynamic workflow (script).
   One task, three ways to hand it out. Each panel shows how much passes through the coordinator's context window.
   Tasks: a feature in three parts, three independent modules, a migration of 100 files, a crash mid-run. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;
  const V = A.viz;

  const T = {
    ru: {
      title: 'Три топологии рядом',
      blurb: 'Subagents, agent teams и dynamic workflow на одной задаче: звезда, сетка и скрипт. Видно, сколько проходит через окно главного.',
      desc: 'Одна задача, три способа её раздать. Главное различие — не число агентов, а <b>кто держит план</b>, <b>кто с кем может говорить</b> и <b>что проходит через окно координатора</b>.',
      'p.star': 'Subagents', 'p.starSub': 'звезда: всё через главного',
      'p.mesh': 'Agent teams', 'p.meshSub': 'сетка: общий task list и прямая переписка',
      'p.script': 'Dynamic workflow', 'p.scriptSub': 'план в скрипте, агенты не знают друг о друге',
      'p.paid': 'платные планы',
      'coord.star': 'окно главного', 'coord.mesh': 'окно лида', 'coord.script': 'окно Claude',
      'cnt.through': 'через окно', 'cnt.around': 'в обход', 'meter.full': 'окно забито',
      focus: 'Развернуть панель', unfocus: 'Показать все три',
      task: 'Задача', 'task.feature': 'фича из трёх частей', 'task.independent': 'три независимых модуля', 'task.migration': 'миграция 100 файлов', 'task.failure': 'сбой посреди работы',
      'intro.feature': 'Фича из трёх частей: API, UI и тесты. Частям нужно договориться о контракте.',
      'intro.independent': 'Одна и та же правка в трёх модулях, которые друг от друга не зависят.',
      'intro.migration': 'Однотипная правка в 100 файлах. Квадратики — файлы. Скорость условная.',
      'intro.failure': 'Та же фича, но посреди работы сессию прерывают.',
      main: 'Главный', lead: 'Лид', api: 'API', ui: 'UI', tests: 'тесты', check: 'проверка', mod1: 'auth', mod2: 'billing', mod3: 'api',
      brief: 'бриф', claim: 'claim', launch: 'запуск', result: 'результат', contract: 'контракт', relay: 'пересылка', plusContract: '+контракт',
      testFails: 'тест падает', fixIt: 'почини', fixed: 'починил', ready: 'готово', done: 'done', total: 'итог',
      allInWindow: 'всё в окне', onlyTotal: 'только итог', inWork: '{n} в работе', interrupted: 'прерван', cached: 'из кэша',

      'row.0': 'Кто решает, что дальше', 'row.1': 'Где промежуточные результаты', 'row.2': 'Как общаются исполнители', 'row.3': 'Масштаб', 'row.4': 'Если прервать',
      'cell.0.star': 'Claude, ход за ходом', 'cell.0.mesh': 'лид по ходу + общий task list', 'cell.0.script': 'скрипт',
      'cell.1.star': 'в контексте главного', 'cell.1.mesh': 'в общем task list', 'cell.1.script': 'в переменных скрипта',
      'cell.2.star': 'только с вызвавшим', 'cell.2.mesh': 'напрямую, через mailbox', 'cell.2.script': 'никак, только через скрипт',
      'cell.3.star': 'несколько задач за ход', 'cell.3.mesh': 'горстка долгоживущих', 'cell.3.script': 'десятки–сотни агентов за прогон',
      'cell.4.star': 'ход перезапускается', 'cell.4.mesh': 'teammates продолжают', 'cell.4.script': 'прогон возобновляется в той же сессии',

      // feature
      'f.s1': 'Кто держит план', 'f.s2': 'Раздача работы', 'f.s3': 'Исполнителям нужно договориться', 'f.s4': 'Проверка', 'f.s5': 'Итог',
      'f.1.star': 'Главный держит план в своём контексте.', 'f.1.mesh': 'Лид держит план, задачи лежат в общем списке.', 'f.1.script': 'План целиком записан в скрипте заранее.',
      'f.2.star': 'Раздаёт брифы. Каждый субагент стартует с чистым окном.', 'f.2.mesh': 'Лид кладёт задачи в task list, teammates сами их забирают.', 'f.2.script': '<code>parallel()</code>: скрипт запускает трёх агентов сразу.',
      'f.3.star': 'UI нужен контракт API. Напрямую нельзя: только через главного.', 'f.3.mesh': 'Teammate API пишет UI напрямую: «контракт готов».', 'f.3.script': 'Агенты не общаются. Скрипт передаёт результат API в промпт UI.',
      'f.4.star': 'Тесты падают: главный пересылает находку исполнителю API.', 'f.4.mesh': 'Тесты пишут API сами. Лид не участвует.', 'f.4.script': '<code>pipeline()</code>: каждый результат уходит на проверку.',
      'f.5.star': 'Итог собирает главный. Все результаты прошли через его окно.', 'f.5.mesh': 'Задачи закрыты в списке, лид собирает итог.', 'f.5.script': 'В контекст Claude приходит только итог прогона.',
      'f.done': 'Звезда держит всё в одном окне, сетка разговаривает сама, скрипт ведёт план кодом.',

      // independent
      'i.s1': 'Кто держит план', 'i.s2': 'Раздача работы', 'i.s3': 'Работа', 'i.s4': 'Итог',
      'i.1.star': 'Главный держит план: три одинаковых брифа.', 'i.1.mesh': 'Лид заводит команду и task list.', 'i.1.script': 'Claude пишет скрипт под три вызова.',
      'i.2.star': 'Три субагента стартуют параллельно.', 'i.2.mesh': 'Teammates забирают задачи из списка.', 'i.2.script': 'Скрипт запускает трёх агентов.',
      'i.3.star': 'Договариваться не о чем: каждый делает свой модуль.', 'i.3.mesh': 'Прямая переписка есть, но не нужна. Команда всё равно дороже.', 'i.3.script': 'Скрипт ради трёх вызовов: план проще было удержать в голове.',
      'i.4.star': 'Три короткие сводки в окне главного. Проще некуда.', 'i.4.mesh': 'Тот же итог, но с лидом, списком и mailbox.', 'i.4.script': 'Тот же итог, плюс скрипт, который больше не нужен.',
      'i.done': 'На независимых частях справляются все три. Звезда проще всех: не усложняй, пока задача не требует.',

      // migration
      'm.s1': 'Сто файлов', 'm.s2': 'Работа идёт', 'm.s3': 'Середина', 'm.s4': 'Итог',
      'm.1.star': 'План у главного: раздавать файлы пачками.', 'm.1.mesh': 'Лид кладёт 100 задач в task list.', 'm.1.script': 'Claude пишет скрипт: очередь на 100 агентов.',
      'm.2.star': 'За ход — несколько субагентов, каждый со своей пачкой.', 'm.2.mesh': 'Горстка teammates разбирает список задача за задачей.', 'm.2.script': 'Очередь: до 16 агентов одновременно, это лимит по умолчанию.',
      'm.3.star': 'Каждая сводка остаётся в окне главного. Окно растёт с каждой пачкой.', 'm.3.mesh': 'Окно лида почти не растёт: результаты лежат в списке.', 'm.3.script': 'Промежуточные результаты — в переменных скрипта. Окно Claude пустое.',
      'm.4.star': 'Сделано, но всё прошло через окно главного.', 'm.4.mesh': 'Сделано силами трёх teammates: масштаб упирается в их число.', 'm.4.script': 'Быстрее всех, а Claude видит только итог. Лимит поднимается до 256.',
      'm.done': 'Масштаб — сильная сторона скрипта: план и промежуточные результаты живут в переменных, а не в чьём-то окне.',

      // failure
      'x.s1': 'Работа идёт', 'x.s2': 'Сбой', 'x.s3': 'Восстановление', 'x.s4': 'Итог',
      'x.1.star': 'Три субагента работают внутри хода главного.', 'x.1.mesh': 'Три teammate работают над задачами из списка.', 'x.1.script': 'Скрипт ведёт трёх агентов, API уже закончил.',
      'x.2.star': 'Ход главного прерван, а с ним и работа субагентов.', 'x.2.mesh': 'Лид прерван, но teammates — отдельные сессии.', 'x.2.script': 'Прогон остановился посреди фан-аута.',
      'x.3.star': 'Ход перезапускается: главный заново раздаёт брифы.', 'x.3.mesh': 'Teammates и не останавливались: задачи закрываются.', 'x.3.script': 'Прогон возобновляется: API отдаёт сохранённый результат, заново идут только UI и тесты.',
      'x.4.star': 'Готово, но часть работы сделана дважды.', 'x.4.mesh': 'Лид вернулся и забрал готовый итог.', 'x.4.script': 'Готово: сделанное до сбоя не повторялось.',
      'x.done': 'Прерывание бьёт по тому, кто держит план в контексте. Teammates живут сами, а скрипт помнит, что уже сделано.',
    },
    en: {
      title: 'Three topologies side by side',
      blurb: 'Subagents, agent teams and dynamic workflow on one task: star, mesh and script. See how much passes through main’s window.',
      desc: 'One task, three ways to hand it out. The key difference isn’t the number of agents but <b>who holds the plan</b>, <b>who can talk to whom</b> and <b>what passes through the coordinator’s window</b>.',
      'p.star': 'Subagents', 'p.starSub': 'star: everything goes through main',
      'p.mesh': 'Agent teams', 'p.meshSub': 'mesh: shared task list and direct messaging',
      'p.script': 'Dynamic workflow', 'p.scriptSub': 'plan in a script, agents don’t know about each other',
      'p.paid': 'paid plans',
      'coord.star': 'main window', 'coord.mesh': 'lead’s window', 'coord.script': 'Claude’s window',
      'cnt.through': 'via window', 'cnt.around': 'bypassing', 'meter.full': 'window full',
      focus: 'Expand panel', unfocus: 'Show all three',
      task: 'Task', 'task.feature': 'three-part feature', 'task.independent': 'three independent modules', 'task.migration': 'migrating 100 files', 'task.failure': 'crash mid-run',
      'intro.feature': 'A feature in three parts: API, UI and tests. The parts need to agree on a contract.',
      'intro.independent': 'The same change in three modules that don’t depend on each other.',
      'intro.migration': 'The same kind of change in 100 files. The squares are files. Speed is illustrative.',
      'intro.failure': 'The same feature, but the session gets interrupted mid-run.',
      main: 'Main', lead: 'Lead', api: 'API', ui: 'UI', tests: 'tests', check: 'check', mod1: 'auth', mod2: 'billing', mod3: 'api',
      brief: 'brief', claim: 'claim', launch: 'launch', result: 'output', contract: 'contract', relay: 'relay', plusContract: '+contract',
      testFails: 'test fails', fixIt: 'fix it', fixed: 'fixed', ready: 'ready', done: 'done', total: 'result',
      allInWindow: 'all in window', onlyTotal: 'result only', inWork: '{n} in progress', interrupted: 'interrupted', cached: 'from cache',

      'row.0': 'Who decides what’s next', 'row.1': 'Where intermediate results live', 'row.2': 'How workers communicate', 'row.3': 'Scale', 'row.4': 'If interrupted',
      'cell.0.star': 'Claude, turn by turn', 'cell.0.mesh': 'the lead as it goes + shared task list', 'cell.0.script': 'the script',
      'cell.1.star': 'in main’s context', 'cell.1.mesh': 'in the shared task list', 'cell.1.script': 'in script variables',
      'cell.2.star': 'only with the caller', 'cell.2.mesh': 'directly, via mailbox', 'cell.2.script': 'not at all, only via the script',
      'cell.3.star': 'several tasks per turn', 'cell.3.mesh': 'a handful of long-lived ones', 'cell.3.script': 'tens to hundreds of agents per run',
      'cell.4.star': 'the turn restarts', 'cell.4.mesh': 'teammates keep going', 'cell.4.script': 'the run resumes in the same session',

      // feature
      'f.s1': 'Who holds the plan', 'f.s2': 'Handing out work', 'f.s3': 'Workers need to agree', 'f.s4': 'Checking', 'f.s5': 'Result',
      'f.1.star': 'Main holds the plan in its context.', 'f.1.mesh': 'The lead holds the plan; tasks sit in a shared list.', 'f.1.script': 'The whole plan is written in the script up front.',
      'f.2.star': 'Hands out briefs. Each subagent starts with a clean window.', 'f.2.mesh': 'The lead puts tasks in the task list; teammates claim them on their own.', 'f.2.script': '<code>parallel()</code>: the script launches three agents at once.',
      'f.3.star': 'UI needs the API contract. No direct line: only through main.', 'f.3.mesh': 'The API teammate messages UI directly: “contract ready.”', 'f.3.script': 'Agents don’t talk. The script passes the API result into the UI prompt.',
      'f.4.star': 'Tests fail: main relays the finding to the API worker.', 'f.4.mesh': 'Tests message API on their own. The lead stays out of it.', 'f.4.script': '<code>pipeline()</code>: every result goes to verification.',
      'f.5.star': 'Main assembles the result. Every result passed through its window.', 'f.5.mesh': 'Tasks are closed in the list; the lead assembles the result.', 'f.5.script': 'Only the final result of the run reaches Claude’s context.',
      'f.done': 'The star keeps everything in one window, the mesh talks on its own, the script runs the plan in code.',

      // independent
      'i.s1': 'Who holds the plan', 'i.s2': 'Handing out work', 'i.s3': 'Work', 'i.s4': 'Result',
      'i.1.star': 'Main holds the plan: three identical briefs.', 'i.1.mesh': 'The lead sets up a team and a task list.', 'i.1.script': 'Claude writes a script for three calls.',
      'i.2.star': 'Three subagents start in parallel.', 'i.2.mesh': 'Teammates claim tasks from the list.', 'i.2.script': 'The script launches three agents.',
      'i.3.star': 'Nothing to agree on: each one does its own module.', 'i.3.mesh': 'Direct messaging is there but not needed. The team still costs more.', 'i.3.script': 'A script for three calls: the plan was easier to keep in your head.',
      'i.4.star': 'Three short summaries in main’s window. Couldn’t be simpler.', 'i.4.mesh': 'Same result, but with a lead, a list and a mailbox.', 'i.4.script': 'Same result, plus a script nobody needs anymore.',
      'i.done': 'On independent parts all three cope. The star is the simplest: don’t add complexity until the task calls for it.',

      // migration
      'm.s1': 'A hundred files', 'm.s2': 'Work in progress', 'm.s3': 'Midway', 'm.s4': 'Result',
      'm.1.star': 'Main has the plan: hand out files in batches.', 'm.1.mesh': 'The lead puts 100 tasks in the task list.', 'm.1.script': 'Claude writes a script: a queue for 100 agents.',
      'm.2.star': 'Several subagents per turn, each with its own batch.', 'm.2.mesh': 'A handful of teammates work through the list one task at a time.', 'm.2.script': 'Queue: up to 16 agents at once, the default limit.',
      'm.3.star': 'Every summary stays in main’s window. The window grows with each batch.', 'm.3.mesh': 'The lead’s window barely grows: the results sit in the list.', 'm.3.script': 'Intermediate results live in script variables. Claude’s window stays empty.',
      'm.4.star': 'Done, but everything passed through main’s window.', 'm.4.mesh': 'Done by three teammates: scale is capped by their number.', 'm.4.script': 'Fastest of all, and Claude sees only the result. The limit can be raised to 256.',
      'm.done': 'Scale is the script’s strong suit: the plan and intermediate results live in variables, not in anyone’s window.',

      // failure
      'x.s1': 'Work in progress', 'x.s2': 'Crash', 'x.s3': 'Recovery', 'x.s4': 'Result',
      'x.1.star': 'Three subagents work inside main’s turn.', 'x.1.mesh': 'Three teammates work on tasks from the list.', 'x.1.script': 'The script runs three agents; API has already finished.',
      'x.2.star': 'Main’s turn is interrupted, and the subagents’ work with it.', 'x.2.mesh': 'The lead is interrupted, but teammates are separate sessions.', 'x.2.script': 'The run stopped in the middle of the fan-out.',
      'x.3.star': 'The turn restarts: main hands out the briefs all over again.', 'x.3.mesh': 'Teammates never stopped: tasks keep getting closed.', 'x.3.script': 'The run resumes: API returns its saved result, and only UI and tests run again.',
      'x.4.star': 'Done, but part of the work was done twice.', 'x.4.mesh': 'The lead came back and picked up the finished result.', 'x.4.script': 'Done: nothing finished before the crash was repeated.',
      'x.done': 'An interruption hits whoever holds the plan in context. Teammates live on their own, and the script remembers what’s already done.',
    },
    cs: {
      title: 'Tři topologie vedle sebe',
      blurb: 'Subagenti, agent teams a dynamic workflow na jednom úkolu: hvězda, síť a skript. Je vidět, kolik projde oknem main agenta.',
      desc: 'Jeden úkol, tři způsoby, jak ho rozdělit. Hlavní rozdíl není v počtu agentů, ale v tom, <b>kdo drží plán</b>, <b>kdo s kým může mluvit</b> a <b>co prochází oknem koordinátora</b>.',
      'p.star': 'Subagents', 'p.starSub': 'hvězda: všechno přes main agenta',
      'p.mesh': 'Agent teams', 'p.meshSub': 'síť: společný task list a přímé zprávy',
      'p.script': 'Dynamic workflow', 'p.scriptSub': 'plán ve skriptu, agenti o sobě nevědí',
      'p.paid': 'placené plány',
      'coord.star': 'okno main agenta', 'coord.mesh': 'okno leada', 'coord.script': 'okno Claude',
      'cnt.through': 'přes okno', 'cnt.around': 'mimo okno', 'meter.full': 'okno plné',
      focus: 'Zvětšit panel', unfocus: 'Zobrazit všechny tři',
      task: 'Úkol', 'task.feature': 'funkce ze tří částí', 'task.independent': 'tři nezávislé moduly', 'task.migration': 'migrace 100 souborů', 'task.failure': 'výpadek během práce',
      'intro.feature': 'Funkce ze tří částí: API, UI a testy. Části se musí dohodnout na kontraktu.',
      'intro.independent': 'Stejná úprava ve třech modulech, které na sobě nezávisejí.',
      'intro.migration': 'Stejný typ úpravy ve 100 souborech. Čtverečky jsou soubory. Rychlost je orientační.',
      'intro.failure': 'Stejná funkce, ale uprostřed práce se relace přeruší.',
      main: 'Main', lead: 'Lead', api: 'API', ui: 'UI', tests: 'testy', check: 'kontrola', mod1: 'auth', mod2: 'billing', mod3: 'api',
      brief: 'brief', claim: 'claim', launch: 'start', result: 'výstup', contract: 'kontrakt', relay: 'přeposlání', plusContract: '+kontrakt',
      testFails: 'test padá', fixIt: 'oprav', fixed: 'opraveno', ready: 'hotovo', done: 'done', total: 'výsledek',
      allInWindow: 'vše v okně', onlyTotal: 'jen výsledek', inWork: '{n} v práci', interrupted: 'přerušeno', cached: 'z cache',

      'row.0': 'Kdo rozhoduje, co dál', 'row.1': 'Kde jsou mezivýsledky', 'row.2': 'Jak spolu workeři komunikují', 'row.3': 'Rozsah', 'row.4': 'Když se přeruší',
      'cell.0.star': 'Claude, turn po turnu', 'cell.0.mesh': 'lead průběžně + společný task list', 'cell.0.script': 'skript',
      'cell.1.star': 'v kontextu main agenta', 'cell.1.mesh': 've společném task listu', 'cell.1.script': 'v proměnných skriptu',
      'cell.2.star': 'jen s tím, kdo ho zavolal', 'cell.2.mesh': 'napřímo, přes mailbox', 'cell.2.script': 'nijak, jen přes skript',
      'cell.3.star': 'několik úkolů za turn', 'cell.3.mesh': 'hrstka dlouho žijících', 'cell.3.script': 'desítky až stovky agentů za běh',
      'cell.4.star': 'turn začne znovu', 'cell.4.mesh': 'teammates pokračují', 'cell.4.script': 'běh pokračuje ve stejné relaci',

      // feature
      'f.s1': 'Kdo drží plán', 'f.s2': 'Rozdání práce', 'f.s3': 'Workeři se musí dohodnout', 'f.s4': 'Kontrola', 'f.s5': 'Výsledek',
      'f.1.star': 'Main agent drží plán ve svém kontextu.', 'f.1.mesh': 'Lead drží plán, úkoly leží ve společném seznamu.', 'f.1.script': 'Celý plán je předem zapsaný ve skriptu.',
      'f.2.star': 'Rozdává briefy. Každý subagent začíná s čistým oknem.', 'f.2.mesh': 'Lead dá úkoly do task listu, teammates si je berou sami.', 'f.2.script': '<code>parallel()</code>: skript spustí tři agenty najednou.',
      'f.3.star': 'UI potřebuje kontrakt API. Napřímo to nejde: jen přes main agenta.', 'f.3.mesh': 'Teammate API napíše UI napřímo: „kontrakt je hotový“.', 'f.3.script': 'Agenti spolu nemluví. Skript předá výsledek API do promptu UI.',
      'f.4.star': 'Testy padají: main agent přepošle nález workerovi API.', 'f.4.mesh': 'Testy píšou API samy. Lead se do toho nezapojuje.', 'f.4.script': '<code>pipeline()</code>: každý výsledek jde na kontrolu.',
      'f.5.star': 'Výsledek skládá main agent. Všechny výsledky prošly jeho oknem.', 'f.5.mesh': 'Úkoly jsou v seznamu uzavřené, lead skládá výsledek.', 'f.5.script': 'Do kontextu Claude přijde jen výsledek běhu.',
      'f.done': 'Hvězda drží všechno v jednom okně, síť se domlouvá sama, skript vede plán kódem.',

      // independent
      'i.s1': 'Kdo drží plán', 'i.s2': 'Rozdání práce', 'i.s3': 'Práce', 'i.s4': 'Výsledek',
      'i.1.star': 'Main agent drží plán: tři stejné briefy.', 'i.1.mesh': 'Lead založí tým a task list.', 'i.1.script': 'Claude napíše skript na tři volání.',
      'i.2.star': 'Tři subagenti startují paralelně.', 'i.2.mesh': 'Teammates si berou úkoly ze seznamu.', 'i.2.script': 'Skript spustí tři agenty.',
      'i.3.star': 'Není se o čem domlouvat: každý dělá svůj modul.', 'i.3.mesh': 'Přímé zprávy tu jsou, ale nejsou potřeba. Tým je stejně dražší.', 'i.3.script': 'Skript kvůli třem voláním: plán šlo snáz udržet v hlavě.',
      'i.4.star': 'Tři krátká summary v okně main agenta. Jednodušší to být nemůže.', 'i.4.mesh': 'Stejný výsledek, ale s leadem, seznamem a mailboxem.', 'i.4.script': 'Stejný výsledek a navíc skript, který už není potřeba.',
      'i.done': 'Na nezávislých částech si poradí všechny tři. Hvězda je nejjednodušší: nekomplikuj, dokud to úkol nevyžaduje.',

      // migration
      'm.s1': 'Sto souborů', 'm.s2': 'Práce běží', 'm.s3': 'V polovině', 'm.s4': 'Výsledek',
      'm.1.star': 'Plán má main agent: rozdávat soubory po dávkách.', 'm.1.mesh': 'Lead dá 100 úkolů do task listu.', 'm.1.script': 'Claude napíše skript: frontu na 100 agentů.',
      'm.2.star': 'Za turn několik subagentů, každý se svou dávkou.', 'm.2.mesh': 'Hrstka teammates prochází seznam úkol po úkolu.', 'm.2.script': 'Fronta: až 16 agentů najednou, to je výchozí limit.',
      'm.3.star': 'Každé summary zůstává v okně main agenta. Okno roste s každou dávkou.', 'm.3.mesh': 'Okno leada skoro neroste: výsledky leží v seznamu.', 'm.3.script': 'Mezivýsledky jsou v proměnných skriptu. Okno Claude je prázdné.',
      'm.4.star': 'Hotovo, ale všechno prošlo oknem main agenta.', 'm.4.mesh': 'Hotovo silami tří teammates: rozsah naráží na jejich počet.', 'm.4.script': 'Nejrychlejší ze všech a Claude vidí jen výsledek. Limit jde zvednout až na 256.',
      'm.done': 'Rozsah je silná stránka skriptu: plán i mezivýsledky žijí v proměnných, ne v něčím okně.',

      // failure
      'x.s1': 'Práce běží', 'x.s2': 'Výpadek', 'x.s3': 'Obnova', 'x.s4': 'Výsledek',
      'x.1.star': 'Tři subagenti pracují uvnitř turnu main agenta.', 'x.1.mesh': 'Tři teammates pracují na úkolech ze seznamu.', 'x.1.script': 'Skript vede tři agenty, agent API už skončil.',
      'x.2.star': 'Turn main agenta je přerušený a s ním i práce subagentů.', 'x.2.mesh': 'Lead je přerušený, ale teammates jsou samostatné relace.', 'x.2.script': 'Běh se zastavil uprostřed fan-outu.',
      'x.3.star': 'Turn začne znovu: main agent rozdá briefy ještě jednou.', 'x.3.mesh': 'Teammates se ani nezastavili: úkoly se uzavírají.', 'x.3.script': 'Běh pokračuje: API vrátí uložený výsledek, znovu běží jen UI a testy.',
      'x.4.star': 'Hotovo, ale část práce proběhla dvakrát.', 'x.4.mesh': 'Lead se vrátil a převzal hotový výsledek.', 'x.4.script': 'Hotovo: co bylo hotové před výpadkem, se neopakovalo.',
      'x.done': 'Přerušení zasáhne toho, kdo drží plán v kontextu. Teammates žijí sami a skript si pamatuje, co už je hotové.',
    },
  };
  const t = A.makeT(T);

  const PANELS = [
    { id: 'star', icon: 'star', status: 'stable', coord: 'main' },
    { id: 'mesh', icon: 'mesh', status: 'experimental', coord: 'lead' },
    { id: 'script', icon: 'script', status: 'since', coord: 'claude', badge: 'p.paid' },
  ];
  const ROWS = [0, 1, 2, 3, 4];
  const PW = 300;

  /* ---------- specs ---------- */
  function starSpec(L) {
    return {
      nodes: [
        { id: 'main', x: 150, y: 52, r: 22, role: 'orch', glyph: 'M', label: t('main') },
        { id: 'a', x: 58, y: 212, r: 18, role: 'work', glyph: 'S', label: L[0] },
        { id: 'b', x: 150, y: 232, r: 18, role: 'work', glyph: 'S', label: L[1] },
        { id: 'c', x: 242, y: 212, r: 18, role: 'work', glyph: 'S', label: L[2] },
      ],
      edges: [{ from: 'main', to: 'a' }, { from: 'main', to: 'b' }, { from: 'main', to: 'c' }, { id: 'ab', from: 'a', to: 'b', hidden: true, bend: 18 }],
    };
  }
  function meshSpec(L) {
    return {
      nodes: [
        { id: 'lead', x: 150, y: 44, r: 21, role: 'orch', glyph: 'L', label: t('lead') },
        { id: 'board', x: 150, y: 132, shape: 'box', w: 92, h: 30, role: 'state', glyph: 'task list', glyphSize: 11 },
        { id: 'a', x: 56, y: 226, r: 18, role: 'work', glyph: 'T', label: L[0] },
        { id: 'b', x: 150, y: 246, r: 18, role: 'work', glyph: 'T', label: L[1] },
        { id: 'c', x: 244, y: 226, r: 18, role: 'work', glyph: 'T', label: L[2] },
      ],
      edges: [
        { from: 'lead', to: 'board' }, { from: 'board', to: 'a' }, { from: 'board', to: 'b' }, { from: 'board', to: 'c' },
        { from: 'a', to: 'b', dashed: true, bend: 16 }, { from: 'b', to: 'c', dashed: true, bend: 16 }, { from: 'a', to: 'c', dashed: true, bend: 64 },
      ],
    };
  }
  function scriptSpec(L, verifier) {
    return {
      nodes: [
        { id: 'claude', x: 44, y: 44, r: 17, role: 'orch', glyph: 'C', label: 'Claude' },
        { id: 'script', x: 178, y: 44, shape: 'box', w: 118, h: 34, role: 'code', glyph: '{ } workflow.js', glyphSize: 11 },
        { id: 'a', x: 70, y: 146, r: 18, role: 'work', glyph: 'A', label: L[0] },
        { id: 'b', x: 160, y: 146, r: 18, role: 'work', glyph: 'A', label: L[1] },
        { id: 'c', x: 250, y: 146, r: 18, role: 'work', glyph: 'A', label: L[2] },
        ...(verifier ? [{ id: 'v', x: 160, y: 236, r: 18, role: 'eval', glyph: 'V', label: t('check') }] : []),
      ],
      edges: [
        { from: 'claude', to: 'script', dashed: true }, { from: 'script', to: 'a' }, { from: 'script', to: 'b' }, { from: 'script', to: 'c' },
        ...(verifier ? [{ from: 'script', to: 'v', bend: -150 }] : []),
      ],
    };
  }
  // migration: fewer, smaller nodes on top, a 10×10 grid of files below
  const GRID_Y = 180;
  function migSpec(id) {
    if (id === 'star') {
      return { nodes: [{ id: 'main', x: 150, y: 36, r: 20, role: 'orch', glyph: 'M', label: t('main') },
        ...[0, 1, 2].map((i) => ({ id: `w${i}`, x: 75 + i * 75, y: 122, r: 15, role: 'work', glyph: 'S' }))],
      edges: [0, 1, 2].map((i) => ({ from: 'main', to: `w${i}` })) };
    }
    if (id === 'mesh') {
      return { nodes: [{ id: 'lead', x: 150, y: 30, r: 18, role: 'orch', glyph: 'L', label: t('lead') },
        { id: 'board', x: 150, y: 88, shape: 'box', w: 92, h: 26, role: 'state', glyph: 'task list', glyphSize: 11 },
        ...[0, 1, 2].map((i) => ({ id: `w${i}`, x: 75 + i * 75, y: 144, r: 14, role: 'work', glyph: 'T' }))],
      edges: [{ from: 'lead', to: 'board' }, ...[0, 1, 2].map((i) => ({ from: 'board', to: `w${i}` }))] };
    }
    return { nodes: [{ id: 'claude', x: 34, y: 34, r: 15, role: 'orch', glyph: 'C', label: 'Claude' },
      { id: 'script', x: 178, y: 34, shape: 'box', w: 118, h: 30, role: 'code', glyph: '{ } workflow.js', glyphSize: 11 },
      ...Array.from({ length: 16 }, (_, i) => ({ id: `w${i}`, x: 20 + i * 17.3, y: 122, r: 6, role: 'work' }))],
    edges: [{ from: 'claude', to: 'script', dashed: true }, ...Array.from({ length: 16 }, (_, i) => ({ from: 'script', to: `w${i}` }))] };
  }

  /* ---------- tasks ---------- */
  const FEATURE = () => [t('api'), t('ui'), t('tests')];
  const TASKS = {
    feature: {
      height: 290, cap: 22,
      steps: [['f.s1', 0], ['f.s2', 0], ['f.s3', 2], ['f.s4', 2], ['f.s5', 1]],
      spec: (id) => (id === 'star' ? starSpec(FEATURE()) : id === 'mesh' ? meshSpec(FEATURE()) : scriptSpec(FEATURE(), true)),
      async run(r, P, go) {
        const S = P.star.g, M = P.mesh.g, W = P.script.g;
        await go(0);
        S.state('main', 'active'); M.state('lead', 'active'); W.state('script', 'active');
        await r.all([S.ping('main'), M.ping('lead'), W.ping('script')]);
        await r.wait(500);

        await go(1);
        await r.all([
          r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 220); await S.send('main', n, { role: 'orch', label: t('brief') }); S.state(n, 'busy'); })),
          (async () => {
            for (let i = 0; i < 3; i++) { await M.send('lead', 'board', { role: 'orch', dur: 600 }); M.badge('board', String(i + 1), 'state'); }
            await r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); await M.send('board', n, { role: 'state', dur: 700, label: t('claim') }); M.state(n, 'busy'); }));
            M.badge('board', t('inWork', { n: 3 }), 'state');
          })(),
          (async () => {
            await W.send('claude', 'script', { role: 'orch', dur: 600, label: t('launch') });
            await r.all(['a', 'b', 'c'].map(async (n) => { await W.send('script', n, { role: 'code', dur: 800 }); W.state(n, 'busy'); }));
          })(),
        ]);
        await r.wait(400);

        await go(2);
        await r.all([
          (async () => {
            S.showEdge('a', 'b', true); S.cls('ab', 'blocked', true); S.badge('a', '✕', 'bad');
            await r.wait(700);
            S.showEdge('a', 'b', false); S.badge('a', null);
            await S.send('a', 'main', { role: 'work', label: t('contract') });
            await S.send('main', 'b', { role: 'orch', label: t('relay') });
          })(),
          (async () => { await r.wait(300); await M.send('a', 'b', { role: 'work', dur: 1100, label: t('contract') }); await M.ping('b'); })(),
          (async () => {
            W.state('a', 'done');
            await W.send('a', 'script', { role: 'work', dur: 700, label: t('result') });
            await W.send('script', 'b', { role: 'code', dur: 700, label: t('plusContract') });
          })(),
        ]);
        await r.wait(300);

        await go(3);
        await r.all([
          (async () => {
            await S.send('c', 'main', { role: 'work', label: t('testFails') });
            await S.send('main', 'a', { role: 'orch', label: t('fixIt') });
            await S.send('a', 'main', { role: 'work', label: t('ready') });
          })(),
          (async () => {
            await M.send('c', 'a', { role: 'work', dur: 1000, label: t('testFails') });
            await r.wait(300);
            await M.send('a', 'c', { role: 'work', dur: 1000, label: t('fixed') });
          })(),
          (async () => {
            W.state('b', 'done'); W.state('c', 'done');
            for (const n of ['a', 'b', 'c']) {
              await W.send(n, 'script', { role: 'work', dur: 450 });
              await W.send('script', 'v', { role: 'code', dur: 650 });
              W.state('v', 'active');
              await W.send('v', 'script', { role: 'eval', dur: 650, label: '✓' });
            }
            W.state('v', 'done');
          })(),
        ]);

        await go(4);
        await r.all([
          (async () => {
            await r.all(['b', 'c'].map((n) => S.send(n, 'main', { role: 'work' })));
            ['a', 'b', 'c'].forEach((n) => S.state(n, 'done'));
            S.badge('main', t('allInWindow'), 'orch');
          })(),
          (async () => {
            await r.all(['a', 'b', 'c'].map((n) => M.send(n, 'board', { role: 'work', label: t('done') })));
            ['a', 'b', 'c'].forEach((n) => M.state(n, 'done'));
            M.badge('board', '3 ✓', 'ok');
            await M.send('board', 'lead', { role: 'state' });
            M.badge('lead', t('total'), 'orch');
          })(),
          (async () => {
            await W.send('script', 'claude', { role: 'code', dur: 900, label: t('total') });
            W.state('script', 'done'); W.state('claude', 'active');
            W.badge('claude', t('onlyTotal'), 'orch');
          })(),
        ]);
      },
    },

    independent: {
      height: 290, cap: 22,
      steps: [['i.s1', 0], ['i.s2', 0], ['i.s3', 2], ['i.s4', 1]],
      spec: (id) => { const L = [t('mod1'), t('mod2'), t('mod3')]; return id === 'star' ? starSpec(L) : id === 'mesh' ? meshSpec(L) : scriptSpec(L, false); },
      async run(r, P, go) {
        const S = P.star.g, M = P.mesh.g, W = P.script.g;
        await go(0);
        S.state('main', 'active'); M.state('lead', 'active'); W.state('claude', 'active');
        await r.all([
          S.ping('main'),
          (async () => { for (let i = 0; i < 3; i++) { await M.send('lead', 'board', { role: 'orch', dur: 450 }); M.badge('board', String(i + 1), 'state'); } })(),
          (async () => { await W.send('claude', 'script', { role: 'orch', dur: 700, label: t('launch') }); W.state('script', 'active'); })(),
        ]);
        await go(1);
        await r.all([
          r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); await S.send('main', n, { role: 'orch', label: t('brief') }); S.state(n, 'busy'); })),
          r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); await M.send('board', n, { role: 'state', dur: 700, label: t('claim') }); M.state(n, 'busy'); })),
          r.all(['a', 'b', 'c'].map(async (n) => { await W.send('script', n, { role: 'code', dur: 800 }); W.state(n, 'busy'); })),
        ]);
        await go(2);
        await r.wait(1600);
        await go(3);
        await r.all([
          r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); S.state(n, 'done'); await S.send(n, 'main', { role: 'work', w: 1 }); })),
          (async () => {
            await r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); M.state(n, 'done'); await M.send(n, 'board', { role: 'work', label: t('done') }); }));
            M.badge('board', '3 ✓', 'ok');
            await M.send('board', 'lead', { role: 'state' });
          })(),
          (async () => {
            await r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); W.state(n, 'done'); await W.send(n, 'script', { role: 'work' }); }));
            await W.send('script', 'claude', { role: 'code', dur: 800, label: t('total') });
            W.state('script', 'done');
          })(),
        ]);
      },
    },

    migration: {
      height: 310, cap: 60, files: true,
      steps: [['m.s1', 3], ['m.s2', 3], ['m.s3', 1], ['m.s4', 3]],
      spec: migSpec,
      async run(r, P, go) {
        const S = P.star.g, M = P.mesh.g, W = P.script.g;
        await go(0);
        S.state('main', 'active');
        await r.all([
          S.ping('main'),
          (async () => { await M.send('lead', 'board', { role: 'orch', dur: 700, label: '×100' }); M.badge('board', '100', 'state'); })(),
          (async () => { await W.send('claude', 'script', { role: 'orch', dur: 700, label: t('launch') }); W.state('script', 'active'); })(),
        ]);
        // Work runs in two phases (until ~a third, then to the end) so that every step ends at a clean state.
        const phase = (limit) => r.all([
          (async () => {
            while (P.star.next < limit && P.star.left() > 0) {
              await r.all([0, 1, 2].map(async (i) => { await S.send('main', `w${i}`, { role: 'orch', dur: 380 }); S.state(`w${i}`, 'busy'); }));
              const take = [0, 1, 2].map(() => P.star.take(6));
              await r.wait(450);
              await r.all([0, 1, 2].map(async (i) => { await S.send(`w${i}`, 'main', { role: 'work', dur: 380, w: 3 }); S.state(`w${i}`, null); P.star.finish(take[i]); }));
            }
          })(),
          r.all([0, 1, 2].map(async (i) => {
            await r.wait(i * 160);
            while (P.mesh.next < limit && P.mesh.left() > 0) {
              await M.send('board', `w${i}`, { role: 'state', dur: 380 }); M.state(`w${i}`, 'busy');
              const take = P.mesh.take(6);
              M.badge('board', String(P.mesh.left()), 'state');
              await r.wait(450);
              await M.send(`w${i}`, 'board', { role: 'work', dur: 380 }); M.state(`w${i}`, null); P.mesh.finish(take);
            }
          })),
          (async () => {
            while (P.script.next < limit && P.script.left() > 0) {
              const n = Math.min(16, P.script.left());
              const take = P.script.take(n);
              await r.all(Array.from({ length: n }, async (_, i) => { await W.send('script', `w${i}`, { role: 'code', dur: 260, size: 3 }); W.state(`w${i}`, 'busy'); }));
              await r.wait(260);
              await r.all(Array.from({ length: n }, async (_, i) => { await W.send(`w${i}`, 'script', { role: 'work', dur: 260, size: 3 }); W.state(`w${i}`, null); }));
              P.script.finish(take);
            }
            if (!P.script.left() && !P.script.reported) {
              P.script.reported = true;
              await W.send('script', 'claude', { role: 'code', dur: 600, label: t('total') });
              W.state('script', 'done'); W.badge('claude', t('onlyTotal'), 'orch');
            }
          })(),
        ]);
        await go(1);
        await phase(34);
        await go(2);
        await phase(100);
        await go(3);
        S.badge('main', t('allInWindow'), 'orch');
        await M.send('board', 'lead', { role: 'state' });
        M.badge('board', '100 ✓', 'ok'); M.badge('lead', t('total'), 'orch');
      },
    },

    failure: {
      height: 290, cap: 22,
      steps: [['x.s1', 1], ['x.s2', 4], ['x.s3', 4], ['x.s4', 4]],
      spec: (id) => (id === 'star' ? starSpec(FEATURE()) : id === 'mesh' ? meshSpec(FEATURE()) : scriptSpec(FEATURE(), false)),
      async run(r, P, go) {
        const S = P.star.g, M = P.mesh.g, W = P.script.g;
        await go(0);
        S.state('main', 'active'); M.state('lead', 'active'); W.state('script', 'active');
        await r.all([
          r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); await S.send('main', n, { role: 'orch', label: t('brief') }); S.state(n, 'busy'); })),
          (async () => {
            for (let i = 0; i < 3; i++) await M.send('lead', 'board', { role: 'orch', dur: 450 });
            await r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); await M.send('board', n, { role: 'state', dur: 700, label: t('claim') }); M.state(n, 'busy'); }));
          })(),
          (async () => {
            await W.send('claude', 'script', { role: 'orch', dur: 500, label: t('launch') });
            await r.all(['a', 'b', 'c'].map(async (n) => { await W.send('script', n, { role: 'code', dur: 700 }); W.state(n, 'busy'); }));
            await r.wait(300); W.state('a', 'done'); W.badge('a', '✓', 'ok');
          })(),
        ]);
        await r.wait(500);
        await go(1);
        S.badge('main', `⚡ ${t('interrupted')}`, 'bad'); S.state('main', 'fail'); ['a', 'b', 'c'].forEach((n) => { S.state(n, null); S.cls(n, 'dim', true); });
        M.badge('lead', `⚡ ${t('interrupted')}`, 'bad'); M.state('lead', 'fail');
        W.badge('script', `⚡ ${t('interrupted')}`, 'bad'); W.state('script', 'fail'); ['b', 'c'].forEach((n) => { W.state(n, null); W.cls(n, 'dim', true); });
        await r.all([S.ping('main', 'bad'), M.ping('lead', 'bad'), W.ping('script', 'bad')]);
        await r.wait(900);
        await go(2);
        S.badge('main', null); S.state('main', 'active');
        W.badge('script', null); W.state('script', 'active');
        await r.all([
          r.all(['a', 'b', 'c'].map(async (n, i) => { S.cls(n, 'dim', false); await r.wait(i * 200); await S.send('main', n, { role: 'orch', label: t('brief') }); S.state(n, 'busy'); })),
          r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(400 + i * 300); M.state(n, 'done'); await M.send(n, 'board', { role: 'work', label: t('done') }); })),
          (async () => {
            await W.send('a', 'script', { role: 'state', dur: 600, label: t('cached') });
            await r.all(['b', 'c'].map(async (n) => { W.cls(n, 'dim', false); await W.send('script', n, { role: 'code', dur: 700 }); W.state(n, 'busy'); }));
          })(),
        ]);
        M.badge('board', '3 ✓', 'ok');
        await r.wait(700);
        await go(3);
        M.badge('lead', null); M.state('lead', 'active');
        await r.all([
          (async () => {
            await r.all(['a', 'b', 'c'].map(async (n, i) => { await r.wait(i * 200); S.state(n, 'done'); await S.send(n, 'main', { role: 'work' }); }));
            S.badge('main', t('allInWindow'), 'orch');
          })(),
          (async () => { await M.send('board', 'lead', { role: 'state' }); M.badge('lead', t('total'), 'orch'); })(),
          (async () => {
            await r.all(['b', 'c'].map(async (n) => { W.state(n, 'done'); await W.send(n, 'script', { role: 'work' }); }));
            await W.send('script', 'claude', { role: 'code', dur: 800, label: t('total') });
            W.state('script', 'done'); W.badge('claude', t('onlyTotal'), 'orch');
          })(),
        ]);
      },
    },
  };
  const TASK_IDS = Object.keys(TASKS);

  function mount(root, opts) {
    opts = opts || {};
    let task = TASKS[opts.sub] ? opts.sub : 'feature';
    let player = null;

    const intro = h('div', { class: 'muted topo-intro' });
    const taskSeg = h('div', { class: 'seg seg-sm' });
    TASK_IDS.forEach((id) => {
      const b = h('button', { type: 'button', class: id === task ? 'on' : '', dataset: { id } }, t(`task.${id}`));
      b.onclick = () => {
        task = id;
        taskSeg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.id === id));
        if (opts.setSub) opts.setSub(id);
        intro.textContent = t(`intro.${id}`);
        player.setScenario(scenario());
      };
      taskSeg.appendChild(b);
    });
    intro.textContent = t(`intro.${task}`);

    const grid = h('div', { class: 'topo-grid' });
    const P = {};
    PANELS.forEach((p) => {
      const svg = V.svg(PW, 290);
      const cap = h('div', { class: 'topo-cap' });
      const fill = h('b'), val = h('em');
      const through = h('b'), around = h('b');
      const focusBtn = h('button', { type: 'button', class: 'icon-btn topo-focus', title: t('focus'), 'aria-label': t('focus') }, '⤢');
      const el = h('div', { class: 'topo-panel', dataset: { id: p.id } },
        h('div', { class: 'topo-head' }, V.icon(p.icon, 24),
          h('div', null, h('b', null, t(`p.${p.id}`)), h('small', null, t(`p.${p.id}Sub`))), focusBtn),
        h('div', { class: 'lab-stage' }, svg, h('span', { class: `badge b-${p.status} topo-badge` }, p.badge ? t(p.badge) : A.STATUS[p.status])),
        h('div', { class: 'topo-meter' }, h('span', null, t(`coord.${p.id}`)), h('i', null, fill), val),
        h('div', { class: 'topo-cnt' }, h('span', null, `${t('cnt.through')} `, through), h('span', null, `${t('cnt.around')} `, around)),
        cap);
      focusBtn.onclick = () => {
        const on = grid.dataset.focus !== p.id;
        if (on) grid.dataset.focus = p.id; else delete grid.dataset.focus;
        grid.querySelectorAll('.topo-focus').forEach((b) => { const me = on && b === focusBtn; b.textContent = me ? '⤡' : '⤢'; b.title = me ? t('unfocus') : t('focus'); });
      };
      grid.appendChild(el);
      P[p.id] = {
        svg, cap, el, coord: p.coord, g: null, units: 0, through: 0, around: 0, cells: [], next: 0, doneN: 0,
        draw() {
          const cap2 = TASKS[task].cap;
          fill.style.width = `${Math.min(100, (this.units / cap2) * 100)}%`;
          el.classList.toggle('full', this.units >= cap2);
          val.textContent = this.units >= cap2 ? t('meter.full') : '';
          through.textContent = String(this.through); around.textContent = String(this.around);
        },
        left() { return this.cells.length - this.next; },
        take(n) { const from = this.next; this.next = Math.min(this.cells.length, this.next + n); for (let i = from; i < this.next; i++) this.cells[i].setAttribute('class', 'topo-file busy'); return [from, this.next]; },
        finish([a, b]) { for (let i = a; i < b; i++) this.cells[i].setAttribute('class', 'topo-file done'); },
      };
    });

    const table = compareTable();
    const playerHost = h('div');
    root.append(
      h('div', { class: 'lab-row' }, h('span', { class: 'kicker' }, t('task')), taskSeg), intro,
      grid, V.legend(['orch', 'work', 'eval', 'code', 'state'], { lines: true }), playerHost, table.el);

    function setCaps(i, key) {
      PANELS.forEach((p) => {
        const c = P[p.id].cap;
        c.innerHTML = t(`${key}.${i + 1}.${p.id}`);
        c.classList.remove('cap-in'); void c.offsetWidth; c.classList.add('cap-in');
      });
    }

    function scenario() {
      const T0 = TASKS[task];
      const key = { feature: 'f', independent: 'i', migration: 'm', failure: 'x' }[task];
      return {
        steps: T0.steps.length,
        done: t(`${key}.done`),
        reset() {
          table.mark(null);
          PANELS.forEach((p) => {
            const Q = P[p.id];
            Q.svg.innerHTML = '';
            Q.svg.setAttribute('viewBox', `0 0 ${PW} ${T0.height}`);
            Q.g = new V.Graph(Q.svg, player ? player.clock : null, T0.spec(p.id));
            Q.units = 0; Q.through = 0; Q.around = 0; Q.cells = []; Q.next = 0; Q.reported = false;
            Q.cap.innerHTML = '';
            Q.g.onSend = (a, b, o) => {
              if (a === Q.coord || b === Q.coord) { Q.through++; Q.units += b === Q.coord ? (o.w == null ? 2 : o.w) : 1; } else Q.around++;
              Q.draw();
            };
            if (T0.files) {
              const g = s('g', { class: 'topo-files' });
              for (let i = 0; i < 100; i++) {
                const c = s('rect', { class: 'topo-file', x: 94 + (i % 10) * 11.4, y: GRID_Y + Math.floor(i / 10) * 11.4, width: 9, height: 9, rx: 2 });
                g.appendChild(c); Q.cells.push(c);
              }
              Q.g.gGroups.appendChild(g);
            }
            Q.draw();
          });
        },
        async run(r) {
          PANELS.forEach((p) => { P[p.id].g.clock = player.clock; });
          const go = async (i) => {
            await r.step(t(T0.steps[i][0]));
            setCaps(i, key);
            table.mark(T0.steps[i][1]);
          };
          await T0.run(r, P, go);
        },
      };
    }

    player = V.player(playerHost, Object.assign(scenario(), { observe: grid }));
    return { destroy: () => player.destroy() };
  }

  function compareTable() {
    const trs = ROWS.map((i) => h('tr', null, h('td', null, t(`row.${i}`)), PANELS.map((p) => h('td', null, t(`cell.${i}.${p.id}`)))));
    const el = h('div', { class: 'tbl-wrap topo-tbl', style: { marginTop: '14px' } },
      h('table', { class: 'tbl' },
        h('thead', null, h('tr', null, h('th', null, ''), PANELS.map((p) => h('th', null, t(`p.${p.id}`))))),
        h('tbody', null, trs)));
    return { el, mark(i) { trs.forEach((tr, k) => tr.classList.toggle('on', k === i)); } };
  }

  A.addLab({ id: 'topologies', T, icon: '⋔', chapter: 'teams', mount });
})();
