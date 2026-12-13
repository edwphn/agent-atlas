ATLAS.addChapter({
  lang: 'cs',
  id: 'memory',
  num: 12,
  part: 'practice',
  title: 'Škálování, paměť a proaktivní agenti',
  subtitle: 'Sdílený stav místo zpráv, paměť, always-on agenti',
  lead: 'Co se mění, když jsou agentů stovky a práce žije déle než jedna relace. Koordinace se přesouvá z posílání zpráv do sdíleného stavu, paměť se staví podle pravidla „jeden pisatel na artefakt“ a hodnotí podle užitku v akcích, proaktivní agent se skládá z inboxu, časovačů a odložených volání.',
  checked: '2026-11-26',
  related: ['human'],
  blocks: [
    { type: 'section', id: 'scale', title: 'Škálování přes sdílený stav' },
    {
      type: 'concept',
      id: 'shared-state',
      title: 'Koordinace přes sdílený stav',
      essence: '1000 agentů na Fable 5.2 se nedomlouvalo zprávami, ale přes sdílenou Postgres databázi a Git: agent čte a zapisuje stav, ne zprávy.',
      body: '<p>Experiment Anthropicu: 1 lead a 999 pomocníků za 28,7 h zreprodukovali formální důkaz Fermatovy věty v Leanu, bez specializované platformy a bez výzkumníka u kormidla.</p>'
        + '<p><b>Kdo drží plán.</b> Lead za prvních 10 minut sám navrhl 5 tabulek: <code>announce</code>, <code>assign</code>, <code>notes</code>, <code>subtasks</code>, <code>landed</code>. Nejtěžší tvrzení tým rozložil do stromu 2418 úloh s hloubkou až 10 úrovní.</p>'
        + '<p><b>Kam teče kontext.</b> Ne od agenta k agentovi, ale přes tabulky a větve: každý agent má svou větev a merge request, úlohu bere ze sdíleného stavu a tam také hlásí výsledek. Je to stejná myšlenka jako task list v agent teams, jen o tři řády větší.</p>',
      when: ['agentů je hodně a posílání zpráv mezi nimi přestává škálovat', 'stav každé podúlohy musí vidět všichni bez převyprávění'],
      cost: 'Infrastruktura a bezpečnost. Jeden sdílený host narazil na strop zhruba 100 agentů, dál dostal každý vlastní lehkou VM. Ochrana ve vrstvách: sandbox bez sítě; brána podepisuje každý požadavek identitou agenta; LLM klasifikátor na každém volání nástroje, a jeho blok zastaví celý tým až do kontroly člověkem; paralelně monitor akcí a monitor chain of thought; plus offline monitor.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Nové: zkušenost týmu 1000 agentů, kteří se koordinují přes sdílenou DB a Git, ne zprávami.',
      sources: [{ title: 'Safely scaling multi-agent teams with Claude Fable 5.2', url: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }]
    },
    {
      type: 'numbers',
      title: 'Fable 5.2: tým 1000 agentů',
      items: [
        { value: '1000', label: 'agentů: 1 lead a 999 pomocníků', source: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' },
        { value: '28,7 h', label: 'na reprodukci formálního důkazu Fermatovy věty v Leanu', source: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' },
        { value: '2418', label: 'úloh ve stromu nejtěžšího tvrzení, hloubka až 10 úrovní', source: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' },
        { value: '~100', label: 'agentů unesl jeden sdílený host, dál VM na agenta', source: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Agenti podceňují své síly',
      html: '<p>Tým nejdřív prohlásil 47 z 60 tvrzení za neproveditelná, pak většinu z nich dokázal. Harness 19krát připomněl leadovi zbývající čas.</p><p>Pamatuj na to, když jde cíl ukončit verdiktem „impossible“: to teď umí <code>/goal</code>.</p>'
    },
    {
      type: 'concept',
      id: 'git-harness',
      title: 'Kompilátor C: harness z cyklu a gitu',
      essence: '16 paralelních Claude bez orchestratora a bez zpráv: každý točí claude -p ve vlastním kontejneru a úlohy si dělí přes git.',
      body: '<p>Pozor na termíny: „agent teams“ v tomto článku je podomácku postavený harness, ne funkce Claude Code. Plán nedrží jedna hlava: drží ho sdílený repozitář a testy.</p>'
        + '<ul>'
        + '<li><b>Cyklus.</b> V každém izolovaném kontejneru běží nekonečný cyklus kolem <code>claude -p</code> s promptem ze souboru, bez žádostí o oprávnění.</li>'
        + '<li><b>Zámky.</b> Agent si zabere úlohu tím, že pushne soubor do <code>current_tasks/</code>. Synchronizace přes git donutí druhého zájemce vzít jinou.</li>'
        + '<li><b>Testy se píšou pro Claude.</b> Verifikátor musí být téměř dokonalý, jinak Claude řeší špatný problém. Výstup je krátký, zbytek jde do logu, <code>ERROR</code> a příčina na jednom řádku pro grep. Proti „slepotě vůči času“ je režim <code>--fast</code>: deterministický vzorek 1 % nebo 10 % testů na agenta.</li>'
        + '</ul>',
      cost: '16 agentů udělalo kolem 2000 relací za 2 týdny, za necelých $20k. Výsledek: kompilátor C v Rustu o 100k řádcích, který sestaví Linux 6.9 pro x86, ARM a RISC-V.',
      status: 'principle',
      since: '2026-02',
      delta: 'new',
      deltaNote: 'Nový případ: paralelní Claude bez orchestratora, koordinace jen přes git a zamykací soubory.',
      sources: [{ title: 'Building a C compiler with parallel Claudes', url: 'https://www.anthropic.com/research/building-c-compiler' }]
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Paralelismus potřebuje nezávislá selhání',
      html: '<p>Při sestavení jádra narazilo všech 16 agentů na tentýž bug a paralelismus přestal cokoli přinášet. Pomohl GCC jako zaručeně správné orákulum na náhodných podmnožinách souborů: tak každý agent honil svůj vlastní bug.</p>'
    },
    {
      type: 'versus',
      title: 'Zprávy, nebo sdílený stav',
      left: {
        title: 'Zprávy',
        items: [
          'subagent hlásí výsledky volajícímu, teammates si píšou podle jména',
          'zprávy mezi relacemi: ochrana proti zacyklení, nejvýš 50 zpráv ve frontě a throttling',
          'pomalá smyčka dvou relací se stejně může táhnout tisíci zpráv a každá spotřebuje kvótu'
        ]
      },
      right: {
        title: 'Sdílený stav',
        items: [
          'agenti čtou a zapisují tabulky, soubory a větve: Postgres a Git u Fable 5.2, <code>current_tasks/</code> u kompilátoru C',
          'stav úlohy vidí všichni bez převyprávění přes leada',
          'škáluje líp než zprávy; task list v agent teams funguje stejně'
        ]
      }
    },
    {
      type: 'callout',
      tone: 'quote',
      title: 'Block: migrace na stovky a tisíce PR',
      html: '<p>„Fable na low může být lepší než jiný model na xhigh.“</p><p>Model a effort jsou mřížka, ne posuvník. Fable dělá vysokoúrovňový návrh (datové modely, API specifikace, algoritmy) a rozdává úlohy „až desítkám“ levnějších modelů (Opus, Sonnet); podle nich kvalita přitom neklesá. Změny agentů procházejí security kontrolami, deploy schvalují dva lidé.</p>'
    },
    { type: 'section', id: 'memory', title: 'Paměť' },
    {
      type: 'concept',
      id: 'memory-why',
      title: 'Paměť: vysvětlovat proč, ne jak',
      essence: 'Model využívá paměť líp, když chápe, k čemu slouží. Tvrdá pravidla „co zapisovat“ zisk sežerou.',
      body: '<p>Paměť agenta je to, co přežije relaci: poznámky, indexy, wiki. Rozhodnout je potřeba dvě věci: co zapisovat a co načítat do každého spuštění.</p>'
        + '<ul>'
        + '<li><b>Proč, ne jak.</b> S tvrdým pravidlem „zapisuj jen selhání“ přišly Opus 5 a Opus 4.7 o většinu zisku z paměti. Záleží na významnosti záznamů, ne na jejich objemu.</li>'
        + '<li><b>Vkládaná vrstva je malá.</b> Do kontextu jde index, ne celý obsah.</li>'
        + '<li><b>Co ukládat.</b> Jen to, co agent nedokáže znovu najít: instrukce a poznámky uživatele, minulé zprávy, postup úloh.</li>'
        + '</ul>',
      cc: 'Tak funguje <code>MEMORY.md</code>: do systémového promptu jdou instrukce k adresáři paměti a prvních 200 řádků nebo 25 kB souboru. Subagent má pole <code>memory</code>: <code>user</code>, <code>project</code> (doporučená výchozí volba) nebo <code>local</code>.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Nové: vysvětlovat modelu účel paměti, ne pravidla zápisu; do kontextu vkládat jen index.',
      sources: [
        { title: 'The components of agent memory', url: 'https://www.anthropic.com/research/components-of-agent-memory' },
        { title: 'Building always-on agents', url: 'https://claude.com/resources/articles/building-always-on-agents' },
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'memory-evidence',
      title: 'Paměť podle dat: užitek, ne recall',
      essence: 'Recall benchmarky jsou nasycené a nepředpovídají užitek v akcích. Memory scaffolds můžou škodit; důležitější je, jak je paměť postavená a kdo ji spravuje.',
      body: '<p>Dobrá paměť pomáhá agentovi jednat, ne jen si vzpomínat.</p>'
        + '<ul>'
        + '<li><b>Recall ≠ užitek.</b> Agenti, kteří téměř nasytili LoCoMo, si vedou špatně v MemoryArena, kde paměť z minulých relací musí řídit akce v nových.</li>'
        + '<li><b>Scaffold může škodit.</b> Na 396 úlohách čtyř délek memory scaffolds zhoršily výsledek na dlouhých úlohách u všech 10 modelů.</li>'
        + '<li><b>Implementace je důležitější než typ.</b> Osm systémů paměti a jednoduchý harness porovnali v pěti scénářích. Nejlepší celkové pořadí měl harness, ve kterém agent sám vede ploché textové soubory přes tool calls.</li>'
        + '</ul>'
        + '<p>Paměť ověřuj vlastním evalem na vlastních úlohách. Recall benchmarky jako měřítko paměti jsou <a href="#/ch/outdated/recall-memory">zastaralý přístup</a>.</p>',
      others: '<a href="https://www.letta.com/blog/our-next-phase">Letta</a> (03.2026) přesunula paměť z databáze do gitu: místo speciálních memory tools ji agent upravuje bash a souborovými operacemi nad soubory v gitu (context repositories). Serverové sleep-time agenty a multi-agent tools nahrazují subagenti na straně klienta.',
      status: 'principle',
      since: '2026-06',
      delta: 'new',
      deltaNote: 'V poznámkách není: nezávislá data o paměti agentů — recall nepředpovídá užitek, scaffolds můžou škodit, implementace je důležitější než typ.',
      sources: [
        { title: 'MemoryArena: Benchmarking Agent Memory in Interdependent Multi-Session Agentic Tasks (arXiv 2602.16313)', url: 'https://arxiv.org/abs/2602.16313' },
        { title: 'Beyond pass@1: A Reliability Science Framework for Long-Horizon LLM Agents (arXiv 2603.29231)', url: 'https://arxiv.org/abs/2603.29231' },
        { title: 'Exploring Cross-Scenario Generality of Agentic Memory Systems (arXiv 2606.04315)', url: 'https://arxiv.org/abs/2606.04315' }
      ]
    },
    {
      type: 'concept',
      id: 'one-writer',
      title: 'Jeden pisatel na artefakt',
      essence: 'Když jednu stránku paměti upravuje víc agentů, fakta se ztrácejí. Každá stránka má mít vlastního agenta-pisatele.',
      body: '<p>Experiment z článku o paměti:</p>'
        + '<ul>'
        + '<li>několik agentů psalo do jedné sdílené stránky — z 57 faktů přežilo 41;</li>'
        + '<li>každá stránka měla vlastního agenta — přežilo všech 57.</li>'
        + '</ul>'
        + '<p><b>Mechanismus.</b> Pisatel vlastní artefakt a odpovídá za jeho integritu, ostatní ho jen čtou. U kódu zní stejné pravidlo „dva v jednom souboru — přepis“.</p>'
        + '<p>Wiki plus vyhledávání odpověděly na otázky líp než samotné vyhledávání (61 % proti 53 %) a ušetřily kolem 20k tokenů na otázku.</p>',
      when: ['několik agentů hromadí sdílené znalosti: wiki, poznámky, index', 'paměť žije déle než jedna relace'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Nové pravidlo „jeden pisatel na artefakt“: přežilo 57 z 57 faktů oproti 41 z 57 u sdílené stránky.',
      sources: [{ title: 'The components of agent memory', url: 'https://www.anthropic.com/research/components-of-agent-memory' }]
    },
    {
      type: 'concept',
      id: 'dreaming',
      title: 'Dreaming a Dreams',
      essence: 'Offline průchod minulými relacemi: opravit poznámky, sloučit duplicity, vytáhnout to hlavní do trvale načítaného kontextu.',
      body: '<p><b>Myšlenka.</b> Pracovní agent zapisuje paměť průběžně a samostatný průchod mimo relaci („dreaming“) čte transkripty, opravuje poznámky, staví wiki a indexy a vytahuje klíčové poznámky do trvale načítaného kontextu.</p>'
        + '<p><b>Dreams v Managed Agents</b> — stejná myšlenka jako funkce platformy. Asynchronní úloha čte memory store a až 100 minulých relací. Výstupem je nový store: duplicity sloučené, zastaralé nahrazené, přidané nové závěry. Původní store se nemění: „sen“ zapisuje nový artefakt, neupravuje cizí.</p>',
      status: 'preview',
      delta: 'new',
      deltaNote: 'Nové: offline konsolidace paměti; v Managed Agents je to funkce Dreams (research preview).',
      sources: [
        { title: 'The components of agent memory', url: 'https://www.anthropic.com/research/components-of-agent-memory' },
        { title: 'Claude Platform: Dreams', url: 'https://platform.claude.com/docs/en/managed-agents/dreams' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Paměť jde otrávit',
      html: '<p>CLAUDE.md, paměť a stav scheduled agentů se znovu načítají při každém startu, a s nimi i injekce, pokud se tam dostala („persistent memory poisoning“). Text podstrčený do zdrojů může otrávit poznámky, které si agent drží mezi spuštěními.</p><p>Proto plánovaný agent znovu čte preference z úložiště, do kterého sám zapisovat nemůže.</p>'
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Tři agenti vedou wiki projektu a všichni připisují fakta do sdílené stránky architecture.md. Po týdnu část faktů zmizela. Co změnit?',
      options: [
        { t: 'Dát každé stránce vlastního agenta-pisatele, ostatním nechat jen čtení', ok: true, why: 'V experimentu se sdílenou stránkou přežilo 41 faktů z 57, se samostatným pisatelem na stránku všech 57. Integritu drží struktura, ne snaha každého agenta.' },
        { t: 'Přidat do promptu pravidlo „nikdy nemaž cizí fakta“', ok: false, why: 'Pravidlo závisí na každém agentovi v každém běhu. V experimentu fakta zachránilo rozdělení vlastnictví, ne instrukce.' },
        { t: 'Načítat každému agentovi do kontextu celou wiki, aby všichni viděli všechno', ok: false, why: 'Vkládaná vrstva se drží malá: do kontextu jde index, ne celý obsah. Viditelnost konflikt zápisu neodstraní.' },
        { t: 'Povolit zapisovat jen selhání, aby stránka nebobtnala', ok: false, why: 'S tvrdým pravidlem „jen selhání“ přišly Opus 5 a Opus 4.7 o většinu zisku z paměti. Záleží na významnosti záznamů, ne na objemu.' }
      ]
    },
    { type: 'section', id: 'proactive', title: 'Proaktivní agenti' },
    {
      type: 'concept',
      id: 'managed-agents',
      title: 'Managed Agents: multiagent a outcomes',
      essence: 'Cloudová „úroveň 3“: platforma hostuje cyklus i sandbox, multiagent a kontrolu „hotovo“ zapneš konfigurací.',
      body: '<p>Claude Managed Agents hostuje agenta i se sandboxem; od listopadu existuje i self-hosted varianta. Je to alternativa k Agent SDK, pokud nechceš cyklus držet sám.</p>'
        + '<ul>'
        + '<li><b>Blok <code>multiagent</code></b> (typ <code>multiagent_20261001</code>): stejná tři primitiva jako v Claude Code — subagenti (každý ve vlastním session threadu), dynamic workflows a advisor.</li>'
        + '<li><b>Outcomes.</b> Zadáš, jak vypadá „hotovo“, a rubriku. Harness sám spustí gradera s odděleným kontextem a agent iteruje, dokud neprojde. Je to evaluator–optimizer jako funkce platformy.</li>'
        + '<li><b>Navíc:</b> Dreams, rozpočty na session, rozvrhy, tracing přes OpenTelemetry (public beta od 14. 10. 2026).</li>'
        + '</ul>'
        + '<p>Pod kapotou je session append-only log událostí, oddělený od harnessu a sandboxu. „Session není context window“: harness čte výseky logu, takže compaction nic neztratí.</p>',
      status: 'beta',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'V poznámkách je „úroveň 3“ jen Agent SDK; teď jde cyklus předat platformě i s blokem multiagent a outcomes.',
      sources: [
        { title: 'Claude Platform: Multiagent orchestration', url: 'https://platform.claude.com/docs/en/managed-agents/multiagent-orchestration' },
        { title: 'Claude Platform: Define outcomes', url: 'https://platform.claude.com/docs/en/managed-agents/define-outcomes' },
        { title: 'Scaling Managed Agents: Decoupling the brain from the hands', url: 'https://www.anthropic.com/research/managed-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'always-on',
      title: 'Always-on agent: run, session, inbox',
      essence: 'Agent většinou spí. Každé probuzení je run uvnitř dlouhé session a události se hromadí v trvalém inboxu.',
      body: '<p><b>Pět primitiv:</b> příchozí (event inbox), časovače, paměť, oprávnění, odchozí (outbox).</p>'
        + '<ul>'
        + '<li><b>Inbox</b> je trvalá tabulka v DB a zdroj pravdy. Handler rychle potvrdí příjem, na jednom inboxu pracuje jeden worker. Události se deduplikují podle ID zdroje a dávkují. Spadlý run se prostě zopakuje: události nikam nezmizely.</li>'
        + '<li><b>Časovače</b> jdou stejnou cestou: plánovač vkládá spuštěné časovače do téhož inboxu.</li>'
        + '<li><b>Paměť</b> drží jen to, co nejde znovu najít; do každého runu se načítají jen indexy.</li>'
        + '<li><b>Outbox:</b> „start quiet and earn attention“ — začínat potichu a pozornost si zasloužit.</li>'
        + '</ul>',
      when: ['agent reaguje na události a rozvrh bez člověka', 'dohled nad systémem: „superfans“ — jeden Claude na komponentu, každý s vlastním Slack kanálem a telemetrií; chytají jemné problémy, které alerty propustí'],
      others: 'Always-on agenti: <a href="https://openai.com/index/introducing-dots/">OpenAI dots</a> pracují nepřetržitě na vlastním cloudovém počítači, <a href="https://devblogs.microsoft.com/foundry/from-chatbots-to-automated-assistants-routines-in-microsoft-foundry-are-now-generally-available/">Foundry routines</a> spouštějí agenta podle časovače, rozvrhu nebo události. Koordinátoři projektu, kteří rozdělují práci agentům: <a href="https://cursor.com/docs/agent/projects">Cursor Projects</a> (koordinátor sám kód nepíše, sdílený context roste s projektem), <a href="https://github.blog/changelog/2026-10-28-github-copilot-app-universe-releases/">Copilot Projects</a>, <a href="https://fortune.com/2026/11/17/exclusive-cognition-bets-on-devin-bots-coding-agents-in-challenge-to-anthropics-duet-and-openais-dots/">Devin Bots</a> (pamatují si kontext týdny a sami píšou lidem, když se zaseknou). <a href="https://www.langchain.com/blog/from-tasks-to-goals">LangChain</a>: pro agenta s cílem je někdy správné nedělat nic.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Nové: pět primitiv always-on agenta; v poznámkách byl stupeň proactive jen kompozicí příkazů.',
      sources: [
        { title: 'Building always-on agents', url: 'https://claude.com/resources/articles/building-always-on-agents' },
        { title: 'Redesigning source control at Anthropic', url: 'https://www.anthropic.com/research/redesigning-source-control' }
      ]
    },
    {
      type: 'concept',
      id: 'deferred-calls',
      title: 'Deferred tool calls',
      essence: 'Volání, které potřebuje člověka, agenta nedrží: run skončí, odpověď člověka přijde jako událost a obnoví session.',
      body: '<p>V interaktivní relaci agent čeká na potvrzení, dokud neodpovíš. Always-on agent nemá na koho čekat, takže:</p>'
        + '<ol>'
        + '<li>hook odloží volání nástroje;</li>'
        + '<li>run skončí, session se uloží uprostřed volání;</li>'
        + '<li>odpověď uživatele přijde jako událost do inboxu;</li>'
        + '<li>událost obnoví session na stejném místě.</li>'
        + '</ol>'
        + '<p><b>Kdo rozhoduje:</b> člověk, ale svým tempem. Agent mezitím spí, nevisí na otevřeném požadavku.</p>',
      others: '<a href="https://www.langchain.com/blog/agents-are-going-async">LangChain Deep Agents</a> (async subagents, 11.2026): volání subagenta se hned vrátí a práce běží na pozadí. Follow-up od orchestrátoru subagenta buď přeruší a restartuje s novou instrukcí (<code>interrupt</code>), nebo počká na konec běhu (<code>enqueue</code>). Subagent, který potřebuje schválení, čeká na odpověď ve svém vlákně a neblokuje orchestrátor.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Nové: asynchronní schválení přes odložené volání a událost v inboxu.',
      sources: [{ title: 'Building always-on agents', url: 'https://claude.com/resources/articles/building-always-on-agents' }]
    },
    {
      type: 'steps',
      title: 'Proactive cyklus z hotových dílů',
      items: [
        { title: 'Trigger', html: '<code>/schedule</code> (cloud scheduled task) jednou za hodinu kontroluje zdroj bug reportů.' },
        { title: 'Cíl', html: '<code>/goal</code>: všechny reporty z tohoto běhu jsou rozebrané a zodpovězené.' },
        { title: 'Řešení', html: 'Dynamic workflow: 3 řešení v paralelních worktrees. Klíčové slovo <code>ultracode</code> tu nezabere: funguje jen v ručně napsaném promptu.' },
        { title: 'Soudce', html: 'Agent-soudce dělá adversariální review. Neprošlo — zpátky do workflow; prošlo — úloha uzavřená, další report.' },
        { title: 'Oprávnění', html: 'Auto mode, aby se cyklus nezastavoval na každém potvrzení.' }
      ]
    },
    {
      type: 'concept',
      id: 'scheduled-rules',
      title: 'Šest pravidel plánovaných běhů',
      essence: 'Z rozboru daily brief: každý běh poctivě hlásí, co přečetl, co ověřil a co opravdu odeslal.',
      body: '<p>Agent na Managed Agents: cron, memory stores, vault.</p>'
        + '<ol>'
        + '<li>Číst zdroj od záložky, ne „za posledních 24 hodin“.</li>'
        + '<li>Pokud se zdroj nepodařilo přečíst, napsat to, a ne to vydávat za klidný den.</li>'
        + '<li>Každou položku ověřit naživo těsně před publikací: „assert it or drop it“.</li>'
        + '<li>Zprávu považovat za odeslanou až po potvrzení, jinak ji označit „maybe posted“.</li>'
        + '<li>Preference v každém běhu znovu číst z úložiště, do kterého agent zapisovat nemůže.</li>'
        + '<li>Read-only přístupové údaje a strop výdajů na běh: začít na 3–5x běžného běhu.</li>'
        + '</ol>',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'Nové: hygiena plánovaných agentů — záložka, poctivé selhání, „assert it or drop it“, strop výdajů.',
      sources: [{ title: 'Building effective agent automations', url: 'https://claude.dev/blog/building-effective-agent-automations/' }]
    },
    {
      type: 'concept',
      id: 'hillclimb',
      title: 'Evals a hillclimbing',
      essence: 'Harness se zlepšuje podle evalu: nejdřív se ověří samotný eval a šum, pak jeden patch na round.',
      body: '<p><b>Dobrý eval:</b></p>'
        + '<ul>'
        + '<li>má „zdolatelnou“ rezervu: nejlepší model na maximálním effortu je znatelně pod 100 %;</li>'
        + '<li>rozptyl je nízký; úloha, která selže při každém opakování, je obvykle rozbitá sama;</li>'
        + '<li>případy se nevybírají jen podle selhání současného modelu („adversarial sampling“): tak se měří jeho „failure fingerprint“, ne to, na čem záleží aplikaci.</li>'
        + '</ul>'
        + '<p><b>Soudce.</b> Rubrika je seznam ověřitelných tvrzení, ne škála 1–5. Srovnání s baseline je slepé a párové. Soudce je jiný model, grader se na stejném výstupu pouští dvakrát.</p>'
        + '<p>V příkladu z článku vzrostla přesnost na held-out sadě ze 78,6 % na 90,5 % a zároveň se přešlo na levnější model.</p>',
      cc: '<code>/claude-api build-eval</code>, <code>/claude-api hillclimb</code>.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'Nové: jak navrhnout eval a zlepšovat harness po roundech s train/test (hillclimb).',
      sources: [{ title: 'Automating eval design and hillclimbing with Claude', url: 'https://claude.dev/blog/automating-eval-design-and-hillclimbing/' }]
    },
    {
      type: 'steps',
      title: 'Round hillclimbu',
      items: [
        { title: 'Rozdělit a změřit šum', html: 'Případy se dělí na train a test. Před úpravami se měří šum, jinak se náhodný rozptyl snadno splete s pokrokem.' },
        { title: 'Jeden patch na kořenovou příčinu', html: 'Za round jedna úprava. Ponechá se, jen když roste train i test.' },
        { title: 'Round bez úprav', html: 'Po 2–3 roundech bez pokroku se selhání třídí podle příčin a nic se nemění.' },
        { title: 'Bez úniků', html: 'Selhání se nikdy nevkládají do promptu.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Agent přes cron každé ráno čte Slack „za posledních 24 hodin“ a posílá summary. Včera Slack API neodpovědělo a agent napsal „za den nic důležitého“. Jak to opravit podle pravidel plánovaných běhů?',
      options: [
        { t: 'Číst od záložky a při selhání zdroje rovnou napsat, že se ho nepodařilo přečíst', ok: true, why: 'To jsou pravidla 1 a 2: záložka neztratí vynechané okno a poctivá zpráva o selhání nevydává poruchu za klidný den.' },
        { t: 'Rozšířit okno na 48 hodin, aby pokrylo výpadky', ok: false, why: 'Časové okno pořád ztrácí nebo duplikuje zprávy a o selhání neřekne. Spolehlivější je číst od záložky.' },
        { t: 'Zkusit retry, a když nepomůže, publikaci potichu vynechat', ok: false, why: 'Mlčení selhání taky skrývá: čtenář ho neodliší od klidného dne. Pravidlo 2 vyžaduje rovnou napsat, že se zdroj nepodařilo přečíst.' },
        { t: 'Dát agentovi právo zápisu do souboru preferencí, aby si selhání zapamatoval sám', ok: false, why: 'Preference se znovu čtou z úložiště, do kterého agent zapisovat nemůže: jinak by je text podstrčený do zdrojů otrávil pro všechny další běhy.' }
      ]
    },
  ]
});
