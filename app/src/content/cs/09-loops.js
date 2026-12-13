ATLAS.addChapter({
  lang: 'cs',
  id: 'loops',
  num: 9,
  part: 'cc',
  title: 'Smyčky, cíle a gates',
  subtitle: 'Loop engineering: co svěříš agentovi a kde ho zastavíš',
  lead: 'Smyčka je agent, který opakuje práci až do podmínky zastavení. Kapitola jde po žebříku delegování: kontrola, podmínka zastavení, trigger, samotný prompt. A rozebírá, čím jistit každou příčku: /goal, /loop, scheduled tasks a gates na hoocích.',
  checked: '2026-11-26',
  related: ['workflows', 'teams', 'subagents'],
  blocks: [
    { type: 'section', id: 'goal', title: 'Smyčky a /goal' },
    {
      type: 'concept',
      id: 'loop-vocab',
      title: 'Slovník loop engineeringu',
      essence: 'Smyčka je agent, který opakuje cykly práce, dokud není splněna podmínka zastavení. Harness je všechno kolem modelu, co tu smyčku drží.',
      body: '<p>Definice od týmu Claude Code: <b>smyčka je agent, který opakuje cykly práce, dokud není splněna podmínka zastavení.</b></p><ul><li><b>Loop engineering</b> — navrhování takových smyček místo ručního promptování každého kroku.</li><li><b>Harness</b> — všechno kolem modelu: smyčka, nástroje, oprávnění, správa kontextu, paměť, gates.</li><li><b>Ralph technique</b> — agent v primitivní <code>while</code> smyčce proti written spec, pokaždé čerstvá instance.</li><li><b>Evaluator–optimizer</b> — samostatný agent nebo model kontroluje výsledek a posílá ho k přepracování.</li></ul><p>Každá smyčka má tři otázky: co ji spouští, kdo rozhoduje, že je hotovo, a co ji zastaví, když „hotovo“ nenastane.</p>',
      status: 'principle',
      sources: [{ title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' }]
    },
    {
      type: 'concept',
      id: 'harness-ladder',
      title: 'Žebřík harnessu',
      essence: 'Přejít o úroveň výš, jen když ta současná přestala stačit. Většina úkolů zůstává u jednoho agenta.',
      body: '<p>Poznámky stavěly žebřík ze tří úrovní: subagents (jedna relace, soubory <code>.claude/agents/*.md</code>, nulový kód) → agent teams (několik relací, společný task list) → Claude Agent SDK (vlastní smyčka a vlastní gates v kódu). Každý krok nahoru ospravedlňoval konkrétní nedostatek: je potřeba komunikace mezi workery — teams; je potřeba deterministická logika opakování — SDK.</p><p>Druhý nedostatek teď pokrývají dynamic workflows: logika opakování žije v JS skriptu přímo v Claude Code. SDK zůstává pro vlastní engine nad API. Pravidlo platí dál: <b>přejdi výš, jen když současná úroveň přestala stačit</b>.</p>',
      when: ['láká to „rovnou do multi-agent“: nejdřív pojmenuj, co přesně současné úrovni chybí'],
      cc: 'Teams jsou pořád experimental, zapínají se přes <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS</code>. Pro cloud jsou Projects a Managed Agents.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Deterministickou logiku opakování, kvůli které poznámky stoupaly až k Agent SDK, teď pokrývají dynamic workflows uvnitř Claude Code.',
      sources: [
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'four-loops',
      title: 'Čtyři typy smyček',
      essence: 'Turn-based, goal-based, time-based, proactive: každá příčka svěří agentovi další věc — kontrolu, podmínku zastavení, trigger, samotný prompt.',
      body: '<p>Typy smyček tvoří žebřík delegování. Na každé příčce svěříš agentovi další věc:</p><ol><li><b>Turn-based</b> — kontrolu: Claude sám rozhoduje, že je hotovo (skills pro sebekontrolu).</li><li><b>Goal-based</b> — podmínku zastavení: smyčka běží, dokud podmínka není splněná nebo nedojde limit turnů (<code>/goal</code>).</li><li><b>Time-based</b> — trigger: práci spouští interval (<code>/loop</code>, <code>/schedule</code>).</li><li><b>Proactive</b> — samotný prompt: práci spouští událost nebo rozvrh bez člověka (všechno výše plus dynamic workflows a auto mode).</li></ol><p>Každá příčka přidává riziko. Stoupej po jedné, až si ta předchozí zaslouží důvěru.</p>',
      status: 'principle',
      sources: [{ title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' }]
    },
    {
      type: 'table',
      title: 'Čtyři smyčky: trigger a zastavení',
      head: ['Smyčka', 'Trigger', 'Zastavení', 'K čemu'],
      rows: [
        ['Turn-based', 'tvůj prompt', 'Claude usoudil, že je hotovo', 'krátké jednorázové úkoly'],
        ['Goal-based', 'tvůj prompt', 'podmínka splněná nebo limit turnů', 'existují ověřitelná kritéria ukončení'],
        ['Time-based', 'časový interval', 'zrušil jsi ji nebo práce skončila', 'opakující se práce, externí systémy'],
        ['Proactive', 'událost nebo rozvrh, bez člověka', 'každý úkol — podle vlastního cíle; scheduled task — dokud ho nevypneš', 'proudy dobře definované práce']
      ]
    },
    {
      type: 'concept',
      id: 'goal-evaluator',
      title: '/goal: evaluator po každém turnu',
      essence: 'Po každém turnu samostatný small fast model přečte transkript a vynese verdikt: not met, met nebo impossible.',
      body: '<p>Pod kapotou <code>/goal</code> je session-scoped prompt-based Stop hook. Turn startuje hned, podmínka funguje jako direktiva. Když Claude dokončí turn, evaluator (tvůj small fast model, ve výchozím stavu Haiku) dostane transkript a podmínku a vynese jeden ze tří verdiktů:</p><ul><li><b>not met</b> — důvod se stane nápovědou pro další turn;</li><li><b>met</b> — cíl je splněný a ruší se;</li><li><b>impossible</b> — cíl se zruší sám, smyčka se netočí naprázdno.</li></ul><p>Evaluator <b>nevolá nástroje</b>: soudí jen podle toho, co už je v transkriptu. Smyčka se navíc zastaví, když Claude několik turnů po sobě nezavolá žádný nástroj.</p>',
      cc: 'Je potřeba v2.1.139+ a přijatý trust dialog; nefunguje s <code>disableAllHooks</code> a <code>allowManagedHooksOnly</code>. Interval check-inu: <code>CLAUDE_CODE_GOAL_CHECKIN_MINUTES</code>.',
      others: 'Codex: <code>/goal</code> od verze 0.128.0, a pokud příkaz v seznamu chybí, zapíná se flagem <code>features.goals</code>. Samostatný evaluator tu není: cíl se ukládá jako stav vlákna a model ho sám označí za splněný, ale až po auditu podle důkazů (změněné soubory, testy); vyčerpaný budget není splnění. Cursor CLI: <code>/goal [objective]</code> dává agentovi „long-lived objective“, stav rolling out.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Dřív: evaluator odpovídá yes/no. Teď tři verdikty (včetně impossible), stop po několika turnech bez nástrojů, odložené hodnocení při práci na pozadí a check-in jednou za 30 minut.',
      sources: [
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' },
        { title: 'OpenAI Cookbook: Using Goals in Codex', url: 'https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex' },
        { title: 'Cursor docs: CLI slash commands', url: 'https://cursor.com/docs/cli/reference/slash-commands' }
      ]
    },
    {
      type: 'steps',
      title: 'Jedna otáčka /goal',
      items: [
        { title: 'Nastavíš cíl', html: '<code>/goal podmínka</code>: turn startuje hned, podmínka funguje jako direktiva.' },
        { title: 'Claude pracuje', html: 'běžný turn: kontext, akce, kontrola.' },
        { title: 'Evaluator čte transkript', html: 'small fast model dostane transkript a podmínku. Nástroje nevolá.' },
        { title: 'Verdikt', html: '<b>not met</b> — důvod jde jako nápověda do dalšího turnu; <b>met</b> — cíl je zrušený; <b>impossible</b> — cíl se zrušil sám.' },
        { title: 'Zvláštní případy', html: 'Dokud běží subagenti na pozadí, hodnocení se odkládá: check-in každých 30 minut s backoffem. Několik turnů bez volání nástrojů — stop. Neodstranitelná chyba cíl zruší, dočasná vede k automatickému retry nebo pauze.' }
      ]
    },
    {
      type: 'concept',
      id: 'goal-condition',
      title: 'Jak psát podmínku pro /goal',
      essence: 'Jeden měřitelný koncový stav, způsob, jak ho doložit ve výstupu, a omezení, která se nesmí porušit. Plus turn cap.',
      body: '<p>Evaluator vidí jen transkript, takže podmínka se musí dát doložit výstupem Claude. Ne „kód je lepší“, ale „pytest skončí s kódem 0“.</p><p>Dobrá podmínka = <b>jeden měřitelný koncový stav + způsob doložení + omezení, která se nesmí porušit</b>. Turn cap se píše textem přímo do podmínky: „nebo stop po 15 turnech“. Je to pojistka pro případ, kdy „hotovo“ nenastává a verdikt impossible nepřichází.</p><ul><li>limit podmínky je 4 000 znaků;</li><li>jeden cíl na relaci;</li><li><code>/goal</code> bez argumentů — status, turny, tokeny; <code>/goal clear</code> — zrušit.</li></ul>',
      when: ['existuje ověřitelné kritérium ukončení: testy, linter, typy'],
      whenNot: ['kritérium je subjektivní („udělej to hezčí“): evaluator nemá čím ho doložit'],
      cc: 'Headless: <code>claude -p "/goal …"</code> projede celou smyčku. Přidej <code>--output-format stream-json --verbose</code>, jinak se až do konce nic nevypíše.',
      others: 'Cookbook Codexu doporučuje stejnou trojici: výsledek, způsob ověření (test, benchmark, výstup příkazu) a omezení, která se nesmí porušit.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' },
        { title: 'OpenAI Cookbook: Using Goals in Codex', url: 'https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex' }
      ]
    },
    {
      type: 'code',
      lang: 'text',
      title: 'Podmínka pro Python projekt',
      code: '/goal všechny testy v tests/api procházejí, pytest exit 0, ruff a mypy čisté,\nsoubory mimo src/api beze změny, nebo stop po 15 turnech'
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Nastavíš /goal „kód v app/api je čistší a srozumitelnější, nebo stop po 20 turnech“. Claude turn za turnem dělá další a další drobné úpravy a smyčka dojde až k limitu. Co je špatně?',
      options: [
        { t: 'Podmínka se nedá doložit výstupem Claude', ok: true, why: 'Evaluator nevolá nástroje a soudí jen podle transkriptu, a „čistší“ se v transkriptu doložit nedá. Je potřeba měřitelný stav: „ruff a mypy čisté, pytest exit 0, soubory mimo app/api beze změny“.' },
        { t: 'Haiku je jako evaluator příliš slabý: nastav silný model', ok: false, why: 'Silný evaluator také vidí jen transkript. Subjektivní „čistší“ bez ověřitelného kritéria nedoloží žádný model.' },
        { t: 'Turn cap je moc velký: evaluator čeká na konec limitu', ok: false, why: 'Verdikt se vynáší po každém turnu. Turn cap je jen pojistka pro případ, že „hotovo“ nenastane.' },
        { t: 'Mělo se to spustit přes /loop', ok: false, why: '/loop dává časový trigger, ne podmínku zastavení. Problém je ve formulaci podmínky, ne v mechanismu.' }
      ]
    },
    { type: 'section', id: 'schedule', title: 'Plánování a proaktivní smyčky' },
    {
      type: 'concept',
      id: 'loop-vs-schedule',
      title: '/loop, desktop task nebo cloud scheduled task',
      essence: 'Volba podle dvou otázek: musí práce přežít zavření notebooku a potřebuje přístup k lokálním souborům?',
      body: '<p>Time-based smyčku spouštějí tři mechanismy:</p><ul><li><b><code>/loop</code></b> — lokálně, dokud je relace otevřená; interval od 1 minuty;</li><li><b>desktop scheduled task</b> — lokálně, s plným přístupem k souborovému systému;</li><li><b>cloud scheduled task</b> (dřívější routines) — na infrastruktuře Anthropic s čerstvým clone; interval od 1 hodiny. Spouští se podle rozvrhu, přes HTTP API nebo událostí z GitHubu.</li></ul><p>Odtud rozhodovací strom. Nemusí přežít zavření notebooku — <code>/loop</code>. Musí a jsou potřeba lokální soubory — desktop task. Musí a lokální soubory potřeba nejsou — cloud.</p>',
      cc: '<code>/schedule</code>, alias <code>/routines</code>. Cloud scheduled tasks jsou ve stavu research preview.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Routines byly přejmenovány na cloud scheduled tasks (/schedule, alias /routines, research preview); kromě rozvrhu je spouští HTTP API a události z GitHubu.',
      sources: [
        { title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' },
        { title: 'Claude Code docs: Routines', url: 'https://code.claude.com/docs/en/routines' }
      ]
    },
    {
      type: 'concept',
      id: 'loop-modes',
      title: '/loop bez intervalu a Monitor',
      essence: 'Bez intervalu si Claude sám volí pauzu mezi iteracemi; holý /loop spustí maintenance prompt nebo tvůj loop.md.',
      body: '<p><code>/loop</code> má tři formy:</p><ul><li><code>/loop 5m …</code> — pevný interval;</li><li><code>/loop …</code> bez intervalu — self-paced: Claude si sám volí pauzu od 1 minuty do 1 hodiny;</li><li>holý <code>/loop</code> — vestavěný maintenance prompt nebo tvůj <code>loop.md</code>.</li></ul><p>Pokud smyčka ve skutečnosti čeká na událost (CI, deploy, řádek v logu), polling podle časovače pálí iterace naprázdno. Na to je nástroj <b>Monitor</b>: skript na pozadí streamuje řádky do relace a Claude na ně reaguje, místo aby kontroloval podle rozvrhu.</p>',
      when: ['frekvence změn je nepředvídatelná: ať si Claude volí pauzu sám', 'čekáš na událost — Monitor místo pollingu'],
      cc: 'Všechno, co běží na pozadí v aktuální relaci, včetně goal, <code>/loop</code> a forků, je vidět v <code>/tasks</code>.',
      cost: 'Každá iterace je turn modelu. Interval vybírej podle frekvence skutečných změn.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Nové: /loop bez intervalu si sám volí pauzu od 1 minuty do 1 hodiny, holý /loop spustí maintenance prompt nebo loop.md a na čekání na události je Monitor.',
      sources: [{ title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' }]
    },
    {
      type: 'concept',
      id: 'proactive-composition',
      title: 'Skladba proactive smyčky',
      essence: 'Rozvrh dává trigger, /goal drží podmínku běhu, workflow generuje řešení, judge vyřazuje ta špatná.',
      body: '<p>Proactive smyčka se skládá z už známých částí a každá má svou roli:</p><ul><li><b>rozvrh</b> — trigger;</li><li><b><code>/goal</code></b> — podmínka zastavení celého běhu;</li><li><b>dynamic workflow</b> — generování: několik řešení v paralelních worktrees;</li><li><b>judge agent</b> — adversariální review, které vrací slabá řešení zpátky do workflow;</li><li><b>auto mode</b> — aby workflow nestál na žádostech o povolení.</li></ul><p>Člověk v tomhle okruhu nepromptuje kroky. Zadává cíl, omezení a kritéria pro judge a zapojuje příčky po jedné.</p>',
      others: 'LangChain (11.2026) tomu posunu říká „from tasks to goals“: úkol je ohraničená akce (opravit bug), cíl je trvající výsledek (vést blog), ne podmínka zastavení jako u <code>/goal</code>. Agent s cílem pracuje na pozadí podle heartbeatu, cronu a událostí a pokrok se měří metrikou spolu s explicitní zpětnou vazbou člověka: slepě optimalizovat metriku není rozumné. Trvající odpovědnost neznamená, že agent musí pořád něco dělat: „Sometimes doing nothing is the right action“.',
      status: 'principle',
      sources: [
        { title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' },
        { title: 'LangChain: From tasks to goals', url: 'https://www.langchain.com/blog/from-tasks-to-goals' }
      ]
    },
    {
      type: 'steps',
      title: 'Příklad: zpracování bug reportů jednou za hodinu',
      items: [
        { title: '/schedule, jednou za hodinu', html: 'zkontrolovat zdroj bug reportů.' },
        { title: '/goal', html: '„všechny reporty z tohoto běhu jsou zpracované a zodpovězené“.' },
        { title: 'Dynamic workflow', html: 'tři řešení v paralelních worktrees.' },
        { title: 'Judge agent', html: 'adversariální review. Neprošlo — zpět do workflow; prošlo — úkol je uzavřený.' },
        { title: 'Znovu /goal', html: 'evaluator ověří, jestli je všechno zpracované; pokud ne — další report.' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'ultracode v rozvrhu nezabere',
      html: '<p>Klíčové slovo <code>ultracode</code> spouští workflow jen v promptu napsaném ručně. V <code>-p</code>, scheduled task a webhooku neplatí. Pokud má proactive smyčka spouštět workflow, nespoléhej na toto slovo v promptu úkolu.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Každou noc je potřeba pustit e2e testy proti stagingu a rozebrat ty, které spadly, i když je notebook zavřený. Lokální soubory potřeba nejsou, stačí repozitář. Co zvolíš?',
      options: [
        { t: 'Cloud scheduled task přes /schedule', ok: true, why: 'Běží na infrastruktuře Anthropic s čerstvým clone a nezávisí na notebooku. Interval je od 1 hodiny a nočnímu spuštění to stačí.' },
        { t: '/loop s denním intervalem v otevřené relaci', ok: false, why: '/loop žije, dokud je relace otevřená: zavřeš notebook a smyčka se zastaví.' },
        { t: 'Desktop scheduled task', ok: false, why: 'Podle rozhodovacího stromu se desktop task volí, když je potřeba přístup k lokálnímu souborovému systému. Tady potřeba není a cloud na tvém stroji nezávisí.' },
        { t: '/goal „všechny e2e zelené“', ok: false, why: '/goal dává podmínku zastavení, ne trigger: každou noc by ho někdo musel spustit.' }
      ]
    },
    { type: 'section', id: 'gates', title: 'Gates na hookách' },
    {
      type: 'concept',
      id: 'control-levels',
      title: 'Úrovně kontroly: od promptu po hook',
      essence: 'Kritéria v promptu → /goal → hook s exit code 2. Jen hook zaručí „nejde zavřít, dokud není zeleno“.',
      body: '<ol><li><b>Kritéria v promptu</b> — „schvaluj jen plány s pokrytím testy“. Flexibilní, ale stojí na úsudku modelu. Tak funguje plan approval u leada.</li><li><b><code>/goal</code></b> — samostatný evaluator model kontroluje podmínku po každém turnu, ale jen podle transkriptu.</li><li><b>Hook s exit code 2</b> — deterministický skript: ne úsudek modelu, ale návratový kód.</li></ol><p>Hooky teď nejsou jen typu <code>command</code>. Typ <code>agent</code> (experimental) spustí subagenta jako checker s Read/Grep/Glob: na rozdíl od evaluatoru <code>/goal</code> se sám dívá do souborů. Dále jsou <code>prompt</code> (na něm je postavený <code>/goal</code>), <code>http</code> a <code>mcp_tool</code>.</p>',
      cc: 'Nové události hooků: <code>PostToolBatch</code>, <code>StopFailure</code>, <code>PermissionDenied</code>, <code>PreModelSwitch</code> a další.',
      cost: 'Čím tvrdší úroveň, tím menší flexibilita: skript nepochopí „skoro zeleno“, zato ho nepřemluvíš.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Kromě command hooků přibyly typy agent (subagent-checker s Read/Grep/Glob), http a mcp_tool a také nové události jako PostToolBatch a StopFailure.',
      sources: [
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' }
      ]
    },
    {
      type: 'concept',
      id: 'hook-gates',
      title: 'Gates na hoocích úkolů',
      essence: 'TaskCreated, TaskCompleted a TeammateIdle s exit code 2 nedovolí úkol vytvořit, uzavřít ho nebo přejít do idle a vrátí feedback.',
      body: '<p>Hooky na událostech task listu mění kritérium hotovosti v kód. Skript dostane událost, zkontroluje, co má, a skončí s kódem 2: akce se zablokuje a agent dostane feedback.</p><p>Kanonický gate je <code>TaskCompleted</code>, který spouští pytest + ruff + mypy. Dokud není zeleno, úkol nejde uzavřít a agent se dozví, co přesně spadlo. <code>TeammateIdle</code> nepustí teammate do idle a nechá ho pracovat. <code>TaskCreated</code> odmítne špatně zadaný úkol už na vstupu.</p>',
      when: ['před zapnutím agent teams: nejdřív <code>TaskCompleted</code> s exit code 2 při červených testech'],
      cc: 'Vedle toho plan approval: teammate zůstává v read-only plan mode, dokud lead plán neschválí. Lead rozhoduje sám, podle kritérií z tvého promptu.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    {
      type: 'table',
      title: 'Co udělá exit code 2',
      head: ['Hook', 'Kdy se spustí', 'Co udělá exit code 2'],
      rows: [
        ['<code>TaskCreated</code>', 'vytváří se úkol', 'zabrání vytvoření a pošle feedback'],
        ['<code>TaskCompleted</code>', 'úkol se označuje jako hotový', 'zabrání uzavření a pošle feedback'],
        ['<code>TeammateIdle</code>', 'teammate se chystá přejít do idle', 'pošle feedback a nechá ho pracovat']
      ]
    },
    {
      type: 'table',
      title: 'Minimální sada příkazů',
      head: ['Příkaz', 'Co dává', 'Co se změnilo od července'],
      rows: [
        ['<code>/goal</code> bez argumentů', 'status cíle, turny, spotřebované tokeny', '—'],
        ['<code>/goal clear</code>', 'zrušit cíl', '—'],
        ['<code>/loop</code>', 'lokální smyčka, dokud je relace otevřená', 'bez intervalu — self-paced; holý — maintenance prompt nebo <code>loop.md</code>'],
        ['<code>/schedule</code>', 'cloud scheduled task', 'dřívější routines; alias <code>/routines</code>'],
        ['<code>/tasks</code>', 'všechno na pozadí v aktuální relaci', 'od 2.1.329 ukazuje i goal, <code>/loop</code>, forky'],
        ['<code>/usage</code>', 'spotřeba podle skills, subagentů, MCP', '—'],
        ['<code>/workflows</code>', 'obrazovka průběhu dynamic workflows', 'dřív: spotřeba jednotlivých agentů'],
        ['<kbd>Shift+Tab</kbd>', 'přepíná režim oprávnění', 'delegate mode v dokumentaci už není: aby lead nepracoval sám, řekni mu to slovy']
      ]
    },
  ]
});
