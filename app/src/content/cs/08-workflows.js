ATLAS.addChapter({
  lang: 'cs',
  id: 'workflows',
  num: 8,
  part: 'cc',
  title: 'Dynamic workflows a další mechanismy',
  subtitle: 'Pět způsobů, jak paralelizovat práci, a kdo v každém drží plán',
  lead: 'Od července má Claude Code pět mechanismů paralelní práce. Hlavní novinka — dynamic workflows: plán drží JS skript, ne Claude. Kapitola rozebírá, čím se mechanismy liší: kdo koordinuje, kde žijí mezivýsledky a kdo s kým mluví. A navíc: jaké workflow patterns popsala Anthropic a jak orchestraci kódem dělají jiní vendoři.',
  checked: '2026-11-26',
  related: ['subagents', 'teams', 'loops', 'landscape'],
  blocks: [
    { type: 'section', id: 'dynamic', title: 'Pět mechanismů a dynamic workflows' },
    {
      type: 'concept',
      id: 'five-ways',
      title: 'Pět způsobů paralelní práce',
      essence: 'Subagents, agent view, agent teams, dynamic workflows a Projects se liší především tím, kdo drží plán.',
      body: '<p>Dokumentace Claude Code teď rozlišuje pět mechanismů. Hlavní otázka je, kdo práci koordinuje:</p><ul><li><b>subagents</b> — Claude, turn za turnem, uvnitř relace;</li><li><b>agent view</b> — ty sám rozdáváš úkoly relacím na pozadí;</li><li><b>agent teams</b> — lead plus společný task list;</li><li><b>dynamic workflows</b> — skript;</li><li><b>Projects</b> — Claude v jednom dialogu spouští paralelní threads.</li></ul><p>Kolem nich jsou tři pomocníci: <b>worktrees</b> izolují soubory, <b>zprávy mezi relacemi</b> propojují nezávislé relace a <b><code>/batch</code></b> rozřeže jednu velkou úpravu na 5–30 subagentů, každého ve vlastním worktree.</p>',
      when: ['než začneš paralelizovat: nejdřív rozhodni, kdo drží plán', 'jedna velká mechanická úprava napříč mnoha soubory — <code>/batch</code>'],
      cc: '<code>/batch</code> je vestavěný skill. Worktree: <code>isolation: worktree</code> u subagenta; relace na pozadí v agent view přecházejí do vlastního worktree samy.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'V poznámkách byly tři úrovně (subagents → teams → SDK); teď dokumentace jmenuje pět mechanismů a worktrees, zprávy mezi relacemi a /batch jsou pomocníci kolem nich.',
      sources: [{ title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }]
    },
    {
      type: 'table',
      title: 'Pět mechanismů',
      head: ['Mechanismus', 'Kdo drží plán', 'Kde pracují workeři', 'Status'],
      rows: [
        ['Subagents', 'Claude, turn za turnem', 'uvnitř relace', 'stable'],
        ['Agent view (<code>claude agents</code>)', 'ty: rozdáváš úkoly relacím na pozadí a kontroluješ', 'lokálně, relace na pozadí', 'research preview'],
        ['Agent teams', 'lead, turn za turnem, plus společný task list', 'lokálně, samostatné relace', 'experimental, za flagem'],
        ['Dynamic workflows', '<b>skript</b>', 'lokálně, na pozadí', 'všechny placené plány; na Pro se zapíná v <code>/config</code>'],
        ['Projects', 'Claude v jednom dialogu spouští paralelní threads', 'cloud nebo tvůj počítač přes Remote Control', 'public beta: Pro, Max, Ultra']
      ]
    },
    {
      type: 'steps',
      title: 'Jak vybrat mechanismus: tři otázky z dokumentace',
      items: [
        { title: 'Kdo koordinuje?', html: 'Claude uvnitř dialogu — subagents nebo Projects. Ty sám — agent view. Lead — agent teams. Skript — dynamic workflows.' },
        { title: 'Potřebují workeři komunikovat?', html: 'Subagents se hlásí jen tomu, kdo je zavolal. Teammates si píšou navzájem. Tvoje nezávislé relace komunikují přes zprávy mezi relacemi.' },
        { title: 'Sahají workeři na stejné soubory?', html: 'Pokud ano, jsou potřeba worktrees. Agent teams se ve worktrees neizolují: soubory mezi teammates budeš muset rozdělit ručně.' }
      ]
    },
    { type: 'lab', id: 'compare' },
    {
      type: 'concept',
      id: 'dynamic-workflows',
      title: 'Dynamic workflows: plán drží skript',
      essence: 'Claude napíše JS skript na míru úkolu, runtime ho provede na pozadí a do kontextu Claude se vrátí jen výsledek.',
      body: '<p>Workflow je JS skript, který orchestruje mnoho subagentů. Claude ho napíše na míru úkolu, runtime ho provede na pozadí a relace zůstane volná.</p><p>Hlavní rozdíl je v tom, <b>kdo drží plán</b>. U subagentů o dalším kroku rozhoduje Claude a mezivýsledky se usazují v jeho kontextu. Ve workflow je pořadí kroků zadrátované v kódu a mezivýsledky žijí v proměnných skriptu. Běh proto utáhne desítky až stovky agentů, aniž by nafoukl kontext Claude, a opakovatelná se stává samotná orchestrace, ne jen definice workera.</p><p>Když se běh přeruší, obnoví se ve stejné relaci.</p>',
      when: ['hodně stejnorodých podúkolů: audit všech rout, migrace stovek souborů', 'je potřeba pevné pořadí fází: najít → znovu ověřit → opravit', 'orchestraci chceš opakovat jako příkaz'],
      whenNot: ['uprostřed práce se bude potřeba na něco zeptat uživatele: to workflow neumí', 'workeři potřebují živý spor mezi sebou — to jsou agent teams'],
      cc: 'Spuštění: požádat „use a workflow“, vložit do promptu <code>ultracode</code> nebo zapnout <code>/effort ultracode</code>. Dostupné na všech placených plánech, na Pro se zapíná v <code>/config</code>.',
      cost: 'Jeden běh může spustit stovky agentů: spotřeba tokenů roste spolu s fan-outem.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'V poznámkách byl jeden řádek („můžou spustit stovky agentů“); teď je to samostatná úroveň, kde plán drží JS skript, ne Claude.',
      sources: [
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    {
      type: 'table',
      title: 'Kdo rozhoduje, co dál',
      head: ['Otázka', 'Subagents', 'Skills', 'Agent teams', 'Workflows'],
      rows: [
        ['Kdo rozhoduje, co dál', 'Claude průběžně', 'Claude podle promptu', 'lead průběžně', '<b>skript</b>'],
        ['Kde jsou mezivýsledky', 'kontext Claude', 'kontext Claude', 'společný task list', 'proměnné skriptu'],
        ['Co je opakovatelné', 'definice workera', 'instrukce', 'definice týmu', 'samotná orchestrace'],
        ['Měřítko', 'několik úkolů za turn', 'jako u subagentů', 'hrstka dlouho žijících', 'desítky až stovky agentů za běh'],
        ['Přerušení', 'turn se spustí znovu', 'turn se spustí znovu', 'teammates pokračují', 'běh se obnoví ve stejné relaci']
      ]
    },
    {
      type: 'concept',
      id: 'workflow-script',
      title: 'Skript: z čeho se skládá a proč je deterministický',
      essence: 'Skript začíná meta a volá agent(), parallel(), pipeline(), phase(), log(). Date.now() a Math.random() v něm vyhodí výjimku.',
      body: '<p>Skript začíná <code>export const meta = {name, description, phases}</code>. Pak následuje tělo s top-level await:</p><ul><li><code>agent(prompt, {schema})</code> spustí subagenta a vrátí JSON podle schématu, až 5 pokusů o validaci;</li><li><code>parallel()</code> a <code>pipeline()</code> rozkládají práci podle seznamu položek;</li><li><code>phase()</code> označuje fáze, <code>log()</code> píše do logu běhu;</li><li>globální <code>args</code> jsou argumenty spuštění.</li></ul><p>Skript jen diriguje: na soubory a shell sahají agenti, <code>import()</code> je zakázaný. <code>Date.now()</code> a <code>Math.random()</code> vyhazují výjimku kvůli obnovení: runtime skript přehraje znovu a dosadí uložené výsledky agentů, což funguje, jen když kód jde pokaždé stejnou cestou.</p>',
      cost: 'Přímo ve skriptu se nedá větvit podle aktuálního času nebo náhodných čísel.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'Skriptové API (meta, agent(), parallel(), pipeline(), phase(), log(), args) ani pravidlo determinismu v poznámkách nebyly.',
      sources: [{ title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }]
    },
    {
      type: 'code',
      lang: 'js',
      title: 'Kostra skriptu (schéma, ne funkční kód)',
      code: 'export const meta = { name, description, phases };\n\n// tělo: top-level await, globální args\nconst result = await agent(prompt, { schema }); // JSON podle schématu\n\n// parallel(), pipeline() — práce podle seznamu položek\n// phase(), log() — fáze a log běhu\n\nDate.now();    // vyhodí výjimku\nMath.random(); // taky: replay musí být deterministický'
    },
    {
      type: 'steps',
      title: 'Jak se běh obnovuje',
      items: [
        { title: 'Dokončení agenti', html: 'vrátí uložený výsledek a znovu se nespouštějí.' },
        { title: 'Změnil se prompt', html: 'první agent se změněným promptem a všichni po něm se spustí znovu.' },
        { title: 'Agent spadl uprostřed fan-outu', html: 'znovu poběží i všichni, kdo startovali po něm.' }
      ]
    },
    { type: 'section', id: 'running', title: 'Spuštění a limity' },
    {
      type: 'concept',
      id: 'ultracode',
      title: 'ultracode a /deep-research',
      essence: 'Workflow se spouští slovy, klíčovým slovem ultracode nebo režimem /effort ultracode. /deep-research je hotový vestavěný workflow.',
      body: '<p>Tři způsoby, jak spustit workflow:</p><ul><li>požádat slovy: „use a workflow“;</li><li>vložit do promptu <code>ultracode</code>. Funguje jen v promptu napsaném ručně: ne v <code>-p</code>, ne ve scheduled task, ne ve webhooku;</li><li><code>/effort ultracode</code>: Claude sám naplánuje workflow pro každý podstatný úkol. Zároveň se vypne varování o velikosti a limit 20 souběžných subagentů.</li></ul><p>Vestavěný <code>/deep-research &lt;otázka&gt;</code> hledá na webu z různých úhlů, křížově ověřuje zdroje a hlasuje o každém tvrzení. V reportu s citacemi jsou tvrzení, která ověřením neprošla, vyřazená a neověřitelná označená jako unverified.</p>',
      cc: 'Před spuštěním se ukáže plán fází a žádost o schválení; v auto mode jen při prvním spuštění. V <code>-p</code> a SDK je potřeba pravidlo <code>Workflow</code> nebo <code>Workflow(&lt;name&gt;)</code> v allow.',
      cost: '<code>/effort ultracode</code> je dražší: workflow se plánuje pro každý podstatný úkol a pojistky velikosti jsou vypnuté.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'Klíčové slovo ultracode, režim /effort ultracode ani vestavěný /deep-research v poznámkách nebyly.',
      sources: [{ title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }]
    },
    {
      type: 'table',
      title: 'Limity workflow',
      head: ['Co', 'Hodnota'],
      rows: [
        ['Souběžných agentů', '16; mění se přes <code>CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS</code>, až 256'],
        ['Agentů za běh', '1 000'],
        ['Položek v jednom <code>parallel</code> nebo <code>pipeline</code>', 'až 4 096'],
        ['Pokusů o validaci odpovědi podle <code>schema</code>', 'až 5'],
        ['Dotazy na uživatele uprostřed běhu', 'nejde'],
        ['Soubory, shell, <code>import()</code> přímo ze skriptu', 'nejde: na soubory a shell sahají agenti'],
        ['Start fan-outu', 'agenti sdílejí prompt cache: první zahřeje prefix, ostatní startují se zpožděním až 5 s']
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Large workflow a size guideline',
      html: '<p>Varování „Large workflow“ se objeví při &gt;25 agentech nebo odhadu &gt;1,5 mil. tokenů. Size guideline: small &lt;5, medium &lt;10 (výchozí; na Pro je výchozí small), large &lt;50, unrestricted. <code>/effort ultracode</code> varování o velikosti vypíná — hlídej spotřebu sám.</p>'
    },
    {
      type: 'concept',
      id: 'workflows-screen',
      title: '/workflows a uložené workflows',
      essence: '/workflows je obrazovka průběhu: fáze, agenti, pauza, restart. Povedený skript se uloží a dál se spouští jako vlastní slash příkaz.',
      body: '<p><code>/workflows</code> ukazuje běh: fáze a agenty. Klávesy: <kbd>p</kbd> — pauza, <kbd>r</kbd> — restart agenta, <kbd>s</kbd> — uložit; odtud se běh i zastavuje.</p><p>Uložení dá skript do <code>.claude/workflows/</code> (projektový, putuje do gitu) nebo do <code>~/.claude/workflows/</code>. Pak se spouští jako <code>/&lt;name&gt;</code>: jednorázová orchestrace se stane slash příkazem a projektovou variantu dostane každý, kdo repozitář naklonuje. Workflow jde šířit i v pluginu.</p><p>Všechno, co běží na pozadí v aktuální relaci, včetně goal, <code>/loop</code> a forků, je vidět v <code>/tasks</code>.</p>',
      when: ['běh se povedl a úkol se opakuje: audit před releasem, pravidelná migrace'],
      cc: 'Před úpravou uloženého skriptu spusť <code>/workflow-authoring</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'V poznámkách /workflows ukazoval spotřebu jednotlivých agentů; teď je to obrazovka průběhu dynamic workflows s pauzou, restartem agenta a uložením skriptu.',
      sources: [
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Formulace úkolů z dokumentace',
      html: '<ul><li>zkontrolovat auth na všech routách a každý nález adversariálně znovu ověřit;</li><li>„opravovat, dokud <code>tsc</code> neprojde nebo dva roundy po sobě nepřinesou pokrok“;</li><li>migrovat soubory, každý ve vlastní izolované kopii;</li><li>hledat flaky testy, dokud dva roundy po sobě nenajdou nic nového.</li></ul><p>Společné mají to, že se práce rozkládá podle seznamu a podmínka zastavení je ověřitelná.</p>'
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Potřebuješ zkontrolovat autorizaci na všech routách FastAPI služby (je jich přes sto), každý nález znovu ověřit samostatným agentem a takový audit opakovat před každým releasem. Co zvolíš?',
      options: [
        { t: 'Dynamic workflow, pak ho uložit do .claude/workflows/', ok: true, why: 'Pořadí „najít → znovu ověřit“ je zadrátované ve skriptu, stovka průběžných nálezů žije v proměnných, ne v kontextu Claude. Uložený skript se před každým releasem spustí jako vlastní slash příkaz.' },
        { t: 'Subagenti, které main session volá po jednom na každou routu', ok: false, why: 'Plán drží Claude turn za turnem a stovka reportů se usadí v jeho kontextu. Opakovatelná je jen definice workera, ne celá orchestrace.' },
        { t: 'Agent teams ze tří security teammates', ok: false, why: 'Tým je hrstka dlouho žijících účastníků pro spor, ne stovky stejnorodých kontrol. Navíc jsou teams pořád experimental.' },
        { t: 'Agent view: rozdat routy relacím na pozadí', ok: false, why: 'Plán držíš ty sám: rozdat stovku úkolů, sloučit výsledky a zorganizovat křížovou kontrolu budeš muset ručně.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Nastavil jsi v cronu noční spuštění claude -p "ultracode: migruj všechny moduly na nového klienta DB". Ráno je vidět, že se workflow vůbec nespustil. Proč?',
      options: [
        { t: 'ultracode funguje jen v promptu napsaném ručně', ok: true, why: 'Klíčové slovo neplatí v -p, scheduled task a webhooku. Navíc workflow v -p a SDK vyžaduje pravidlo Workflow v allow.' },
        { t: 'V -p nejsou dynamic workflows dostupné vůbec', ok: false, why: 'Dostupné jsou: pro -p a SDK je potřeba pravidlo Workflow v allow. Nefunguje právě klíčové slovo.' },
        { t: 'Běh narazil na limit 1 000 agentů', ok: false, why: 'Limit zastavuje běh, který už probíhá, ale tady workflow vůbec nenastartoval.' },
        { t: 'Skript zavolal Date.now() a spadl', ok: false, why: 'Taková výjimka je možná jen ve spuštěném skriptu. Tady se ke skriptu vůbec nedošlo.' }
      ]
    },
    { type: 'section', id: 'spectrum', title: 'Taxonomie a spektrum orchestrace' },
    {
      type: 'concept',
      id: 'taxonomy',
      title: 'Taxonomie Anthropic: schémata koordinace a workflow patterns',
      essence: 'Anthropic popsala pět schémat koordinace agentů, každé s typickým selháním, a šest patterns dynamic workflows proti selháním jednoho kontextu.',
      body: '<p><b>Pět schémat koordinace</b> a jejich typická selhání:</p><ul><li><b>generator-verifier</b>: bez explicitních kritérií checker schválí všechno;</li><li><b>orchestrator-subagent</b>: orchestrator se stane úzkým hrdlem;</li><li><b>agent teams</b>: konflikty ve sdílených souborech a zdvojená práce;</li><li><b>message bus</b>: tichá selhání, tok událostí se těžko sleduje;</li><li><b>shared state</b>: reaktivní smyčky bez podmínky zastavení.</li></ul><p>Začít Anthropic radí s orchestrator-subagent. <b>Šest patterns dynamic workflows</b> (tabulka níže) léčí tři selhání jednoho kontextu: agentic laziness — vzdát práci v polovině, self-preferential bias — kontrolovat vlastní práci shovívavě, goal drift — ztrácet původní cíl během mnoha turnů a po compaction.</p>',
      cc: 'Orchestrator-subagent — main session a subagenti; agent teams — <a href="#/ch/teams">agent teams</a>; generator-verifier — <a href="#/ch/patterns/evaluator-optimizer">evaluator–optimizer</a> z kapitoly 2.',
      status: 'principle',
      since: '2026-06',
      delta: 'new',
      deltaNote: 'Taxonomie schémat koordinace (2026-04) ani patterns dynamic workflows (2026-06) v poznámkách nebyly.',
      sources: [
        { title: 'Claude blog: A harness for every task: dynamic workflows in Claude Code (02.06.2026)', url: 'https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/' },
        { title: 'Multi-agent coordination patterns: Five approaches and when to use them (04.2026)', url: 'https://claude.com/resources/articles/multi-agent-coordination-patterns' }
      ]
    },
    {
      type: 'table',
      title: 'Šest patterns dynamic workflows',
      head: ['Pattern', 'Co dělá', 'Příbuzný z kapitoly 2'],
      rows: [
        ['classify-and-act', 'agent-klasifikátor určí typ úkolu a pošle ho správným agentům, nebo klasifikuje výsledek na konci', '<a href="#/ch/patterns/routing">routing</a>'],
        ['fan-out-and-synthesize', 'úkol se rozdělí na mnoho kroků, na každý krok jeden agent; syntéza čeká na všechny a spojí strukturované odpovědi', '<a href="#/ch/patterns/parallelization">sectioning</a>, <a href="#/ch/patterns/orchestrator-workers">orchestrator–workers</a>'],
        ['adversarial verification', 'výstup každého agenta kontroluje samostatný agent podle rubriky nebo kritérií', '<a href="#/ch/patterns/evaluator-optimizer">evaluator–optimizer</a>'],
        ['generate-and-filter', 'hodně nápadů, pak filtr podle rubriky nebo ověření a deduplikace; zůstanou nejlepší', 'parallelization + kontrola'],
        ['tournament', 'agenti řeší stejný úkol různými přístupy, soudce porovnává výsledky po dvojicích, dokud nezbude jeden', 'voting, ale vybírá se nejlepší, ne většina'],
        ['loop until done', 'agenti se spouštějí, dokud není splněna podmínka zastavení: žádné nové nálezy, žádné chyby v logu', 'evaluator–optimizer s podmínkou zastavení']
      ]
    },
    {
      type: 'concept',
      id: 'orchestration-spectrum',
      title: 'Spektrum orchestrace: od skriptu ke grafu',
      essence: 'Plán drží kód, ale píše ho pokaždé někdo jiný: model napíše skript pro úkol, člověk ho schválí, nebo programátor předem zadá graf.',
      body: '<p>Když plán drží kód, zbývá otázka: kdo ten kód píše a kdy. Čtyři příčky:</p><ol><li><b>Skript pro úkol</b>: model ho napíše a spustí. Flexibilní, každý běh může být nový kód;</li><li><b>Skript se schválením</b>: model píše, člověk skript přečte a schválí před spuštěním;</li><li><b>Deklarativní graf</b>: kroky, větve a smyčky jsou popsané v JSON nebo YAML, smyčka se opakuje do verdiktu checkera;</li><li><b>Graf v kódu aplikace</b>: uzly a hrany zadává programátor, LLM pracuje uvnitř uzlů.</li></ol><p>Čím nižší příčka, tím předvídatelnější běh a tím méně svobody pro model. Pro produkční procesy vendoři čím dál častěji volí graf.</p>',
      when: ['jednorázový velký úkol — skript pro úkol', 'proces se opakuje a má pokaždé běžet stejně — graf'],
      cc: 'Claude Code je první příčka: Claude napíše JS skript dynamic workflow, před spuštěním ukáže plán fází a požádá o schválení. Povedený skript se uloží do <code>.claude/workflows/</code> a dál se spouští jako příkaz.',
      others: 'Antigravity <code>/run-workflow</code>: agent napíše krátký Python skript a ukáže ho ke schválení, pokud ho preset oprávnění nepustí sám. Kiro Workflows: graf kroků v JSON nebo YAML, <code>repeat</code> do podmínky zastavení, třeba schválení review, každý krok ve vlastní relaci s čerstvým kontextem. Google v manifestu ADK 2.0: „For production-grade reliability, you need full deterministic control over your application flow“.',
      cost: 'Graf je předvídatelný, ale cestu fixuje předem: co programátor nepředvídal, to model neobejde.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'V poznámkách byla orchestrace kódem jen u Claude Code; spektrum od skriptu modelu po graf programátora u jiných vendorů je nové.',
      sources: [
        { title: 'Antigravity docs: Dynamic Workflows (/run-workflow)', url: 'https://antigravity.google/docs/dynamic-workflows/' },
        { title: 'Kiro: Introducing Kiro workflows (30.09.2026)', url: 'https://kiro.dev/blog/introducing-workflows/' },
        { title: 'Google Developers Blog: Why we built ADK 2.0 (01.07.2026)', url: 'https://developers.googleblog.com/why-we-built-adk-20/' }
      ]
    },
    {
      type: 'table',
      title: 'Spektrum: kdo píše orchestraci',
      head: ['Příčka', 'Kdo píše', 'Kde', 'Na čem záleží'],
      rows: [
        ['Skript pro úkol', 'model, hned spouští', 'Claude Code: dynamic workflows (JS)', 'schvaluje se plán fází; povedený skript jde uložit'],
        ['Skript se schválením', 'model, člověk schvaluje skript', 'Antigravity: <code>/run-workflow</code> (Python), App a CLI, všechny plány', 'bez schválení jen tehdy, když to preset oprávnění, třeba Turbo, dovolí'],
        ['Deklarativní graf', 'Kiro vygeneruje recept, jde ho upravit', 'Kiro Workflows (2026-09): IDE, CLI a Web, zapínají se v nastavení', '<code>repeat</code> do schválení review; čerstvá relace na každý krok, reviewer nedědí uvažování codera'],
        ['Graf v kódu', 'programátor', 'ADK 2.0 (GA pro Python 2026-05-19), Workflows v MAF, Graph ve Strands, Flows v CrewAI', 'CrewAI: „For any production-ready application, start with a Flow“']
      ]
    },
    { type: 'section', id: 'more', title: 'Další mechanismy' },
    {
      type: 'concept',
      id: 'agent-view',
      title: 'Agent view: ty jsi dispečer',
      essence: 'claude agents je jedna obrazovka pro všechny relace na pozadí: rozdat úkoly, vidět status, nahlédnout a odpovědět, připojit se.',
      body: '<p>Agent view je jedna obrazovka pro všechny tvoje relace na pozadí. U každé je vidět status: potřebuje vstup, pracuje, hotovo. Můžeš nahlédnout a odpovědět (peek) nebo se připojit pro plnohodnotnou práci (attach).</p><p>Plán tu držíš ty: rozdáváš nezávislé úkoly a kontroluješ výsledek. Agenti se mezi sebou nekoordinují — je to režim „jsem dispečer nezávislých úkolů“. Každá relace na pozadí před úpravou souborů přejde do vlastního worktree, takže se paralelní úpravy nesrazí.</p>',
      when: ['několik nezávislých úkolů, které chceš vést paralelně a kontrolovat sám'],
      whenNot: ['workeři si potřebují vyměňovat zjištění: to jsou agent teams nebo zprávy mezi relacemi'],
      cc: 'Otevřít: <code>claude agents</code>. Poslat relaci na pozadí: <code>/bg</code>, <kbd>←</kbd> v prázdném promptu nebo ze shellu <code>claude --bg "…"</code>.',
      others: 'Stejný režim dispečera jinde: Codex app je „a command center for agents“, threads podle projektů a worktrees; Agents Window v Cursor 3.0 spouští agenty paralelně lokálně, ve worktrees, v cloudu a přes SSH; Copilot app dává každé relaci vlastní worktree a větev.',
      status: 'preview',
      delta: 'new',
      deltaNote: 'V poznámkách byl agent view zmíněný jedním řádkem jako sousední mechanismus; obrazovka, příkazy a worktree pro každou relaci jsou nové.',
      sources: [
        { title: 'Claude Code docs: Agent view', url: 'https://code.claude.com/docs/en/agent-view' },
        { title: 'OpenAI: Introducing the Codex app (02.02.2026)', url: 'https://openai.com/index/introducing-the-codex-app/' },
        { title: 'Cursor changelog: 3.0', url: 'https://cursor.com/changelog/3-0' }
      ]
    },
    {
      type: 'concept',
      id: 'projects',
      title: 'Projects: paralelní threads mimo terminál',
      essence: 'Claude v jednom dialogu spouští paralelní threads; ty běží v cloudu nebo na tvém počítači přes Remote Control.',
      body: '<p>Projects jsou pátý mechanismus z přehledu. Plán drží Claude v jednom dialogu: spouští paralelní threads. Threads neběží uvnitř tvé terminálové relace, ale v cloudu nebo na tvém počítači přes Remote Control.</p><p>Rozdíl oproti agent view: tam úkoly rozdáváš ty, tady Claude.</p>',
      cc: 'Status public beta, plány Pro, Max a Ultra.',
      status: 'beta',
      delta: 'new',
      deltaNote: 'Projects v poznámkách nebyly.',
      sources: [
        { title: 'Claude Code docs: Projects', url: 'https://code.claude.com/docs/en/claude-projects' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    {
      type: 'concept',
      id: 'cross-session',
      title: 'Zprávy mezi relacemi',
      essence: 'Claude sám najde tvoje další relace (ListAgents) a píše jim (SendMessage); každá relace si ponechává vlastní oprávnění.',
      body: '<p>Nezávislé relace si můžou předávat zjištění bez copy-paste. Claude najde ostatní relace přes <code>ListAgents</code> a píše jim přes <code>SendMessage</code>. Na tomto stroji jdou zprávy přes lokální socket, ne přes servery Anthropic; na jiné stroje a do cloudu přes Remote Control.</p><p>Relaci můžeš zmínit jako <code>@jméno</code>. Přes <code>notify_when_idle</code> pošle jiná relace jedno upozornění, až se uvolní, bez pollingu.</p><p>Zpráva přijde jako obyčejný text. Příchozí zprávy jde přijímat, držet do schválení, nebo odmítat (<code>crossSessionInbound</code>); relace v bypass režimu je drží do tvého schválení.</p>',
      when: ['relace s migrací dá vědět relaci s API, že schéma je hotové', 'potřebuješ počkat na jinou relaci bez pollingu'],
      cc: 'Jestli je funkce dostupná, ověříš přes <code>/list-agents</code> (neboli <code>/peers</code>).',
      cost: 'Jen text. Ochrana proti smyčkám: nejvýš 50 zpráv ve frontě a throttling. Pomalá smyčka dvou relací se přesto může táhnout tisíci zpráv a každá ukrajuje z kvóty.',
      others: 'Amp: tool Read Thread „reads and summarizes other Amp threads“ — je to čtení cizích threads, ne korespondence.',
      status: 'stable',
      since: '2.1.224',
      delta: 'new',
      deltaNote: 'V poznámkách byl SendMessage jen uvnitř agent teams a pro pokračování subagentů; zprávy mezi nezávislými relacemi tam nebyly.',
      sources: [
        { title: 'Claude Code docs: Cross-session messaging', url: 'https://code.claude.com/docs/en/cross-session-messaging' },
        { title: 'Amp docs: Models and subagents', url: 'https://ampcode.com/docs/models-and-subagents' }
      ]
    },
    {
      type: 'concept',
      id: 'advisor',
      title: 'Advisor tool: levný vede, silný radí',
      essence: 'Hlavní model vede práci a v rozhodovacích bodech se radí se silnějším, který vidí celý dialog.',
      body: '<p>V klíčových momentech se hlavní model radí se silnějším: před volbou přístupu, při opakující se chybě, před „hotovo“. Advisor vidí celý dialog a vrátí radu, práci dál vede hlavní model. Technicky jde o serverový nástroj API.</p><p>Je to inverze schématu „silný lead + levní workeři“: tady celý kontext drží levný worker a silný model se zapojuje bodově.</p><p>Dvojice z dokumentace: Sonnet + Opus; Haiku + Opus — levnější než převést všechno na Sonnet; Opus + Opus — nezávislá kontrola; Fable + Fable.</p>',
      when: ['dlouhý úkol, kde je drahý model potřeba jen na rozcestích'],
      whenNot: ['pracuješ přes Bedrock, Vertex nebo Foundry: tam advisor není'],
      cc: 'Zapnutí: <code>/advisor</code>, nastavení <code>advisorModel</code> nebo přepínač <code>--advisor</code>. Dostupný v Anthropic API, Claude Platform on AWS a Google Cloud (Anthropic managed).',
      others: 'Amp: Oracle — tool, který „reviews code and advises on hard decisions, and it never edits files“. Cognition: silnější model jako tool „smart friend“, na který se obrací hlavní, menší model.',
      status: 'experimental',
      delta: 'new',
      deltaNote: 'Advisor v poznámkách nebyl; obrací schéma z poznámek „silný model pro leada, levné pro workery“.',
      sources: [
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' },
        { title: 'Amp docs: Models and subagents', url: 'https://ampcode.com/docs/models-and-subagents' },
        { title: 'Cognition: Multi-Agents: What\'s Actually Working (22.04.2026)', url: 'https://cognition.com/blog/multi-agents-working' }
      ]
    },
    {
      type: 'table',
      title: 'Kde pracuje silný model',
      head: ['Schéma', 'Kdy pracuje silný model'],
      rows: [
        ['Silný lead + levní workeři', 'drží plán a syntézu; podúkoly dělají levní workeři'],
        ['Advisor', 'jen v rozhodovacích bodech a vidí celý dialog; kontext drží levný worker'],
        ['<code>opusplan</code>', 'v plan mode; dál pracuje Sonnet'],
        ['Subagent s <code>model</code>', 'zvolený model na celý podúkol']
      ]
    },
    {
      type: 'concept',
      id: 'code-mode',
      title: 'Code Mode',
      essence: 'Claude píše JS, který volá nástroje: několik volání v jednom kroku a výstup se filtruje dřív, než se dostane do kontextu.',
      body: '<p>V Code Mode Claude píše JS, který sám volá nástroje. Několik volání proběhne v jednom kroku a paralelně a kód odfiltruje výstup dřív, než se dostane do kontextu. Surová data zůstávají v proměnných kódu — stejná myšlenka jako u workflows, jen na úrovni volání nástrojů, ne agentů.</p><p>Je to verze myšlenky „code execution with MCP“ (programmatic tool calling) pro Claude Code.</p>',
      whenNot: ['pracuješ přes Remote Control: Code Mode s ním nefunguje', 'potřebuješ Chrome nebo computer use'],
      cost: 'Auto mode kontroluje kód jako celek, ne každé volání nástroje zvlášť.',
      others: 'Stejná myšlenka je CodeAct. V Microsoft Agent Framework dostane agent jediný tool <code>execute_code</code> a model napíše plán jako krátký program, který běží v sandboxu Hyperlight. Ve smolagents <code>CodeAgent</code> píše volání nástrojů kódem v Pythonu, ne v JSON, a je to výchozí volba knihovny.',
      status: 'experimental',
      since: '2.1.323',
      delta: 'new',
      deltaNote: 'Code Mode v poznámkách nebyl.',
      sources: [
        { title: 'Claude Code docs: Code Mode', url: 'https://code.claude.com/docs/en/code-mode' },
        { title: 'Microsoft Agent Framework: CodeAct', url: 'https://learn.microsoft.com/en-us/agent-framework/agents/code_act' },
        { title: 'smolagents docs: Guided tour', url: 'https://huggingface.co/docs/smolagents/guided_tour' }
      ]
    },
    {
      type: 'table',
      title: 'Drobnosti pro agentní práci',
      head: ['Co', 'K čemu', 'Od verze'],
      rows: [
        ['<code>permissions.denyInsteadOfPrompting</code>', 'volání, které by čekalo na povolení, se zamítne a turn pokračuje; pro autonomní subagenty a teammates', '2.1.319'],
        ['<code>/code-review ultra</code>', 'multi-agent review v cloudu s ověřením každého nálezu', '—'],
        ['Monitor', 'skript na pozadí streamuje řádky do relace; náhrada pollingu v <code>/loop</code>', '—'],
        ['Prompt cache u subagentů, teammates a agentů workflow', 'žije 5 minut, i na předplatném; až hodinu — <code>subagentPromptCacheTtl: 1h</code> nebo <code>experimental.cacheTtl</code> v definici', '—'],
        ['AGENTS.md', 'načte se, pokud projekt nemá CLAUDE.md', '2.1.277']
      ]
    },
  ]
});
