ATLAS.addChapter({
  lang: 'cs',
  id: 'tools',
  num: 3,
  part: 'base',
  title: 'Nástroje jako rozhraní (ACI)',
  subtitle: 'Popis nástroje je taky prompt',
  lead: 'Agent vidí svět jen přes nástroje, proto si jejich definice a jejich výstup zaslouží stejnou pozornost jako hlavní prompt. Kapitola vede od ACI roku 2024 k praxi 2025–26: tools pro celé workflow, tool search a volání z kódu, context engineering a prompt caching. Na konci principy implementace a znaky úkolů, kde se agent vyplatí.',
  checked: '2026-11-26',
  related: ['basics', 'patterns', 'split', 'workflows'],
  blocks: [
    { type: 'section', id: 'design', title: 'Jak navrhnout tool' },
    {
      type: 'callout',
      tone: 'new',
      title: 'Od roku 2024 se nástroje hodně změnily',
      html: '<p>Kapitola stojí na Building effective agents (12.2024). Článek má teď dovětek: hodně z popsaných nástrojů se od prosince 2024 změnilo. Myšlenky ACI obstály, ale přibyly k nim další:</p><ul><li>tools pro celé workflow místo obalů nad API (09.2025);</li><li>tool search, volání tools z kódu a příklady volání (11.2025);</li><li>context engineering a prompt caching jako samostatná disciplína (2025–26).</li></ul>'
    },
    {
      type: 'concept',
      id: 'aci',
      title: 'Agent–computer interface',
      essence: 'Definice nástrojů jsou stejný prompt jako ten hlavní. Kolik úsilí se obvykle dává do HCI, tolik plánuj i na ACI.',
      body: '<p>O nástroji model ví jen to, co stojí v jeho názvu, popisu a parametrech. Tutéž akci jde popsat různě a pro model tyto varianty <b>nejsou ekvivalentní</b>, i když člověku připadají kosmeticky stejné. Při stavbě agenta pro SWE-bench zabrala optimalizace nástrojů víc času než hlavní prompt.</p><p><b>Seeing like an agent</b> (04.2026): tools se přizpůsobují schopnostem konkrétního modelu a s každým novým se revidují. Co pomáhalo slabšímu modelu, silnější omezuje: <a href="#/ch/outdated/todo-list">TodoWrite nahradil Task tool</a>, <a href="#/ch/outdated/rag-tools">RAG nad kódem nahradil Grep</a> a místo think tool Anthropic od 12.2025 ve většině případů doporučuje <a href="#/ch/outdated/reasoning-scaffolds">extended thinking</a>. Laťka pro nový tool je vysoko: je to další možnost, o které musí model přemýšlet.</p>',
      cc: 'Popisy nástrojů v definicích subagentů a allowlist <code>tools</code>: co agent vidí a co smí používat. Samotný Claude Code má asi 20 tools. Nové schopnosti se tým snaží přidávat bez nového tool: nápovědu ke Claude Code hledá subagent Claude Code Guide.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Seeing like an agent (04.2026): tools se revidují s každým modelem; TodoWrite, RAG nad kódem a think tool už jsou nahrazené.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Seeing like an agent: how we design tools in Claude Code (04.2026)', url: 'https://claude.dev/blog/seeing-like-an-agent/' },
        { title: 'Anthropic: The “think” tool (aktualizace 12.2025)', url: 'https://www.anthropic.com/research/claude-think-tool' }
      ]
    },
    {
      type: 'concept',
      id: 'formats',
      title: 'Formát, ve kterém se modelu snadno píše',
      essence: 'Vybírej výstupní formát, který model často viděl v textech a který nevyžaduje přesné počítání ani escapování.',
      body: '<p>Dva příklady z článku:</p><ul><li><b>Diff versus přepsání souboru.</b> V hlavičce chunku diffu je potřeba uvést počet měněných řádků <i>dřív</i>, než je napsaný nový kód. Přepsat celý soubor je jednodušší.</li><li><b>Kód v JSON versus kód v markdownu.</b> V JSON je nutné escapovat konce řádků a uvozovky, v markdownu ne.</li></ul><p>Tři pravidla výběru:</p><ul><li>dát modelu dost tokenů na „přemýšlení“, než se zažene do kouta;</li><li>držet formát blízko tomu, co model přirozeně viděl v textech na internetu;</li><li>odstranit režii: nenutit ho přesně počítat tisíce řádků nebo escapovat kód.</li></ul>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'tool-docs',
      title: 'Popis jako docstring pro juniora',
      essence: 'Dobrá definice nástroje se čte jako docstring pro nového kolegu: příklad, okrajové případy, jednoznačné parametry, hranice se sousedy.',
      body: '<p>Test: vžij se do modelu. Je z popisu a parametrů zřejmé, jak nástroj používat? Popiš ho tak, jak bys ho popsal novému kolegovi: formáty dotazů, oborové termíny, vztahy mezi zdroji.</p><ul><li>příklad použití a okrajové případy;</li><li>jednoznačné parametry: <code>user_id</code>, ne <code>user</code>;</li><li>jasné hranice se sousedními tools. Když jich jsou stovky, pomáhá namespacing: <code>asana_search</code>, <code>jira_search</code>. Prefix nebo sufix znatelně ovlivňuje evaly, vybírej podle svých.</li></ul><p>Pak eval na realistických úkolech o několika voláních. Transkripty běhů dej Claude Code: najde rozpory v popisech a přepíše tools hromadně. Ověřuj na odložené sadě, abys tools nepřizpůsobil evalu.</p>',
      cc: 'Vlastní MCP server připojíš příkazem <code>claude mcp add &lt;name&gt; &lt;command&gt;</code>: tak si tools snadno vyzkoušíš ručně ještě před evalem.',
      others: 'Ruční ladění popisů jde svěřit optimalizátoru. DSPy má GEPA: přepisuje prompty podle metriky a textového feedbacku. Agent Optimizer v Microsoft Foundry podle datasetu a evaluátorů přepisuje instrukce agenta a popisy function-calling tools.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Writing effective tools (09.2025): jednoznačné parametry, namespacing a eval, podle kterého Claude Code sám přepisuje tools.',
      sources: [
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' },
        { title: 'Microsoft Foundry: Agent optimizer', url: 'https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agent-optimizer-overview' },
        { title: 'GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning', url: 'https://arxiv.org/abs/2507.19457' }
      ]
    },
    {
      type: 'concept',
      id: 'poka-yoke',
      title: 'Poka-yoke',
      essence: 'Uprav argumenty nástroje tak, aby bylo těžké udělat chybu, místo abys model žádal o větší pozornost.',
      body: '<p>Poka-yoke je ochrana proti chybě na úrovni zařízení: rozhraní je udělané tak, že chybnou akci je těžké provést.</p><p>Případ ze SWE-bench: agent odcházel z kořenového adresáře a začal chybovat s relativními cestami. Neopravovalo se to promptem, ale nástrojem: předělali ho tak, aby <b>vždy vyžadoval absolutní cestu</b>, a chyby ustaly.</p><p>Mechanismus: celá třída chyb je odstraněná v definici nástroje. Model si už nemusí pamatovat aktuální adresář, protože na něm nic nezávisí.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'tool-output',
      title: 'Výstup prostředí je taky rozhraní',
      essence: 'Ground truth se k agentovi dostává výstupem nástrojů. Ten se navrhuje pro LLM: jen signál, srozumitelné názvy, limity a chyby s nápovědou.',
      body: '<p>Agent posuzuje postup podle toho, co vrátilo prostředí. Tisíce řádků zahltí kontext a podstata se v nich ztratí.</p><ul><li><b>Jen signál:</b> <code>name</code> a <code>file_type</code> místo <code>uuid</code> a <code>mime_type</code>. Čitelné identifikátory místo UUID znatelně snižují halucinace.</li><li><b><code>response_format</code>:</b> agent si sám vybírá <code>concise</code> nebo <code>detailed</code>. V příkladu se Slackem 72 tokenů proti 206.</li><li><b>Limity:</b> stránkování, filtry a zkracování s rozumnými výchozími hodnotami a nápovědou, jak dotaz zúžit.</li><li><b>Chyby</b> říkají, co opravit, místo kódu chyby nebo tracebacku.</li></ul><p>Stavba kompilátoru C (02.2026): <code>ERROR</code> a důvod na jednom řádku pro grep, podrobnosti do logu, režim <code>--fast</code> na 1 % nebo 10 % testů. Verifier musí být téměř dokonalý, jinak agent řeší jiný úkol.</p>',
      cc: 'Odpověď jednoho tool je v Claude Code ve výchozím stavu omezená na 25k tokenů.',
      status: 'principle',
      since: '2026-02',
      delta: 'new',
      deltaNote: 'Kompilátor C (02.2026) a Writing effective tools (09.2025): výstup se navrhuje pro LLM — signál, response_format, limity, chyby s nápovědou.',
      sources: [
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' },
        { title: 'Anthropic: Building a C compiler with parallel Claudes', url: 'https://www.anthropic.com/research/building-c-compiler' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Nástroj delete_rows(table, where): agent občas předá prázdné where a smaže celou tabulku. Co je nejspolehlivější?',
      options: [
        { t: 'Udělat where povinné a neprázdné a smazání všeho dát pod samostatný explicitní flag', ok: true, why: 'Poka-yoke: chyba se stane nemožnou na úrovni rozhraní, ať si model pamatuje cokoli.' },
        { t: 'Dopsat do popisu nástroje velkými písmeny: NIKDY nepředávej prázdné where', ok: false, why: 'Pomáhá to, ale nic nezaručuje: model se pořád může splést. Ochrana v argumentech je spolehlivější než ochrana v textu.' },
        { t: 'Přidat evaluator, který zkontroluje výsledek po smazání', ok: false, why: 'Evaluator chybu uvidí, až když jsou data smazaná. Nevratnou akci je potřeba chránit před voláním.' },
        { t: 'Převést agenta na silnější model', ok: false, why: 'Četnost klesne, ale třída chyby zůstane. Levnější je odstranit ji v definici nástroje.' }
      ]
    },
    { type: 'section', id: 'context', title: 'Kontext a škálování' },
    {
      type: 'concept',
      id: 'progressive-disclosure',
      title: 'Context engineering: minimum a na vyžádání',
      essence: 'Kontext je rozpočet pozornosti. Patří do něj minimální sada high-signal tokenů, zbytek si agent načte sám, až bude potřeba.',
      body: '<p>Čím delší kontext, tím hůř z něj model vytahuje potřebné (context rot). Cílem je proto <b>minimální sada high-signal tokenů</b>. Agent drží lehké odkazy (cesty, dotazy, URL) a data si načítá přes tools za běhu.</p><p>Stejný princip platí pro instrukce — <b>progressive disclosure</b>. Víc než 30–50 definic tools zhoršuje výběr, proto skills a tool search načítají potřebné na vyžádání. Když inženýr neumí říct, který tool v dané situaci použít, agent to nezvládne taky.</p><p>Pro modely generace Claude 5 se ze system promptu Claude Code odstranilo přes 80 % bez měřitelné ztráty na coding evalech. Pravidla nahradil úsudek modelu, příklady promyšlená rozhraní, opakování krátké popisy tools. Víc: <a href="#/ch/outdated/prompt-bloat">nafouknuté prompty</a>.</p>',
      when: ['nástrojů jsou desítky a agent si plete podobné', 'spousta doménových postupů, které nejsou potřeba v každém úkolu'],
      cc: 'Část tools Claude Code se načítá odloženě: plnou definici agent najde přes <code>ToolSearch</code>. <code>CLAUDE.md</code> drž krátký: k čemu repozitář je a kde jsou záludnosti, zbytek do skills a souborů, na které odkazuje.',
      status: 'principle',
      since: '2026-07',
      delta: 'new',
      deltaNote: 'Effective context engineering (09.2025) a nová pravidla pro Claude 5 (07.2026): minimum high-signal tokenů, progressive disclosure, −80 % system promptu.',
      sources: [
        { title: 'Anthropic: Effective context engineering for AI agents (09.2025)', url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents' },
        { title: 'The new rules of context engineering for Claude 5 generation models (07.2026)', url: 'https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/' },
        { title: 'Claude: When to fold subagents into your main agent loop (10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' }
      ]
    },
    {
      type: 'concept',
      id: 'advanced-tool-use',
      title: 'Advanced tool use: hledání, kód, příklady',
      essence: 'Tři funkce API na tři úzká místa: tool search na nafouknuté definice, programmatic calling na mezivýsledky, examples na chyby v parametrech.',
      body: '<p>Funkce vyšly v betě v 11.2025. Zapínat se doporučují po jedné, od největšího úzkého místa.</p><ul><li><b>Tool search.</b> Tools se označí <code>defer_loading: true</code>, v kontextu zůstane vyhledávací tool a 3–5 nejpoužívanějších. Model si potřebné vyhledá a jejich definice se načtou. Cache se nerozbije: odložené tools v úvodním promptu nejsou.</li><li><b>Programmatic tool calling.</b> Model napíše Python, který volá tools v sandboxu; do kontextu se dostane jen výsledek. Víc v bloku „Kód místo řetězu volání“.</li><li><b>Tool use examples.</b> Pole <code>input_examples</code>, 1–5 realistických volání: formát dat, podoba ID, která volitelná pole vyplňovat spolu.</li></ul><p>Výhrada: u modelů Claude 5 Anthropic píše, že příklady zužují prostor hledání, a radí začít výmluvnými parametry, třeba enum.</p>',
      cost: 'Tool search přidává krok hledání před voláním, programmatic tool calling krok spuštění kódu, examples tokeny v definicích.',
      status: 'stable',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'Advanced tool use (11.2025): tool search, programmatic tool calling a tool use examples; tool search a PTC jsou teď v dokumentaci API bez beta hlavičky.',
      sources: [
        { title: 'Anthropic: Introducing advanced tool use (11.2025)', url: 'https://www.anthropic.com/research/advanced-tool-use' },
        { title: 'Claude API docs: Tool search tool', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool' },
        { title: 'The new rules of context engineering for Claude 5 generation models (07.2026)', url: 'https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/' }
      ]
    },
    {
      type: 'numbers',
      title: 'Čísla advanced tool use (interní testy Anthropic)',
      items: [
        { value: '−85 %', label: 'tokenů na definice s tool search: zhruba 77k → 8,7k při 50+ MCP tools', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '49 → 74 %', label: 'přesnost Opus 4 na MCP evalech s velkou knihovnou tools po zapnutí tool search (Opus 4.5: 79,5 → 88,1 %)', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '−37 %', label: 'tokenů s programmatic tool calling na složitých research úkolech: v průměru 43 588 → 27 297', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '72 → 90 %', label: 'přesnost u složitých parametrů s tool use examples', source: 'https://www.anthropic.com/research/advanced-tool-use' }
      ]
    },
    {
      type: 'table',
      title: 'Co zapnout',
      head: ['Úzké místo', 'Co zapnout', 'Kdy se nevyplatí'],
      rows: [
        ['Definice tools zabírají víc než 10k tokenů, agent si plete podobné', 'tool search', 'méně než 10 kompaktních tools a všechny jsou potřeba v každé session'],
        ['Mezivýsledky zahlcují kontext: agregace, filtry, tři a víc závislých volání', 'programmatic tool calling', 'jedno volání s malou odpovědí; model musí vidět všechny mezivýsledky'],
        ['Chyby v parametrech: vnořené struktury, konvence API, které schéma nezachytí', 'tool use examples', 'jednoduchý tool s jedním parametrem; omezení, která vyjádří JSON Schema']
      ]
    },
    {
      type: 'concept',
      id: 'code-actions',
      title: 'Kód místo řetězu volání',
      essence: 'Model napíše program, který sám volá tools: smyčky, filtry a agregace jsou v kódu, do kontextu jde jen výsledek.',
      body: '<p>Běžný tool use je jedno volání za turn: každý výsledek jde přes kontext, každý krok stojí samostatný průchod modelu. Když model smí psát kód, z tools se stanou funkce a smyčky, podmínky a filtrování se přesunou do sandboxu.</p><ul><li><b>Code execution with MCP</b> (11.2025): MCP servery leží jako strom souborů s kódovým API a agent čte jen ty potřebné. V příkladu 150k → 2k tokenů.</li><li><b>Programmatic tool calling</b> je totéž v Claude API: Python v code execution.</li><li><b>CodeAct</b> je původní myšlenka z článku „Executable Code Actions Elicit Better LLM Agents“: akce agenta je kód, ne JSON.</li></ul><p>V Claude Code je to <a href="#/ch/workflows/code-mode">Code Mode</a>.</p>',
      when: ['hodně drobných zřetězených volání: dotazy, výpočty, sestavení reportu', 'velká data, ze kterých je potřeba jen agregace', 'MCP serverů je hodně, ale potřeba je jen pár tools'],
      whenNot: ['jednoduché samostatné volání', 'každé volání tool vyžaduje vlastní schválení'],
      cost: 'Je potřeba sandbox s limity a monitoringem: infrastruktura a rizika, které přímá volání nemají. Schválení dostává celý blok kódu, ne každé volání uvnitř.',
      others: 'Microsoft Agent Framework: CodeAct v alfa balíčku <code>agent-framework-hyperlight</code>, kód běží v micro-VM; na vlastním benchmarku −63,9 % tokenů a −52,4 % latence. Hugging Face smolagents: CodeAgent píše akce v Pythonu. Cloudflare stejnému přístupu říká Code Mode.',
      status: 'principle',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'Code execution with MCP (11.2025), programmatic tool calling a CodeAct: tools se volají z kódu a mezivýsledky nejdou přes kontext.',
      sources: [
        { title: 'Anthropic: Code execution with MCP (11.2025)', url: 'https://www.anthropic.com/research/code-execution-with-mcp' },
        { title: 'Microsoft Agent Framework: CodeAct with Hyperlight (04.2026)', url: 'https://devblogs.microsoft.com/agent-framework/codeact-with-hyperlight/' },
        { title: 'Hugging Face smolagents: Code agents', url: 'https://huggingface.co/docs/smolagents/conceptual_guides/intro_agents' }
      ]
    },
    {
      type: 'concept',
      id: 'prompt-caching',
      title: 'Prompt caching: stabilní prefix',
      essence: 'Cache funguje na shodě prefixu. Statické na začátek, novinky zprávami, sadu tools ani model uprostřed session neměnit.',
      body: '<p>Agent má o řády víc vstupních tokenů než výstupních: u Manus v průměru 100:1. Cachovaný vstup u Claude Sonnet stál 10krát méně než běžný, proto Manus označuje podíl zásahů cache za hlavní metriku agenta v produkci.</p><p>Cache zabírá na shodě prefixu: jakákoli změna zneplatní všechno za ní. Odtud pravidla Claude Code (04.2026):</p><ul><li>pořadí: system prompt a tools → CLAUDE.md → kontext session → zprávy;</li><li>novinky (čas, změněný soubor) přes <code>&lt;system-reminder&gt;</code> v další zprávě, ne úpravou promptu;</li><li>tools uprostřed session nepřidávat ani neodebírat: plan mode je udělaný dvojicí tools <code>EnterPlanMode</code> a <code>ExitPlanMode</code>;</li><li>model neměnit: každý má vlastní cache, pro jiný model subagent;</li><li>compaction se stejným prefixem jako rodič.</li></ul>',
      cc: 'Tým Claude Code hlídá podíl zásahů cache jako uptime a při propadu vyhlašuje incident. Ze stejného důvodu je <a href="#/ch/subagents/fork">fork</a> levnější než čerstvý subagent: opakuje prefix main.',
      others: 'Manus (07.2025): „mask, don’t remove“. Sada tools se nemění a nedostupné akce se odříznou maskováním logitů při dekódování. Společné prefixy názvů (<code>browser_</code>, <code>shell_</code>) umožní odříznout celou skupinu.',
      status: 'principle',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'Prompt caching is everything (04.2026) a Manus (07.2025): agent se staví kolem cache a sada tools se uprostřed session nemění.',
      sources: [
        { title: 'Lessons from building Claude Code: Prompt caching is everything (04.2026)', url: 'https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/' },
        { title: 'Manus: Context Engineering for AI Agents (07.2025)', url: 'https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus' }
      ]
    },
    {
      type: 'versus',
      title: 'Spor: načítat tools průběžně, nebo držet sadu beze změn',
      left: { title: 'Tool search (Anthropic)', items: ['plná definice se načte, až když model tool najde', 'zástupné definice s <code>defer_loading</code> jsou vždy stejné a ve stejném pořadí, prefix se nemění', 'zhruba −85 % tokenů na definice a vyšší přesnost výběru', 'cena: krok hledání navíc; najde jen to, co je jasně pojmenované a popsané'] },
      right: { title: 'Malá stabilní sada (Manus, Pi)', items: ['jakákoli změna definic zneplatní cache všeho za nimi', 'když se starší volání odkazují na zmizelý tool, model se plete a vymýšlí akce', 'Manus: načítání tools ve stylu RAG zkusil a opustil; tools maskuje, neodebírá', 'Pi (01.2026): čtyři tools, system prompt i s tools pod 1000 tokenů, bez MCP'] }
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Kam se došlo do 11.2026',
      html: '<p>Hlavní pravidlo je společné: prefix se uprostřed session nemění. Anthropic tools neodebírá, drží stálé zástupné definice a plné definice načítá až po hledání, aniž by sáhl na začátek promptu. Pi ve verzi 1.0 (09.2026) vrátil MCP — s odloženým načítáním a Codemode, kde se tools volají z JS sandboxu. Otevřená zůstala otázka, kolik tools modelu vůbec ukazovat.</p><p>Čím se tool search liší od <a href="#/ch/outdated/rag-tools">RAG nad popisy tools</a>: o hledání rozhoduje sám model a sada v prefixu se nemění. U RAG vybírá tools před každým turnem harness a sadu mění.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Agent má 60 MCP tools. Vývojář chce, aby se při vstupu do plan mode z požadavku odebraly všechny zapisující tools: „méně tools, přesnější výběr“. Co je špatně?',
      options: [
        { t: 'Změna sady tools uprostřed session zneplatní prompt cache celé konverzace. Lepší je tools nechat a režim oznámit zprávou, jak to dělá Claude Code', ok: true, why: 'Tools jsou součástí cachovaného prefixu. Claude Code drží všechny tools pořád a plan mode zapíná systémovou zprávou a tools EnterPlanMode a ExitPlanMode.' },
        { t: 'Nic: čím méně tools v kontextu, tím přesnější výběr', ok: false, why: 'Výběru to pomáhá, ale odebírat tools uprostřed session znamená zaplatit znovu plnou cenu za celý kontext. Na objem je tool search se stálými zástupnými definicemi.' },
        { t: 'Lepší je dopsat do system promptu zákazy ALWAYS/NEVER pro plan mode', ok: false, why: 'Úprava system promptu taky mění prefix a zneplatní cache, a nafouknutá pravidla jsou u novějších modelů antipattern. Novinky se předávají zprávou.' },
        { t: 'Lepší je na dobu plan mode přepnout na levnější model', ok: false, why: 'Každý model má vlastní cache: v dlouhé konverzaci je přepnutí dražší než odpověď stejného modelu. Pro jiný model subagent.' }
      ]
    },
    { type: 'section', id: 'payoff', title: 'Principy a kde se agenti vyplatí' },
    {
      type: 'concept',
      id: 'principles',
      title: 'Tři principy implementace',
      essence: 'Jednoduchý návrh, transparentní plánování, pečlivé ACI. Úspěch je systém správný pro daný úkol, ne ten nejsofistikovanější.',
      body: '<ol><li><b>Jednoduchost</b> v návrhu agenta.</li><li><b>Transparentnost</b>: explicitně ukazovat kroky plánování agenta.</li><li><b>Pečlivé ACI</b>: dokumentace a testování nástrojů.</li></ol><p>Postup ze závěru článku: začít jednoduchými prompty, optimalizovat je pořádným hodnocením kvality a vícekrokové agentní systémy přidávat, jen když jednoduchá řešení nestačí. Frameworky pomáhají rychle začít, ale v produkci se neboj odstraňovat vrstvy abstrakce.</p><p>Writing effective tools (09.2025) přidává k ACI to hlavní: <b>víc tools neznamená líp</b>. Neobaluj každý endpoint API, udělej pár tools pro častá workflow: jeden tool provede několik operací a vrátí jen to podstatné.</p>',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Writing effective tools (09.2025): pár tools pro častá workflow místo obalů nad každým endpointem.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' }
      ]
    },
    {
      type: 'versus',
      title: 'Obal nad API, nebo tool pro workflow',
      left: { title: 'Obaly nad endpointy', items: ['<code>list_users</code>, <code>list_events</code>, <code>create_event</code>', '<code>read_logs</code>', '<code>get_customer_by_id</code>, <code>list_transactions</code>, <code>list_notes</code>', '<code>list_contacts</code>: agent čte celý seznam token po tokenu'] },
      right: { title: 'Tool pro workflow', items: ['<code>schedule_event</code>: najde volný čas a vytvoří schůzku', '<code>search_logs</code>: jen relevantní řádky a kousek kontextu kolem', '<code>get_customer_context</code>: všechno nedávné a podstatné o zákazníkovi najednou', '<code>search_contacts</code> nebo <code>message_contact</code>'] }
    },
    {
      type: 'concept',
      id: 'fit',
      title: 'Kde se agenti vyplatí',
      essence: 'Úkol potřebuje konverzaci i akce, má jasná kritéria úspěchu, smyčku zpětné vazby a místo pro lidský dohled.',
      body: '<p>Čtyři znaky vhodného nasazení:</p><ul><li>je potřeba dialog i akce;</li><li>jasná kritéria úspěchu;</li><li>smyčka zpětné vazby z prostředí;</li><li>smysluplný lidský dohled.</li></ul><p>Dvě domény, kde se sbíhají, jsou zákaznická podpora a programování. V podpoře je výsledek tak měřitelný, že část firem přešla na platbu jen za úspěšně vyřešené požadavky. V programování řešení ověřují automatické testy, ale lidské review zůstává klíčové: testy ověřují funkčnost, ne soulad s širšími požadavky systému.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'table',
      title: 'Dvě domény, kde se agenti vyplatí',
      head: ['Co srovnáváme', 'Zákaznická podpora', 'Programování'],
      rows: [
        ['Proč se hodí', 'interakce přirozeně probíhá jako dialog, ale jsou potřeba externí data a akce', 'řešení se ověřují automatickými testy, prostor úlohy je strukturovaný'],
        ['Nástroje a akce', 'data zákazníka, historie objednávek, články znalostní báze; vrácení peněz a aktualizace tiketu programově', 'úpravy kódu; výsledky testů jako feedback pro další iteraci'],
        ['Měřítko úspěchu', 'zaznamenané vyřešení požadavku', 'objektivně měřitelná kvalita výstupu']
      ]
    },
    {
      type: 'quiz',
      id: 'q3',
      q: 'Tým vybírá, kde nasadit autonomního agenta jako první. Který kandidát se hodí nejlíp?',
      options: [
        { t: 'Zpracování vratek: dialog se zákazníkem, přístup k objednávkám, vrácení peněz přes API, úspěch — vyřešený požadavek', ok: true, why: 'Sedí všechny znaky: konverzace i akce, jasné kritérium úspěchu, zpětná vazba, místo pro dohled.' },
        { t: 'Měsíční report z jedné tabulky podle pevné šablony', ok: false, why: 'Cesta je známá předem: stačí jedno volání nebo jednoduché workflow. Agent přidá náklady bez užitku.' },
        { t: 'Generování sloganů pro značku, „aby zněly svěže“', ok: false, why: 'Chybí jasné kritérium úspěchu i objektivní zpětná vazba: agent se ve smyčce nemá o co opřít.' },
        { t: 'Noční překlad 10 000 popisů produktů do jednoho a téhož jazyka', ok: false, why: 'Úkol je hromadný, ale kroky jsou stejné: to jsou paralelní samostatná volání, ne autonomní agent.' }
      ]
    },
  ]
});
