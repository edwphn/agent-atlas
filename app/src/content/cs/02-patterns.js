ATLAS.addChapter({
  lang: 'cs',
  id: 'patterns',
  num: 2,
  part: 'base',
  title: 'Workflow patterns a autonomní agent',
  subtitle: 'Pět šablon, agentní smyčka a jak je skládat',
  lead: 'Pět workflow patterns jsou hotové šablony z augmented LLM, autonomní agent je LLM s nástroji ve smyčce. U každého: jak funguje, kdy ho použít a čím ho v Claude Code udělat k listopadu 2026. Na konci: jak stejné patterns nazývají jiní vendoři, čím se handoff liší od volání agenta jako tool a co víme o decentralizovaných schématech.',
  checked: '2026-11-26',
  related: ['basics', 'research', 'landscape', 'outdated'],
  blocks: [
    { type: 'section', id: 'workflows', title: 'Pět workflow patterns' },
    {
      type: 'concept',
      id: 'overview',
      title: 'Pattern = jak kód propojuje volání',
      essence: 'Ve všech pěti patterns určuje vazby mezi voláními LLM kód. Liší se tím, kdo rozhoduje, kam jít dál a kolik bude kroků.',
      body: '<p>Uzel patternu je volání augmented LLM, hrana je předání výstupu dál. Kdo co rozhoduje:</p><ul><li><b>Prompt chaining</b>: pořadí kroků je zafixované v kódu;</li><li><b>Routing</b>: klasifikátor vybírá jednu větev z daných;</li><li><b>Parallelization</b>: kód spouští daná volání současně a agreguje je;</li><li><b>Orchestrator–workers</b>: LLM sám rozhoduje, na jaké podúkoly vstup rozdělit;</li><li><b>Evaluator–optimizer</b>: LLM rozhoduje, jestli výsledek přijmout, nebo vrátit k přepracování.</li></ul><p>Čím víc rozhodnutí má model, tím blíž je pattern agentovi. Autonomní agent rozhoduje o všem sám, včetně okamžiku, kdy skončit.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Cookbook: basic workflow patterns', url: 'https://platform.claude.com/cookbook/patterns-agents-basic-workflows' }
      ]
    },
    { type: 'lab', id: 'patterns' },
    {
      type: 'concept',
      id: 'chaining',
      title: 'Prompt chaining',
      essence: 'Úkol se rozdělí na pevnou posloupnost volání, mezi kroky stojí programové kontroly (gate).',
      body: '<p>Každé volání dostane výstup předchozího. Mezi kroky jde vložit <b>gate</b> — kontrolu v kódu. Když krok vykolejí, proces se zastaví nebo vrátí zpět, místo aby chybu táhl dál.</p><p>Výměna: platíš latencí, protože volání je víc, a získáš přesnost, protože každé volání řeší jednodušší úkol.</p><p>Příklady: vygenerovat marketingový text a pak ho přeložit. Napsat osnovu dokumentu, zkontrolovat ji proti kritériím a pak podle ní psát dokument.</p>',
      when: ['úkol se čistě rozkládá na pevné podúkoly'],
      whenNot: ['počet a pořadí kroků závisí na vstupu'],
      cc: 'Plan mode (plán → schválení → provedení), skill s pevnou posloupností kroků, hooky jako programové gates mezi kroky.',
      cost: 'Latence roste s počtem kroků.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' }
      ]
    },
    {
      type: 'concept',
      id: 'routing',
      title: 'Routing',
      essence: 'Klasifikátor určí typ vstupu a pošle ho do specializované větve s vlastním úzkým promptem a nástroji.',
      body: '<p>Nejdřív klasifikátor (LLM nebo běžný ML model) zařadí vstup do kategorie. Pak vstup zpracuje větev vyladěná jen pro tuto kategorii.</p><p>Proč: bez routingu musíš jeden prompt optimalizovat pro všechny typy vstupu najednou a zlepšení pro jeden typ zhorší kvalitu u ostatních. Routing rozděluje odpovědnost.</p><p>Příklady: obecné dotazy, vratky a technická podpora jdou do různých procesů. Jednoduché časté dotazy jdou na levný rychlý model, složité a netypické na silnější.</p>',
      when: ['existují rozlišitelné kategorie, které je lepší zpracovat zvlášť', 'klasifikace je dostatečně přesná'],
      whenNot: ['kategorie jsou rozmazané a klasifikátor se často plete'],
      cc: 'Volba modelu a effort level, podmínky v CLAUDE.md, výběr subagenta podle pole <code>description</code>. Routing podle modelu teď dělá i <b>advisor tool</b> (experimental): levný model vede práci a radí se se silným před volbou přístupu, při opakující se chybě a před „hotovo“. Zapíná se přes <code>/advisor</code>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'K routingu podle modelu přibyl advisor tool: levný model vede práci, silný se zapojí jen v rozhodovacích bodech.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' }
      ]
    },
    {
      type: 'concept',
      id: 'parallelization',
      title: 'Parallelization: sectioning a voting',
      essence: 'Několik volání běží současně, kód sbírá výsledky. Sectioning dělí úkol na části, voting řeší jeden úkol několikrát.',
      body: '<p><b>Sectioning</b>: nezávislé podúkoly běží paralelně, kód odpovědi spojí. Příklad: jedna instance odpovídá na dotaz, druhá ho paralelně prověřuje na nepřípustný obsah. Funguje to líp, než když obě role spojíš v jednom volání.</p><p><b>Voting</b>: jeden úkol se řeší několikrát, výsledek určí práh hlasů. Příklad: review kódu na zranitelnosti několika různými prompty.</p><p>Postřeh z článku: u složitého úkolu s několika kritérii model funguje líp, když každé kritérium zpracuje samostatné volání. Pozornost se netříští.</p>',
      when: ['podúkoly jsou nezávislé a záleží na rychlosti', 'pro jistotu potřebuješ několik nezávislých pokusů nebo pohledů'],
      whenNot: ['kroky na sobě závisejí'],
      cc: '<b>Sectioning</b>: subagenti na nezávislé aspekty; <code>/batch</code> rozdělí jednu velkou úpravu mezi 5–30 subagentů, každého ve vlastním worktree. <b>Voting</b>: několik teammates se stejným úkolem a různými úhly pohledu; vestavěný <code>/deep-research</code> křížově ověřuje zdroje a hlasuje o každém tvrzení.',
      others: 'LLM council od Karpathyho je voting napříč různými modely s křížovým hodnocením: modely odpovídají nezávisle, pak každý seřadí odpovědi ostatních bez jmen autorů a model-předseda sestaví výsledek. Je to open-source „sobotní hack“ bez podpory a bez měření kvality.',
      cost: 'Volání je N-krát víc; agregaci a práh hlasů určuje kód.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Pro sectioning je tu /batch (5–30 subagentů ve vlastních worktrees), pro voting — /deep-research s hlasováním o každém tvrzení.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'GitHub: karpathy/llm-council', url: 'https://github.com/karpathy/llm-council' }
      ]
    },
    {
      type: 'versus',
      title: 'Sectioning, nebo voting',
      left: { title: 'Sectioning', items: ['různé podúkoly jednoho vstupu', 'každé volání vidí svůj kus nebo svůj aspekt', 'agregace spojuje části', 'cíl: rychlost nebo soustředění pozornosti'] },
      right: { title: 'Voting', items: ['tentýž úkol N-krát', 'volání s různými prompty nebo prahy', 'agregace sčítá hlasy', 'cíl: jistota a vyvážení falešných poplachů'] }
    },
    {
      type: 'concept',
      id: 'orchestrator-workers',
      title: 'Orchestrator–workers',
      essence: 'Centrální LLM za běhu rozhoduje, na jaké podúkoly vstup rozdělit, rozdá je workerům a syntetizuje odpovědi.',
      body: '<p>Topologicky se podobá sectioningu, ale podúkoly <b>nejsou předem dané</b>: jejich skladbu a počet volí orchestrator podle konkrétního vstupu. V tom je zdroj flexibility.</p><p>Jak teče kontext: plán žije v kontextu orchestratora. Worker dostane jen svůj podúkol a vrátí výsledek, výsledky zase spojuje orchestrator.</p><p>Kdy použít: složité úkoly, kde skladbu podúkolů nejde předpovědět. Příklad z článku: v programování závisí počet souborů, které je potřeba změnit, i povaha úpravy v každém z nich na samotném úkolu. Další příklad je vyhledávání se sběrem a analýzou informací z mnoha zdrojů.</p>',
      cc: 'Main session + subagenti nebo team lead + teammates: plán drží Claude turn za turnem. Ve velkém měřítku <b>dynamic workflows</b>: Claude napíše JS skript pro daný úkol, runtime ho spustí na pozadí, mezivýsledky žijí v proměnných skriptu a do kontextu Claude přijde jen výsledek. Spuštění: požádat o „use a workflow“ nebo vložit <code>ultracode</code> do ručně napsaného promptu.',
      cost: 'Všechny výsledky se sbíhají do kontextu orchestratora: velké výstupy stojí tokeny a při převyprávění ztrácejí detaily.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Pro velké měřítko přibyly dynamic workflows: plán drží skript, ne Claude, a za jeden běh jde spustit desítky až stovky agentů.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'evaluator-optimizer',
      title: 'Evaluator–optimizer',
      essence: 'Jedno volání generuje, druhé hodnotí podle explicitních kritérií a vrací kritiku, dokud výsledek nepřijme.',
      body: '<p>Generátor vydá návrh. Evaluator ho porovná s explicitními kritérii: když je přijatý, je to výstup; když je odmítnutý, kritika jde zpátky generátoru a smyčka se opakuje. Analogie: spisovatel, který text dotahuje podle připomínek.</p><p>Dva znaky, že pattern sedí:</p><ul><li>odpovědi se znatelně zlepší, když feedback formuluje člověk;</li><li>model dokáže takový feedback dát sám.</li></ul><p>Příklady: literární překlad, kde evaluator zachytí nuance, které napoprvé unikly; vyhledávání v několika roundech, kde evaluator rozhoduje, jestli je potřeba další round.</p>',
      when: ['existují explicitní kritéria hodnocení', 'iterace přinášejí měřitelné zlepšení'],
      whenNot: ['kritéria chybí a „dobře“ nejde zformulovat'],
      cc: '<code>/goal</code>: model v roli evaluatora kontroluje podmínku po každém turnu; plan approval u leada týmu; hook <code>TaskCompleted</code> s exit code 2. Nové: hooky <code>type: agent</code> (subagent-verifikátor s Read/Grep/Glob, experimental) a <b>outcomes</b> v Managed Agents: zadáš, jak vypadá „hotovo“, a rubriku, harness spustí gradera s odděleným kontextem a agent iteruje, dokud neprojde.',
      cost: 'Každý round znamená další generování a hodnocení. Bez stropu roundů smyčka nemusí konvergovat.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Přibyly agent hooky (subagent-verifikátor) a outcomes v Managed Agents, tedy evaluator–optimizer jako funkce platformy.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Managed Agents: Define outcomes', url: 'https://platform.claude.com/docs/en/managed-agents/define-outcomes' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Bot podpory v jednom promptu odpovídá zákazníkovi a zároveň prověřuje dotaz na nepřípustný obsah. Kvalita obou rolí klesla. Co uděláš?',
      options: [
        { t: 'Sectioning: jedno volání odpovídá, druhé paralelně prověřuje dotaz', ok: true, why: 'To je příklad z článku: oddělené role fungují líp než spojené v jednom volání a paralelní běh nepřidává latenci.' },
        { t: 'Voting: pustit tentýž spojený prompt třikrát a vzít většinu', ok: false, why: 'Hlasování zvyšuje jistotu odpovědi, ale role zůstávají smíchané v jednom promptu.' },
        { t: 'Evaluator–optimizer: evaluator zkontroluje hotovou odpověď a vrátí ji k přepracování', ok: false, why: 'Evaluator se na odpověď dívá až po vygenerování a točí smyčku přepracování. Prověření dotazu je samostatný nezávislý úkol, iterovat ho není potřeba.' },
        { t: 'Přesunout požadavky na kontrolu na konec systémového promptu a zvýraznit je velkými písmeny', ok: false, why: 'Role zůstává spojená: pozornost modelu se dál dělí mezi dva úkoly.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Potřebuješ přejmenovat pole v celém monorepu. Úprava je mechanická, souborů je několik set a na sobě nezávisejí. Čím to v Claude Code uděláš?',
      options: [
        { t: '/batch: úprava se rozdělí mezi 5–30 subagentů, každý ve vlastním worktree', ok: true, why: 'To je sectioning: části jsou nezávislé a worktrees brání workerům, aby si překáželi v souborech.' },
        { t: 'Agent team z pěti teammates, kteří se mezi sebou domluví', ok: false, why: 'Workeři si nemají co říct a teammates se do worktrees neizolují, soubory by se musely dělit ručně. A tým je dražší.' },
        { t: 'Advisor tool se silným modelem v roli poradce', ok: false, why: 'Advisor je routing podle modelu v rozhodovacích bodech. Paralelismus nepřináší, celá úprava půjde jedním proudem.' },
        { t: 'Jedna relace s /goal „všechny výskyty přejmenované, testy zelené“', ok: false, why: 'Zafunguje to, ale sekvenčně, a kontext jedné relace se zanese stovkami souborů. Nezávislé části se vyplatí rozdat paralelně.' }
      ]
    },
    { type: 'section', id: 'agents', title: 'Agent, kompozice a vazby mezi agenty' },
    {
      type: 'concept',
      id: 'autonomous-agent',
      title: 'Autonomní agent',
      essence: 'LLM, který používá nástroje ve smyčce a v každém kroku dostává ground truth z prostředí. Zastaví se sám nebo po dosažení limitu.',
      body: '<p>Mechanicky je to LLM, který používá nástroje ve smyčce na základě feedbacku z prostředí. Cesta není daná: plán drží sám model.</p><p>Agenti začali být možní, když modely dozrály ve čtyřech věcech: porozumění složitému vstupu, uvažování a plánování, spolehlivé používání nástrojů, zotavení z chyb.</p><p>Dvě podmínky, bez kterých smyčka nefunguje:</p><ul><li><b>ground truth v každém kroku</b>: výsledek volání, výstup spuštěného kódu. Bez něj agent nevidí svůj pokrok;</li><li><b>promyšlené nástroje</b> a jejich dokumentace.</li></ul>',
      when: ['otevřené úkoly, kde nejde předpovědět počet kroků', 'důvěryhodné prostředí a dostatečná důvěra v rozhodnutí modelu'],
      whenNot: ['cestu jde zafixovat v kódu'],
      cc: '<code>/goal</code> s turn cap v podmínce, <code>/loop</code>, <b>cloud scheduled tasks</b>: příkaz <code>/schedule</code> (alias <code>/routines</code>), research preview; triggery — časový plán, HTTP API, události GitHubu.',
      cost: 'Vyšší náklady a riziko kumulace chyb. Potřebuješ testy v sandboxu, guardrails a podmínku zastavení, třeba maximum iterací.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Routines se přejmenovaly na cloud scheduled tasks: příkaz /schedule, alias /routines, status research preview.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' },
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' }
      ]
    },
    {
      type: 'steps',
      title: 'Jeden průchod agentní smyčkou',
      items: [
        { title: 'Úkol', html: 'Člověk zadá příkaz nebo s agentem probírá úkol.' },
        { title: 'Plán a akce', html: 'Agent plánuje a volá nástroj.' },
        { title: 'Ground truth', html: 'Prostředí vrátí fakt: výsledek volání, výstup spuštěného kódu.' },
        { title: 'Vyhodnocení pokroku', html: 'Pokračovat — znovu akce. Je potřeba informace nebo úsudek — pauza a dotaz na člověka u checkpointu nebo blockeru. Hotovo — konec.' },
        { title: 'Limit iterací', html: 'Vynucené zastavení, pokud agent neskončil sám. Tak si člověk udrží kontrolu.' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Co se stalo s klasickými architekturami',
      html: '<p>ReAct — uvažování proložené voláním nástrojů — se stal standardní agentní smyčkou: to je právě autonomní agent výše. Ostatní architektury z let 2023–2024 buď pohltily reasoning modely, nebo je vyvrátila data:</p><ul><li>sebekorekce bez vnějšího signálu (Self-Refine, Reflexion bez testů) většinou jen potvrdí hotovou odpověď — <a href="#/ch/outdated/intrinsic-reflection">proč se od ní ustoupilo</a>;</li><li>multi-agent debate získává skoro celý přínos z hlasování většinou — <a href="#/ch/outdated/debate">proč se od něj ustoupilo</a>;</li><li>Tree of Thoughts a další externí scaffolds uvažování nahradily reasoning modely vlastním uvažováním — <a href="#/ch/outdated/reasoning-scaffolds">proč se od nich ustoupilo</a>.</li></ul><p>Přežívají patterns s vnějším signálem: testy, prostředí, samostatný checker s explicitními kritérii.</p>'
    },
    {
      type: 'concept',
      id: 'composition',
      title: 'Kompozice',
      essence: 'Patterns jsou šablony, ne předpis. Vkládají se do sebe a o úspěchu rozhoduje měření kvality, ne schéma.',
      body: '<p>Typická vnoření:</p><ul><li>routing vede do řetězce: jednoduchý případ jde přes prompt chaining s gate mezi kroky;</li><li>orchestrator–workers obaluje evaluator–optimizer: každý worker má vlastního evaluatora a do syntézy se dostane jen přijaté;</li><li>parallelization může sedět uvnitř kteréhokoli z ostatních.</li></ul><p>Celý příklad: routing pošle složitý případ orchestratorovi, ten spustí workery, každý se točí se svým evaluatorem až do „přijato“ a orchestrator syntetizuje odpověď. Klíč je stejný jako u každé LLM funkce: měřit kvalitu a iterovat implementaci.</p>',
      cc: 'Kompozici jde zapsat jedním skriptem dynamic workflow. Formulace z dokumentace: „zauditovat všechny routy na auth s adversariální kontrolou každého nálezu“ (fan-out + kontrola každého nálezu), „opravovat, dokud <code>tsc</code> neprojde nebo dva roundy po sobě nepřinesou pokrok“ (evaluator–optimizer s podmínkou zastavení).',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Kompozici patterns teď jde zapsat jedním skriptem dynamic workflow: fan-out, kontroly a smyčky s podmínkou zastavení.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'table',
      title: 'Pattern → Claude Code (listopad 2026)',
      head: ['Pattern', 'Čím se dělá', 'Přibylo od července'],
      rows: [
        ['Augmented LLM', 'relace + MCP servery + skills', '—'],
        ['Prompt chaining + gate', 'plan mode, skills, hooky jako gates', '—'],
        ['Routing', 'model a effort, podmínky v CLAUDE.md, subagent podle <code>description</code>', 'advisor tool'],
        ['Sectioning', 'subagenti na nezávislé aspekty', '<code>/batch</code>'],
        ['Voting', 'teammates se stejným úkolem a různými úhly pohledu', '<code>/deep-research</code>'],
        ['Orchestrator–workers', 'main + subagenti, lead + teammates', 'dynamic workflows'],
        ['Evaluator–optimizer', '<code>/goal</code>, plan approval, <code>TaskCompleted</code> s exit code 2', 'agent hooky, outcomes v Managed Agents'],
        ['Autonomní agent', '<code>/goal</code> s turn cap, <code>/loop</code>', '<code>/schedule</code> místo routines']
      ]
    },
    {
      type: 'table',
      title: 'Jeden pattern, různá jména (přibližné přiřazení)',
      head: ['Anthropic', 'OpenAI', 'Google', 'Microsoft (Azure, MAF)', 'AWS Strands'],
      rows: [
        ['Prompt chaining', 'řetězec agentů v kódu: výstup jednoho je vstupem dalšího', 'Sequential; v ADK 2.0 graf workflow', 'Sequential (jinak prompt chaining)', 'workflow v kódu, Graph'],
        ['Routing', 'structured output, podle kterého kód vybere agenta, nebo handoff od triage agenta', 'Coordinator: v jednoduchém případě pošle požadavek jednomu agentovi', 'Handoff (jinak routing, triage); když je agent zřejmý ze vstupu, deterministic routing', 'Graph s podmíněnými hranami'],
        ['Parallelization', 'paralelní spuštění agentů, třeba <code>asyncio.gather</code>', 'Parallel', 'Concurrent (fan-out/fan-in)', 'paralelní hrany Graph'],
        ['Orchestrator–workers', 'Manager (agents as tools)', 'Coordinator, hierarchical task decomposition', 'Magentic: manager vede task ledger', 'Agents as tools'],
        ['Evaluator–optimizer', 'evaluator loop: smyčka <code>while</code>, dokud evaluator výsledek nepřijme', 'Review and critique (generator and critic), iterative refinement', 'Maker-checker, druh group chatu', 'Graph se smyčkou'],
        ['— (není)', 'Decentralized: agenti si předávají práci přes handoff', 'Swarm', 'Group chat, handoff', 'Swarm']
      ]
    },
    {
      type: 'concept',
      id: 'handoff-vs-tools',
      title: 'Agents as tools, nebo handoff',
      essence: 'Manager zavolá specialistu jako tool a konverzaci vede dál sám. Při handoff si specialista konverzaci převezme a agent, který ji předal, odchází.',
      body: '<p>Práci jinému agentovi jde předat dvěma způsoby:</p><ul><li><b>Agents as tools</b> (manager): centrální agent zavolá specialistu jako tool, dostane výsledek a uživateli odpoví sám. To je orchestrator–workers;</li><li><b>Handoff</b>: agent předá řízení a konverzaci dál vede jiný agent. Předání je jednosměrné, obvykle i s celou historií.</li></ul><p>Handoff je riskantnější. Chybí střed: agenti si můžou úkol přehazovat dokola, cesta se těžko předvídá a celá historie včetně výstupu nástrojů odchází dalšímu agentovi. Pokud je správný specialista zřejmý z první zprávy, stačí routing.</p>',
      when: ['specialista řeší ohraničený podúkol a s uživatelem mluví jeden agent — agents as tools', 'celá konverzace přechází ke specialistovi a potřeba se ukáže až za běhu, jako při triage v podpoře — handoff'],
      whenNot: ['správný agent je zřejmý z první zprávy: stačí routing', 'podúkoly mají běžet paralelně: při handoff je aktivní jeden agent naráz'],
      cc: 'Subagenti Claude Code fungují jako agents as tools: main session je volá přes tool, dostane report a konverzaci s tebou vede dál sama.',
      others: 'OpenAI Agents SDK: manager přes <code>Agent.as_tool()</code>, handoff jako seznam <code>handoffs</code> u agenta. Model vidí handoff jako tool, nový agent standardně dostane celou historii, zkrátit ji jde přes <code>input_filter</code>. Azure jmenuje hlavní rizika handoff: „Infinite handoff loops. Unpredictable routing paths“.',
      cost: 'Handoff: smyčky předávání a nepředvídatelná cesta. Agents as tools: všechny výsledky se sbíhají v kontextu managera.',
      status: 'principle',
      since: '2025-04',
      delta: 'new',
      deltaNote: 'V poznámkách byl jen orchestrator–workers; předání řízení konverzace (handoff) jako samostatný pattern je nové.',
      sources: [
        { title: 'OpenAI Agents SDK: Agent orchestration', url: 'https://openai.github.io/openai-agents-python/multi_agent/' },
        { title: 'OpenAI: A practical guide to building agents (04.2025)', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' }
      ]
    },
    {
      type: 'concept',
      id: 'decentralized',
      title: 'Swarm, group chat, magentic',
      essence: 'Agenti si předávají práci nebo ji probírají ve sdíleném vlákně. U mnoha vendorů jsou to standardní patterns, ale bez centrální kontroly chyby rostou.',
      body: '<p>Tři schémata, která vendoři často nabízejí:</p><ul><li><b>Swarm</b>: skupina specialistů si úkol předává sama přes handoff, pevná cesta není;</li><li><b>Group chat</b>: agenti píšou do sdíleného vlákna, chat manager vybírá, kdo mluví další. Zvláštní případ je maker-checker;</li><li><b>Magentic</b>: manager vede task ledger — plán s cíli, který průběžně přepisuje, a agenti s nástroji mění externí systémy.</li></ul><p>Používají se pro otevřené úkoly bez známé cesty, brainstorming a hledání shody na rozhodnutích. Proti: bez centrální kontroly se chyby šíří víc (čísla níže) a smyčky se těžko zastavují. Nestrukturované roje jsou v <a href="#/ch/outdated/swarms">kapitole 16</a>.</p>',
      when: ['otevřený úkol bez předem známé cesty — magentic', 'potřebuješ diskusi nebo maker-checker v jednom průhledném vlákně — group chat, nejvýš tři agenti'],
      whenNot: ['cesta je známá nebo je správný agent zřejmý ze vstupu', 'neexistuje objektivní způsob, jak poznat, že je úkol hotový'],
      cc: 'Nejblíž mají agent teams: teammates si píšou, ale lead a sdílený task list zůstávají. Víc v <a href="#/ch/teams">kapitole 7</a>.',
      others: 'OpenAI: decentralized pattern na handoffs, „especially effective for scenarios like conversation triage“. Microsoft Agent Framework: group chat, handoff a magentic jsou vestavěné orchestrations; group chat Azure radí omezit na „three or fewer agents“. Google Cloud označuje swarm za „the most complex and costly multi-agent pattern to implement“.',
      cost: 'Smyčky a těžké ladění; bez centrální kontroly jde chyba jednoho agenta dál po řetězci.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'Decentralizované patterns v poznámkách nebyly; u jiných vendorů jsou standardní a nezávislá data mluví proti nim.',
      sources: [
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'Kim et al.: Towards a Science of Scaling Agent Systems (arXiv 2512.08296)', url: 'https://arxiv.org/abs/2512.08296' },
        { title: 'Google Cloud: Choose a design pattern for your agentic AI system', url: 'https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system' }
      ]
    },
    {
      type: 'numbers',
      title: 'Zesílení chyb podle topologie (Google/MIT, 260 konfigurací)',
      items: [
        { value: '17,2x', label: 'nezávislí agenti bez kontroly: chyby v krocích běhu oproti jednomu agentovi', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '7,8x', label: 'decentralizované schéma: agenti diskutují každý s každým', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '4,4x', label: 'centralizované schéma: orchestrator kontroluje výsledky', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '≤ 3', label: 'agentů v group chatu radí Azure, jinak se kontrola těžko udrží', source: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' }
      ]
    },
    {
      type: 'quiz',
      id: 'q3',
      q: 'Bot podpory: zákazník začne dotazem na objednávku a po pár zprávách se ukáže, že potřebuje vrátit peníze. Odteď má celou konverzaci vést agent pro vracení peněz s vlastním promptem a nástroji, první agent už nemá co dělat. Co se hodí?',
      options: [
        { t: 'Handoff: první agent předá konverzaci agentovi pro vracení peněz', ok: true, why: 'Potřeba specialisty se ukázala za běhu a konverzaci má vést on sám. Přesně to je handoff: jednosměrné předání řízení i s historií.' },
        { t: 'Routing na vstupu: klasifikátor pošle požadavek rovnou do větve pro vracení peněz', ok: false, why: 'Routing rozhoduje jednou, podle první zprávy. Vracení peněz se objevilo až později a podle první repliky by klasifikátor poslal zákazníka jinam.' },
        { t: 'Agents as tools: první agent volá agenta pro vracení peněz jako tool a jeho odpovědi převypráví zákazníkovi', ok: false, why: 'Fungovalo by to, ale první agent zůstane prostředníkem u každé zprávy: volání navíc a převyprávění tam, kde může specialista mluvit se zákazníkem sám.' },
        { t: 'Group chat: oba agenti píšou do sdíleného vlákna, chat manager rozhoduje, kdo odpoví', ok: false, why: 'Není co probírat: stačí jeden aktivní agent. Group chat přidá roundy a riziko smyček.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q4',
      q: 'Někdo navrhuje schéma: pět expertních agentů volně diskutuje architektonické rozhodnutí ve sdíleném vlákně, bez vedoucího a bez checkera, dokud se nedohodnou. Co odpovíš?',
      options: [
        { t: 'Přidat střed: checker s explicitními kritérii, nebo group chat s managerem a nejvýš třemi agenty', ok: true, why: 'Bez centrální kontroly se chyby jednoho agenta šíří k ostatním. Azure radí držet group chat do tří agentů a manager musí mít objektivní způsob, jak poznat, že je úkol hotový.' },
        { t: 'Přidat další agenty: většina přebije chyby jednotlivců', ok: false, why: 'Víc účastníků bez kontroly nepomůže: u decentralizovaného schématu naměřili Google/MIT zesílení chyb 7,8x oproti 4,4x u centralizovaného.' },
        { t: 'Nechat to tak: agenti sami poznají, kdy přestat', ok: false, why: 'Bez podmínky zastavení hrozí, že diskuse skončí ve smyčce. Azure to přímo uvádí jako důvod group chat nebrat: chybí objektivní způsob, jak poznat, že je úkol hotový.' },
        { t: 'Nahradit diskusi swarmem: ať si agenti předávají úkol přes handoff', ok: false, why: 'Swarm se taky obejde bez centrálního checkera a Google Cloud ho označuje za nejsložitější a nejdražší multiagentní pattern.' }
      ]
    }
  ]
});
