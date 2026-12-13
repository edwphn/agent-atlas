ATLAS.addChapter({
  lang: 'cs',
  id: 'split',
  num: 5,
  part: 'design',
  title: 'Kdy dělit a kdy ne',
  subtitle: 'Nejdřív jeden agent, subagenti — ze tří důvodů',
  lead: 'Multi-agent vyhrává tím, že rozkládá tokeny do nezávislých kontextů, ale platí za to násobnou spotřebou a ztrátami při každém předání. V roce 2026 to Anthropic formuluje přísněji než poznámky z července: ve výchozím stavu jedna agentní smyčka, subagenti jen ze tří důvodů. Kapitola o tom, jak se rozhodnout, podle jaké osy dělit a co říkají nezávislá data.',
  checked: '2026-11-26',
  related: ['subagents', 'teams', 'verification', 'outdated'],
  blocks: [
    { type: 'section', id: 'whether', title: 'Jeden agent, nebo tým' },
    {
      type: 'callout', tone: 'new', title: 'Od července se posunul důraz',
      html: '<p>Články 2 a 3 z poznámek nezastaraly, ale bez protiváhy tlačí k multi-agent řešení i tam, kde prohrává. Teď Anthropic doporučuje ve výchozím stavu jednu agentní smyčku se skills a tool search. I při mnoha doménách nejdřív skills a nástroje v jedné smyčce, subagenti jen ze tří důvodů.</p><p>V listopadu 2026 šly best practices Claude Code ještě dál: subagenty už nedoporučují kvůli ochraně okna ani kvůli „lepší odpovědi“ (<a href="#/ch/outdated/subagent-default">zastaralý přístup</a>). Nezávislé výzkumy z let 2025–26 říkají totéž: tým vyhrává jen na rozložitelných úkolech.</p>'
    },
    {
      type: 'concept',
      id: 'single-loop',
      title: 'Nejdřív jedna smyčka: skills a tool search',
      essence: 'Jeden model, jeden kontext. Postupy jdou do skills, referenční materiály do vyhledávání, limity a tvrdá omezení do harnessu a nástrojů.',
      body: '<p>Plán píše a upravuje tentýž agent, který ho provádí. Plán se nemá kde ztratit: mezi agenty se nepředává.</p><ul><li>limity (turny, rozpočet, gates na zápis) žijí v harnessu;</li><li>volání nástrojů jdou v paralelních dávkách;</li><li>pořadí kroků a doménové postupy jsou ve skills;</li><li>tvrdá omezení (validace, approval) jsou uvnitř nástrojů;</li><li>referenční materiály jsou dostupné přes vyhledávací nástroj.</li></ul><p><b>Progressive disclosure:</b> skills a tool search se načítají na vyžádání. Víc než 30–50 definic nástrojů v promptu zhoršuje jejich výběr. V několika enterprise nasazeních jeden agent se skills často porazil „jeden prompt na všechno“ i variantu se subagenty: kvalitou, a často byl navíc levnější a rychlejší (v jednom případě zhruba dvakrát).</p>',
      when: ['ve výchozím stavu, i když je domén hodně', 'úkol je provázaný: kroky závisí na společném kontextu'],
      whenNot: ['kvalita měřitelně klesá z jednoho ze tří důvodů z dalšího bloku'],
      cc: 'Skills a tool search s odloženým načítáním. Systémový prompt samotného Claude Code se pro nové modely zkrátil o víc než 80 %. Většina současných modelů má okno 1M a compaction se spouští sama, takže okno dochází zřídka; <code>/clear</code> mezi úkoly se pořád vyplatí.',
      others: 'OpenAI: „maximize a single agent’s capabilities first“. Azure Architecture Center: jeden agent s tools je pro enterprise „often the right default“. Google: „start with a single agent“.',
      status: 'principle',
      since: '2026-10',
      delta: 'changed',
      deltaNote: 'V červenci: „přejdi o úroveň výš, když ta současná přestala stačit“. Teď: i při mnoha doménách nejdřív skills a tool search v jedné smyčce.',
      sources: [
        { title: 'Building agents: When to fold subagents into your main agent loop (22.10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' },
        { title: 'Building Effective Agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Best practices', url: 'https://code.claude.com/docs/en/best-practices' }
      ]
    },
    {
      type: 'concept',
      id: 'three-reasons',
      title: 'Tři legitimní důvody pro subagenta',
      essence: 'Šum v kontextu měřitelně zhoršuje kvalitu; jsou potřeba paralelní jednorázové kontexty; agent se plete v nástrojích nebo instrukcích.',
      body: '<p>Subagent má smysl, jen pokud je bez něj hůř z jednoho ze tří důvodů:</p><ol><li><b>Context bloat.</b> Šum v kontextu (výsledky vyhledávání, logy, cizí soubory) měřitelně zhoršuje kvalitu. Subagent na něj spotřebuje své okno a vrátí summary.</li><li><b>Paralelní úkoly s čerstvými jednorázovými kontexty.</b> Kontext workera po úkolu není potřeba, záleží jen na výsledku.</li><li><b>Zmatek.</b> Agent se plete v nástrojích, nebo si instrukce v promptu odporují. Subagent dostane vlastní prompt a vlastní sadu nástrojů.</li></ol><p>Dva důvody v seznamu nejsou: „ochránit okno“ a „dostat lepší odpověď“ (<a href="#/ch/outdated/subagent-default">zastaralý přístup</a>). Okno teď dochází zřídka a stejný model na stejném úkolu chytřejší nebude. Čerstvý reviewer pomáhá z jiného důvodu: neviděl tvoje úvahy. Důvod potvrzuje eval, ne pocit.</p>',
      cc: 'Best practices uvádějí, kdy se subagenti vyplatí: paralelní práce, dlouhý výstup mimo main, reviewer, který neviděl, jak kód vznikal, a méně nástrojů, než má main. Platíš tokeny, někdy i časem: čerstvý subagent musí znovu sesbírat kontext, který main už měl.',
      others: 'Thoughtworks Radar (11.2026) drží „subagents for better context management“ v Trial: přínos zatím nikdo systematicky nezměřil. Radí tam: 2–4 subagenty najednou a úkoly, které potřebují stejné pochopení kódu, v jednom agentovi.',
      status: 'principle',
      since: '2026-10',
      delta: 'changed',
      deltaNote: 'V poznámkách zněly důvody jako výhody (komprese, rozdělení odpovědnosti, škálování tokenů, pět výhod z dokumentace). Teď je to uzavřený seznam tří podmínek a „ochránit okno“ ani „lepší odpověď“ už důvodem nejsou.',
      sources: [
        { title: 'Building agents: When to fold subagents into your main agent loop (22.10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' },
        { title: 'Claude Code docs: Best practices — What you can stop doing', url: 'https://code.claude.com/docs/en/best-practices' },
        { title: 'Thoughtworks Technology Radar: Subagents for better context management (04.11.2026)', url: 'https://www.thoughtworks.com/radar/techniques/subagents-for-better-context-management' }
      ]
    },
    {
      type: 'callout', tone: 'warn', title: 'Anti-patterns',
      html: '<ul><li><b>Conwayův zákon:</b> architektura agentů kopíruje organizační strukturu.</li><li><b>Bujení subagentů:</b> je jich víc než důvodů.</li><li><b>Frankenprompt:</b> každý tým připíše do promptu svou větu.</li><li><b>Lokální evaly bez vlastníka.</b></li><li><b>Paralelní zapisovatelé:</b> několik agentů upravuje stejný kód bez koordinátora (<a href="#/ch/outdated/swarms">roje</a>).</li></ul>'
    },
    {
      type: 'concept',
      id: 'scaling-data',
      title: 'Nezávislá data: jeden agent, nebo tým',
      essence: 'Tým vyhrává na rozložitelných úkolech a prohrává na sekvenčních. Při stejném rozpočtu tokenů není jeden agent horší než tým.',
      body: '<p><b>Kim et al.</b> (Google Research, Google DeepMind, MIT; 260 konfigurací, 6 benchmarků, modely tří rodin):</p><ul><li>rozložitelný úkol (finanční analýza): až +80,8 % oproti jednomu agentovi; sekvenční plánování (PlanCraft): −39 až −70 %; v průměru −0,3 %;</li><li>u nezávislých paralelních agentů se chyby zesilují 17,2krát, u decentralizovaných 7,8krát, s centrálním orchestratorem 4,4krát. Jde o chyby v krocích běhu; podle podílu neúspěšných úloh je rozdíl menší, 1,1–1,3x;</li><li>když je jeden agent už nad ~45 %, další agenti spíš škodí. Práh je odvozený z regrese, není to zákon.</li></ul><p><b>Tran &amp; Kiela</b>: při stejném rozpočtu thinking tokenů není jeden agent na multi-hop úkolech horší než tým. <b>MAST</b> (1642 trasy, 14 režimů selhání): 44 % selhání je v návrhu systému, 32 % v nesouladu agentů, 24 % v ověřování. Všechno jsou to preprinty.</p>',
      when: ['úkol se rozkládá na nezávislé paralelní proudy', 'jeden agent má kam růst: je výrazně pod ~45 %'],
      whenNot: ['kroky jsou sekvenční: každý čeká na výsledek předchozího', 'jeden agent už si vede dobře', 'chybí centrální kontrola výsledků'],
      cost: 'Efektivita na token: 67,7 success na 1k tokenů u jednoho agenta oproti 13,6–42,4 u multi-agent topologií.',
      status: 'principle',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'V poznámkách byla jen čísla Anthropicu; teď jsou tu nezávislá měření Google/MIT, Tran &amp; Kiela a MAST.',
      sources: [
        { title: 'Kim et al. Towards a Science of Scaling Agent Systems (arXiv 2512.08296, v3 04.2026)', url: 'https://arxiv.org/abs/2512.08296' },
        { title: 'Tran, Kiela. Single-Agent LLMs Outperform Multi-Agent Systems on Multi-Hop Reasoning Under Equal Thinking Token Budgets (04.2026)', url: 'https://arxiv.org/abs/2604.02460' },
        { title: 'Cemri et al. Why Do Multi-Agent LLM Systems Fail? (MAST, arXiv 2503.13657)', url: 'https://arxiv.org/abs/2503.13657' }
      ]
    },
    {
      type: 'numbers', title: 'Jeden agent proti týmu (Google/MIT)',
      items: [
        { value: '+80,8 %', label: 'u týmu oproti jednomu agentovi na rozložitelném úkolu (Finance-Agent)', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '−70 %', label: 'na sekvenčním plánování (PlanCraft), nejhorší topologie', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '17,2x', label: 'zesílení chyb v krocích běhu u nezávislých agentů; s orchestratorem 4,4x', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '67,7', label: 'success na 1k tokenů u jednoho agenta; u týmů 13,6–42,4', source: 'https://arxiv.org/abs/2512.08296' }
      ]
    },
    { type: 'lab', id: 'scaling' },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Support agent s tuctem domén (billing, doručení, vratky…) plete nástroje. V promptu je 70 definic nástrojů. Tým navrhuje jednoho subagenta na každou doménu. Co udělat nejdřív?',
      options: [
        { t: 'Nechat jednu smyčku: postupy domén do skills, nástroje za tool search s odloženým načítáním; ověřit na malém end-to-end evalu', ok: true, why: 'Víc než 30–50 definic v promptu samo o sobě zhoršuje výběr nástrojů. Progressive disclosure odstraní příčinu zmatku.' },
        { t: 'Subagent na každou doménu a router před nimi', ok: false, why: 'Zmatek v nástrojích je legitimní důvod, ale jeho zdrojem je tady 70 definic. Nejdřív odstranit příčinu; subagenti, pokud zmatek zůstane. Jinak architektura kopíruje organizační strukturu.' },
        { t: 'Agent team: teammate na každou doménu, ať se domluví', ok: false, why: 'Výměna mezi workery tu není mechanismus, ale zbytečná koordinace. Nejdražší varianta a pořád experimental.' },
        { t: 'Požádat každý doménový tým, ať do promptu připíše pravidla pro výběr svých nástrojů', ok: false, why: 'To je Frankenprompt: prompt roste a instrukce si začnou odporovat.' }
      ]
    },
    { type: 'section', id: 'how', title: 'Jak dělit' },
    {
      type: 'concept',
      id: 'context-boundaries',
      title: 'Dělit podle kontextu, ne podle typu práce',
      essence: 'Hranice agenta vede tam, kde končí kontext, který potřebuje. Feature a její testy dělá jeden agent; ven jde to, co historii implementace nepotřebuje.',
      body: '<p><b>Problem-centric</b> dělení kopíruje lidskou výrobní linku: planner → implementer → tester → reviewer. Jenže tester potřebuje stejný kontext jako implementátor: jaká rozhodnutí padla, kde jsou hraniční případy. Při každém předání se část kontextu ztratí a je potřeba ji převyprávět. V experimentu takoví subagenti spotřebovali na koordinaci víc tokenů než na samotnou práci.</p><p><b>Context-centric</b> dělení se ptá: jaký kontext tahle práce potřebuje? Stejný — pak jeden agent. Jiný nebo žádný — dá se vyčlenit.</p><ul><li>feature a její testy — jeden agent;</li><li>blackbox verifikace, review, nezávislé větve průzkumu — zvlášť.</li></ul>',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'Soubor 1 §4.3 dělal z test-writera samostatného subagenta. Teď testy píše tentýž agent jako feature; vyčleňuje se review, blackbox kontrola a nezávislý průzkum.',
      sources: [
        { title: 'Building multi-agent systems: When and how to use them (23.01.2026)', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' }
      ]
    },
    {
      type: 'versus', title: 'Jedna feature, dva způsoby dělení',
      left: { title: 'Podle typu práce', items: ['planner, implementer, tester, reviewer — čtyři agenti', 'kontext implementace se převypráví při každém předání', 'koordinace sežere víc tokenů než práce', 'testy píše ten, kdo neviděl rozhodnutí'] },
      right: { title: 'Podle hranic kontextu', items: ['jeden agent dělá feature i její testy', 'ven jen to, co kontext implementace nepotřebuje', 'verifikátor se dívá na výsledek jako na černou skříňku', 'předání je málo, není co ztratit'] }
    },
    {
      type: 'concept',
      id: 'split-axes',
      title: 'Podle jaké osy dělit',
      essence: 'Kontext, role nebo doména, rozložitelnost úkolu, bezpečnostní hranice. Role bez jednoho ze tří důvodů není důvod, sekvenční úkol se nedělí.',
      body: '<p>Systém se dělí podle čtyř os:</p><ul><li><b>kontext</b> (Anthropic): vyčlení se práce, která nepotřebuje kontext implementace;</li><li><b>role nebo doména</b> (OpenAI, Google, Azure): specializovaný agent na doménu nebo podúkol;</li><li><b>rozložitelnost</b> (<a href="#/ch/split/scaling-data">Google/MIT</a>): nezávislé paralelní proudy vyhrávají, sekvenční řetězec prohrává;</li><li><b>bezpečnostní hranice</b> (Azure): agenti potřebují různá oprávnění, data nebo přístup k síti.</li></ul><p>Jak je kombinovat: nejdřív ověř rozložitelnost, sekvenční úkol nedělej. Pak řež podle kontextu. Role je legitimní, jen když za ní stojí jeden ze tří důvodů, obvykle zmatek v nástrojích. Bezpečnostní hranice je samostatný legitimní důvod, i když kvalita netrpí.</p>',
      cc: 'Bezpečnostní hranice subagenta jsou <code>tools</code>, <code>permissionMode</code> a <code>isolation: worktree</code>. Reviewer s <code>tools: Read, Grep, Glob</code> nemůže upravovat kód a zajišťuje to Claude Code, ne prompt.',
      others: 'OpenAI: dělit, když má prompt hodně větví if-then-else nebo se tools překrývají; některé systémy zvládnou přes 15 jasně odlišných tools, jiné selhávají s méně než 10 překrývajícími se. Google: koordinátor rozdává podúkoly specializovaným agentům. Azure: multi-agent ospravedlňuje složitost promptu, přetížení tools nebo bezpečnostní požadavky, až po vlastní security boundary pro každého agenta.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'V poznámkách jedna osa — kontext. Teď čtyři osy z vendorských průvodců a dat Google/MIT a pravidlo, jak je kombinovat.',
      sources: [
        { title: 'Azure Architecture Center: AI agent orchestration patterns (21.09.2026)', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'OpenAI: A practical guide to building agents', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
        { title: 'Google Cloud: Choose a design pattern for your agentic AI system', url: 'https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system' }
      ]
    },
    {
      type: 'concept',
      id: 'telephone',
      title: '„Tichá pošta“',
      essence: 'Převyprávění při předání zachová fakta, ale ztratí omezení. Léčí se souborem s odkazem a strukturovaným briefem s explicitními omezeními.',
      body: '<p>Když jde výstup textem přes lead, každé předání ho zhustí a převypráví. Jako první se neztrácejí fakta, ale pravidla, jak s nimi zacházet. Ve „Facts Without Rules“ summary zachovávala fakta, ale rozmazávala poznámky typu „neříkej X“. Vágní omezení („use discretion“) uniklo v 50–73 % případů, explicitní („X je důvěrné“) v méně než 15 %. V malé closed-world studii byl podíl proveditelných rozhodnutí po předání v JSON 0,96, po narativním summary 0,48.</p><p>Pravidlo: omezení piš do briefu explicitně, jako samostatný bod. Velký výsledek subagent uloží do souboru a leadovi předá odkaz, takže se čte bez převyprávění. Dělení podle typu práce prodlužuje řetězec předání, a proto prohrává.</p>',
      cc: 'Subagent zapíše report do souboru a nahoru pošle cestu, ne celý text. Kritická omezení zopakuj v promptu delegování: subagent nevidí konverzaci main agenta.',
      others: '<a href="https://cognition.com/blog/multi-agents-working">Cognition</a> (04.2026): multi-agent funguje, když „writes stay single-threaded“: zapisuje jeden agent, ostatní přidávají znalosti, ne akce. Konzultant dostane fork celého kontextu. Paralelní zapisovatelé se neujali (<a href="#/ch/outdated/swarms">roje</a>).',
      status: 'principle',
      since: '2026-08',
      delta: 'changed',
      deltaNote: 'V poznámkách to byla metafora. Teď jsou tu data: ztrácejí se omezení, ne fakta, a strukturované předání je spolehlivější než narativní.',
      sources: [
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Wang et al. Facts Without Rules: Boundary Metadata Collapse in Multi-Agent LLM Handoffs (arXiv 2608.29028)', url: 'https://arxiv.org/abs/2608.29028' },
        { title: 'Sharma et al. State Compression in Two-Agent LLM Relays (arXiv 2607.18265)', url: 'https://arxiv.org/abs/2607.18265' }
      ]
    },
    { type: 'lab', id: 'telephone' },
    {
      type: 'concept',
      id: 'verifier',
      title: 'Verification subagent',
      essence: 'Blackbox kontrola: čerstvý kontext bez historie implementace, na vstupu jen výsledek a kritéria. Pattern funguje skoro všude.',
      body: '<p>Verifikátor kontext implementace nepotřebuje, takže ho jde vyčlenit bez „tiché pošty“. Dostane artefakt (diff, spuštěnou aplikaci) a kritéria hotovosti a vrátí verdikt s důkazy.</p><p>Čerstvý kontext je tu právě ten smysl: verifikátor není nakažený úvahami main agenta a neví, „jak to bylo myšleno“. Vidí, co vzniklo.</p><p>Výhrada ze stejného článku: se silným orchestratorem (od Opus 4.5) je samostatná kontrola potřeba čím dál méně.</p>',
      when: ['výsledek jde ověřit zvenku: testy, spuštění, diff', 'autor hodnotí svou práci příliš shovívavě'],
      whenNot: ['kontrola vyžaduje znát vnitřní rozhodnutí implementace'],
      cc: 'Read-only subagent nebo hook <code>type: agent</code>: subagent-verifikátor s Read/Grep/Glob (experimental). <code>/code-review</code> kontroluje diff v čerstvém subagentovi, který konverzaci neviděl.',
      others: 'Cognition: reviewer a coder předem nesdílejí kontext a reviewer se dívá jen na diff. Podle jejich zkušenosti tak review funguje nejlépe.',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'V červenci obecná rada „druhý agent s čerstvým kontextem“. Teď je to pattern, který funguje skoro všude, ale se silným orchestratorem je potřeba čím dál méně.',
      sources: [
        { title: 'Building multi-agent systems: When and how to use them (23.01.2026)', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Potřebuješ nový endpoint ve FastAPI s testy a review. Navrhuješ rozložení agentů. Co zvolíš?',
      options: [
        { t: 'Jeden agent napíše endpoint i jeho testy; samostatný subagent s čerstvým kontextem ověří výsledek jako černou skříňku', ok: true, why: 'Dělení podle kontextu: testy potřebují kontext implementace, proto jsou u stejného agenta. Verifikátor tento kontext nepotřebuje, a tak se vyčlení.' },
        { t: 'Řetěz subagentů: planner → implementer → test-writer → reviewer', ok: false, why: 'Problem-centric dělení: kontext implementace se převypráví při každém předání a koordinace sežere víc tokenů než práce.' },
        { t: 'Agent team ze tří teammates: backend, tests, review', ok: false, why: 'Workeři se nemají o čem přít, části na sobě závisí. Dostaneš násobnou spotřebu a experimental mechanismus bez přínosu.' },
        { t: 'Jeden agent, který na konci téhož kontextu udělá review sám sobě', ok: false, why: 'Review v témže kontextu je nakažené úvahami autora a ke své práci je agent příliš shovívavý. Blackbox kontrola funguje skoro všude.' }
      ]
    },
    { type: 'section', id: 'decide', title: 'Cena a rozhodnutí' },
    {
      type: 'concept',
      id: 'cost',
      title: 'Multi-agent stojí 3–10x tokenů',
      essence: 'Multi-agent implementace obvykle spotřebují 3–10x tokenů oproti jednomu agentovi na stejný úkol. Hodnota úkolu musí spotřebu vyvážit.',
      body: '<p>Každý worker si znovu načítá vlastní kontext: systémový prompt, projektový kontext, úkol. Navrch přibudou koordinační zprávy a syntéza u leada. Odtud ten násobek.</p><p>Research systém ukazuje, co se za ty tokeny kupuje: na BrowseComp samotná spotřeba tokenů vysvětlila 80 % rozptylu kvality. Multi-agent nevyhrává „chytrostí“, ale tím, že utratí za úkol víc tokenů v nezávislých kontextech.</p><p>Nezávislá měření jsou ve stejném řádu: 1,39x a 4,34x tokenů u dvou multi-agent konfigurací, přičemž pět ze šesti prohrálo s jedním agentem na přesnosti (<a href="https://arxiv.org/abs/2606.05670">Do More Agents Help?</a>); 2,2–2,4x u týmu tří reviewerů (<a href="https://arxiv.org/abs/2610.27488">finanční review</a>). Otázka nezní „je to chytřejší“, ale „vyváží hodnota úkolu spotřebu“. Týmy měsíce stavěly složité architektury a pak zjistily, že vylepšený prompt jednoho agenta dá totéž.</p>',
      cc: '<code>/usage</code> ukazuje spotřebu podle skills, subagentů a MCP.',
      others: 'Factory Missions: v mediánu spotřebuje mise 12krát víc tokenů než běžná relace. „Serial execution with targeted parallelization“ se jim osvědčilo víc než široký paralelismus.',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'V souboru 1: subagenti až ~7x, týmy ~3–7x. Teď: multi-agent 3–10x (blog, leden 2026), tým ~7x, když jsou teammates v plan mode (dokumentace); „subagenti až 7x“ v dokumentaci není. Nezávislá měření z roku 2026 jsou ve stejném řádu.',
      sources: [
        { title: 'Building multi-agent systems: When and how to use them (23.01.2026)', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Claude Code docs: Costs', url: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'numbers', title: 'Čísla',
      items: [
        { value: '3–10x', label: 'tokenů spotřebuje multi-agent oproti jednomu agentovi na stejný úkol', source: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { value: '≈7x', label: 'tokenů u agent teamu oproti běžné relaci, když jsou teammates v plan mode', source: 'https://code.claude.com/docs/en/costs' },
        { value: '15x', label: 'tokenů u multi-agent systému oproti chatu (u jednoho agenta ~4x)', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '80 %', label: 'rozptylu kvality na BrowseComp vysvětluje samotná spotřeba tokenů', source: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'concept',
      id: 'team-justified',
      title: 'Kdy se tým opravdu vyplatí',
      essence: 'Agent team se vyplatí, když je výměna mezi workery samotným mechanismem: spor, zpochybňování závěrů, paralelní hypotézy, nezávislé části souborů.',
      body: '<p>Tým jsou samostatné relace se společným task listem a vzájemnými zprávami. Má smysl, když si workeři mají co říct:</p><ul><li>průzkum a review, kde účastníci zpochybňují závěry ostatních;</li><li>ladění pomocí konkurenčních hypotéz: spor proti anchoringu na první teorii;</li><li>nové moduly, kde každý vlastní svou část souborů;</li><li>frontend a backend s jedním vlastníkem na vrstvu, ale testy zůstávají u vlastníka feature.</li></ul><p>Nevyplatí se: sekvenční úkoly, úprava jednoho souboru, hodně závislostí, rutina. <b>Rozhoduje provázanost:</b> těsně provázanou pipeline vede jeden agent, volně provázanou (jako kompilátor) jde rozřezat. <b>Paralelismus potřebuje nezávislá selhání:</b> při sestavování jádra všech 16 agentů narazilo na tentýž bug.</p>',
      cc: 'Agent teams jsou pořád experimental a zapínají se flagem. Pro většinu scénářů 3–5 teammates.',
      cost: 'Každý teammate je samostatná instance. Tokeny rostou lineárně, režie na koordinaci rychleji.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Ze seznamu v souboru 1 §3.4 zmizel samostatný vlastník testů: testy zůstávají u feature. Přibyla kritéria z článků 2026: provázanost kódu a nezávislost selhání.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Long-running Claude for scientific computing (23.03.2026)', url: 'https://www.anthropic.com/research/long-running-claude' },
        { title: 'Building a C compiler with parallel Claudes (05.02.2026)', url: 'https://www.anthropic.com/research/building-c-compiler' }
      ]
    },
    {
      type: 'steps', title: 'Rozhodovací strom, aktualizovaný',
      items: [
        { title: 'Jedna smyčka', html: 'Jedna relace, skills, tool search, skill pro sebekontrolu. Tady zůstává většina úkolů.' },
        { title: 'Platí jeden ze tří důvodů?', html: 'Šum v kontextu zhoršuje kvalitu, jsou potřeba paralelní jednorázové kontexty, agent se plete v nástrojích nebo instrukcích. Ne — zůstáváš v jedné smyčce. „Ochránit okno“ není důvod.' },
        { title: 'Řež podle hranic kontextu', html: 'Sekvenční úkol nedělej. Vyčleň to, co kontext implementace nepotřebuje: blackbox kontrolu, review, nezávislé větve průzkumu. Omezení do briefu explicitně, report do souboru, nahoru cestu.' },
        { title: 'Potřebují se workeři přít?', html: 'Ne — subagents: hlásí se jen tomu, kdo je zavolal. Ano a části se v souborech nepřekrývají — agent team. Sahají na stejné soubory — worktrees; agent teams se ve worktrees neizolují, soubory se dělí ručně.' },
        { title: 'Potřebuješ opakovatelnou orchestraci?', html: 'Plán jde zachytit v kódu a agentů jsou desítky — dynamic workflow: plán drží skript. V červenci tu stál Agent SDK.' }
      ]
    },
    { type: 'lab', id: 'wizard' },
    {
      type: 'concept',
      id: 'fold',
      title: 'Jak subagenty začlenit zpět',
      essence: 'Začleňovat po jednom pod malým end-to-end evalem a sledovat, které úkoly se „překlopily“. Ponechat ty, bez kterých kvalita klesá.',
      body: '<p>Když už subagenty máš, neruš je všechny naráz. Postup z článku o začleňování:</p><ol><li>Sestav malý end-to-end eval: stačí 10 golden příkladů.</li><li>Začleň jednoho subagenta do hlavní smyčky: jeho postupy do skill, referenční materiály do vyhledávání.</li><li>Podívej se, které úkoly se „překlopily“, a každý spusť víc než jednou: běhy nejsou deterministické.</li><li>Přejdi k dalšímu.</li></ol><p>Zůstanou jen ti subagenti, bez kterých kvalita měřitelně klesá.</p>',
      cc: '<code>/claude-api build-eval</code>, <code>prompt-audit</code> (najde pravidla psaná pro staré modely), <code>hillclimb</code>, <code>cost-optimize</code> a také <code>/skill-creator</code> a <code>/skill-doctor</code>.',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'V poznámkách není: recept na migraci od subagentů k jedné smyčce (článek 2026-10-22).',
      sources: [
        { title: 'Building agents: When to fold subagents into your main agent loop (22.10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' }
      ]
    }
  ]
});
