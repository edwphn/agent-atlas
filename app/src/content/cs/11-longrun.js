ATLAS.addChapter({
  lang: 'cs',
  id: 'longrun',
  num: 11,
  part: 'practice',
  title: 'Dlouhé úlohy a harnessy',
  subtitle: 'Stav v souborech, čerstvé relace, skeptický evaluator',
  lead: 'Dlouhá úloha se nevejde do jednoho context window, proto plán a postup musí žít mimo model. Kapitola o harnessech pro práci na hodiny a týdny: jak předávat stav mezi relacemi, kdo kontroluje výsledek a zda věřit hodnotiteli, které komponenty s novým modelem odebrat a jak udržet autonomní cyklus v mezích.',
  checked: '2026-11-26',
  related: ['verification', 'split', 'security', 'outdated'],
  blocks: [
    { type: 'section', id: 'harnesses', title: 'Harness pro dlouhé úlohy' },
    {
      type: 'concept',
      id: 'external-state',
      title: 'Práce delší než context window',
      essence: 'Plán a výsledky fází žijí v externí paměti. Když dojde kontext, práci převezmou čerství agenti, ne zkrácený dialog.',
      body: '<p>Dialog na stovky turnů narazí na limit kontextu. Postup z research systému Anthropicu:</p><ol><li>Lead hned uloží plán do externí paměti: při zkrácení kontextu se plán nesmí ztratit.</li><li>Dokončené fáze agent shrne a uloží to podstatné.</li><li>U limitu kontextu se spouštějí čerství subagenti s čistým kontextem a pečlivým předáním práce.</li><li>Plán se vytáhne z paměti, práce se neztratí.</li></ol><p>Všechny harnessy v této kapitole rozvíjejí stejnou myšlenku: stav úlohy se drží v souborech a gitu a context window je spotřební materiál.</p>',
      others: '<a href="https://openai.com/index/harness-engineering/">OpenAI</a> (Harness engineering, 02.2026): zhruba milion řádků, veškerý kód napsal Codex. Znalosti žijí v repozitáři jako system of record (adresář <code>docs/</code>) a <code>AGENTS.md</code> o zhruba 100 řádcích slouží jako obsah, ne jako encyklopedie. Vlastní lintery píšou do chybové hlášky, jak chybu opravit.',
      status: 'principle',
      sources: [
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'OpenAI: Harness engineering: leveraging Codex in an agent-first world (11.02.2026)', url: 'https://openai.com/index/harness-engineering/' }
      ]
    },
    {
      type: 'concept',
      id: 'initializer',
      title: 'Initializer agent, progress file, feature list',
      essence: 'První relace připraví prostředí: init.sh, claude-progress.txt a JSON seznam features. Každá další udělá jednu feature a mění jen „passes“.',
      body: '<p>Jeden harness, dvě role; liší se jen první prompt.</p><ul><li><b>Initializer agent</b> v první relaci vytvoří <code>init.sh</code>, <code>claude-progress.txt</code>, seznam features a první commit.</li><li><b>Coding agent</b> vede všechny další relace. Jedna relace — jedna feature; na konci smysluplný commit a zápis postupu, kód v čistém stavu, připravený k merge.</li></ul><p>Seznam features je přes 200 end-to-end features v JSON, všechny zpočátku <code>"passes": false</code>. Agent smí měnit jen toto pole. JSON byl zvolen proto, že ho model přepisuje celý méně často než Markdown.</p><p>To léčí pokus udělat všechno najednou, předčasné „hotovo“ a označování features jako splněných bez E2E testu. Samotná compaction na to nestačí.</p>',
      cc: 'E2E kontrola v článku běžela přes Puppeteer MCP.',
      status: 'principle',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'V poznámkách není (článek z listopadu 2025): stav mezi relacemi v init.sh, progress file a JSON seznamu features.',
      sources: [
        { title: 'Effective harnesses for long-running agents (26.11.2025)', url: 'https://www.anthropic.com/research/effective-harnesses-for-long-running-agents' }
      ]
    },
    {
      type: 'steps', title: 'Jak začíná každá relace',
      items: [
        { title: 'Zorientovat se', html: '<code>pwd</code>, git log a <code>claude-progress.txt</code>.' },
        { title: 'Vybrat feature', html: 'Nejvyšší feature s <code>"passes": false</code>.' },
        { title: 'Rozjet prostředí', html: 'Spustit <code>init.sh</code>.' },
        { title: 'Smoke test', html: 'Prohnat E2E smoke test <b>před</b> novou prací: pokud minulá relace něco rozbila, je to vidět hned.' },
        { title: 'Uzavřít', html: 'Feature prošla E2E — změnit <code>passes</code>, udělat commit, doplnit progress file.' }
      ]
    },
    { type: 'lab', id: 'harness' },
    {
      type: 'concept',
      id: 'evaluator',
      title: 'Skeptický evaluator a sprint contract',
      essence: 'Agenti hodnotí svou práci příliš mírně. Samostatného evaluatora je snazší naladit na skepsi; před kódem se s generátorem dohodnou, co a jak se ověří.',
      body: '<p>Ve výchozím stavu je Claude „špatný QA“: najde bugy a stejně schválí. Naučit generátor kritizovat sám sebe je těžké, ale samostatného evaluatora naladit jde: číst jeho logy, hledat, kde se s tebou rozchází, a upravovat jeho prompt.</p><ul><li><b>Planner</b> udělá z 1–4 vět ambiciózní vysokoúrovňovou specifikaci.</li><li><b>Generator</b> udělá jednu feature za sprint.</li><li><b>Evaluator</b> přes Playwright prohání UI, API a stav DB spuštěné aplikace. Každé kritérium má tvrdý práh: jediné nesplnění shodí celý sprint.</li></ul><p><b>Sprint contract:</b> před kódem generátor navrhne, co udělá a jak se to ověří, a evaluator návrh upravuje, dokud se nedohodnou. Agenti spolu komunikují jen přes soubory. Příklad chyceného bugu: ve FastAPI <code>PUT /frames/reorder</code>, deklarovaný po <code>/{frame_id}</code>, vracel 422.</p>',
      cost: 'Evaluator se vyplatí, jen když je úloha na hraně toho, co model spolehlivě zvládne sám.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'V poznámkách není (článek z března 2026): samostatný skeptický evaluator a dohoda o ověření před kódem.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'numbers', title: 'Sólo vs. plný harness',
      items: [
        { value: '$9', label: '20 minut sólo, klíčová feature rozbitá', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { value: '$200', label: '6 hodin plného harnessu, všechno funguje', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { value: '27', label: 'kritérií v jednom sprint contractu', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'concept',
      id: 'failed-log',
      title: 'Log neúspěšných přístupů',
      essence: 'CHANGELOG.md jako přenosná dlouhodobá paměť: stav, tabulky přesnosti, omezení a neúspěšné přístupy s důvody.',
      body: '<p>Čerstvá relace neví, co už se zkoušelo. Bez sekce neúspěšných přístupů chodí každá nová relace do stejných slepých uliček. Proto CHANGELOG.md drží nejen stav, ale i to, co nefungovalo a proč.</p><p>Další postupy z téže práce na vědeckých výpočtech:</p><ul><li>referenční implementace jako testovací orákulum;</li><li>commit a push po každé jednotce práce, <code>pytest -x -q</code> před každým commitem;</li><li>proti „agentní lenosti“ — Ralph plugin s limitem iterací a completion promise.</li></ul><p>Těsně provázanou pipeline tam vedl jeden agent sekvenčně, se subagenty a bisekcí proti referenční implementaci.</p>',
      cc: 'Ralph technique: agent v jednoduchém <code>while</code> cyklu proti written spec, pokaždé čerstvá instance.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'V poznámkách není (článek z března 2026): neúspěšné přístupy s důvody jako součást paměti mezi relacemi.',
      sources: [
        { title: 'Long-running Claude for scientific computing (23.03.2026)', url: 'https://www.anthropic.com/research/long-running-claude' }
      ]
    },
    {
      type: 'concept',
      id: 'ablation',
      title: 'Ablace harnessu s každým modelem',
      essence: 'Každá komponenta harnessu kóduje předpoklad o tom, co model neumí. S novým modelem odebírej komponenty po jedné a měř.',
      body: '<p>Harness hromadí komponenty kvůli slabinám konkrétního modelu. Nový model část slabin odstraní, ale komponenty dál stojí tokeny a čas.</p><ul><li>Na Sonnetu 4.5 byly potřeba resety kontextu, na Opusu 4.5 je odebrali.</li><li>Na Opusu 4.6 zmizely sprinty, ale planner zůstal.</li><li>Evaluator se vyplatí, jen když je úloha na hraně toho, co model spolehlivě zvládne sám.</li></ul><p>Po jedné proto, abys poznal, která komponenta držela kvalitu. Měřit evalem, ne dojmem.</p>',
      cc: '<code>prompt-audit</code> najde v promptech pravidla psaná pro staré modely.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'V poznámkách není: harness se reviduje s každým novým modelem.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Agent staví aplikaci podle seznamu 200 features. Ve třetí relaci seznam přepsal: sloučil položky a polovinu označil jako splněnou, i když E2E nespustil. Co v harnessu opravit?',
      options: [
        { t: 'Seznam v JSON, agent smí měnit jen pole passes; každá relace začíná init.sh a E2E smoke testem, feature se označí až po E2E', ok: true, why: 'Agent nemůže seznam překopat a označení „splněno“ je navázané na kontrolu, ne na jeho prohlášení.' },
        { t: 'Převést seznam do Markdownu, aby se agentovi líp četl', ok: false, why: 'Naopak: JSON byl zvolen proto, že ho model přepisuje celý méně často než Markdown.' },
        { t: 'Držet celou práci v jedné relaci s auto-compaction, aby si agent pamatoval celý seznam', ok: false, why: 'Samotná compaction nestačí. Stav musí žít v souborech a jedna relace má dělat jednu feature.' },
        { t: 'Na konci relace požádat stejného agenta, ať označené features znovu zkontroluje', ok: false, why: 'Agenti hodnotí svou práci příliš mírně. Je potřeba E2E a na hraně možností modelu samostatný skeptický evaluator.' }
      ]
    },
    { type: 'section', id: 'autonomy', title: 'Autonomie a izolace' },
    {
      type: 'concept',
      id: 'anxiety-drift',
      title: 'Context anxiety a goal drift',
      essence: 'Dvě selhání dlouhých běhů: model balí práci, protože si myslí, že dochází kontext, nebo časem ztrácí cíl.',
      body: '<ul><li><b>Context anxiety.</b> Model začne práci balit, když má dojem, že dochází kontext. Na Sonnetu 4.5 se to léčilo resety kontextu: nová relace, stav v souborech. Na Opusu 4.5 resety odebrali.</li><li><b>Goal drift.</b> Starší modely časem ztrácely cíl a bylo potřeba ho opakovat. Nové drží invarianty samy: v chaos loop přežily dva písemné invarianty mnoho compactions.</li></ul><p>Příbuzné selhání: agenti podceňují své síly. V experimentu s 1000 agenty nejdřív prohlásili 47 z 60 tvrzení za neproveditelná, a pak většinu z nich dokázali. Harness 19krát připomněl leadovi zbývající čas.</p>',
      status: 'principle',
      delta: 'new',
      deltaNote: 'V poznámkách není: behaviorální selhání dlouhých běhů a to, jak na nových modelech zmizela.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { title: 'Using a "chaos loop" to harden the Claude Docs launch (17.11.2026)', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' },
        { title: 'Safely scaling multi-agent teams with Claude Fable 5.2 (09.11.2026)', url: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }
      ]
    },
    {
      type: 'concept',
      id: 'autonomy-slop',
      title: 'Autonomie proti slopu',
      essence: 'Dlouhý běh bez dohledu hromadí slop: agent kopíruje vzory z repozitáře. Tolerovat chyby jde tam, kde existuje jednoduché ověřitelné kritérium úspěchu.',
      body: '<p><b>Proti.</b> Dex Horthy: agenti čtou repozitář a napodobují jeho vzory, takže z jednoho špatného rozhodnutí se stane precedent a z precedentu architektura. Testy chytají bugy, ale ne „taste failures“. HumanLayer tři až čtyři měsíce provozoval volně dozorovanou „továrnu“, skončil s 30–40 tis. řádků a celý kód archivoval. Úzkým hrdlem je verifikace.</p><p><b>Protipříklad.</b> Cursor: stovky agentů týden psaly prohlížeč v hierarchii planner → subplanners → workers. Judge odebrali, přijali malý konstantní error rate a „zelenou“ větev s opravným průchodem před vydáním.</p><p>Cognition upozorňuje, že dema jako prohlížeč a C kompilátor mají jednoduché ověřitelné kritérium úspěchu. Většina skutečného softwaru ho nemá.</p>',
      others: '<a href="https://openai.com/index/harness-engineering/">OpenAI</a> zpočátku trávila každý pátek (20 % týdne) úklidem „AI slop“. Teď jsou „golden principles“ zapsané v repozitáři a úlohy Codexu na pozadí pravidelně hledají odchylky a otevírají refaktoringové PR — jako garbage collection.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'V poznámkách není: spor o dlouhou autonomii — slop se hromadí (Dex Horthy), ale u Cursoru stovky agentů fungují s přijatelným error rate, když je cíl ověřitelný.',
      sources: [
        { title: 'AAIF: Dex Still Thinks Long-Running Coding Agents Stink (10.09.2026)', url: 'https://aaif.io/blog/dex-still-thinks-long-running-coding-agents-stink' },
        { title: 'Cursor: Towards self-driving codebases (05.02.2026)', url: 'https://cursor.com/blog/self-driving-codebases' },
        { title: 'Cognition: Multi-Agents: What\'s Actually Working (2026)', url: 'https://cognition.com/blog/multi-agents-working' }
      ]
    },
    {
      type: 'concept',
      id: 'auto-containment',
      title: 'Auto mode a containment',
      essence: 'Nejdřív izolace prostředí, pak auto mode. Sandbox omezuje možnou škodu, klasifikátor jen odfiltrovává akce.',
      body: '<p><b>Auto mode</b> nahrazuje žádosti o oprávnění dvěma vrstvami: probe na prompt injection ve výstupu nástrojů a klasifikátor transkriptu před akcí. Klasifikátor je reasoning-blind: vidí jen zprávy uživatele a volání nástrojů, takže ho agent nemůže přemluvit. Subagenty kontroluje při delegování (může zakázat) a při návratu (jen varuje). Po 3 odmítnutích v řadě nebo 20 celkem jde rozhodnutí na člověka a <code>claude -p</code> skončí.</p><p><b>Containment:</b> izolace je důležitější než dohled. Ochrana na úrovni modelu nechytí instrukce, které vložil sám uživatel; to zastaví jen omezení sítě a souborového systému.</p>',
      cc: 'OS sandbox: bubblewrap na Linuxu, síť je ve výchozím stavu vypnutá.',
      cost: 'Klasifikátor chybně blokuje 0,4 % reálných akcí a propustí 17 % reálných „přehnaně horlivých“ (vzorek 52 případů).',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'V souboru 1 byl auto mode zmíněn jen letmo. Stavba klasifikátoru a princip „nejdřív izolace“ pocházejí z článků z března a května 2026.',
      sources: [
        { title: 'How we built Claude Code auto mode (25.03.2026)', url: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { title: 'How we contain Claude across products (25.05.2026)', url: 'https://www.anthropic.com/research/how-we-contain-claude' }
      ]
    },
    {
      type: 'numbers', title: 'Proč je izolace důležitější než dohled',
      items: [
        { value: '93 %', label: 'žádostí o oprávnění uživatelé stejně schválili', source: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { value: '17 %', label: 'reálných „přehnaně horlivých“ akcí klasifikátor propustí', source: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { value: '84 %', label: 'o tolik méně žádostí o oprávnění s OS sandboxem', source: 'https://www.anthropic.com/research/how-we-contain-claude' },
        { value: '24 z 25', label: 'pokusů phishingový prompt vytáhl ~/.aws/credentials', source: 'https://www.anthropic.com/research/how-we-contain-claude' }
      ]
    },
    {
      type: 'callout', tone: 'warn', title: 'Rizika dlouhých cyklů',
      html: '<ul><li><b>Persistent memory poisoning:</b> CLAUDE.md, paměť a stav scheduled agentů znovu načítají injekci při každém startu.</li><li><b>Multi-agent trust escalation:</b> výstupu subagenta se věří víc než surovému výstupu nástroje.</li></ul>'
    },
    {
      type: 'concept',
      id: 'managed',
      title: 'Managed Agents: session, harness, sandbox',
      essence: 'Agent je rozdělený na append-only log událostí, harness a sandbox. Spadlý harness se znovu spustí a pokračuje podle logu.',
      body: '<ul><li><b>Session</b> — append-only log událostí. „Session není context window“: harness čte výseky trvalého logu, takže compaction nic neztratí.</li><li><b>Harness</b> — cyklus kolem modelu. Spadlý harness pokračuje v práci přes <code>wake(sessionId)</code>.</li><li><b>Sandbox</b> — prostě nástroj <code>execute(name, input) → string</code>.</li></ul><p>Tajné údaje se do sandboxu nedostanou: git token se dosadí při startu, MCP OAuth jde přes vault a proxy. Líný start sandboxů snížil medián latence do prvního tokenu zhruba o 60 %.</p>',
      cc: 'Claude Managed Agents: beta od dubna 2026, od listopadu existuje self-hosted varianta. <b>Outcomes:</b> zadáš, jak vypadá „hotovo“, a rubriku; harness sám spustí gradera s odděleným kontextem a agent iteruje, dokud neprojde.',
      status: 'beta',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'V poznámkách není: Managed Agents jako cloudová alternativa k Agent SDK pro „úroveň 3“ ze souboru 1.',
      sources: [
        { title: 'Scaling Managed Agents: Decoupling the brain from the hands (08.04.2026)', url: 'https://www.anthropic.com/research/managed-agents' },
        { title: 'Claude Platform: Define outcomes', url: 'https://platform.claude.com/docs/en/managed-agents/define-outcomes' }
      ]
    },
    {
      type: 'concept',
      id: 'chaos-loop',
      title: 'Chaos loop',
      essence: 'Koordinační relace dva týdny točila roundy „zatížit, přečíst telemetrii, navrhnout, nasadit vratný fix“ v předem daných mezích.',
      body: '<p>Jedna relace Claude Code dva týdny pracovala jako koordinátor a rozdávala práci subagentům: obvykle kolem 11 najednou, ve špičce 30. Jeden round:</p><ol><li>vybrat scénář selhání a zatížit staging;</li><li>přečíst telemetrii přes Datadog MCP;</li><li>navrhnout krátké menu možností s doporučením;</li><li>nasadit snadno vratné fixy a opakovat.</li></ol><p><b>Meze předem:</b> všechno těžko vratné (schéma DB, rozložení klíčů, formát úložiště) vyžadovalo schválení. <b>Legibility:</b> v každé iteraci Claude doplnil chybějící telemetrii. Výsledek: 2 mld. požadavků a 60 serverových chyb, ani jeden rollback; odhad potřebných podů klesl z 500+ na ~50; inference stála zhruba $125k.</p>',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V poznámkách není (článek ze 17. 11. 2026): dlouhý cyklus pod dohledem s předem danými mezemi.',
      sources: [
        { title: 'Using a "chaos loop" to harden the Claude Docs launch (17.11.2026)', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Chceš nechat agenta přes noc v auto mode na notebooku, kde leží ~/.aws/credentials a produkční konfigurace. Co udělat jako první?',
      options: [
        { t: 'Nejdřív izolace: OS sandbox se sítí ve výchozím stavu vypnutou a omezeným souborovým systémem, pak auto mode', ok: true, why: 'Izolace je důležitější než dohled: jen omezení sítě a souborového systému zastaví to, co propustí ochrana na úrovni modelu.' },
        { t: 'Spolehnout se na klasifikátor: je reasoning-blind, agent ho nepřemluví', ok: false, why: 'Agent ho opravdu nepřemluví, ale klasifikátor propustí 17 % „přehnaně horlivých“ akcí a nechytí instrukce, které vložil sám uživatel.' },
        { t: 'Zapsat do CLAUDE.md pravidlo „nečti tajné údaje“', ok: false, why: 'To je měkká kontrola na úrovni modelu. Phishingový prompt vytáhl ~/.aws/credentials ve 24 pokusech z 25.' },
        { t: 'Vypnout žádosti o oprávnění, ale v promptu zakázat sahat na ~/.aws', ok: false, why: 'Prompt je nejměkčí úroveň kontroly a bez sandboxu skutečný přístup nic neomezuje.' }
      ]
    },
    { type: 'section', id: 'measure', title: 'Jak měřit agenty' },
    {
      type: 'concept',
      id: 'evals',
      title: 'Evaly: výsledek, regrese, pass^k',
      essence: 'Hodnotit koncový stav, ne prohlášení agenta. Zvládnuté úlohy převádět do regrese, stabilitu měřit pomocí pass^k.',
      body: '<ul><li><b>Výsledek.</b> Kontroluje se koncový stav prostředí, ne to, co agent prohlásil.</li><li><b>Dva typy.</b> Capability evaly startují s nízkým pass rate, regression evaly se drží kolem 100 %. Zvládnuté úlohy „graduují“ do regrese.</li><li><b>pass^k</b> — pravděpodobnost, že uspěje všech k pokusů. Při 75 % na pokus a k=3 je to 42 %. Reliability je širší: ještě odolnost vůči perturbacím a to, jak úspěch klesá s délkou úlohy. Růst capability reliability skoro nepřidal.</li><li><b>Start:</b> 20–50 úloh ze skutečných selhání. Běhy izolovat: Claude jednou přečetl git historii minulých běhů.</li><li><b>Soudci:</b> jeden soudce na jednu dimenzi, s možností „Unknown“, kalibrace podle lidí. Jeden judge jako jediný hodnotitel je <a href="#/ch/outdated/single-judge">zastaralý přístup</a>.</li></ul><p>Oprava graderů a scaffoldingu zvedla CORE-Bench ze 42 % na 95 %. Stárnou i veřejné benchmarky: <a href="#/ch/outdated/swe-verified">SWE-bench Verified</a> už není měřítkem agentů.</p>',
      cc: '<code>/claude-api build-eval</code> a <code>/claude-api hillclimb</code>.',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'Soubor 3: nejkonzistentnější byl jeden soudce s jedním promptem na všechna kritéria. Článek z ledna 2026: jeden soudce na dimenzi s „Unknown“; plus pass^k a převod úloh do regrese. Listopad 2026: reliability je širší než pass^k, jeden judge a SWE-bench Verified jsou zastaralé přístupy.',
      sources: [
        { title: 'Demystifying evals for AI agents (09.01.2026)', url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents' },
        { title: 'Towards a Science of AI Agent Reliability (arXiv 2602.16666)', url: 'https://arxiv.org/abs/2602.16666' },
        { title: 'Beyond pass@1: A Reliability Science Framework for Long-Horizon LLM Agents (arXiv 2603.29231)', url: 'https://arxiv.org/abs/2603.29231' }
      ]
    },
    {
      type: 'concept',
      id: 'evaluator-validity',
      title: 'Validita hodnotitele',
      essence: 'Hodnotitel je taky měřicí přístroj a může se mýlit. LLM-judge je stabilní, ale slepý k chybám stavu; kontrola koncového stavu a zákazů je spolehlivější.',
      body: '<p>Závěr evalu závisí na tom, kdo hodnotí. Na tau2-bench (2160 epizod) LLM-judge zopakoval svůj verdikt v 98,2 % případů, ale s kontrolou koncového stavu se shodl jen v 56,2 %. Stabilita ještě není přesnost.</p><ul><li><b>Slepota ke stavu.</b> Z 11 epizod se zakázaným zápisem do DB judge propustil 10–11, zatímco rule-based kontrola bez volání modelu chytila všechny. V produkci judge našel 2 z 9 systémových problémů: chytá chyby jednoho turnu, přehlíží chyby stavu napříč turny.</li><li><b>Tiché chyby pipeline.</b> Univerzální agent zaostával v leaderboardu o 13 bodů: hodnotila se jen zhruba polovina jeho epizod, zbytek se potichu zapisoval jako neúspěch. Když se ohodnotily všechny, rozdíl zmizel.</li></ul><p>Kontroluj nejen „cíl je splněn“, ale i „nic zakázaného se nestalo“.</p>',
      when: ['eval rozhoduje, jaký model nebo harness vzít', 'agent mění stav: DB, soubory, externí systémy'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V poznámkách není: nezávislá data, že LLM-judge se rozchází s kontrolou koncového stavu a tiché chyby pipeline přeskupují leaderboardy.',
      sources: [
        { title: 'When Evaluators of AI Agents Disagree (arXiv 2611.14581, 10.11.2026)', url: 'https://arxiv.org/abs/2611.14581' },
        { title: 'Catching One in Five: LLM-as-Judge Blind Spots in Production Multi-Turn Transaction Agents (arXiv 2606.10315)', url: 'https://arxiv.org/abs/2606.10315' },
        { title: 'Silent Instrument Errors Reorder Agent Leaderboards (arXiv 2611.04399)', url: 'https://arxiv.org/abs/2611.04399' }
      ]
    },
    {
      type: 'numbers', title: 'LLM-judge proti koncovému stavu',
      items: [
        { value: '98,2 %', label: 'případů LLM-judge zopakoval svůj verdikt při opakovaném běhu', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '56,2 %', label: 'shoda judge s kontrolou koncového stavu na tau2-bench', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '11 z 11', label: 'zakázaných zápisů do DB chytila rule-based kontrola; judge propustil 10–11', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '2 z 9', label: 'systémových problémů našel judge v produkci', source: 'https://arxiv.org/abs/2606.10315' }
      ]
    },
    {
      type: 'concept',
      id: 'time-horizon',
      title: 'Time horizon',
      essence: 'Délka úlohy v čase experta, kterou agent zvládne v 50 % případů. Podle METR se zdvojnásobuje zhruba za 3,6 měsíce, ale horní část škály je změřená špatně.',
      body: '<p><b>Time horizon</b> je délka úlohy, měřená časem lidského experta, kterou agent zvládne s pravděpodobností 50 %. METR ho měří na sadě úloh různé délky. V Q4 2026 do sady přidal TH2: 36 úloh ve 12 rodinách, část z nich na judgment a s obtížnou kontrolou.</p><ul><li><b>Tempo:</b> zdvojnásobení zhruba za 3,61 měsíce (95% CI 2,08–4,94).</li><li><b>Lídři:</b> GPT-6 Astra — 40 h (CI 13–2645 h), Opus 5.5 — 39 h (CI 12–1253 h).</li><li><b>Výhrada:</b> METR sám píše, že na současné sadě úloh jsou měření nad 16 h nespolehlivá. Dlouhých úloh je málo, odtud takové intervaly u nejlepších modelů.</li></ul><p>Ber to jako ukazatel trendu, ne jako slib, že „agent vydrží pracovat 40 hodin“.</p>',
      whenNot: ['plánovat konkrétní běh: 50 % znamená i polovinu neúspěchů'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V poznámkách není: METR Q4 2026 — tempo růstu time horizon a meze samotné metriky.',
      sources: [
        { title: 'METR: Q4 2026 capability update (20.11.2026)', url: 'https://metr.org/blog/2026-11-20-q4-2026-capability-update' },
        { title: 'METR: Task-Completion Time Horizons of Frontier AI Models', url: 'https://metr.org/time-horizons/' }
      ]
    },
  ]
});
