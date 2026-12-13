ATLAS.addChapter({
  lang: 'cs',
  id: 'research',
  num: 4,
  part: 'base',
  title: 'Multiagentní výzkum',
  subtitle: 'Orchestrator–worker, tokeny jako hlavní faktor, hodnocení',
  lead: 'Rozbor produkčního systému Research v Claude podle článku Anthropic (červen 2025). Proč výzkumu pomáhá multiagent a kolik to stojí. Jak lead deleguje na subagenty a jak takový systém hodnotit a provozovat v produkci.',
  checked: '2026-11-26',
  related: ['patterns', 'tools'],
  blocks: [
    { type: 'section', id: 'system', title: 'Jak funguje Research' },
    {
      type: 'concept',
      id: 'why-multi',
      title: 'Proč výzkum potřebuje multiagenta',
      essence: 'Výzkum je path-dependent: kroky nejsou předem známé. Subagenti přinášejí kompresi, oddělení odpovědností a víc tokenů na úkol.',
      body: '<p>Výzkumník průběžně mění přístup podle toho, co najde, a jde po stopách. Lineární jednoprůchodová pipeline to nezvládne. Tři důvody, proč pomáhají právě subagenti:</p><ul><li><b>Komprese</b>: každý subagent kope ve svém context window a nahoru pošle jen podstatné;</li><li><b>Oddělení odpovědností</b>: vlastní nástroje, prompty a trajektorie, menší path dependency;</li><li><b>Objem tokenů</b>: samostatná okna dávají víc kapacity pro paralelní uvažování.</li></ul><p>Příklad: najít všechny členy správních rad IT firem z S&amp;P 500. Multiagent úkol rozložil a zvládl, jediný agent se utopil v pomalém sekvenčním hledání.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system (06.2025)', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'numbers',
      title: 'Čísla z článku',
      items: [
        { value: '90,2 %', label: 'o tolik Opus 4 jako lead + Sonnet 4 jako subagenti překonali samotný Opus 4 na interním research evalu', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '95 %', label: 'rozptylu kvality na BrowseComp vysvětlily tři faktory: tokeny, počet volání nástrojů, volba modelu', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '80 %', label: 'rozptylu vysvětluje samotná spotřeba tokenů', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: 'až 90 %', label: 'zkrácení času u složitých dotazů přinesla paralelní volání na dvou úrovních', source: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'concept',
      id: 'tokens',
      title: 'Tokeny: příčina úspěchu i cena',
      essence: 'Multiagent vyhrává hlavně tím, že na úkol utratí dost tokenů. Cena: zhruba 15x tokenů oproti chatu.',
      body: '<p>Pokud 80 % rozptylu kvality vysvětluje spotřeba tokenů, je multiagentnost především způsob, jak utratit víc tokenů: každý subagent uvažuje ve svém okně paralelně s ostatními. Upgrade modelu funguje jako násobitel: přechod na Sonnet 4 přinesl víc než zdvojnásobení rozpočtu tokenů na Sonnetu 3.7.</p><p>Odvrácená strana: agenti spotřebují zhruba 4x tokenů oproti chatu, multiagentní systémy zhruba 15x. Hodnota úkolu musí spotřebu ospravedlnit.</p><p>Špatně se hodí domény, kde všichni agenti potřebují sdílený kontext nebo je mezi agenty hodně závislostí. V programování je skutečně paralelních úkolů méně než ve výzkumu a LLM agenti se zatím špatně koordinují a delegují na sebe v reálném čase.</p>',
      when: ['hodnotný úkol', 'dobře se paralelizuje', 'informace se nevejdou do jednoho context window', 'hodně složitých nástrojů'],
      whenNot: ['všichni agenti potřebují sdílený kontext', 'hodně závislostí mezi agenty', 'nízká hodnota úkolu'],
      cc: 'Utrácej tokeny tam, kde se rozhoduje o kvalitě: silný model leadovi, levné workerům (pole <code>model</code> v definici subagenta).',
      cost: 'Zhruba 4x tokenů u agenta a 15x u multiagenta oproti chatu.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: '2026: počítat oproti jednomu agentovi',
      html: '<p>Článek Anthropic <a href="https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them">„Building multi-agent systems: When and how to use them“</a> (01.2026) počítá z jiného základu: multiagentní implementace obvykle spotřebují 3–10x tokenů oproti <b>jednomu agentovi</b> na stejný úkol. Tamtéž postřeh: týmy měsíce stavěly složité architektury a pak zjistily, že vylepšený prompt jednoho agenta dá totéž.</p>'
    },
    {
      type: 'concept',
      id: 'architecture',
      title: 'Orchestrator–worker v Research',
      essence: 'LeadResearcher plánuje, ukládá plán do Memory a rozdává hledání subagentům. Ti vracejí zhuštěné nálezy, citace doplňuje samostatný agent.',
      body: '<p>Schéma orchestrator–worker: vedoucí agent koordinuje proces, specializovaní subagenti pracují paralelně. Tři detaily, které snadno přehlédneš:</p><ol><li><b>Plán jde hned do Memory.</b> Když kontext překročí 200 000 tokenů, ořízne se, a plán se ztratit nesmí.</li><li><b>Subagenti fungují jako chytré filtry.</b> Iterativně hledají a nahoru vracejí zhuštěný výsledek, ne surové výpisy z vyhledávání.</li><li><b>Citování je samostatný CitationAgent</b> na výstupu z výzkumné smyčky, ne vedlejší povinnost leada.</li></ol>',
      cc: 'Vestavěný <code>/deep-research &lt;otázka&gt;</code> na dynamic workflows: hledá na webu z různých úhlů, křížově ověřuje zdroje, hlasuje o každém tvrzení a vydá report s citacemi. Tvrzení, která neprošla kontrolou, se vyhodí, neověřitelná se označí jako unverified.',
      others: 'OpenAI deep research (02.2025) je postavený jinak: je to jeden model, verze o3 trénovaná end-to-end reinforcement learningem na těžkých úlohách prohlížení webu a uvažování. Vícekrokové hledání si plánuje sám; o multiagentním schématu OpenAI nepíše.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Schéma Research je teď vestavěné v Claude Code: /deep-research na dynamic workflows, s hlasováním o každém tvrzení.',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'OpenAI: Introducing deep research (02.2025)', url: 'https://openai.com/index/introducing-deep-research/' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'steps',
      title: 'Jeden dotaz přes Research',
      items: [
        { title: 'Plán', html: 'LeadResearcher promyslí přístup a uloží plán do Memory.' },
        { title: 'Spawn', html: 'Vytvoří subagenty, každý má konkrétní úkol.' },
        { title: 'Hledání', html: 'Subagenti hledají na webu a výsledky vyhodnocují pomocí interleaved thinking.' },
        { title: 'Syntéza', html: 'Lead spojí zhuštěné nálezy. Když je informací málo, spustí nové subagenty nebo upřesní strategii a hledání běží znovu.' },
        { title: 'Citace', html: 'CitationAgent přiřadí tvrzení k místům ve zdrojích. Na výstupu je report s citacemi.' }
      ]
    },
    {
      type: 'versus',
      title: 'RAG, nebo vícekrokové hledání',
      left: { title: 'Klasický RAG', items: ['statický retrieval', 'vytáhnout chunky nejpodobnější dotazu', 'vygenerovat odpověď z nalezeného', 'dotaz se průběžně nemění'] },
      right: { title: 'Research agenti', items: ['vícekrokové hledání', 'relevantní informace hledají dynamicky', 'přizpůsobují se novým nálezům', 'analyzují výsledky, než odpovědí'] }
    },
    { type: 'section', id: 'prompts', title: 'Prompty a delegování' },
    {
      type: 'concept',
      id: 'prompting',
      title: 'Prompt je hlavní páka koordinace',
      essence: 'Každého agenta řídí prompt, proto se selhání koordinace léčila prompty: heuristiky zkušených výzkumníků místo rigidních pravidel.',
      body: '<p>Rané verze systému spouštěly 50 subagentů na jednoduchý dotaz, donekonečna hledaly neexistující zdroje a navzájem se rozptylovaly zbytečnými updaty. Složitost koordinace roste rychle a chování každého agenta určuje jeho prompt.</p><p>Celková filozofie: vštěpovat dobré <b>heuristiky</b>, ne rigidní pravidla. Tým zkoumal, jak pracují zkušení lidští výzkumníci, a zakódoval jejich strategie: rozložit složitou otázku, kriticky hodnotit zdroje, měnit přístup podle nových informací, rozlišovat, kdy je potřeba hloubka a kdy šířka. K tomu explicitní guardrails proti vymknutí se kontrole a rychlá iterační smyčka s observabilitou a testovacími případy.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Prompty systému v Cookbooku', url: 'https://platform.claude.com/cookbook' }
      ]
    },
    {
      type: 'steps',
      title: 'Osm principů promptování',
      items: [
        { title: 'Mysli jako tvůj agent', html: 'Simulace s přesnými prompty a nástroji systému, procházení krok po kroku. Selhání jsou hned vidět: agent pracuje dál, i když už má výsledků dost, píše rozvláčné dotazy, vybírá špatné nástroje.' },
        { title: 'Nauč orchestratora delegovat', html: 'Každému subagentovi: cíl, formát výstupu, pokyny k nástrojům a zdrojům, jasné hranice úkolu.' },
        { title: 'Škáluj úsilí podle složitosti', html: 'Agenti sami špatně odhadují potřebný objem práce, proto jsou pravidla škálování zadrátovaná v promptu.' },
        { title: 'Nástroje jsou klíčové', html: 'Agent, který na webu hledá něco, co je jen ve Slacku, je odsouzen k neúspěchu. Heuristiky: projdi všechny nástroje, porovnej je se záměrem uživatele, pro široký průzkum jdi na web, upřednostňuj specializované nástroje před obecnými.' },
        { title: 'Nech agenty zlepšovat sami sebe', html: 'Agent-tester desítkykrát pustí vadný MCP nástroj a přepíše jeho popis. Výsledek: budoucí agenti potřebují na úkol o 40 % méně času.' },
        { title: 'Nejdřív zeširoka, pak úžeji', html: 'Ve výchozím stavu agenti píšou dlouhé úzké dotazy s chudými výsledky. Začni krátkými širokými, zhodnoť, co je k dispozici, a pak zužuj.' },
        { title: 'Usměrňuj uvažování', html: 'Extended thinking je řiditelný pracovní zápisník: lead plánuje nástroje, složitost, počet a role subagentů. Subagenti po výsledcích nástrojů používají interleaved thinking.' },
        { title: 'Paralelní volání', html: '3–5 subagentů paralelně, v každém 3+ nástroje paralelně. Až o 90 % kratší čas u složitých dotazů: minuty místo hodin.' }
      ]
    },
    {
      type: 'concept',
      id: 'delegation',
      title: 'Popis úkolu pro subagenta',
      essence: 'Každý subagent potřebuje čtyři věci: cíl, formát výstupu, pokyny k nástrojům a zdrojům, jasné hranice úkolu.',
      body: '<p>Subagent pracuje ve svém context window a o úkolu ví jen to, co mu lead napsal při delegování. Bez detailů agenti zdvojují práci, nechávají mezery nebo nenajdou, co je potřeba.</p><p>Příklad z článku: pokyn „prozkoumej nedostatek polovodičů“ se ukázal jako příliš vágní. Jeden subagent se pustil do automobilové čipové krize z roku 2021, další dva se navzájem zdvojovali na dodavatelských řetězcích roku 2025. Dělba práce nevznikla.</p><p>Čtyři pole tyto díry zalepí: <b>cíl</b> — co najít, <b>formát</b> — co vrátit, <b>nástroje a zdroje</b> — kde hledat, <b>hranice</b> — kde končí vlastní část a začíná cizí.</p>',
      cc: 'To je šablona spawn promptu pro subagenta i teammate.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'table',
      title: 'Pravidla škálování úsilí',
      head: ['Typ dotazu', 'Agentů', 'Volání nástrojů'],
      rows: [
        ['Jednoduché dohledání faktu', '1', '3–10'],
        ['Přímé srovnání', '2–4 subagenti', '10–15 na každého'],
        ['Složitý výzkum', 'víc než 10 subagentů', 's jasně rozdělenými odpovědnostmi']
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Lead dal třem subagentům jeden řádek: „prozkoumej trh s elektrokoly v EU“. Dva přinesli skoro totéž, třetí zabředl do historie trhu před deseti lety. Co opravíš jako první?',
      options: [
        { t: 'Popisy úkolů: každý subagent má vlastní cíl, formát výstupu, zdroje a hranice, které se nepřekrývají se sousedy', ok: true, why: 'To jsou čtyři pole delegování. Bez nich subagenti nevědí, která část práce je jejich, a zdvojují se navzájem jako v příkladu s polovodiči.' },
        { t: 'Přidat další subagenty, aby pokryli mezery', ok: false, why: 'Se stejně vágním zadáním se noví agenti budou stejně zdvojovat a tokenů padne víc.' },
        { t: 'Převést subagenty na silnější model', ok: false, why: 'Model za to nemůže: z jednoho řádku nejde poznat, kterou část práce si vzít.' },
        { t: 'Povolit subagentům, aby si psali a dělili práci mezi sebou', ok: false, why: 'V Research se subagenti nekoordinují a LLM agenti podle článku zatím špatně delegují jeden na druhého v reálném čase. Dělit práci je úkol leada.' }
      ]
    },
    { type: 'section', id: 'eval', title: 'Hodnocení a produkce' },
    {
      type: 'concept',
      id: 'evaluation',
      title: 'Hodnocení: výsledek, ne trasa',
      essence: 'Agenti dojdou k odpovědi různými validními cestami, proto se kontroluje výsledek při rozumném procesu. Začni hned s ~20 reálnými dotazy.',
      body: '<p>Klasický eval čeká, že pro vstup X systém projde cestou Y a vydá Z. S multiagentem to nejde: jeden agent ověří tři zdroje, druhý deset, a oba dojdou ke správné odpovědi. Otázka je jiná: je dosažen správný výsledek při rozumném procesu?</p><ul><li><b>Malý vzorek hned</b>: ~20 dotazů z reálných patterns. Rané úpravy mají obrovské efekty, úspěšnost může vzrůst z 30 % na 80 %.</li><li><b>LLM-as-judge</b> podle rubriky pro stovky výstupů. Jedno volání s jedním promptem, které vrací skóre 0.0–1.0 a pass/fail, se ukázalo konzistentnější než několik soudců.</li><li><b>Lidé</b> zachytí zbytek. Tak se zjistilo, že agenti upřednostňovali SEO content farmy před akademickými PDF a osobními blogy.</li></ul>',
      cc: 'Sada ~20 reálných úkolů pro ověřování úprav v promptech agentů.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Články z roku 2026 radí jinak než Research: jeden soudce na jednu dimenzi s možností Unknown a rubrika z ověřitelných tvrzení.',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Anthropic: Demystifying evals for AI agents (01.2026)', url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents' },
        { title: 'Automating eval design and hillclimbing (09.2026)', url: 'https://claude.dev/blog/automating-eval-design-and-hillclimbing/' }
      ]
    },
    {
      type: 'table',
      title: 'Rubrika soudce v Research',
      head: ['Kritérium', 'Otázka'],
      rows: [
        ['Faktická přesnost', 'odpovídají tvrzení zdrojům?'],
        ['Přesnost citací', 'odpovídají citované zdroje tvrzením?'],
        ['Úplnost', 'jsou pokryté všechny požadované aspekty?'],
        ['Kvalita zdrojů', 'byly použity primární zdroje, a ne nekvalitní sekundární?'],
        ['Efektivita nástrojů', 'jsou nástroje správné a počet volání rozumný?']
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Soudci v roce 2026: jeden na dimenzi',
      html: '<p>V Research nejlíp fungoval jeden soudce na všechna kritéria. Články Anthropic z roku 2026 radí jinak:</p><ul><li>jeden soudce na jednu dimenzi, s možností odpovědi „Unknown“, a kalibrace soudců podle lidí;</li><li>rubrika je seznam ověřitelných tvrzení, ne škála 1–5;</li><li>jako soudce se bere jiný model, grader se na jednom výstupu pouští dvakrát.</li></ul>'
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Emergence',
      html: '<p>Malá úprava promptu leada nepředvídatelně mění chování subagentů. Je potřeba chápat patterns interakce, ne jen jednotlivého agenta. Proto nejlepší prompty pro takové systémy nejsou striktní instrukce, ale rámce spolupráce: dělba práce, přístupy k úkolu, rozpočty úsilí.</p>'
    },
    {
      type: 'concept',
      id: 'reliability',
      title: 'Spolehlivost v produkci',
      essence: 'Agenti jsou stateful a nedeterminističtí: drobná chyba kaskádovitě mění chování. Je potřeba obnovení, tracing a rainbow deployments.',
      body: '<p>V běžném softwaru bug rozbije feature. V agentním systému se drobná změna kaskádovitě promění ve velkou změnu chování: jeden spadlý krok odvede agenta na jinou trajektorii. Odtud věta z článku: poslední míle často tvoří většinu cesty.</p><p>Výmluvný případ: uživatelé si stěžovali, že agent „nenachází zjevné informace“. Špatné dotazy, špatné zdroje, nebo pády nástrojů? Zjistit to nešlo, dokud nepřišel plný production tracing.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'table',
      title: 'Čtyři problémy produkce',
      head: ['Problém', 'Co se dělalo'],
      rows: [
        ['Agenti jsou stateful, chyby se kumulují', 'obnovení od místa selhání, ne restart od nuly; dát agentovi vědět o pádu nástroje, aby se přizpůsobil; retry logika a pravidelné checkpointy'],
        ['Rozhodnutí jsou dynamická, běhy nedeterministické i při stejných promptech', 'plný production tracing; monitoring patterns rozhodování a struktur interakce bez čtení obsahu konverzací'],
        ['Při nasazení můžou být agenti v libovolném bodě procesu', 'rainbow deployments: provoz se převádí postupně, obě verze běží současně'],
        ['Synchronní běh je úzké hrdlo', 'vědomý kompromis: lead čeká na celou sadu subagentů a nemůže je za běhu řídit, jeden pomalý blokuje systém; asynchronnost by dala víc paralelismu za cenu slaďování výsledků a šíření chyb']
      ]
    },
    {
      type: 'concept',
      id: 'end-state',
      title: 'Hodnocení podle koncového stavu',
      essence: 'Když agent mění stav během mnoha turnů, kontroluje se, jestli došel do správného koncového stavu, ne každý jeho krok.',
      body: '<p>Když agent mění trvalý stav, každá akce mění prostředí pro další kroky. Kontrola krok po kroku tu nefunguje: k cíli vedou různé cesty.</p><p>Funguje jiná otázka: došel agent do správného koncového stavu? U složitých workflow se hodnocení dělí na <b>diskrétní checkpointy</b> — body, kde měly proběhnout konkrétní změny stavu. Jednotlivé mezikroky mezi nimi se nevalidují.</p>',
      cc: 'Testy a lintery jako kritérium místo otázky „šel proces správně“.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'concept',
      id: 'long-context',
      title: 'Dlouhé konverzace',
      essence: 'Při stovkách turnů agent ukládá výsledky dokončených fází do externí paměti, předává práci čerstvým subagentům a plán si bere z paměti.',
      body: '<p>Konverzace na stovky turnů narazí na limit kontextu. Postup z článku:</p><ol><li>agent shrne dokončené fáze práce;</li><li>podstatné uloží do externí paměti;</li><li>u limitu kontextu spustí čerstvé subagenty s čistým kontextem a pečlivě jim předá práci;</li><li>plán si vezme z paměti, místo aby ho ztratil spolu s kontextem.</li></ol><p>Stejná myšlenka jako plán v Memory u LeadResearcher: co se nesmí ztratit, žije mimo context window.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'concept',
      id: 'artifacts',
      title: 'Výstup subagenta — do souboru, nahoru — odkaz',
      essence: 'Subagent uloží výsledek do externího úložiště a leadovi předá lehký odkaz. Odpadne tak „tichá pošta“ i kopírování velkých výstupů.',
      body: '<p>Když jde všechno přes leada, vzniká „tichá pošta“: subagent předá výstup textem, lead ho převypráví a detaily se ztrácejí při každém předání. A tokeny padají na kopírování velkých výstupů přes historii konverzace.</p><p>Technika: subagent uloží práci pomocí nástroje do externího systému nebo souborového systému a leadovi vrátí lehký odkaz. Konečný výsledek se čte přímo z úložiště.</p><p>Hodí se hlavně pro strukturované výstupy: kód, reporty, vizualizace dat. Specializovaný prompt subagenta tu dá lepší výsledek než filtrování přes obecného koordinátora.</p>',
      cc: 'Subagent zapíše report do souboru a nahoru pošle cestu.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Upravil jsi prompt leada a chceš zjistit, jestli je to lepší. Hotový eval nemáš. Co uděláš?',
      options: [
        { t: 'Hned pustit ~20 dotazů z reálných patterns používání a porovnat výsledky', ok: true, why: 'V rané fázi jsou efekty obrovské (jedna úprava zvedla úspěšnost z 30 % na 80 %), jsou vidět i na dvaceti případech.' },
        { t: 'Odložit hodnocení, dokud se nenasbírá několik set označených případů', ok: false, why: 'Častý omyl, před kterým článek varuje: zatímco se hromadí stovky případů, iteruješ naslepo.' },
        { t: 'Porovnat trajektorii agenta s referenční posloupností kroků', ok: false, why: 'Agenti docházejí ke správné odpovědi různými validními cestami. Kontrolovat je potřeba výsledek při rozumném procesu, ne shodu kroků.' },
        { t: 'Požádat samotného leada, aby ohodnotil své nové odpovědi', ok: false, why: 'Agenti hodnotí vlastní práci příliš shovívavě. Je potřeba samostatný soudce s rubrikou nebo kontrola člověkem.' }
      ]
    },
  ]
});
