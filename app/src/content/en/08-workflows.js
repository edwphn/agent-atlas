ATLAS.addChapter({
  lang: 'en',
  id: 'workflows',
  num: 8,
  part: 'cc',
  title: 'Dynamic workflows and other mechanisms',
  subtitle: 'Five ways to parallelize work and who holds the plan in each',
  lead: 'Since July, Claude Code has come to offer five mechanisms for parallel work. The main new one is dynamic workflows: a JS script holds the plan, not Claude. This chapter breaks down how the mechanisms differ: who coordinates, where intermediate results live, and who talks to whom. Plus: which workflow patterns Anthropic has described, and how other vendors do orchestration in code.',
  checked: '2026-11-26',
  related: ['subagents', 'teams', 'loops', 'landscape'],
  blocks: [
    { type: 'section', id: 'dynamic', title: 'Five mechanisms and dynamic workflows' },
    {
      type: 'concept',
      id: 'five-ways',
      title: 'Five ways to work in parallel',
      essence: 'Subagents, agent view, agent teams, dynamic workflows, and Projects differ first of all in who holds the plan.',
      body: '<p>The Claude Code docs now single out five mechanisms. The key question is who coordinates the work:</p><ul><li><b>subagents</b>—Claude, turn by turn, inside the session;</li><li><b>agent view</b>—you hand out tasks to background sessions yourself;</li><li><b>agent teams</b>—a lead plus a shared task list;</li><li><b>dynamic workflows</b>—a script;</li><li><b>Projects</b>—Claude launches parallel threads within a single conversation.</li></ul><p>Around them are three helpers: <b>worktrees</b> isolate files, <b>cross-session messaging</b> connects independent sessions, and <b><code>/batch</code></b> cuts one large edit across 5–30 subagents, each in its own worktree.</p>',
      when: ['before parallelizing: first decide who holds the plan', 'one large mechanical edit across many files—<code>/batch</code>'],
      cc: '<code>/batch</code> is a built-in skill. Worktree: <code>isolation: worktree</code> on a subagent; agent view background sessions move into their own worktree automatically.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'The notes had three levels (subagents → teams → SDK); now the docs name five mechanisms, with worktrees, cross-session messaging, and /batch as helpers around them.',
      sources: [{ title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }]
    },
    {
      type: 'table',
      title: 'Five mechanisms',
      head: ['Mechanism', 'Who holds the plan', 'Where the workers run', 'Status'],
      rows: [
        ['Subagents', 'Claude, turn by turn', 'inside the session', 'stable'],
        ['Agent view (<code>claude agents</code>)', 'you: hand out tasks to background sessions and review them', 'locally, background sessions', 'research preview'],
        ['Agent teams', 'the lead, turn by turn, plus a shared task list', 'locally, separate sessions', 'experimental, behind a flag'],
        ['Dynamic workflows', '<b>a script</b>', 'locally, in the background', 'all paid plans; on Pro, enabled in <code>/config</code>'],
        ['Projects', 'Claude launches parallel threads within a single conversation', 'the cloud or your computer via Remote Control', 'public beta: Pro, Max, Ultra']
      ]
    },
    {
      type: 'steps',
      title: 'Choosing a mechanism: three questions from the docs',
      items: [
        { title: 'Who coordinates?', html: 'Claude inside the conversation—subagents or Projects. You yourself—agent view. A lead—agent teams. A script—dynamic workflows.' },
        { title: 'Do the workers need to communicate?', html: 'Subagents report only to their caller. Teammates message each other. Your independent sessions communicate through cross-session messaging.' },
        { title: 'Do the workers touch the same files?', html: 'If so, you need worktrees. Agent teams are not isolated in worktrees: files have to be split between teammates by hand.' }
      ]
    },
    { type: 'lab', id: 'compare' },
    {
      type: 'concept',
      id: 'dynamic-workflows',
      title: 'Dynamic workflows: the script holds the plan',
      essence: 'Claude writes a JS script for the task, the runtime executes it in the background, and only the final result returns to Claude\'s context.',
      body: '<p>A workflow is a JS script that orchestrates many subagents. Claude writes it for the task, the runtime executes it in the background, and the session stays free.</p><p>The main difference is <b>who holds the plan</b>. With subagents, Claude decides the next step, and intermediate results settle in its context. In a workflow, the order of steps is hard-coded, and intermediate results live in the script\'s variables. So a run can handle dozens or hundreds of agents without bloating Claude\'s context, and what becomes repeatable is the orchestration itself, not just the worker definition.</p><p>If a run is interrupted, it resumes in the same session.</p>',
      when: ['many similar subtasks: auditing every route, migrating hundreds of files', 'you need a strict order of phases: find → re-check → fix', 'you want to repeat the orchestration as a command'],
      whenNot: ['you will need to ask the user something mid-run: a workflow can\'t do that', 'the workers need a live debate with each other—that\'s agent teams'],
      cc: 'To launch: ask to “use a workflow,” put <code>ultracode</code> in the prompt, or turn on <code>/effort ultracode</code>. Available on all paid plans; on Pro, enabled in <code>/config</code>.',
      cost: 'A single run can spin up hundreds of agents: token spend grows with the fan-out.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'The notes had a single line (“can spin up hundreds of agents”); now it is a separate level where a JS script holds the plan, not Claude.',
      sources: [
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    {
      type: 'table',
      title: 'Who decides what comes next',
      head: ['Question', 'Subagents', 'Skills', 'Agent teams', 'Workflows'],
      rows: [
        ['Who decides what comes next', 'Claude, as it goes', 'Claude, per the prompt', 'the lead, as it goes', '<b>the script</b>'],
        ['Where intermediate results live', 'Claude\'s context', 'Claude\'s context', 'shared task list', 'script variables'],
        ['What is repeatable', 'the worker definition', 'the instructions', 'the team definition', 'the orchestration itself'],
        ['Scale', 'a few tasks per turn', 'same as subagents', 'a handful of long-lived ones', 'dozens to hundreds of agents per run'],
        ['Interruption', 'the turn restarts', 'the turn restarts', 'teammates continue', 'the run resumes in the same session']
      ]
    },
    {
      type: 'concept',
      id: 'workflow-script',
      title: 'The script: what it consists of and why it is deterministic',
      essence: 'The script starts with meta and calls agent(), parallel(), pipeline(), phase(), log(). Date.now() and Math.random() throw an exception in it.',
      body: '<p>The script starts with <code>export const meta = {name, description, phases}</code>. Then comes the body with top-level await:</p><ul><li><code>agent(prompt, {schema})</code> launches a subagent and returns JSON matching the schema, with up to 5 validation attempts;</li><li><code>parallel()</code> and <code>pipeline()</code> spread work over a list of items;</li><li><code>phase()</code> marks phases, <code>log()</code> writes to the run log;</li><li>the global <code>args</code> holds the launch arguments.</li></ul><p>The script only conducts: agents touch files and the shell, and <code>import()</code> is forbidden. <code>Date.now()</code> and <code>Math.random()</code> throw an exception for the sake of resuming: the runtime replays the script, substituting the saved agent results, and this works only if the code takes the same path every time.</p>',
      cost: 'You can\'t branch on the current time or on random numbers directly in the script.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'The script API (meta, agent(), parallel(), pipeline(), phase(), log(), args) and the determinism rule were not in the notes.',
      sources: [{ title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }]
    },
    {
      type: 'code',
      lang: 'js',
      title: 'Script skeleton (an outline, not working code)',
      code: 'export const meta = { name, description, phases };\n\n// body: top-level await, global args\nconst result = await agent(prompt, { schema }); // JSON matching the schema\n\n// parallel(), pipeline(): work over a list of items\n// phase(), log(): phases and the run log\n\nDate.now();    // throws an exception\nMath.random(); // so does this: replay must be deterministic'
    },
    {
      type: 'steps',
      title: 'How a run resumes',
      items: [
        { title: 'Finished agents', html: 'return their saved result and are not launched again.' },
        { title: 'A prompt has changed', html: 'the first agent whose prompt changed and everyone after it are launched again.' },
        { title: 'An agent crashed mid-fan-out', html: 'everyone who started after it will run again too.' }
      ]
    },
    { type: 'section', id: 'running', title: 'Running and limits' },
    {
      type: 'concept',
      id: 'ultracode',
      title: 'ultracode and /deep-research',
      essence: 'A workflow is launched in words, with the ultracode keyword, or with the /effort ultracode mode. /deep-research is a ready-made built-in workflow.',
      body: '<p>Three ways to launch a workflow:</p><ul><li>ask in words: “use a workflow”;</li><li>put <code>ultracode</code> in the prompt. This works only in a prompt typed by hand: not in <code>-p</code>, not in a scheduled task, not in a webhook;</li><li><code>/effort ultracode</code>: Claude plans a workflow for every substantial task on its own. It also turns off the size warning and the limit of 20 concurrent subagents.</li></ul><p>The built-in <code>/deep-research &lt;question&gt;</code> searches the web from different angles, cross-checks sources, and votes on each claim. In the cited report, claims that failed the check are dropped, and unverifiable ones are marked unverified.</p>',
      cc: 'Before launch, a plan of the phases and an approval request are shown; in auto mode, only on the first launch. In <code>-p</code> and the SDK, you need a <code>Workflow</code> or <code>Workflow(&lt;name&gt;)</code> rule in allow.',
      cost: '<code>/effort ultracode</code> is more expensive: a workflow is planned for every substantial task, and the size safeguards are removed.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'The ultracode keyword, the /effort ultracode mode, and the built-in /deep-research were not in the notes.',
      sources: [{ title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }]
    },
    {
      type: 'table',
      title: 'Workflow limits',
      head: ['What', 'Value'],
      rows: [
        ['Concurrent agents', '16; changed via <code>CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS</code>, up to 256'],
        ['Agents per run', '1000'],
        ['Items in a single <code>parallel</code> or <code>pipeline</code>', 'up to 4096'],
        ['Attempts to validate a response against <code>schema</code>', 'up to 5'],
        ['Questions to the user mid-run', 'not allowed'],
        ['Files, shell, <code>import()</code> from the script itself', 'not allowed: agents touch files and the shell'],
        ['Fan-out start', 'agents share the prompt cache: the first one warms up the prefix, the rest start with a delay of up to 5 s']
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Large workflow and size guideline',
      html: '<p>The “Large workflow” warning appears at &gt;25 agents or a forecast of &gt;1.5M tokens. Size guideline: small &lt;5, medium &lt;10 (the default; on Pro the default is small), large &lt;50, unrestricted. <code>/effort ultracode</code> turns off the size warning—keep an eye on spend yourself.</p>'
    },
    {
      type: 'concept',
      id: 'workflows-screen',
      title: '/workflows and saved workflows',
      essence: '/workflows is a progress screen: phases, agents, pause, restart. A successful script is saved and then runs as its own slash command.',
      body: '<p><code>/workflows</code> shows the run: phases and agents. Keys: <kbd>p</kbd> pauses, <kbd>r</kbd> restarts an agent, <kbd>s</kbd> saves; you can also stop the run from here.</p><p>Saving puts the script in <code>.claude/workflows/</code> (project-level, goes into git) or in <code>~/.claude/workflows/</code>. After that, it runs as <code>/&lt;name&gt;</code>: a one-off orchestration becomes a slash command, and the project version is available to everyone who clones the repository. A workflow can also be distributed in a plugin.</p><p>Everything running in the background in the current session, including goal, <code>/loop</code>, and forks, is visible in <code>/tasks</code>.</p>',
      when: ['the run succeeded and the task recurs: a pre-release audit, a regular migration'],
      cc: 'Before editing a saved script, run <code>/workflow-authoring</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'In the notes, /workflows showed spend per agent; now it is the dynamic workflows progress screen with pause, agent restart, and script saving.',
      sources: [
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Task phrasings from the docs',
      html: '<ul><li>check every route for auth and adversarially re-check each finding;</li><li>“fix until <code>tsc</code> passes or two rounds in a row make no progress”;</li><li>migrate files, each in its own isolated copy;</li><li>hunt for flaky tests until two rounds in a row find nothing new.</li></ul><p>What they all share: the work is spread over a list, and the stop condition is checkable.</p>'
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'You need to check every route of a FastAPI service (there are more than a hundred) for authorization, re-check each finding with a separate agent, and repeat this audit before every release. What do you choose?',
      options: [
        { t: 'A dynamic workflow, then save it to .claude/workflows/', ok: true, why: 'The “find → re-check” order is hard-coded in the script, and the hundred intermediate findings live in variables, not in Claude\'s context. The saved script runs as its own slash command before every release.' },
        { t: 'Subagents that the main session calls, one per route', ok: false, why: 'Claude holds the plan turn by turn, and a hundred reports settle in its context. Only the worker definition is repeatable, not the whole orchestration.' },
        { t: 'An agent team of three security teammates', ok: false, why: 'A team is a handful of long-lived participants for debate, not hundreds of similar checks. Besides, teams are still experimental.' },
        { t: 'Agent view: hand out the routes to background sessions', ok: false, why: 'You hold the plan yourself: handing out a hundred tasks, collating the results, and organizing the cross-checking all has to be done by hand.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'You set up a nightly cron run of claude -p "ultracode: migrate all modules to the new DB client". In the morning, you see that the workflow never started. What is the cause?',
      options: [
        { t: 'ultracode only works in a prompt typed by hand', ok: true, why: 'The keyword has no effect in -p, scheduled tasks, or webhooks. On top of that, in -p and the SDK, a workflow requires a Workflow rule in allow.' },
        { t: 'Dynamic workflows are not available in -p at all', ok: false, why: 'They are: -p and the SDK need a Workflow rule in allow. It is specifically the keyword that doesn\'t work.' },
        { t: 'The run hit the limit of 1000 agents', ok: false, why: 'That limit stops a run that is already underway, but here the workflow never started at all.' },
        { t: 'The script called Date.now() and crashed', ok: false, why: 'Such an exception is possible only in a running script. Here, things never got as far as the script.' }
      ]
    },
    { type: 'section', id: 'spectrum', title: 'Taxonomy and the orchestration spectrum' },
    {
      type: 'concept',
      id: 'taxonomy',
      title: 'Anthropic’s taxonomy: coordination patterns and workflow patterns',
      essence: 'Anthropic describes five agent coordination patterns, each with its typical failure, and six dynamic workflow patterns against single-context failures.',
      body: '<p><b>Five coordination patterns</b> and their typical failures:</p><ul><li><b>generator-verifier</b>: without explicit criteria, the checker approves everything;</li><li><b>orchestrator-subagent</b>: the orchestrator becomes a bottleneck;</li><li><b>agent teams</b>: conflicts in shared files and duplicated work;</li><li><b>message bus</b>: silent failures; the event flow is hard to trace;</li><li><b>shared state</b>: reactive loops with no stop condition.</li></ul><p>Anthropic advises starting with orchestrator-subagent. <b>Six dynamic workflow patterns</b> (table below) treat three failures of a single context: agentic laziness (quitting halfway), self-preferential bias (going easy when checking your own work), and goal drift (losing the original goal over many turns and after compaction).</p>',
      cc: 'Orchestrator-subagent: the main session and subagents; agent teams: <a href="#/ch/teams">agent teams</a>; generator-verifier: <a href="#/ch/patterns/evaluator-optimizer">evaluator–optimizer</a> from chapter 2.',
      status: 'principle',
      since: '2026-06',
      delta: 'new',
      deltaNote: 'The July notes had neither the coordination pattern taxonomy (2026-04) nor the dynamic workflow patterns (2026-06).',
      sources: [
        { title: 'Claude blog: A harness for every task: dynamic workflows in Claude Code (02.06.2026)', url: 'https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/' },
        { title: 'Multi-agent coordination patterns: Five approaches and when to use them (04.2026)', url: 'https://claude.com/resources/articles/multi-agent-coordination-patterns' }
      ]
    },
    {
      type: 'table',
      title: 'Six dynamic workflow patterns',
      head: ['Pattern', 'What it does', 'Relative in chapter 2'],
      rows: [
        ['classify-and-act', 'a classifier agent determines the task type and sends it to the right agents, or classifies the result at the end', '<a href="#/ch/patterns/routing">routing</a>'],
        ['fan-out-and-synthesize', 'the task is split into many steps, one agent per step; synthesis waits for all of them and merges the structured outputs', '<a href="#/ch/patterns/parallelization">sectioning</a>, <a href="#/ch/patterns/orchestrator-workers">orchestrator–workers</a>'],
        ['adversarial verification', 'a separate agent checks each agent’s output against a rubric or criteria', '<a href="#/ch/patterns/evaluator-optimizer">evaluator–optimizer</a>'],
        ['generate-and-filter', 'many ideas, then a filter by rubric or verification and deduplication; the best remain', 'parallelization + checking'],
        ['tournament', 'agents attempt the same task with different approaches; a judge compares results pairwise until one remains', 'voting, but the best is chosen, not the majority'],
        ['loop until done', 'agents keep being launched until a stop condition is met: no new findings, no errors in the logs', 'evaluator–optimizer with a stop condition']
      ]
    },
    {
      type: 'concept',
      id: 'orchestration-spectrum',
      title: 'The orchestration spectrum: from script to graph',
      essence: 'Code holds the plan, but who writes it varies: the model writes a script for the task, a human approves it, or a programmer defines a graph in advance.',
      body: '<p>When code holds the plan, the question is who writes that code and when. Four rungs:</p><ol><li><b>A script for the task</b>: the model writes it and runs it. Flexible; every run can be new code;</li><li><b>A script with approval</b>: the model writes it, a human reads the script and approves it before the run;</li><li><b>A declarative graph</b>: steps, branches, and loops are described in JSON or YAML, and a loop repeats until the checker’s verdict;</li><li><b>A graph in application code</b>: a programmer defines the nodes and edges, and the LLM works inside the nodes.</li></ol><p>The lower the rung, the more predictable the run and the less freedom the model has. For production processes, vendors increasingly pick the graph.</p>',
      when: ['a one-off large task: a script for the task', 'a process repeats and must run the same way every time: a graph'],
      cc: 'Claude Code is the first rung: Claude writes a dynamic workflow JS script and, before running it, shows the phase plan and asks for approval. A successful script is saved to <code>.claude/workflows/</code> and from then on runs as a command.',
      others: 'Antigravity <code>/run-workflow</code>: the agent writes a short Python script and shows it for approval unless the permission preset lets it run on its own. Kiro Workflows: a graph of steps in JSON or YAML, <code>repeat</code> until a stop condition such as review approval, each step in its own session with fresh context. Google in its ADK 2.0 manifesto: “For production-grade reliability, you need full deterministic control over your application flow.”',
      cost: 'A graph is predictable but fixes the path in advance: whatever the programmer didn’t foresee, the model can’t work around.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'In the July notes, orchestration in code existed only in Claude Code; the spectrum from a model-written script to a programmer-defined graph at other vendors is new.',
      sources: [
        { title: 'Antigravity docs: Dynamic Workflows (/run-workflow)', url: 'https://antigravity.google/docs/dynamic-workflows/' },
        { title: 'Kiro: Introducing Kiro workflows (30.09.2026)', url: 'https://kiro.dev/blog/introducing-workflows/' },
        { title: 'Google Developers Blog: Why we built ADK 2.0 (01.07.2026)', url: 'https://developers.googleblog.com/why-we-built-adk-20/' }
      ]
    },
    {
      type: 'table',
      title: 'The spectrum: who writes the orchestration',
      head: ['Rung', 'Who writes it', 'Where', 'What matters'],
      rows: [
        ['A script for the task', 'the model, runs it right away', 'Claude Code: dynamic workflows (JS)', 'the phase plan is approved; a successful script can be saved'],
        ['A script with approval', 'the model; a human approves the script', 'Antigravity: <code>/run-workflow</code> (Python), App and CLI, all plans', 'no approval only if the permission preset, e.g. Turbo, allows it'],
        ['A declarative graph', 'Kiro generates the recipe; you can edit it', 'Kiro Workflows (2026-09): IDE, CLI, and Web, enabled in settings', '<code>repeat</code> until review approval; a fresh session per step, so the reviewer doesn’t inherit the coder’s reasoning'],
        ['A graph in code', 'a programmer', 'ADK 2.0 (GA for Python 2026-05-19), Workflows in MAF, Graph in Strands, Flows in CrewAI', 'CrewAI: “For any production-ready application, start with a Flow”']
      ]
    },
    { type: 'section', id: 'more', title: 'Other mechanisms' },
    {
      type: 'concept',
      id: 'agent-view',
      title: 'Agent view: you are the dispatcher',
      essence: 'claude agents is one screen for all background sessions: hand out tasks, see status, take a look and reply, attach.',
      body: '<p>Agent view is a single screen for all your background sessions. Each one shows its status: needs input, working, done. You can take a look and reply (peek) or connect to work in it fully (attach).</p><p>Here, you hold the plan: you hand out independent tasks and check the results. The agents don\'t coordinate with each other—this is the “I am the dispatcher of independent tasks” mode. Each background session moves into its own worktree before editing files, so parallel edits don\'t collide.</p>',
      when: ['several independent tasks you want to run in parallel and check yourself'],
      whenNot: ['the workers need to share findings: that\'s agent teams or cross-session messaging'],
      cc: 'Open: <code>claude agents</code>. Send a session to the background: <code>/bg</code>, <kbd>←</kbd> on an empty prompt, or from the shell <code>claude --bg "…"</code>.',
      others: 'The same dispatcher mode elsewhere: the Codex app is “a command center for agents,” with threads by project and worktrees; the Agents Window in Cursor 3.0 runs agents in parallel locally, in worktrees, in the cloud, and over SSH; the Copilot app gives each session its own worktree and branch.',
      status: 'preview',
      delta: 'new',
      deltaNote: 'The notes mentioned agent view in one line as a neighboring mechanism; the screen, the commands, and a worktree per session are new.',
      sources: [
        { title: 'Claude Code docs: Agent view', url: 'https://code.claude.com/docs/en/agent-view' },
        { title: 'OpenAI: Introducing the Codex app (02.02.2026)', url: 'https://openai.com/index/introducing-the-codex-app/' },
        { title: 'Cursor changelog: 3.0', url: 'https://cursor.com/changelog/3-0' }
      ]
    },
    {
      type: 'concept',
      id: 'projects',
      title: 'Projects: parallel threads outside the terminal',
      essence: 'Claude launches parallel threads within a single conversation; they run in the cloud or on your computer via Remote Control.',
      body: '<p>Projects is the fifth mechanism from the overview. Claude holds the plan within a single conversation: it launches parallel threads. The threads run not inside your terminal session, but in the cloud or on your computer via Remote Control.</p><p>The difference from agent view: there, you hand out the tasks; here, Claude does.</p>',
      cc: 'Status: public beta; Pro, Max, and Ultra plans.',
      status: 'beta',
      delta: 'new',
      deltaNote: 'Projects did not appear in the notes.',
      sources: [
        { title: 'Claude Code docs: Projects', url: 'https://code.claude.com/docs/en/claude-projects' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    {
      type: 'concept',
      id: 'cross-session',
      title: 'Cross-session messaging',
      essence: 'Claude finds your other sessions on its own (ListAgents) and messages them (SendMessage); each session keeps its own permissions.',
      body: '<p>Independent sessions can pass findings to each other without copy-pasting. Claude finds other sessions through <code>ListAgents</code> and messages them through <code>SendMessage</code>. On the same machine, messages go through a local socket, not through Anthropic\'s servers; to other machines and the cloud, through Remote Control.</p><p>You can mention a session as <code>@name</code>. With <code>notify_when_idle</code>, another session sends a single notification when it becomes free, with no polling.</p><p>A message arrives as plain text. Incoming messages can be accepted, held until approved, or rejected (<code>crossSessionInbound</code>); a session in bypass mode holds them until you approve.</p>',
      when: ['the migration session tells the API session that the schema is ready', 'you need to wait for another session without polling'],
      cc: 'To check whether the feature is available: <code>/list-agents</code> (also <code>/peers</code>).',
      cost: 'Text only. Loop protection: no more than 50 messages in the queue, plus throttling. A slow loop between two sessions can still drag on for thousands of messages, and each one uses up quota.',
      others: 'Amp: the Read Thread tool “reads and summarizes other Amp threads”—that is reading other threads, not messaging.',
      status: 'stable',
      since: '2.1.224',
      delta: 'new',
      deltaNote: 'In the notes, SendMessage existed only inside agent teams and for continuing subagents; there was no messaging between independent sessions.',
      sources: [
        { title: 'Claude Code docs: Cross-session messaging', url: 'https://code.claude.com/docs/en/cross-session-messaging' },
        { title: 'Amp docs: Models and subagents', url: 'https://ampcode.com/docs/models-and-subagents' }
      ]
    },
    {
      type: 'concept',
      id: 'advisor',
      title: 'Advisor tool: the cheap model leads, the strong one advises',
      essence: 'The main model does the work and, at decision points, consults a stronger one that sees the whole conversation.',
      body: '<p>At key moments, the main model asks a stronger one for advice: before choosing an approach, on a recurring error, before declaring “done.” The advisor sees the whole conversation and returns advice, and the main model continues the work. Technically, it is a server-side API tool.</p><p>This inverts the “strong lead + cheap workers” scheme: here, the cheap worker holds the whole context, and the strong model is brought in only at specific points.</p><p>Pairs from the docs: Sonnet + Opus; Haiku + Opus—cheaper than moving everything to Sonnet; Opus + Opus—an independent check; Fable + Fable.</p>',
      when: ['a long task where the expensive model is needed only at the forks in the road'],
      whenNot: ['you work through Bedrock, Vertex, or Foundry: there is no advisor there'],
      cc: 'Enable: <code>/advisor</code>, the <code>advisorModel</code> setting, or the <code>--advisor</code> flag. Available in the Anthropic API, Claude Platform on AWS, and Google Cloud (Anthropic managed).',
      others: 'Amp: Oracle, a tool that “reviews code and advises on hard decisions, and it never edits files.” Cognition: a stronger model as a “smart friend” tool that the main, smaller model calls out to.',
      status: 'experimental',
      delta: 'new',
      deltaNote: 'Advisor was not in the notes; it flips the notes\' scheme “strong model for the lead, cheap ones for the workers.”',
      sources: [
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' },
        { title: 'Amp docs: Models and subagents', url: 'https://ampcode.com/docs/models-and-subagents' },
        { title: 'Cognition: Multi-Agents: What\'s Actually Working (22.04.2026)', url: 'https://cognition.com/blog/multi-agents-working' }
      ]
    },
    {
      type: 'table',
      title: 'Where the strong model works',
      head: ['Scheme', 'When the strong model works'],
      rows: [
        ['Strong lead + cheap workers', 'holds the plan and the synthesis; cheap workers do the subtasks'],
        ['Advisor', 'only at decision points, seeing the whole conversation; the cheap worker holds the context'],
        ['<code>opusplan</code>', 'in plan mode; after that, Sonnet works'],
        ['Subagent with <code>model</code>', 'the chosen model for the whole subtask']
      ]
    },
    {
      type: 'concept',
      id: 'code-mode',
      title: 'Code Mode',
      essence: 'Claude writes JS that calls tools: several calls in one step, with the output filtered before it reaches the context.',
      body: '<p>In Code Mode, Claude writes JS that calls tools itself. Several calls go out in one step and in parallel, and the code filters the output before it reaches the context. Raw data stays in the code\'s variables—the same idea as workflows, only at the level of tool calls rather than agents.</p><p>This is the Claude Code version of the “code execution with MCP” idea (programmatic tool calling).</p>',
      whenNot: ['you work through Remote Control: Code Mode doesn\'t work with it', 'you need Chrome or computer use'],
      cost: 'Auto mode checks the code as a whole, not each tool call separately.',
      others: 'The same idea is CodeAct. In Microsoft Agent Framework, the agent gets a single <code>execute_code</code> tool, and the model writes its plan as a short program that runs in a Hyperlight sandbox. In smolagents, <code>CodeAgent</code> writes tool calls as Python code rather than JSON, and that is the library’s default.',
      status: 'experimental',
      since: '2.1.323',
      delta: 'new',
      deltaNote: 'Code Mode was not in the notes.',
      sources: [
        { title: 'Claude Code docs: Code Mode', url: 'https://code.claude.com/docs/en/code-mode' },
        { title: 'Microsoft Agent Framework: CodeAct', url: 'https://learn.microsoft.com/en-us/agent-framework/agents/code_act' },
        { title: 'smolagents docs: Guided tour', url: 'https://huggingface.co/docs/smolagents/guided_tour' }
      ]
    },
    {
      type: 'table',
      title: 'Small things for agentic work',
      head: ['What', 'Why', 'Since version'],
      rows: [
        ['<code>permissions.denyInsteadOfPrompting</code>', 'a call that would wait for permission is denied, and the turn continues; for autonomous subagents and teammates', '2.1.319'],
        ['<code>/code-review ultra</code>', 'multi-agent review in the cloud with verification of each finding', '—'],
        ['Monitor', 'a background script streams lines into the session; a replacement for polling in <code>/loop</code>', '—'],
        ['Prompt cache for subagents, teammates, and workflow agents', 'lives 5 minutes, including on a subscription; up to an hour with <code>subagentPromptCacheTtl: 1h</code> or <code>experimental.cacheTtl</code> in the definition', '—'],
        ['AGENTS.md', 'read if the project has no CLAUDE.md', '2.1.277']
      ]
    },
  ]
});
