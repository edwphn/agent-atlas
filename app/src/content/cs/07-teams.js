ATLAS.addChapter({
  lang: 'cs',
  id: 'teams',
  num: 7,
  part: 'cc',
  title: 'Agent teams',
  subtitle: 'Lead, společný task list a přímé zprávy mezi relacemi',
  lead: 'Agent team je několik plnohodnotných relací Claude Code: lead rozděluje práci, teammates si berou úkoly ze společného seznamu a píšou si navzájem přímo. Kapitola o tom, jak funguje tým a jeho gates, kolik stojí a kdy je lepší než subagenti. Funkce je pořád experimental.',
  checked: '2026-11-26',
  related: ['subagents', 'split', 'workflows'],
  blocks: [
    { type: 'section', id: 'structure', title: 'Jak team funguje' },
    {
      type: 'concept',
      id: 'enable',
      title: 'Zapnutí a status',
      essence: 'Experimental, ve výchozím stavu vypnuté, zapíná se env flagem. S flagem startuje subagent, kterému Claude dal jméno, jako teammate.',
      body: '<p>Bez <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1</code> se tým nevytvoří, adresáře týmu se nezapisují a Claude teammates nenabízí. S flagem tým vznikne takto: o teammates výslovně požádáš, nebo je Claude navrhne sám a čeká na potvrzení. Je ale i třetí cesta: subagent, kterému Claude dal jméno, startuje jako teammate. Tým se proto může objevit i bez tvé žádosti.</p><p>Samostatný krok nastavení neexistuje: teammate se spawnuje hned a všechno se uklidí při ukončení relace. Nástroje <code>TeamCreate</code> a <code>TeamDelete</code> už nejsou. V <code>-p</code> a Agent SDK se teammates nevytvářejí.</p>',
      cc: 'V settings.json: <code>{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }</code>. Parametr <code>team_name</code> nástroje <code>Agent</code> se přijme, ale ignoruje.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'Flag i status experimental zůstávají. Nové: subagent, kterému Claude dal jméno, startuje jako teammate, takže tým může vzniknout bez žádosti; v -p a SDK se teammates nevytvářejí.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    { type: 'lab', id: 'topologies' },
    {
      type: 'concept',
      id: 'architecture',
      title: 'Architektura: lead, teammates, task list, mailbox',
      essence: 'Lead je main session, teammates jsou samostatné instance Claude Code. Společný task list a mailbox na disku propojují všechny se všemi.',
      body: '<p><b>Lead</b> je tvoje relace: spawnuje teammates, rozděluje práci, syntetizuje výsledek. Vyměnit ho nejde. <b>Teammate</b> je samostatná instance Claude Code s vlastním context window. Plán drží lead, turn za turnem, ale samotná práce leží ve společném <b>task listu</b>, který vidí všichni.</p><p><b>Mailbox</b> je doručená pošta každého agenta. Zprávy se doručují samy, není potřeba se dotazovat. Adresuje se jménem, rozeslání všem znamená jednu zprávu pro každého. Teammate, který skončil, sám upozorní leada, při chybě API i s textem chyby. Mluvíš s leadem, ale můžeš otevřít libovolného teammate a napsat mu přímo. Jména dává lead při spawnu, takže předvídatelná jména zadej v instrukcích.</p>',
      cc: 'Stav: <code>~/.claude/teams/{team}/config.json</code> (runtime, ručně neupravovat, maže se spolu s relací), <code>~/.claude/teams/{team}/inboxes/{agent}.json</code>, <code>~/.claude/tasks/{team}/</code> (přežije relaci). Jméno týmu je <code>session-</code> plus prvních 8 znaků session ID. Teammates čtou pole <code>members</code> v configu, aby o sobě navzájem věděli.',
      others: 'Antigravity <code>/swarm</code> (preview): místo soukromého mailboxu jedna veřejná board se zmínkami <code>@name</code>, <code>@group</code>, <code>@all</code>. Workers si nepíšou soukromě, takže celá konverzace týmu leží na jednom místě, v pořadí; idle členové spí bez tokenů a <code>@monitor</code> se ozve, jen když zmlknou všichni. Cline <code>/team</code> (CLI a SDK): koordinátor, task board, mailbox a mission log, tým patří k relaci a vrací se spolu s ní.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' },
        { title: 'Cline docs: Agent teams', url: 'https://docs.cline.bot/cli/agent-teams' }
      ]
    },
    {
      type: 'concept',
      id: 'tasks',
      title: 'Úkoly: claim a závislosti',
      essence: 'Úkol jde pending → in_progress → completed. Teammate si volný úkol zabere pod file lockem, závislé se odblokují samy.',
      body: '<p>Úkol s nesplněnými závislostmi zůstává v pending a zabrat ho nejde. Když se blokující úkol uzavře, závislé se automaticky odblokují. Rozdělovat jde dvěma způsoby: lead přiřazuje výslovně, nebo si teammate po svém úkolu sám zabere další volný a neblokovaný. Zabrání chrání zámek souboru, takže dva stejný úkol nevezmou.</p><p>Task list je sdílený stav, ne korespondence: postup vidí všichni bez zpráv. Taková koordinace škáluje líp než zprávy. V experimentu Anthropic se 1 000 agentů koordinovalo jen přes sdílenou databázi Postgres a git.</p>',
      cc: 'Teammates mají vždy <code>TaskCreate</code>, <code>TaskGet</code>, <code>TaskList</code>, <code>TaskUpdate</code>, i když je <code>tools</code> neuvádí. V režimu in-process <kbd>Ctrl+T</kbd> ukáže seznam úkolů.',
      cost: 'Teammates někdy úkol neoznačí jako hotový a závislé visí. Kontroluj status a popoháněj.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Safely scaling multi-agent teams with Claude Fable 5.2', url: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }
      ]
    },
    {
      type: 'concept',
      id: 'gates',
      title: 'Gates: plan approval a hooky',
      essence: 'Plan approval je úsudek leada před implementací. Hooky TaskCreated, TaskCompleted a TeammateIdle s exit code 2 jsou gate, který drží kód.',
      body: '<p><b>Plan approval.</b> Požádej „spawn a teammate … require plan approval“. Teammate pracuje v read-only plan mode a posílá leadovi plán. Lead ho zamítne s feedbackem — teammate plán upraví a zůstává v plan mode. Schválí — teammate opustí plan mode a implementuje. Lead rozhoduje sám, bez dotazu na tebe, takže kritéria piš do svého promptu: „schvaluj jen plány s testy“, „zamítej plány, které mění schéma DB“.</p><p><b>Hooky</b> se spouštějí na události týmu. Exit code 2 zablokuje akci a pošle feedback. Jen tak kritérium hotovosti zaručuje kód, a ne úsudek modelu.</p>',
      cc: 'Typický gate: <code>TaskCompleted</code> spustí <code>pytest</code>, <code>ruff</code> a <code>mypy</code> a při červené skončí s kódem 2.',
      others: 'Antigravity <code>/teamwork</code> (projekty na hodiny až dny): každý milestone prochází nezávislými gates. Critic reviewuje kód, Challenger pouští adversariální testy a okrajové případy, Auditor porovnává výsledky testů se skutečným výstupem příkazů, aby testy nebyly zamockované nebo přeskočené. Mezi milestones přechází práce na čerstvého nástupce, aby se kontext nezhoršoval, a před startem proběhne rozhovor podle principu „specify what, not how“.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Antigravity docs: Teamwork', url: 'https://antigravity.google/docs/teamwork/' }
      ]
    },
    {
      type: 'table',
      title: 'Hooky týmu',
      head: ['Hook', 'Kdy se spustí', 'Co udělá exit code 2'],
      rows: [
        ['<code>TaskCreated</code>', 'vytváří se úkol', 'zruší vytvoření, pošle feedback'],
        ['<code>TaskCompleted</code>', 'úkol se označuje jako hotový', 'zruší uzavření, pošle feedback'],
        ['<code>TeammateIdle</code>', 'teammate se chystá přejít do idle', 'pošle feedback, teammate pracuje dál']
      ]
    },
    { type: 'lab', id: 'teamflow' },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Teammates zavírají úkoly jako completed, i když je pytest červený. Věta pro leada „nepřijímej práci bez zelených testů“ nepomohla. Jak zaručit, že s červenými testy úkol zavřít nejde?',
      options: [
        { t: 'Hook TaskCompleted: skript spustí pytest a při červené skončí s kódem 2', ok: true, why: 'Exit code 2 zruší uzavření a pošle teammate feedback. Rozhoduje kód, ne úsudek modelu.' },
        { t: 'Hook TeammateIdle s exit code 2', ok: false, why: 'Drží teammate v práci, když se chystá do idle, ale nebrání tomu označit úkol jako hotový.' },
        { t: 'Plan approval s kritériem „jen plány s testy“', ok: false, why: 'To je úsudek leada a uplatní se před implementací: plán s testy nezaručí, že testy pak budou zelené.' },
        { t: '/goal u leada: „všechny testy zelené“', ok: false, why: '/goal kontroluje evaluator model podle transkriptu leada. To není deterministický gate na uzavření každého úkolu.' }
      ]
    },
    { type: 'section', id: 'setup', title: 'Nastavení' },
    {
      type: 'concept',
      id: 'roles',
      title: 'Definice subagenta jako role teammate',
      essence: 'Jedna definice z .claude/agents/ funguje jako subagent i jako teammate. Co se z ní použije, závisí na režimu zobrazení.',
      body: '<p>Požádej „Spawn a teammate using the security-reviewer agent type“ a definice z libovolného scope se stane rolí teammate. Běžné volání téže definice dá subagenta. Role je popsaná jednou.</p><p>Co se použije, závisí na režimu. U split-pane teammate tělo definice <b>nahradí</b> systémový prompt a <code>mcpServers</code> se použije. U in-process se tělo <b>připíše</b> k promptu teammate a použijí se <code>effort</code>, <code>autoCompactWindow</code> a <code>disallowedTools</code>. Allowlist <code>tools</code> a <code>model</code> platí, ale <code>skills</code> se nepoužije v žádném režimu. <code>SendMessage</code> a nástroje pro úkoly jsou dostupné vždy.</p>',
      cc: 'V <code>members</code> config souboru je typ u teammate uvedený, jen pokud vznikl z definice; lead má typ vždy <code>team-lead</code>.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'Dřív se tělo vždy připisovalo a skills ani mcpServers se nepoužívaly. Teď u split-pane teammate tělo nahrazuje prompt a mcpServers se použije; skills pořád ne.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    {
      type: 'concept',
      id: 'models-display',
      title: 'Modely a režimy zobrazení',
      essence: 'Model teammate: spawn prompt → model z definice → env → model leada. Fixuje se při spawnu. Panely: in-process nebo split-pane.',
      body: '<p>Pořadí výběru modelu: model uvedený ve spawn promptu („Use Sonnet for each teammate“) → <code>model</code> z definice → <code>CLAUDE_CODE_SUBAGENT_MODEL</code> → aktuální model leada. Effort se dědí od leada. Model a fast mode se fixují při spawnu: <code>/model</code> a <code>/fast</code> pak mění jen leada, kdežto <code>/effort</code> platí pro další turny toho teammate, kterého právě sleduješ.</p><p>Zobrazení určuje <code>teammateMode</code>. Výchozí je <code>in-process</code>: všichni teammates uvnitř hlavního terminálu, funguje všude. Pro split-pane je potřeba tmux nebo iTerm2.</p>',
      cc: '<code>teammateMode</code> v <code>~/.claude/settings.json</code> nebo přepínač <code>--teammate-mode</code>. Split-pane nefunguje ve vestavěném terminálu VS Code, ve Windows Terminal a v Ghostty.',
      status: 'experimental',
      since: '2.1.234',
      delta: 'changed',
      deltaNote: 'Nastavení teammateDefaultModel (Default teammate model v /config) bylo odstraněno; model se vybírá v pořadí spawn prompt → definice → env → model leada.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'table',
      title: 'Režimy teammateMode',
      head: ['Režim', 'Co dělá'],
      rows: [
        ['<code>in-process</code>', 'výchozí, všichni v hlavním terminálu. Šipky — vybrat, <kbd>Enter</kbd> — otevřít transkript a napsat, <kbd>Esc</kbd> — přerušit turn, <kbd>x</kbd> — zastavit'],
        ['<code>auto</code>', 'split-pane, pokud už jsi v tmux nebo v iTerm2 s <code>it2</code>, jinak in-process'],
        ['<code>tmux</code>', 'vynucený split-pane'],
        ['<code>iterm2</code>', 'nativní panely iTerm2, je potřeba <code>it2</code> CLI']
      ]
    },
    {
      type: 'concept',
      id: 'permissions-context',
      title: 'Oprávnění a kontext',
      essence: 'Teammates startují s oprávněními leada a jejich žádosti vyskakují u leada. Projektový kontext si načtou sami, historii konverzace leada ne.',
      body: '<p><b>Oprávnění.</b> Teammate startuje v režimu leada: když lead běží s <code>--dangerously-skip-permissions</code>, poběží tak všichni. Vlastní režim při spawnu nastavit nejde, jen ho později změnit. Pokud je lead v <code>dontAsk</code>, teammate startuje v Manual; in-process teammate se řídí aktuálními allow/deny leada. Žádosti o oprávnění vyskakují v relaci leada. Zpráva od jiného agenta je označená jako zpráva od relace Claude, ne od tebe: teammate neschválí oprávnění za tebe a nepředá zakázanou akci sousedovi.</p><p><b>Kontext.</b> Při spawnu si teammate načte CLAUDE.md, MCP servery a skills jako běžná relace, plus spawn prompt leada. Historii konverzace leada nevidí: všechno potřebné dej do spawn promptu nebo do CLAUDE.md. <a href="#/lab/context/teams">Jak to vypadá v oknech kontextu</a>.</p>',
      cc: 'Časté operace schval předem, ještě před spawnem, jinak se utopíš v potvrzeních. <kbd>Shift+Tab</kbd> přepíná režim oprávnění, i u teammate, když sleduješ jeho relaci. <code>permissions.denyInsteadOfPrompting</code> volání místo dotazu zamítne a turn pokračuje.',
      status: 'experimental',
      since: '2.1.317',
      delta: 'changed',
      deltaNote: 'Upřesněno: když je lead v dontAsk, teammate startuje v Manual a in-process teammate se řídí live allow/deny leada.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'sizing',
      title: 'Velikost a rozdělení',
      essence: '3–5 teammates a 5–6 úkolů na každého. Úkol je soběstačná jednotka s jasným výsledkem, soubory se dělí podle vlastníka.',
      body: '<ul><li><b>3–5 teammates</b> pro většinu úkolů. Tokeny rostou lineárně, režie na koordinaci rychleji. Tři soustředění často předběhnou pět roztěkaných.</li><li><b>5–6 úkolů na účastníka</b>: všichni mají co dělat a lead má co přerozdělit, když se někdo zasekne. 15 nezávislých úkolů — tři účastníci.</li><li><b>Velikost úkolu</b>: funkce, review. Příliš malý — koordinace stojí víc, než přinese; příliš velký — dlouho bez check-inu.</li><li><b>Soubory podle vlastníka</b>: dva v jednom souboru — přepsání. Teams se ve worktrees neizolují, dělit se musí ručně.</li><li>Začni s review a průzkumem bez zápisu kódu, sleduj a průběžně přesměrovávej.</li></ul>',
      others: 'Antigravity <code>/swarm</code>: koordinátor obvykle přidá jednoho <code>@verifier</code> na každé 2–4 workers. Čte diffy, pouští testy a vrací problémy tomu workerovi, který kód psal. Dokumentace Claude Code žádný takový poměr neuvádí.',
      cost: 'V dokumentaci: tým spotřebuje zhruba 7x tokenů oproti běžné relaci, když jsou teammates v plan mode. Blog Anthropic: multi-agent systémy obvykle spotřebují 3–10x oproti jednomu agentovi.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Číslo „3–7x“ z taháku se nepotvrdilo: dokumentace uvádí zhruba 7x při teammates v plan mode, blog Anthropic 3–10x pro multi-agent obecně.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' }
      ]
    },
    {
      type: 'numbers',
      title: 'Čísla',
      items: [
        { value: '3–5', label: 'teammates stačí pro většinu úkolů', source: 'https://code.claude.com/docs/en/agent-teams' },
        { value: '5–6', label: 'úkolů na účastníka zaměstná všechny', source: 'https://code.claude.com/docs/en/agent-teams' },
        { value: '≈7x', label: 'tokenů oproti běžné relaci, když jsou teammates v plan mode', source: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'code',
      lang: 'text',
      title: 'Dvě šablony promptu z dokumentace',
      code: 'Spawn three teammates to review PR #142:\n- One focused on security implications\n- One checking performance impact\n- One validating test coverage\nHave them each review and report findings.\n\nUsers report the app exits after one message instead of staying connected.\nSpawn 5 agent teammates to investigate different hypotheses. Have them talk to\neach other to try to disprove each other\'s theories, like a scientific debate.\nUpdate the findings doc with whatever consensus emerges.'
    },
    {
      type: 'concept',
      id: 'limits',
      title: 'Omezení experimental funkce',
      essence: 'Jeden tým na relaci, lead je pevný, vnořené týmy nejsou, /resume nevrací in-process teammates.',
      body: '<ul><li><code>/resume</code> a <code>/rewind</code> neobnoví in-process teammates.</li><li>Status úkolů se opožďuje: teammate úkol neoznačil a závislé stojí.</li><li>Ukončení je pomalé: teammate dokončuje aktuální požadavek nebo volání.</li><li>Jeden tým na relaci, bez pojmenovaných týmů a sdílení mezi relacemi.</li><li>Teammate nevytváří vlastní teammates. Leada nejde vyměnit ani předat.</li><li>In-process teammate nemá subagenty na pozadí, jeho subagenti jdou ve foregroundu: práce na pozadí by proces leada nepřežila.</li></ul>',
      cc: 'Claude spustil subagenty místo týmu — požádej znovu a výslovně chtěj agent team: samotný panel agentů to nepotvrzuje. Idle řádky teammates se jen skryjí, nezastaví se. Osiřelé tmux relace: <code>tmux ls</code>, pak <code>tmux kill-session -t &lt;name&gt;</code>.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    { type: 'section', id: 'when', title: 'Kdy a s čím kombinovat' },
    {
      type: 'concept',
      id: 'delegate-mode',
      title: 'Delegate mode',
      essence: 'V taháku: Shift+Tab po sestavení týmu a lead jen koordinuje. V aktuální dokumentaci takový režim není.',
      body: '<p>Problém, který řešil, zůstal: lead může začít pracovat sám místo delegování nebo skončit dřív, než teammates dodělají. Řeší se to slovy: řekni leadovi, ať na teammates počká a jen koordinuje. <kbd>Shift+Tab</kbd> teď prostě přepíná režim oprávnění, i u teammate, když sleduješ jeho relaci.</p>',
      others: 'V Antigravity <code>/swarm</code> je to výchozí chování: koordinátor rozdělí úkol, přidá workers a reportuje tobě, ale technickou práci sám nedělá. Stejně funguje root planner v Cursoru: drží celý scope a rozdává úkoly, ale kód nepíše.',
      status: 'removed',
      delta: 'stale',
      deltaNote: 'Delegate mode (Shift+Tab) v aktuální dokumentaci není; aby lead nepracoval sám, musíš mu to říct slovy.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' },
        { title: 'Cursor: Towards self-driving codebases', url: 'https://cursor.com/blog/self-driving-codebases' }
      ]
    },
    {
      type: 'concept',
      id: 'hybrid',
      title: 'Hybrid: tým nahoře, subagenti dole',
      essence: 'Teammate může volat vlastní subagenty, ale ne vlastní teammates. Role se rozdělují podle hranic kontextu, ne podle typu práce.',
      body: '<p>Dvouúrovňové schéma: ty → lead → teammates, každý se svou částí (backend, security) → každý teammate má vlastní subagenty pro průzkum a skeny. Teammates se přou mezi sebou a hlučná práce zůstává v oknech jejich subagentů. Nejde: vnořené týmy, výměna leada, druhý tým v relaci. U in-process teammate jdou subagenti jen ve foregroundu.</p><p>Rozložení rolí: feature a její testy dělá jeden agent, protože jde o jeden kontext implementace. Zvlášť se vyčleňuje to, co kontext implementace nepotřebuje: blackbox verifikace, review, nezávislé větve průzkumu. Spor dvou security agentů a konkurenční hypotézy jsou práce pro teammates.</p>',
      others: 'Cursor v dlouhých autonomních bězích (01–02.2026): plochý tým rovnocenných agentů, který se koordinoval přes sdílený soubor, selhal, protože bez hierarchie se agenti začali vyhýbat riziku. Fungovala hierarchie: planners prozkoumávají kód a vytvářejí úkoly, pro jednotlivé oblasti spouštějí subplanners a workers dotáhnou svůj úkol do konce a s nikým nekomunikují.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Rozložení rolí z taháku (test-writer jako samostatný agent) odporuje dělení podle hranic kontextu: testy píše tentýž agent jako feature.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'Cursor: Scaling long-running autonomous coding', url: 'https://cursor.com/blog/scaling-agents' }
      ]
    },
    {
      type: 'table',
      title: 'Rozložení rolí podle hranic kontextu',
      head: ['Role', 'Mechanismus', 'Proč'],
      rows: [
        ['feature spolu s jejími testy', 'jeden agent: main nebo teammate — vlastník dané části', 'jeden kontext implementace'],
        ['review diffu', 'subagent, read-only', 'je potřeba verdikt a čerstvý pohled'],
        ['blackbox verifikace', 'subagent bez historie implementace', 'není nakažený úvahami autora'],
        ['nezávislé větve průzkumu', 'paralelní subagenti', 'čerstvé jednorázové kontexty'],
        ['spor dvou security agentů', 'teammates', 'je potřeba adversariální výměna'],
        ['konkurenční hypotézy k bugu', 'teammates, 3–5', 'proti anchoringu na první teorii'],
        ['orchestrator', 'main nebo lead', 'syntéza výsledku']
      ]
    },
    {
      type: 'versus',
      title: 'Subagents nebo agent team',
      left: { title: 'Subagents', items: [
        'hlásí se jen tomu, kdo je zavolal',
        'celou práci řídí main',
        'výsledek se shrne do kontextu main',
        'levnější',
        'stable'
      ] },
      right: { title: 'Agent team', items: [
        'píšou si navzájem přímo podle jména',
        'společný task list, úkoly si berou sami',
        'každý je samostatná plnohodnotná relace',
        'zhruba 7x tokenů, když jsou teammates v plan mode',
        'experimental, za flagem'
      ] }
    },
    {
      type: 'concept',
      id: 'when-team',
      title: 'Kdy se tým vyplatí',
      essence: 'Tým je potřeba, když se workeři musí přít a vyměňovat si zjištění a jejich části jsou souborově nezávislé. Jinak subagenti nebo jeden agent.',
      body: '<p>Otázky popořadě. Vyžaduje úkol opravdu paralelismus? Ne — jedna relace plus skills pro sebekontrolu. Potřebují workeři komunikovat mezi sebou? Ne, záleží jen na výsledku — subagenti. Ano, ale upravují stejné soubory nebo je mezi částmi hodně závislostí — stejně subagenti. Části jsou nezávislé — agent team.</p><p>Při ladění je spor samotným mechanismem. Sekvenční průzkum trpí anchoringem na první teorii. Když se několik nezávislých teammates snaží vyvrátit jeden druhého, teorie, která přežije, je nejspíš skutečnou kořenovou příčinou.</p>',
      when: [
        'review a průzkum, kde účastníci zpochybňují závěry ostatních',
        'ladění pomocí konkurenčních hypotéz',
        'nové moduly, kde má každý svou část souborů',
        'frontend a backend, jeden vlastník na vrstvu'
      ],
      whenNot: [
        'sekvenční úkoly',
        'úpravy jednoho souboru',
        'hodně závislostí mezi částmi',
        'rutina'
      ],
      cc: 'Deterministickou logiku opakování tahák posílal do Agent SDK. Teď ji pokrývají dynamic workflows: tam plán drží skript.',
      others: '<a href="https://cognition.com/blog/multi-agents-working">Cognition</a> (04.2026): funguje úzká třída schémat, kde je jeden zapisovatel a ostatní agenti přidávají inteligenci, ne akce; pro parallel-writer swarms původní závěr „Don’t Build Multi-Agents“ platí dál. <a href="https://www.thoughtworks.com/radar/techniques/coding-agent-swarms">Thoughtworks Radar</a> v 04.2026 zařadil coding agent swarms do Caution: drahé a nevyzrálé. Proč se od swarms ustoupilo (včetně Gas Town) — <a href="#/ch/outdated/swarms">v kapitole 16</a>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Pro deterministickou logiku opakování jsou teď dynamic workflows, nejen Agent SDK; ve výchozím stavu Anthropic radí začít s jedním agentem.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'When to fold subagents into your main agent loop', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' }
      ]
    },
    {
      type: 'steps',
      title: 'Co nastavit před zapnutím týmů',
      items: [
        { title: 'Role v .claude/agents/', html: 'Projektové definice v gitu, revieweři read-only. Tytéž definice se pak stanou rolemi teammates.' },
        { title: 'Hook tam, kde je tools příliš hrubé', html: '<code>PreToolUse</code> na Bash, pokud je přístup potřeba, ale ne ke všem příkazům.' },
        { title: 'TaskCompleted na červené testy', html: 'Exit code 2, dokud testy nejsou zelené.' },
        { title: 'Flag a první tým', html: 'Zapni <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS</code> a začni s review PR třemi teammates s různými úhly pohledu.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Potřebuješ feature: nový endpoint ve FastAPI, migraci a testy k nim, všechno v jednom modulu. Kolega navrhuje tým: backend-teammate, test-writer-teammate a reviewer-teammate. Co je lepší?',
      options: [
        { t: 'Jeden agent udělá endpoint, migraci i testy, diff zkontroluje read-only subagent s čerstvým kontextem', ok: true, why: 'Feature a její testy jsou jeden kontext implementace. Review tento kontext nepotřebuje, proto právě to stojí za to vyčlenit. Tým se tu nevyplatí.' },
        { t: 'Tým, jak navrhl kolega', ok: false, why: 'Sdílené soubory a sekvenční závislosti jsou přesně případ, kdy se tým nevyplatí. Navíc násobná spotřeba tokenů a „tichá pošta“ mezi rolemi.' },
        { t: 'Subagenti podle rolí: implementer, test-writer, reviewer', ok: false, why: 'To je dělení podle typu práce. Test-writer nevidí kontext implementace a koordinace sežere víc než samotná práce.' },
        { t: 'Tým z 5 teammates, ať se přou o design', ok: false, why: 'Spor se vyplatí u konkurenčních hypotéz. Tady je úkol jasný a sekvenční.' }
      ]
    },
  ]
});
