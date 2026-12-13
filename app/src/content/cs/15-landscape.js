ATLAS.addChapter({
  lang: 'cs',
  id: 'landscape',
  num: 15,
  part: 'beyond',
  title: 'Přehled oboru: vendoři, frameworky, standardy',
  subtitle: 'Kdo co vydal v roce 2026 a jak to sedí na model Claude Code',
  lead: 'Atlas učí na Claude Code a tahle kapitola je mapa všeho ostatního: harness, frameworky, coding agenti, protokoly a platformy jiných vendorů k listopadu 2026. Hlavní závěr: obor se sešel u modelu „jeden agentní cyklus“, takže co víš o Claude Code, přeneseš i na ostatní.',
  checked: '2026-11-26',
  related: ['patterns', 'basics', 'outdated'],
  blocks: [
    { type: 'section', id: 'vendors-azure', title: 'Vendoři a Azure' },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Jak číst tuhle kapitolu',
      html: '<p>Mechanismy atlas ukazuje na Claude Code, protože obor dospěl ke stejnému modelu. Tahle kapitola tě nenaučí používat každý produkt. Ukazuje, co kde leží a jak se tomu říká jinde.</p><ul><li>Statusy a data jsou ověřené 2026-11-26 a rychle zastarávají: než se rozhodneš, otevři zdroj.</li><li>Patterny pod různými jmény najdeš v <a href="#/ch/patterns/handoff-vs-tools">kapitole 2</a>, zastaralé přístupy v <a href="#/ch/outdated">kapitole 16</a>.</li></ul>'
    },
    {
      type: 'concept',
      id: 'convergence',
      title: 'Konvergence: všichni mají jeden cyklus',
      essence: 'V roce 2026 vydal každý velký vendor i framework vlastní harness: cyklus, tools, soubory, skills, compaction, subagents. „Jeden cyklus“ se stal výchozím standardem oboru.',
      body: '<p>Harness je obal kolem modelu: točí cyklus volání, spouští tools, spravuje kontext a oprávnění. V roce 2026 ho vydali skoro všichni a složení odpovídá Claude Code:</p><ul><li>cyklus s limitem iterací;</li><li>souborový systém nebo sandbox;</li><li>skills načítané podle potřeby;</li><li>compaction dlouhé historie;</li><li>todo a režim plánu;</li><li>subagents nebo agenti na pozadí.</li></ul><p>Frameworky, které dřív prodávaly grafy a role, teď takový harness kladou navrch. Model „ve výchozím stavu jeden agentní cyklus“ se stal oborovým standardem a znalost Claude Code přeneseš i na ostatní.</p>',
      cc: 'Claude Code je stejný druh harness v CLI. Agent SDK ho dává jako knihovnu, <a href="#/ch/memory/managed-agents">Managed Agents</a> jako cloudovou službu.',
      cost: 'V detailech se harness liší. V Microsoft Agent Framework běží compaction jen tehdy, když nastavíš rozpočet tokenů nebo vlastní strategii, a skills se v Pythonu zapínají zvlášť.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'V poznámkách byl harness popsaný jen na příkladu Claude Code; teď má stejný cyklus každý velký vendor i framework.',
      sources: [
        { title: 'Microsoft Learn: Agent Harness', url: 'https://learn.microsoft.com/en-us/agent-framework/concepts/harness' },
        { title: 'OpenAI: Introducing the Agents API', url: 'https://openai.com/index/introducing-the-agents-api/' },
        { title: 'AWS: AgentCore harness is now generally available', url: 'https://aws.amazon.com/about-aws/whats-new/2026/06/amazon-bedrock-agentcore-harness-generally-available' }
      ]
    },
    {
      type: 'table',
      title: 'Harness u vendorů a frameworků',
      head: ['Harness', 'Čí', 'Co obsahuje', 'Status k 2026-11'],
      rows: [
        ['Agent Harness', 'Microsoft Agent Framework', 'compaction, todo a plan/execute, file memory, skills, approvals, OpenTelemetry; agenti na pozadí volitelně', 'released 2026-07-22'],
        ['Agents API', 'OpenAI', 'harness Codexu jako služba: subagents, compaction, tool search, skills, sandboxy', 'public beta od 2026-09-10'],
        ['AgentCore harness', 'AWS', 'cyklus, tools přes gateway, souborový systém a shell, skills, paměť', 'GA od 2026-06-17'],
        ['Strands Harness', 'AWS, open source', 'harness nad Strands Agents SDK', 'open source od 2026-09-21'],
        ['Microsoft Copilot harness', 'Foundry Agent Service', 'Microsoft točí cyklus a sandbox, ty dodáš znalosti, skills a tools', 'public preview'],
        ['Deep Agents', 'LangChain', 'harness nad LangGraph, async subagents', 'async subagents od 2026-11-05'],
        ['Pydantic AI v2', 'Pydantic', 'capability jako jediný primitiv a samostatný balíček Harness', 'v2 od 2026-06-23'],
        ['Letta Code', 'Letta', 'paměť v git souborech, skills, subagents', 'vlajková loď Letty od 2026-03']
      ]
    },
    {
      type: 'concept',
      id: 'vendors',
      title: 'Postoje OpenAI, Google a AWS',
      essence: 'Všichni tři začínají jedním agentem. OpenAI nabízí harness Codexu jako API, Google dělá z grafu základ ADK 2.0, AWS staví žebřík ve Strands.',
      body: '<ul><li><b>OpenAI.</b> Practical guide: „maximize a single agent’s capabilities first“. Dělit, když je logika příliš složitá nebo jsou tools přetížené: někteří agenti zvládnou 15+ jasných tools, jiní se pletou i v méně než 10 překrývajících se. Agents SDK nabízí dva patterny: manager (agents as tools) a decentralized handoffs. Článek <b>harness engineering</b> (2026-02-11): zhruba milion řádků bez ručně psaného kódu, AGENTS.md o ~100 řádcích jako obsah.</li><li><b>Google.</b> ADK 2.0 staví workflow grafem: „for production-grade reliability, you need full deterministic control over your application flow“. SequentialAgent, ParallelAgent a LoopAgent jsou v ADK TypeScript 2.0 označené jako deprecated.</li><li><b>AWS.</b> Strands: nejdřív jeden agent, pak agents as tools, potom swarm, graph nebo workflow. A2A je pro agenty jiných platforem.</li></ul><p>Jak si jména patternů odpovídají, najdeš v <a href="#/ch/patterns/handoff-vs-tools">handoff, nebo agents as tools</a> a v <a href="#/ch/patterns/decentralized">decentralizovaných patternech</a>.</p>',
      cc: 'Protějšek Agents API u Anthropicu je <a href="#/ch/memory/managed-agents">Managed Agents</a>. AGENTS.md Claude Code čte, když v projektu není CLAUDE.md.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'V poznámkách byl jen postoj Anthropicu; teď je vidět, že OpenAI, Google i AWS také začínají jedním agentem.',
      sources: [
        { title: 'OpenAI: A practical guide to building agents', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
        { title: 'OpenAI: Harness engineering', url: 'https://openai.com/index/harness-engineering/' },
        { title: 'Google: Welcome to ADK 2.0', url: 'https://adk.dev/2.0/' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Co OpenAI zavřela',
      html: '<ul><li><b>Assistants API</b> je vypnuté od 2026-08-26. Místo něj Responses API (<a href="https://developers.openai.com/api/docs/assistants">docs</a>).</li><li><b>Agent Builder</b> končí 2026-11-30. ChatKit zůstává, workflow se přesouvají do kódu na Agents SDK (<a href="https://developers.openai.com/api/docs/guides/agent-builder">docs</a>).</li><li><b>Evals</b> na platformě OpenAI končí ve stejný den, 2026-11-30.</li></ul>'
    },
    {
      type: 'concept',
      id: 'azure',
      title: 'Azure: Architecture Center, Agent Framework, Foundry',
      essence: 'Nejúplnější katalog od vendora: žebřík složitosti, pět patternů, důvody pro multiagenta a antipatterny. MAF a Foundry jsou nástroje, jak to postavit.',
      body: '<p>Článek Azure Architecture Center „AI agent orchestration patterns“ (aktualizovaný 2026-09-21) začíná žebříkem: přímé volání modelu → jeden agent s tools („often the right default for enterprise use cases“) → multiagent. Ber nejnižší úroveň, která úlohu spolehlivě zvládne.</p><ul><li><b>Pět patternů:</b> sequential, concurrent, group chat (radí nejvýš tři agenty), handoff, magentic.</li><li><b>Kdy multiagent:</b> jeden agent to nezvládne kvůli složitosti promptu, přetížení tools nebo bezpečnostním požadavkům, tedy agenti potřebují různé security boundaries.</li><li><b>Kontext mezi agenty:</b> rozhodni, co další potřebuje: celý kontext, summary, nebo jen novou instrukci. Výstup agenta ověř dřív, než ho předáš dál.</li><li><b>Antipatterny:</b> agenti bez skutečné specializace, shared mutable state u concurrent agentů.</li></ul>',
      cc: 'V atlasu je stejný žebřík — <a href="#/ch/basics/ladder">žebřík složitosti</a> a <a href="#/ch/split/single-loop">nejdřív jeden cyklus</a>. Nové je u Azure bezpečnostní hranice jako samostatný důvod dělit: mezi <a href="#/ch/split/three-reasons">třemi důvody Anthropicu</a> není.',
      when: ['agenti potřebují různá oprávnění nebo data — to je bezpečnostní hranice', 'navrhuješ na Azure: katalog patternů a antipatternů není vázaný na SDK'],
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'V poznámkách Azure nebyl; je to nejúplnější katalog patternů od vendora a přidává security boundary jako důvod dělit.',
      sources: [
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'Microsoft Learn: Agent Framework overview', url: 'https://learn.microsoft.com/en-us/agent-framework/overview/' },
        { title: 'Microsoft Learn: What is Foundry Agent Service?', url: 'https://learn.microsoft.com/en-us/azure/foundry/agents/overview' }
      ]
    },
    {
      type: 'table',
      title: 'Stack Microsoftu: co je k čemu',
      head: ['Co', 'K čemu', 'Status'],
      rows: [
        ['Azure Architecture Center', 'patterny a antipatterny bez vazby na SDK', 'průvodce, aktualizovaný 2026-09-21'],
        ['Microsoft Agent Framework', 'open-source SDK pro .NET a Python, přímý nástupce AutoGen a Semantic Kernel: agenti, graph workflows, všech pět patternů, Harness Agent', '1.0 od 2026-04-03; Harness released 2026-07-22; Go v public preview'],
        ['CodeAct v MAF', 'model napíše kód, který zavolá tools v jednom kroku místo řetězce samostatných volání', 'alpha v Pythonu, preview v .NET'],
        ['Foundry Agent Service', 'spravovaná platforma: prompt agents, hosted agents, Toolboxes, A2A, Entra identity', 'GA od 2026-03-16; hosted agents GA od 2026-07-09']
      ]
    },
    {
      type: 'callout',
      tone: 'quote',
      title: 'Microsoft Agent Framework, přehled',
      html: '<p>„If you can write a function to handle the task, do that instead of using an AI agent.“</p>'
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Foundry na Ignite 2026',
      html: '<ul><li><b>Microsoft Copilot harness</b> (public preview): Microsoft točí cyklus a sandbox prompt agenta, ty přineseš znalosti, skills a tools.</li><li><b>Hosted agents</b> — tvůj kód v kontejneru na libovolném frameworku: Agent Framework, LangGraph, OpenAI Agents SDK, Anthropic Agent SDK. Obnova long-running úloh a kontrola egress jsou GA.</li><li><b>Toolboxes</b> schovají tools za jeden spravovaný MCP endpoint. A2A tool je GA.</li><li><b>Agent Optimizer</b> (preview) navrhuje úpravy instrukcí, skills a popisů tools a ověřuje je na evalech.</li></ul><p>Zdroj: <a href="https://devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/">What’s new in Foundry Agent Service at Ignite 2026</a>.</p>'
    },
    {
      type: 'numbers',
      title: 'Čísla Microsoftu',
      items: [
        { value: '≤ 3', label: 'agenti v group chatu, jak radí Azure Architecture Center; jinak se těžko udrží kontrola', source: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { value: '63,9 %', label: 'méně tokenů s CodeAct v jednom běhu benchmarku MAF; latence −52,4 % (alpha, 2026-04)', source: 'https://devblogs.microsoft.com/agent-framework/codeact-with-hyperlight/' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Firemní asistent na Foundry: jeden agent s tools odpovídá zaměstnancům. Přibývá funkce s přístupem k mzdovým datům, která zbytek systému vidět nesmí. Co radí Azure Architecture Center?',
      options: [
        { t: 'Vyčlenit ji do samostatného agenta s vlastní identity a přístupovými právy', ok: true, why: 'Různé security boundaries jsou jedním z důvodů, které Azure pro multiagenta výslovně uvádí. Hranici drží oprávnění a identity, ne text promptu.' },
        { t: 'Nechat jednoho agenta a do promptu napsat, ať mzdy neprozrazuje', ok: false, why: 'Instrukce v promptu není přístupová hranice: agent data stejně vidí. Azure požaduje least privilege a security trimming v každém agentovi.' },
        { t: 'Postavit kolem hlavního agenta group chat z pěti kontrolních agentů', ok: false, why: 'Azure radí držet group chat nejvýš na třech agentech a agenti bez skutečné specializace jsou antipattern. Přístup k datům to navíc neomezí.' },
        { t: 'Přejít na magentic, ať manažer sám rozhodne, kdo co uvidí', ok: false, why: 'Magentic je pro otevřené úlohy bez hotového plánu. Přístupová práva model-manažer nezajistí.' }
      ]
    },
    { type: 'section', id: 'stack', title: 'Frameworky, coding agenti, protokoly, platformy' },
    {
      type: 'concept',
      id: 'frameworks',
      title: 'Frameworky: grafy odešly do runtime',
      essence: 'Grafy a crews se staly spodní vrstvou provádění a frameworky navrch kladou harness. Výchozí je agent v cyklu, graf tam, kde je potřeba pevné pořadí.',
      body: '<p>Dřív frameworky prodávaly orchestraci: graf LangGraph, crews CrewAI, group chat AutoGen. V roce 2026 se přebalily:</p><ul><li>graf zůstal jako runtime pro deterministické kroky, checkpointy a obnovení;</li><li>navrch přibyl harness — agent v cyklu s tools, skills a compaction;</li><li>multiagentní práce se přesunula do subagentů tohoto harness.</li></ul><p>CrewAI to píše přímo: „when building production AI applications with CrewAI, we recommend starting with a Flow“, a crew pracuje uvnitř kroku Flow. Letta nahrazuje server-side multi-agent tools subagenty a skills. Je to stejné rozcestí jako v Claude Code: plán drží model, nebo kód.</p>',
      cc: 'V Claude Code máš obě strany: u subagentů drží plán Claude, v <a href="#/ch/workflows/dynamic-workflows">dynamic workflows</a> skript.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V poznámkách byly frameworky jeden obecný koncept; teď je vidět, že grafy a crews odešly do runtime a navrch má každý harness.',
      sources: [
        { title: 'CrewAI docs: Introduction', url: 'https://docs.crewai.com/en/introduction' },
        { title: 'Letta: Letta’s Next Phase', url: 'https://www.letta.com/blog/our-next-phase' },
        { title: 'LangChain: Agents are going async', url: 'https://www.langchain.com/blog/agents-are-going-async' }
      ]
    },
    {
      type: 'table',
      title: 'Frameworky k 2026-11',
      head: ['Framework', 'Model', 'Hlavní', 'Status'],
      rows: [
        ['LangGraph + Deep Agents', 'graf jako runtime, Deep Agents jako harness navrch', 'async subagents: hned vrátí task ID a pracují na pozadí', 'async subagents od 2026-11-05, task notifications v beta'],
        ['CrewAI', 'Flow (control flow) plus Crews uvnitř kroků', '„start with a Flow“ pro produkci', 'doporučení v docs'],
        ['Microsoft Agent Framework', 'graph workflows plus Harness Agent', 'pět patternů orchestrace na společném API, A2A a MCP', '1.0 od 2026-04-03'],
        ['Google ADK 2.0', 'graph workflows', 'Sequential/Parallel/LoopAgent → graf', 'GA: Python 2026-05-19, Go 2026-06-30, TypeScript 2026-08-21'],
        ['Strands Agents', 'agents as tools → swarm, graph, workflow', 'Strands Harness nad SDK', 'Harness open source od 2026-09-21'],
        ['Pydantic AI v2', 'typovaný agent, capability jako jediný primitiv', 'balíček Harness; durable execution přes Temporal, DBOS a další', 'v2 od 2026-06-23, Harness 0.x'],
        ['Letta', 'Letta Code: paměť v git souborech', 'server-side multi-agent tools ustupují subagentům a skills', 'nový kurz ohlášen 2026-03'],
        ['Vercel AI SDK 7', '<code>HarnessAgent</code>', 'spouští hotové harness: Claude Code, Codex, Pi, Deep Agents, OpenCode', 'experimental']
      ]
    },
    {
      type: 'concept',
      id: 'coding-agents',
      title: 'Coding agenti: co je společné a cizí nápady',
      essence: 'Skoro všechny mechanismy Claude Code se staly běžnými. Jinde mají, co Claude Code chybí: veřejný board, verifier na skupinu workerů, review z base branch.',
      body: '<p>Codex, Cursor, Copilot, Antigravity, Devin, Factory, Amp, Kiro a Cline mají skoro stejnou sadu: subagents s vlastním oknem, paralelní relace ve worktree nebo VM, plan mode, hooks, SKILL.md a AGENTS.md, cloudového agenta, který odevzdá PR, bota na auto-review. Rozdíly se přesunuly do toho, jak funguje kontrola a koordinace.</p><p>Co Claude Code chybí:</p><ul><li>veřejný board místo soukromých zpráv a <code>@verifier</code> na každé 2–4 workery (Antigravity <code>/swarm</code>);</li><li>review několika modely najednou (Copilot code review, úroveň Max);</li><li>konfigurace review z base branch (Cursor Bugbot);</li><li>multi-harness: Claude Code se stává jedním z agentů v cizím UI.</li></ul>',
      cc: 'Nejbližší obdoba boardu je společný task list a mailbox v <a href="#/ch/teams/tasks">agent teams</a>. Verifier se v Claude Code přidává jako samostatná fáze workflow nebo hook, ne jako podíl týmu.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V poznámkách byl jen Claude Code; teď je vidět, že jeho mechanismy se staly běžnými a jinde mají vlastní nápady na kontrolu a koordinaci.',
      sources: [
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' },
        { title: 'Cursor docs: Bugbot', url: 'https://cursor.com/docs/bugbot' },
        { title: 'GitHub docs: Copilot code review', url: 'https://docs.github.com/en/copilot/concepts/agents/code-review' }
      ]
    },
    {
      type: 'table',
      title: 'Nápady jinde, které Claude Code nemá',
      head: ['Nápad', 'Kde', 'Co dává'],
      rows: [
        ['Veřejný board', 'Antigravity <code>/swarm</code> (preview)', 'zadání, otázky, diffy a výsledky testů v jednom společném logu; soukromé zprávy mezi workery nejsou'],
        ['<code>@verifier</code> na 2–4 workery', 'Antigravity <code>/swarm</code>', 'kontrola je součástí složení týmu: verifier čte diffy, pouští testy a vrací chyby autorovi'],
        ['Review několika modely', 'Copilot code review, úroveň Max (public preview)', 'několik high-reasoning modelů na rizikový PR'],
        ['Konfigurace review z base branch', 'Cursor Bugbot', 'PR nemůže oslabit vlastní review'],
        ['Multi-harness', 'GitHub Agent HQ, JetBrains Air', 'Claude, Codex a další agenti vedle sebe v jednom UI; Air připojuje agenty přes Agent Client Protocol']
      ]
    },
    {
      type: 'concept',
      id: 'protocols',
      title: 'Protokoly a AAIF',
      essence: 'Standardy se sešly v Agentic AI Foundation pod Linux Foundation. MCP 2026-07-28 je stateless a označil Roots, Sampling a Logging jako deprecated.',
      body: '<p><b>AAIF</b> (Agentic AI Foundation pod Linux Foundation, od 2025-12) zastřešuje deset projektů: MCP, A2A, AGENTS.md, Agent Skills, goose, Open Responses, OpenEnv, OpenSandbox, agentgateway, Agent Router.</p><p><b>MCP 2026-07-28:</b></p><ul><li>stateless: žádné <code>initialize</code> ani relace, verze a schopnosti klienta jedou v každém požadavku, server se popisuje přes <code>server/discover</code>;</li><li>extensions se staly součástí protokolu: Tasks, MCP Apps, Enterprise-Managed Authorization, Skills over MCP;</li><li><code>tools/list</code> má server vracet v deterministickém pořadí kvůli prompt cache;</li><li>deprecated: Roots, Sampling, Logging, transport HTTP+SSE, Dynamic Client Registration.</li></ul>',
      cc: 'Pokud tvůj MCP server stojí na Sampling nebo Roots, přejdi: model volej přímo přes API poskytovatele, adresáře předávej parametry tools nebo konfigurací serveru.',
      status: 'principle',
      since: '2026-07',
      delta: 'new',
      deltaNote: 'V poznámkách byl MCP zmíněný bez verze a AGENTS.md jedním řádkem; teď jsou standardy sebrané v AAIF a MCP je stateless.',
      sources: [
        { title: 'MCP specification 2026-07-28: Key changes', url: 'https://modelcontextprotocol.io/specification/2026-07-28/changelog' },
        { title: 'MCP: Extensions overview', url: 'https://modelcontextprotocol.io/extensions/overview' },
        { title: 'AAIF: Projects', url: 'https://aaif.io/projects/' }
      ]
    },
    {
      type: 'table',
      title: 'Kdo s kým mluví',
      head: ['Standard', 'Co propojuje', 'Status'],
      rows: [
        ['MCP', 'agent ↔ tools a data', 'revize 2026-07-28; AAIF'],
        ['A2A', 'agent ↔ agenti jiných platforem po síti', 'v1.0 od 2026-03, víc než 150 organizací; AAIF'],
        ['AGENTS.md', 'repozitář → coding agent: krátké instrukce', 'AAIF'],
        ['Agent Skills', 'přenositelný formát skills mezi vendory', 'AAIF; podporují MAF a Foundry, existuje extension Skills over MCP'],
        ['Agent Client Protocol', 'editor ↔ coding agent', 'otevřený protokol JetBrains a Zed'],
        ['AG-UI', 'agent ↔ frontend aplikace', 'open source'],
        ['A2UI', 'agent pošle rozhraní, aplikace ho vykreslí vlastními komponentami', '1.0 od 2026-11-11, Google']
      ]
    },
    {
      type: 'concept',
      id: 'platforms',
      title: 'Platformy: cyklus jako služba',
      essence: 'Pět cloudů za tebe hostuje harness: Claude Managed Agents, OpenAI Agents API, Foundry Agent Service, Bedrock AgentCore, Gemini Enterprise Agent Platform.',
      body: '<p>Platforma převezme, co v Agent SDK píšeš sám: cyklus, sandbox, relace, identity, tracing. Ty zadáš model, instrukce, tools a skills. Platformy se liší ve třech věcech:</p><ul><li><b>čí harness:</b> Anthropic a OpenAI dávají vlastní, Foundry a AgentCore vlastní plus tvůj kód v kontejneru na libovolném frameworku;</li><li><b>kde je bezpečnostní hranice:</b> egress, politiky na volání tools, samostatná identity agenta;</li><li><b>co je vestavěné navrch:</b> multiagent, evaly, optimalizace instrukcí.</li></ul>',
      cc: 'Protějšek u Anthropicu je <a href="#/ch/memory/managed-agents">Managed Agents</a>: multiagent blok se subagenty, workflows a advisorem, outcomes se samostatným graderem.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'V revizi z listopadu byly jen Managed Agents; teď má každý velký cloud platformu, která hostuje cyklus.',
      sources: [
        { title: 'OpenAI: Introducing the Agents API', url: 'https://openai.com/index/introducing-the-agents-api/' },
        { title: 'What’s new in Foundry Agent Service at Ignite 2026', url: 'https://devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/' },
        { title: 'Google Cloud: Introducing Gemini Enterprise Agent Platform', url: 'https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform' }
      ]
    },
    {
      type: 'table',
      title: 'Platformy k 2026-11',
      head: ['Platforma', 'Co dává', 'Status'],
      rows: [
        ['Claude Managed Agents', 'harness a sandbox Anthropicu; multiagent (subagents, workflows, advisor), outcomes, Dreams', 'beta od 2026-04; self-hosted varianta od 2026-11'],
        ['OpenAI Agents API', 'harness Codexu: subagents, compaction, tool search, skills; sandbox OpenAI, vlastní nebo partnerský', 'public beta od 2026-09-10'],
        ['Foundry Agent Service', 'prompt agents (i na Copilot harness), hosted agents na libovolném frameworku, Toolboxes přes MCP, A2A, Entra identity', 'GA od 2026-03-16; hosted agents GA od 2026-07-09; Copilot harness v public preview'],
        ['Bedrock AgentCore', 'managed harness, Gateway s Policy na volání tools, Evaluations, paměť, identity', 'harness GA od 2026-06-17; Policy a Evaluations GA od 2026-03'],
        ['Gemini Enterprise Agent Platform', 'nástupce Vertex AI: ADK, Agent Runtime, Memory Bank, Agent Identity, Registry, Gateway', 'představena 2026-04-22; status komponent se liší']
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Píšeš nový MCP server pro revizi 2026-07-28. Server se potřebuje ptát jazykového modelu a chtěl jsi to dělat přes Sampling u klienta. Jak postupovat?',
      options: [
        { t: 'Volat model přímo přes API poskytovatele: Sampling je deprecated', ok: true, why: 'V 2026-07-28 jsou Sampling, Roots a Logging deprecated: pořád fungují, ale nové implementace je přidávat nemají. Migrace pro Sampling je přímá integrace s API poskytovatele.' },
        { t: 'Sampling už je odstraněný, server s ním nenaběhne', ok: false, why: 'Deprecated neznamená odstraněný: funkce běží po dobu deprecation window, nejméně 12 měsíců. Jen ji nové implementace nemají přebírat.' },
        { t: 'Získat přístup k modelu klienta přes Roots', ok: false, why: 'Roots se týká adresářů a souborů klienta, ne modelu. A je také deprecated: adresáře se teď předávají parametry tools nebo konfigurací serveru.' },
        { t: 'Přejít na transport HTTP+SSE, kde je Sampling plně podporovaný', ok: false, why: 'Transport s tím nesouvisí a HTTP+SSE je sám deprecated: místo něj Streamable HTTP.' }
      ]
    },
  ]
});
