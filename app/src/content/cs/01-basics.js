ATLAS.addChapter({
  lang: 'cs',
  id: 'basics',
  num: 1,
  part: 'base',
  title: 'Základ: augmented LLM a žebříček složitosti',
  subtitle: 'To nejjednodušší, co stačí: volání, workflow, agent',
  lead: 'Z čeho se skládají všechny agentní systémy a kde vede hranice mezi workflow a agentem. Hlavní pravidlo kapitoly: přidávat složitost, jen když prokazatelně zlepšuje výsledek.',
  checked: '2026-11-26',
  related: ['patterns', 'tools', 'landscape'],
  blocks: [
    {
      type: 'concept',
      id: 'simple-patterns',
      title: 'Jednoduché skládatelné patterns',
      essence: 'Nejúspěšnější agentní systémy nestály na složitých frameworcích: skládaly se z jednoduchých patterns, které jdou vkládat do sebe.',
      body: '<p>To je závěr Anthropic po spolupráci s desítkami týmů, které stavěly agenty. Nevyhrávají sofistikované architektury ani specializované knihovny, ale několik jednoduchých bloků, které se kombinují podle úkolu.</p><p>Tím se mění samotná otázka. Ne „která architektura je nejpokročilejší“, ale „která je nejjednodušší z těch, co stačí“. Patterns, nástroje a multiagent v dalších kapitolách na tuhle otázku odpovídají pro různé úkoly.</p>',
      others: 'Vendoři říkají totéž. Microsoft Agent Framework: „If you can write a function to handle the task, do that instead of using an AI agent“. Strands (AWS) na otázku, jestli potřebuješ druhého agenta, odpovídá „Most tasks do not“: jeden agent se správnými nástroji se snáz staví, levněji běží a snáz ladí.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents (12.2024)', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Microsoft Agent Framework: Overview', url: 'https://learn.microsoft.com/en-us/agent-framework/overview/' },
        { title: 'Strands Agents: Choose a multi-agent pattern', url: 'https://strandsagents.com/docs/user-guide/sdk/multi-agent/multi-agent-patterns/' }
      ]
    },
    {
      type: 'concept',
      id: 'augmented-llm',
      title: 'Augmented LLM',
      essence: 'Základní blok všech patterns: LLM s retrievalem, nástroji a pamětí, který sám rozhoduje, kdy je použít.',
      body: '<p>Běžné volání LLM dostane vstup a vrátí výstup. Augmented LLM během odpovědi sám sahá ke třem doplňkům:</p><ul><li><b>Retrieval</b>: sám formuluje vyhledávací dotazy;</li><li><b>Tools</b>: sám vybírá vhodný nástroj;</li><li><b>Memory</b>: sám rozhoduje, co si zapamatovat.</li></ul><p>O volání rozhoduje model, kód volání provede a vrátí mu výsledek. Při stavbě jsou důležité dvě věci: přizpůsobit doplňky svému případu použití a dát k nim jednoduché, dobře zdokumentované rozhraní. Jeden ze způsobů připojení je MCP. Ve všech dalších patterns je každé volání LLM právě takový blok.</p>',
      cc: 'Relace Claude Code + MCP servery + skills.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'workflow-vs-agent',
      title: 'Workflow, nebo agent',
      essence: 'Hranice je v tom, kdo vybírá další krok. Ve workflow je cesta daná kódem, agent sám řídí proces a vybírá nástroje.',
      body: '<p>Obojímu se říká agentní systémy, ale architektonicky jde o různé věci.</p><ul><li><b>Workflow</b>: LLM a nástroje jsou propojené předem danými cestami v kódu. Plán drží programátor, model provádí kroky.</li><li><b>Agent</b>: LLM sám řídí svůj proces: rozhoduje, jaký nástroj zavolat a kdy přestat. Plán drží model ve svém kontextu.</li></ul><p>Praktické kritérium: pokud jde cestu předpovědět předem, je to workflow a je lepší ho zafixovat v kódu. Pokud počet kroků předpovědět nejde, potřebuješ agenta.</p>',
      cc: 'Běžná relace je agent: Claude vybírá nástroje turn za turnem. Workflow ve smyslu článku jsou <b>dynamic workflows</b>: Claude napíše JS skript pro daný úkol a plán pak drží skript, ne model.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'V Claude Code přibyly dynamic workflows: cestu drží skript, který Claude napíše pro daný úkol, tedy workflow ve smyslu článku.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'versus',
      title: 'Workflow, nebo agent',
      left: { title: 'Workflow', items: ['cesta je daná kódem předem', 'plán drží programátor', 'předvídatelné a konzistentní', 'snazší ladění', 'hodí se pro well-defined úkoly'] },
      right: { title: 'Agent', items: ['cestu vybírá model průběžně', 'plán drží LLM ve svém kontextu', 'flexibilní, rozhodnutí jsou na straně modelu', 'škáluje na otevřené úkoly', 'dražší, chyby se kumulují'] }
    },
    {
      type: 'concept',
      id: 'ladder',
      title: 'Žebříček složitosti',
      essence: 'Začít jedním voláním LLM a stoupat o příčku výš, jen když to prokazatelně zlepší výsledek.',
      body: '<p>Agentní systémy vyměňují latenci a náklady za kvalitu. Proto se musí každý krok nahoru vyplatit:</p><ol><li><b>Jedno volání LLM</b> s retrievalem a few-shot příklady v kontextu: levné, rychlé, deterministické. Mnoha aplikacím to stačí.</li><li><b>Workflow</b>: pevné cesty v kódu, když jednomu volání chybí kvalita.</li><li><b>Autonomní agent</b>: smyčka s nástroji, když kroky nejde předpovědět. Drahé, chyby se kumulují.</li></ol><p>Pravidlo, které článek opakuje dvakrát: přidávat složitost, jen když prokazatelně zlepšuje výsledek. „Prokazatelně“ znamená, že je kvalita změřená, ne že to „vypadá chytřeji“.</p>',
      when: ['jednomu dobře optimalizovanému volání chybí kvalita: zkus workflow', 'kroky nejde předem předpovědět: zkus agenta'],
      whenNot: ['agent „na vyrůstání“, dokud úkol zvládne pevná cesta', 'nová příčka bez měření kvality'],
      cost: 'Každá příčka přidává latenci a náklady, u agenta navíc riziko kumulace chyb.',
      others: 'Azure Architecture Center staví stejný žebříček: přímé volání modelu → jeden agent s nástroji („often the right default“ pro enterprise) → multiagent, s pravidlem „Use the lowest level of complexity that reliably meets your requirements“. Google Cloud: pokud je úkol předvídatelný nebo se vejde do jednoho volání, „explore non-agentic solutions“; na začátku vývoje jeden agent.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'Google Cloud: Choose a design pattern for your agentic AI system', url: 'https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'O příčku výš: multiagent (stanovisko 2026)',
      html: '<p>Články Anthropic z roku 2026 pokračují po stejném žebříčku. I při mnoha doménách nejdřív jedna agentní smyčka se skills a nástroji. Subagenti mají smysl ve třech případech:</p><ul><li>kvalita měřitelně klesá kvůli nafouknutému kontextu;</li><li>potřebuješ paralelní úlohy s čerstvými jednorázovými kontexty;</li><li>agent se plete v nástrojích nebo si instrukce v promptu odporují.</li></ul><p>Multiagentní implementace obvykle spotřebují 3–10x tokenů oproti jednomu agentovi na stejný úkol. Nezávislá data o tom, kdy tým agentů pomáhá a kdy škodí, jsou v <a href="#/ch/split/scaling-data">kapitole 5</a>.</p>'
    },
    {
      type: 'concept',
      id: 'frameworks',
      title: 'Frameworky',
      essence: 'Ulehčí rutinu, ale skryjí skutečné prompty a odpovědi. Začni přímo s API, a když už framework bereš, věz, co má pod kapotou.',
      body: '<p>Frameworky (Claude Agent SDK, Strands Agents SDK od AWS, Rivet, Vellum) přebírají nízkoúrovňovou práci: volání LLM, definici a parsování nástrojů, spojování volání.</p><p>Cenou jsou vrstvy abstrakce. Skrývají, jaký prompt do modelu skutečně odešel a co model odpověděl, takže se hůř ladí. A svádějí ke složitosti tam, kde by stačilo jednoduché řešení.</p><p>Spoustu patterns napíšeš přímo přes API na pár řádků. Pokud framework přece jen potřebuješ, pochop, jak funguje uvnitř: chybné předpoklady o jeho vnitřku jsou typickým zdrojem chyb. Při přechodu do produkce se neboj vrstvy odstraňovat a stavět ze základních komponent.</p><p>V roce 2026 se frameworky přebalily do harness: hotová agentní smyčka s plánováním, soubory, compaction a subagenty. Přehled je v <a href="#/ch/landscape/frameworks">kapitole o přehledu oboru</a>.</p>',
      when: ['rychle rozjet prototyp', 'víš, jaké prompty a volání generuje'],
      whenNot: ['pattern se vejde do pár řádků nad API', 'agent se chová divně a skutečné prompty a odpovědi nejsou vidět'],
      others: 'Microsoft Agent Framework zavedl Harness Agent: plánování a todo, compaction, přístup k souborům a paměť, approvals, observability. LangChain Deep Agents se popisuje jako agent harness: smyčka tool calling plus plánování, virtuální souborový systém a subagenti.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'V roce 2026 se frameworky přebalily do harness: hotová agentní smyčka místo sady nízkoúrovňových bloků.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Cookbook: basic workflow patterns', url: 'https://platform.claude.com/cookbook/patterns-agents-basic-workflows' },
        { title: 'Microsoft Agent Framework: Overview', url: 'https://learn.microsoft.com/en-us/agent-framework/overview/' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Z každé faktury v PDF potřebuješ vytáhnout 8 polí do JSON. Rozvržení faktur se liší, ale kroky jsou vždycky stejné: přečíst, extrahovat, vrátit. Čím začneš?',
      options: [
        { t: 'Jedno volání LLM s několika příklady v kontextu a kontrolou JSON v kódu', ok: true, why: 'Nejnižší příčka žebříčku: cesta je známá, úkol se vejde do jednoho volání. Výš stoupej, jen když měření ukáže, že kvalita nestačí.' },
        { t: 'Autonomní agent s nástrojem pro čtení PDF, který sám rozhoduje, jaká pole hledat', ok: false, why: 'Kroky jsou předvídatelné. Agent přidá latenci, náklady a riziko kumulace chyb, ale nic nezlepší.' },
        { t: 'Orchestrator–workers: samostatný worker na každé pole', ok: false, why: 'Skladba podúkolů je známá předem a pro všechny faktury stejná. Dynamická dekompozice tu nic nepřinese, jen bude mnohem víc volání.' },
        { t: 'Hned sáhnout po agentním frameworku, aby se pak dalo snáz rozšiřovat', ok: false, why: 'Framework skrývá skutečné prompty a svádí ke zbytečné složitosti. Doporučuje se začít přímo s API.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Potřebuješ opravit bug podle issue v neznámém repozitáři. Kolik souborů bude potřeba změnit a kolikrát pustit testy, se předem neví. Co se hodí?',
      options: [
        { t: 'Prompt chaining: najít soubor → napsat patch → pustit testy, s gate po každém kroku', ok: false, why: 'Řetězec fixuje počet a pořadí kroků. Až testy spadnou a bude potřeba vrátit se k hledání nebo sáhnout na další dva soubory, pevná cesta se rozbije.' },
        { t: 'Autonomní agent: nástroje ve smyčce, výsledky testů jako ground truth, limit iterací', ok: true, why: 'Počet kroků nejde předpovědět, a to je přesně kritérium pro agenta. Testy dávají zpětnou vazbu z prostředí, limit iterací zachovává kontrolu.' },
        { t: 'Jedno volání LLM: celý repozitář a issue v kontextu, na výstupu patch', ok: false, why: 'Model nedostane zpětnou vazbu z prostředí: nemůže pustit testy a zjistit, jestli patch funguje.' },
        { t: 'Routing: klasifikovat issue a poslat do větve pro daný typ bugu', ok: false, why: 'Routing vybere větev, ale uvnitř větve problém zůstává: kroky opravy nejsou předem známé.' }
      ]
    }
  ]
});
