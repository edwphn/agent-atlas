ATLAS.addChapter({
  lang: 'cs',
  id: 'subagents',
  num: 6,
  part: 'cc',
  title: 'Subagents a fork',
  subtitle: 'Vlastní kontext, nahoru jen summary',
  lead: 'Subagent je samostatné okno pro vedlejší práci: hrubá práce zůstane tam, nahoru přijde summary. Bere se kvůli paralelní práci, hlučnému výstupu, čerstvému reviewerovi a úzkým oprávněním, ne kvůli úspoře okna. Kapitola o tom, jak subagenta definovat, co vidí na startu, čím se od něj liší fork a co se změnilo od července: vnořování, fork mode, pořadí výběru modelu.',
  checked: '2026-11-26',
  related: ['split', 'teams', 'workflows'],
  blocks: [
    { type: 'section', id: 'basics', title: 'Co to je a jak ho definovat' },
    {
      type: 'concept',
      id: 'what',
      title: 'Subagent: vlastní okno, nahoru jen summary',
      essence: 'Samostatná instance s vlastním context window, promptem, nástroji a oprávněními. Hrubou práci dělá u sebe, volajícímu vrací jen report.',
      body: '<p>Main session zavolá nástroj <code>Agent</code> a napíše delegační prompt. Subagent pracuje ve svém okně: hledá, čte soubory, prochází logy. Celý tento výstup zůstává u něj. Do okna main session přijde jen závěrečný report, takže main session naroste o summary, ne o surový výstup.</p><p>Plán drží main agent: Claude turn za turnem rozhoduje, koho a s čím spustit, a výsledky sám syntetizuje. Subagent hlásí výsledky jen tomu, kdo ho zavolal. Vlastní definici se vyplatí založit, když opakovaně spouštíš stejného workera se stejnými instrukcemi.</p>',
      when: [
        'vedlejší úkol by zahltil main session hledáním, logy nebo soubory, ke kterým se už nevrátíš',
        'potřebuješ tvrdá omezení nástrojů nebo oprávnění',
        'nezávislé části jde dělat paralelně s čerstvým kontextem',
        'potřebuješ reviewera, který neviděl, jak kód vznikal'
      ],
      whenNot: [
        'časté iterace a sdílený kontext mezi fázemi',
        'rychlá bodová úprava, záleží na latenci',
        'jen kvůli „ochraně okna“ nebo lepší odpovědi (<a href="#/ch/outdated/subagent-default">zastaralý přístup</a>)'
      ],
      cost: 'Každý subagent znamená samostatnou spotřebu tokenů a někdy i času: čerstvý subagent musí znovu sesbírat kontext, který main už měl. Spousta podrobných reportů taky sežere kontext main session.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Best practices (11.2026) už nedoporučují subagenta kvůli ochraně okna ani kvůli „lepší odpovědi“: vyplatí se paralelností, hlučným výstupem, čerstvým reviewerem a úzkými oprávněními.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'Claude Code docs: Best practices — Know what subagents cost', url: 'https://code.claude.com/docs/en/best-practices' }
      ]
    },
    { type: 'lab', id: 'context' },
    {
      type: 'concept',
      id: 'builtin',
      title: 'Vestavění agenti',
      essence: 'Explore, Plan, general-purpose a nový claude jsou k dispozici bez jakéhokoli nastavení. Explore a Plan nenačítají CLAUDE.md, aby byl průzkum levný.',
      body: '<p>Vestavění agenti dědí oprávnění rodiče plus vlastní omezení nástrojů.</p><ul><li><b>Explore</b> — průzkum kódu, jen čtení. Claude určuje důkladnost: quick, medium nebo very thorough.</li><li><b>Plan</b> — průzkum pro plan mode, jen čtení.</li><li><b>general-purpose</b> — vícekrokové úlohy s průzkumem i akcemi.</li><li><b>claude</b> — univerzální agent, výchozí pro relace na pozadí.</li><li>servisní statusline-setup a claude-code-guide.</li></ul><p>Explore a Plan přeskakují CLAUDE.md a git status rodiče. Model Explore se dědí z main session, na Claude API nejvýš Opus; pokud main session běží na Fable, na předplatném Explore běží na Opusu. Vlastní agent se jménem <code>Explore</code> přebije vestavěného i se svým polem <code>model</code>.</p>',
      cc: 'Zakázat jednoho: <code>permissions.deny: ["Agent(Explore)"]</code>. Odebrat Explore a Plan: <code>CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS=1</code>. Odebrat všechny vestavěné v headless režimu a v Agent SDK: <code>CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS=1</code>.',
      others: 'Vestavěné agenty mají i jiní: Codex <code>default</code>, <code>worker</code> a <code>explorer</code>; Cursor Explore a Browser; Gemini CLI <code>codebase_investigator</code>, <code>cli_help</code>, <code>generalist</code> a <code>browser_agent</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Přibyl vestavěný agent claude, výchozí pro relace na pozadí; když main session běží na Fable, Explore na předplatném běží na Opusu.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'definition',
      title: 'Definice: scope a frontmatter',
      essence: 'Soubor v Markdownu: frontmatter určuje nástroje, model a oprávnění, tělo se stává systémovým promptem. Při shodě name vyhrává vyšší scope.',
      body: '<p>Tělo souboru je systémový prompt. Subagent dostane tento prompt a základní údaje o prostředí, ne celý prompt Claude Code. Povinné jsou jen <code>name</code> a <code>description</code>; podle <code>description</code> Claude rozhoduje, zda delegovat, takže na formulaci závisí, jestli bude agent vůbec zavolán.</p><p>Priorita při stejném <code>name</code>: managed settings → přepínač <code>--agents</code> (JSON, jen pro relaci) → <code>.claude/agents/</code> → <code>~/.claude/agents/</code> → plugin. Projektové adresáře se hledají směrem nahoru až ke kořeni repozitáře, podsložky se procházejí rekurzivně, ale identifikátor se bere jen z <code>name</code>. U pluginu je podsložka součástí id (<code>my-plugin:review:security</code>) a pole <code>hooks</code>, <code>mcpServers</code> a <code>permissionMode</code> se ignorují.</p>',
      cc: 'Úprava souboru se projeví při příštím delegování bez restartu. Kolize stejných <code>name</code> najde <code>/doctor</code>. Projektové definice drž v gitu.',
      others: 'Formát je skoro všude stejný. Codex: TOML soubory v <code>.codex/agents/</code> a <code>~/.codex/agents/</code>. Cursor: Markdown v <code>.cursor/agents/</code>, čte i <code>.claude/agents/</code> a při shodě jmen vyhrává <code>.cursor/</code>. Copilot ve VS Code: <code>.github/agents/*.agent.md</code>. Gemini CLI: Markdown v <code>.gemini/agents/</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Nová pole omitClaudeMd, autoCompactWindow, experimental.cacheTtl a hodnota permissionMode: manual; name až 256 znaků a bez „:“.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'code',
      lang: 'md',
      title: '.claude/agents/security-reviewer.md',
      code: '---\nname: security-reviewer\ndescription: Bezpečnostní review diffu. Use proactively after code changes.\ntools: Read, Grep, Glob, Bash\nmodel: sonnet\neffort: high\nmaxTurns: 30        # po vyčerpání vrátí částečný výsledek\nmemory: project\n---\nJsi bezpečnostní reviewer FastAPI projektu. Zkontroluj diff na injekce,\nchyby autorizace a únik tajných údajů. Vypiš nálezy jako seznam\nse severity. Nikdy neměň soubory.'
    },
    {
      type: 'table',
      title: 'Pole frontmatteru, která nemají vlastní sekci',
      head: ['Pole', 'Co dělá'],
      rows: [
        ['<code>name</code>', 'až 256 znaků, bez <code>:</code>; hooky ho dostávají jako <code>agent_type</code>'],
        ['<code>maxTurns</code>', 'limit agentních turnů; po vyčerpání agent vrátí částečný výsledek a dá se v něm pokračovat'],
        ['<code>background</code>', '<code>true</code> — vždy spouštět na pozadí'],
        ['<code>effort</code>', '<code>low</code> … <code>max</code>, přebíjí hodnotu relace'],
        ['<code>isolation</code>', '<code>worktree</code> — dočasný git worktree; větví se z default branch, ne z HEAD rodiče'],
        ['<code>experimental.cacheTtl</code>', 'prodlužuje prompt cache agenta z 5 minut na hodinu'],
        ['<code>omitClaudeMd</code>, <code>autoCompactWindow</code>', 'nová pole; <code>autoCompactWindow</code> platí i pro in-process teammate'],
        ['<code>initialPrompt</code>', 'první turn, který se odešle sám, když agent běží jako main session přes <code>--agent</code>']
      ]
    },
    { type: 'section', id: 'config', title: 'Model, tools, oprávnění' },
    {
      type: 'concept',
      id: 'model',
      title: 'Jaký model subagent dostane',
      essence: 'Parametr volání → model v definici → env → model main session. Env už není první: definice agenta ji přebíjí.',
      body: '<p>Pořadí vyhodnocení:</p><ol><li>parametr <code>model</code> konkrétního volání;</li><li>pole <code>model</code> v definici (<code>sonnet</code>, <code>opus</code>, <code>haiku</code>, <code>fable</code>, plné ID nebo <code>inherit</code>, výchozí je <code>inherit</code>);</li><li>proměnná <code>CLAUDE_CODE_SUBAGENT_MODEL</code>;</li><li>model main session.</li></ol><p>Každá hodnota se kontroluje proti <code>availableModels</code> organizace: zakázaná se přeskočí a použije se zděděný model. Extended thinking se dědí z main session, samostatné nastavení pro subagenta neexistuje. Typická páka na cenu: silný model v main session, levný v <code>model</code> u workerů s úzkým úkolem.</p>',
      cc: 'Aby model z env dostali všichni subagenti bez ohledu na definice: <code>CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1</code>. Výchozí effort subagentů: <code>CLAUDE_CODE_SUBAGENT_EFFORT</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Dřív byla první env CLAUDE_CODE_SUBAGENT_MODEL; teď je třetí a přednost jí lze dát přes CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'tools',
      title: 'Dva filtry nástrojů',
      essence: 'Sada nástrojů main session prochází filtrem pro všechny subagenty, u těch na pozadí ještě druhým. Jedna definice dává jiné nástroje ve foregroundu a na pozadí.',
      body: '<p><b>Filtr 1</b> odebere každému subagentovi, i když je nástroj uvedený v <code>tools</code>: <code>AskUserQuestion</code>, <code>EnterPlanMode</code>, <code>ExitPlanMode</code> (kromě <code>permissionMode: plan</code>), <code>ScheduleWakeup</code>, <code>Workflow</code>, <code>propose_skills</code> a několik servisních.</p><p><b>Filtr 2</b> u subagentů na pozadí: všechny MCP nástroje zůstávají, z vestavěných zůstane krátký seznam: Read, Grep, Glob, Bash, Edit, Write, WebFetch, WebSearch, Skill, Monitor, SendMessage, LSP, hledání skills a pluginů, <code>SubagentHandback</code> a ještě několik dalších.</p><p>Fork oba filtry obchází a dostane přesně sadu nástrojů main session. Odebrání je tiché. Pokud z <code>tools</code> nejde rozpoznat ani jedna položka, subagent obvykle nenastartuje a <code>Agent</code> vrátí chybu se seznamem nerozpoznaných položek.</p>',
      cc: 'Nejdřív se použije <code>disallowedTools</code>, pak <code>tools</code> proti zbytku; nástroj z obou seznamů se odebere. Celý MCP server: <code>mcp__&lt;server&gt;</code> nebo <code>mcp__&lt;server&gt;__*</code>; všechny MCP v denylistu: <code>mcp__*</code>.',
      cost: 'S fork mode jdou pojmenovaní subagenti v interaktivním režimu na pozadí, takže filtr 2 platí skoro vždy. Zkontroluj, že potřebný nástroj nebyl odebrán.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Z filtru 1 zmizel TaskOutput, přibyl propose_skills; subagenti na pozadí dostali LSP, hledání skills a pluginů a SubagentHandback.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'permissions-hooks',
      title: 'Oprávnění a hooky',
      essence: 'permissionMode nastavuje režim, ale režim rodiče bývá silnější. Hook PreToolUse dává jemnější kontrolu než seznam tools.',
      body: '<p>Režimy: <code>default</code>, <code>acceptEdits</code>, <code>auto</code>, <code>dontAsk</code>, <code>bypassPermissions</code>, <code>plan</code> a nová hodnota <code>manual</code>. Pokud je rodič v <code>bypassPermissions</code> nebo <code>acceptEdits</code>, nejde to přepsat. Pokud je rodič v auto mode, subagent je taky v auto a jeho <code>permissionMode</code> se ignoruje. Zpráva od rodičovského agenta je pokyn k úkolu, ale nikdy ne schválení oprávnění za tebe.</p><p><b>Hooky.</b> Ve frontmatteru: <code>PreToolUse</code>, <code>PostToolUse</code> a <code>Stop</code> (stane se z něj <code>SubagentStop</code>), platí, dokud je agent aktivní. V settings.json: <code>SubagentStart</code> a <code>SubagentStop</code> s matcherem podle jména agenta. Trik: agent dostane Bash a skript v <code>PreToolUse</code> skončí s kódem 2 na <code>INSERT|UPDATE|DELETE|DROP|…</code>. Volání se zablokuje, stderr dostane Claude.</p>',
      cc: '<code>permissions.denyInsteadOfPrompting</code>: volání, které by čekalo na povolení, se zamítne a turn pokračuje. Hodí se pro autonomní subagenty. V auto mode klasifikátor kontroluje subagenta při delegování (může zakázat) a při návratu (jen varuje).',
      cost: '<code>tools</code> je hrubá kontrola (Bash buď je, nebo není), hook jemná (které konkrétní příkazy).',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Nová hodnota permissionMode: manual; nastavení permissions.denyInsteadOfPrompting pro autonomní agenty.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'How we built Claude Code auto mode', url: 'https://www.anthropic.com/research/claude-code-auto-mode' }
      ]
    },
    {
      type: 'concept',
      id: 'skills-mcp-memory',
      title: 'Skills, MCP a paměť',
      essence: 'skills přednačte znalosti, mcpServers dává nástroje jen tomuto agentovi, memory je adresář, který přežívá mezi relacemi.',
      body: '<ul><li><b><code>skills</code></b> vloží na startu celý obsah skills. Pole určuje, co je přednačtené, ne co je dostupné: přes nástroj <code>Skill</code> agent najde i ostatní. Zakázat: odebrat <code>Skill</code> z <code>tools</code>. Skills s <code>disable-model-invocation: true</code> přednačíst nejde.</li><li><b><code>mcpServers</code></b>: inline server se spustí při startu agenta a po dokončení se vypne, řetězcový odkaz znovu použije spojení main session. Popisy nástrojů nezabírají kontext main session.</li><li><b><code>memory</code></b>: <code>user</code> — <code>~/.claude/agent-memory/&lt;agent&gt;/</code>, <code>project</code> — <code>.claude/agent-memory/&lt;agent&gt;/</code> (doporučená výchozí volba, putuje přes git), <code>local</code> — totéž, ale mimo git. Do promptu se přidá prvních 200 řádků nebo 25 kB <code>MEMORY.md</code>, Read/Write/Edit se zapnou samy.</li></ul>',
      when: ['reviewer s <code>memory: project</code> sbírá patterns projektu', 'těžký MCP (prohlížeč, GitHub) potřebuje jeden agent, ne celá relace'],
      cc: 'Paměť subagenta je součástí auto memory: když je auto memory vypnutá, pole <code>memory</code> nemá účinek. Politiky <code>--strict-mcp-config</code>, managed MCP a allow/deny platí i pro servery z frontmatteru.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code docs: Skills', url: 'https://code.claude.com/docs/en/skills' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'V settings.json je nastavené CLAUDE_CODE_SUBAGENT_MODEL=haiku kvůli úspoře. Agent security-reviewer má ve frontmatteru model: opus. Claude ho zavolá bez parametru model. Na jakém modelu běží?',
      options: [
        { t: 'opus', ok: true, why: 'Pole model v definici má přednost před env. Aby haiku dostali všichni, je potřeba CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1.' },
        { t: 'haiku: env vždycky vyhrává', ok: false, why: 'Tak to bylo v poznámkách z července. Teď je env až třetí, po parametru volání a poli model.' },
        { t: 'na modelu main session', ok: false, why: 'Model main session je poslední krok, dojde na něj, jen když není nastaveno nic výš.' },
        { t: 'haiku, protože subagenti na pozadí vždycky běží na levném modelu', ok: false, why: 'Pozadí ovlivňuje sadu nástrojů (filtr 2), ne model.' }
      ]
    },
    { type: 'section', id: 'run', title: 'Volání, kontext a fork' },
    {
      type: 'concept',
      id: 'invoke',
      title: 'Volání, foreground a pozadí',
      essence: 'Subagenta zavoláš podle description, jménem, přes @-mention, nebo z něj uděláš main session. S fork mode na něj Claude interaktivně nečeká: vše jde na pozadí.',
      body: '<p>Způsoby od nejměkčího po nejtvrdší: Claude sám deleguje podle <code>description</code>; ty agenta zmíníš v promptu, ale rozhoduje Claude; <code>@agent-&lt;name&gt;</code> zaručí spuštění právě jeho, ale ne obsah delegačního promptu; <code>--agent &lt;name&gt;</code> spustí celou relaci s jeho promptem, nástroji a modelem a jeho prompt úplně nahradí výchozí.</p><p>Na pozadí se main session neblokuje. Žádost o oprávnění vyskočí v main session se jménem agenta: schválit, nebo Esc, čímž odmítneš jedno volání, aniž bys agenta zabil. Výsledek přijde jako notifikace v některém z dalších turnů. S fork mode Claude v interaktivním režimu na subagenty vůbec nečeká, všichni jdou na pozadí.</p>',
      cc: 'Aby Claude zase čekal na výsledek, je potřeba vypnout fork mode: <code>CLAUDE_CODE_FORK_SUBAGENT=0</code>. <kbd>Ctrl+B</kbd> pošle úlohu na pozadí, <code>CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1</code> pozadí úplně vypne. Pro proaktivitu — „use proactively“ v <code>description</code>. Výchozí agent pro projekt: <code>"agent"</code> v <code>.claude/settings.json</code>.',
      status: 'stable',
      since: '2.1.302',
      delta: 'changed',
      deltaNote: 'Dřív Claude spouštěl subagenta ve foregroundu, když byl výsledek potřeba hned; s fork mode jdou v interaktivním režimu všichni subagenti na pozadí.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'context-resume',
      title: 'Kontext na startu a resume',
      essence: 'Subagent, který není fork, startuje s čistým oknem, historie main session se k němu nedostane. Resume v něm pokračuje s celou jeho vlastní historií.',
      body: '<p>Okno subagenta se skládá znovu, jeho velikost určuje model subagenta. Z dialogu main session ví jen to, co Claude napsal do task message. CLAUDE.md dostanou všichni kromě Explore a Plan; jejich reporty už main agent čte s plným CLAUDE.md, takže většina pravidel se k průzkumníkovi dostat nemusí. Omezení („nesahej na <code>vendor/</code>“) piš do delegačního promptu explicitně, na samostatný řádek: při převyprávění se ztrácejí jako první (<a href="#/ch/split/telephone">tichá pošta</a>).</p><p><b>Resume.</b> Každé volání vytvoří novou instanci. Aby pokračovala ta stará, Claude pošle <code>SendMessage</code> podle ID nebo jména a dokončený agent pokračuje na pozadí s celou historií: volání, výsledky, úvahy. Agent teams k tomu nejsou potřeba. Explore a Plan jsou jednorázoví. Agenta, kterého jsi zastavil sám (<code>x</code> v <code>/tasks</code>), <code>SendMessage</code> neprobudí.</p>',
      cc: 'Transkripty: <code>~/.claude/projects/{project}/{sessionId}/subagents/agent-{agentId}.jsonl</code>, compaction main session na ně nesahá, mažou se podle <code>cleanupPeriodDays</code>. V <code>/tasks</code> řádek „Earlier in this session“ otevře dokončeného agenta a napsat mu jde i po restartu. Pokračovat jde i v agentovi, který narazil na <code>maxTurns</code>.',
      status: 'stable',
      since: '2.1.319',
      delta: 'changed',
      deltaNote: 'V /tasks přibyl řádek „Earlier in this session“: dokončenému subagentovi jde napsat i po restartu.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'versus',
      title: 'Co se dostane do okna subagenta',
      left: { title: 'Dostane se', items: [
        'jeho systémový prompt a údaje o prostředí, ne celý prompt Claude Code',
        'task message — delegační prompt od Claude',
        'CLAUDE.md celé hierarchie a snímek git status (kromě Explore a Plan)',
        'skills z pole <code>skills</code>',
        'seznam s main agentem a pojmenovanými sousedy, pokud je v <code>tools</code> <code>SendMessage</code>'
      ] },
      right: { title: 'Nedostane se', items: [
        'historie dialogu main session',
        'output style',
        'auto memory main session',
        'velikost okna rodiče'
      ] }
    },
    {
      type: 'concept',
      id: 'fork',
      title: 'Fork vs. pojmenovaný subagent',
      essence: 'Fork dědí celý dialog, prompt, nástroje a model main session. Pojmenovaný subagent startuje od nuly a zná jen task prompt.',
      body: '<p>Pojmenovaný subagent dostane definici a delegační prompt. Fork dostane celou historii main session, stejný systémový prompt, stejné nástroje (bez obou filtrů) a stejný model. Zpátky oba vracejí jen závěrečný výsledek.</p><p>Prefix forku se shoduje s rodičovským, takže jeho první požadavek znovu použije prompt cache main session. Pro úkol, který potřebuje stejný kontext, je fork levnější než čerstvý subagent. Fork mode je teď ve výchozím stavu zapnutý a Claude sám rozhoduje, kdy forknout. Fork nevytváří další forky.</p>',
      when: [
        'pojmenovaný agent by potřeboval příliš mnoho vstupních informací',
        'vyzkoušet několik přístupů paralelně z jednoho bodu',
        'konzultant, který potřebuje celý obraz: druhý názor během práce'
      ],
      whenNot: [
        'potřebuješ úzkou sadu nástrojů nebo jiný model',
        'potřebuješ čerstvý pohled bez úvah main session: review, blackbox kontrola'
      ],
      cc: '<code>/subtask</code> spustí fork subagenta, <code>/fork</code> zkopíruje celou relaci do nové na pozadí (je vidět v agent view). Forku jde dát <code>isolation: worktree</code>. Zakázat forky: <code>Agent(fork)</code> v deny nebo <code>CLAUDE_CODE_FORK_SUBAGENT=0</code>.',
      others: 'V Cursoru, Copilotu ve VS Code a Gemini CLI startuje subagent s čistou historií; dokumentace Codexu možnost zdědit konverzaci také nenabízí. <a href="https://cognition.com/blog/multi-agents-working">Cognition</a> dává konzultantovi („smart friend“) fork celého kontextu a reviewerovi čistý kontext.',
      status: 'stable',
      since: '2.1.302',
      delta: 'changed',
      deltaNote: 'Fork mode je ve výchozím stavu zapnutý a Claude forkuje sám; /subtask spouští fork subagenta a /fork teď kopíruje relaci do nové na pozadí.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'table',
      title: 'Fork a pojmenovaný subagent',
      head: ['', 'Fork', 'Pojmenovaný subagent'],
      rows: [
        ['Kontext', 'celá historie main session', 'čerstvý + task prompt'],
        ['Prompt a nástroje', 'jako main session, bez filtrů', 'z definice, s filtry'],
        ['Model', 'jako main session', 'podle pořadí vyhodnocení'],
        ['Prompt cache', 'sdílená s main session', 'vlastní'],
        ['Zpátky', 'závěrečný výsledek', 'závěrečný výsledek']
      ]
    },
    {
      type: 'concept',
      id: 'nesting',
      title: 'Vnořování a limity',
      essence: 'Subagenti ve výchozím stavu spouštějí vlastní, až 3 úrovně pod main session. Limit na relaci už není: platí jen hloubka a 20 souběžných.',
      body: '<p>Proč: delegovaný úkol se sám rozpadne na podúkoly, třeba reviewer pošle verifikátora na každý nález. Výstup vnuků se k main session nedostane, nahoru přijde summary subagenta na nejvyšší úrovni. Každá úroveň výsledek zhušťuje pro svého volajícího.</p><p>Limity jsou dva. <b>Hloubka</b>: až 3 úrovně pod main session. <b>Souběžnost</b>: 20 subagentů; při překročení spawn selže s <code>Concurrent subagent limit reached</code> a pokynem neopakovat. Resume dokončeného agenta zabere slot bez kontroly, takže počítadlo může limit překročit. Limit 200 spawnů na relaci byl odstraněn.</p>',
      cc: 'Vypnout vnořování: <code>CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1</code>. Zakázat potomky jednomu agentovi: odebrat <code>Agent</code> z jeho <code>tools</code>. Souběžnost: <code>CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS</code>; s <code>ultracode</code> se limit 20 neuplatní. Panel pod vstupním polem ukazuje strom s počtem potomků <code>(+N)</code>.',
      cost: 'Main session vidí jen summary nejvyšší úrovně; podrobnosti vnuků zůstávají v jejich transkriptech.',
      others: 'Gemini CLI: subagenti nevolají jiné subagenty. Copilot ve VS Code: vnořování je ve výchozím stavu vypnuté, s <code>chat.subagents.allowInvocationsFromSubagents</code> jde až do 5 úrovní.',
      status: 'stable',
      since: '2.1.219',
      delta: 'changed',
      deltaNote: 'Vnořování je teď ve výchozím stavu zapnuté, až do 3 úrovní; limit 200 subagentů na relaci (CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION) byl odstraněn.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'numbers',
      title: 'Čísla',
      items: [
        { value: '3', label: 'úrovně vnoření pod main session ve výchozím stavu', source: 'https://code.claude.com/docs/en/sub-agents' },
        { value: '20', label: 'subagentů současně; s ultracode limit neplatí', source: 'https://code.claude.com/docs/en/sub-agents' },
        { value: '5 min', label: 'žije prompt cache subagenta ve výchozím stavu; dá se prodloužit na hodinu', source: 'https://code.claude.com/docs/en/sub-agents' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Report subagenta je nedůvěryhodný text',
      html: '<p>Subagent četl soubory, stránky a výstupy příkazů, které jsi neviděl. Než report přečte Claude, projde skenem: text pod <code>&lt;system-reminder&gt;</code> nebo řádky <code>Human:</code> a <code>Assistant:</code> se escapují zpětným lomítkem, a pokud report napodobuje systémový tag nebo zmiňuje <code>bypassPermissions</code>, na začátek se vloží značka. Skener nic nemaže a neposuzuje, jestli je text škodlivý. Chrání oprávnění a sandbox: volání, ke kterému report navede, stejně projde kontrolami. Anthropic tomuto riziku říká multi-agent trust escalation: výstupu subagenta se věří víc než surovému výstupu nástroje.</p>'
    },
    {
      type: 'concept',
      id: 'patterns',
      title: 'Patterns a volba mechanismu',
      essence: 'Tři patterns z praxe: izolovat hlučné, prozkoumat paralelně, zřetězit. Ale nejdřív ověř, jestli to nezvládne jeden agent se skills.',
      body: '<ul><li><b>Izolace šumu</b>: testy, stahování dokumentace, rozbor logů — upovídaný výstup zůstane u subagenta.</li><li><b>Paralelní průzkum</b>: několik subagentů na nezávislé oblasti, Claude syntetizuje.</li><li><b>Řetězení</b>: subagent A najde problémy, B je opraví.</li></ul><p>Volba: časté iterace a sdílený kontext — main session; samostatná práce, jejíž výstup není potřeba, — subagent; znovupoužitelný prompt v kontextu main session — skill; rychlá otázka k tomu, co už je v dialogu, — <code>/btw</code>; workeři spolu potřebují mluvit — agent teams; desítky agentů podle opakovatelného plánu — dynamic workflow.</p>',
      when: [
        'kvalita měřitelně klesá kvůli nafouknutému kontextu',
        'potřebuješ paralelní úlohy s čerstvými jednorázovými kontexty',
        'agent se plete v nástrojích nebo si instrukce v promptu odporují'
      ],
      whenNot: [
        'dělení „podle organizační struktury“: plánovač, implementátor, tester',
        'feature a její testy jsou jeden kontext, dělá je jeden agent'
      ],
      cc: 'Postupy z dokumentace: jeden subagent — jeden úkol; podrobný <code>description</code>; minimum oprávnění; projektové definice v gitu.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Anthropic v roce 2026 radí nejdřív jednu smyčku se skills a tool search, subagenty jen ze tří důvodů; pro desítky agentů přibyly dynamic workflows.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'When to fold subagents into your main agent loop', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Hodinu jsi s main session probíral architekturu modulu a zamítl dvě varianty. Teď chceš paralelně vyzkoušet tři implementace a každá potřebuje všechno, na čem jste se dohodli. Co spustíš?',
      options: [
        { t: 'Tři forky, každému isolation: worktree', ok: true, why: 'Fork dědí celou historii main session a znovu používá její prompt cache, takže se vstupní informace neztratí a vyjdou levněji. Worktree rozdělí úpravy mezi kopie repozitáře.' },
        { t: 'Tři general-purpose subagenty s podrobným delegačním promptem', ok: false, why: 'Pojmenovaný subagent zná jen task prompt. Převyprávění hodinové diskuse ztrácí detaily a nevyužije cache main session.' },
        { t: 'Agent team ze tří teammates', ok: false, why: 'Ani teammate nedostane historii leada, jen spawn prompt a projektový kontext. A je to nejdražší varianta.' },
        { t: '/btw třikrát za sebou', ok: false, why: '/btw vidí kontext, ale běží bez nástrojů a jeho odpověď se nedostane do historie. Implementaci tak neuděláš.' }
      ]
    }
  ]
});
