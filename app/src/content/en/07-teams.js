ATLAS.addChapter({
  lang: 'en',
  id: 'teams',
  num: 7,
  part: 'cc',
  title: 'Agent teams',
  subtitle: 'A lead, a shared task list, and direct messaging between sessions',
  lead: 'An agent team is several full Claude Code sessions: the lead hands out work, and teammates take tasks from a shared list and message each other directly. This chapter covers how a team and its gates work, what it costs, and when it beats subagents. The feature is still experimental.',
  checked: '2026-11-26',
  related: ['subagents', 'split', 'workflows'],
  blocks: [
    { type: 'section', id: 'structure', title: 'How a team works' },
    {
      type: 'concept',
      id: 'enable',
      title: 'Enabling and status',
      essence: 'Experimental, off by default, enabled with an env flag. With the flag on, a subagent that Claude has given a name starts as a teammate.',
      body: '<p>Without <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1</code>, no team is created, no team directories are written, and Claude does not suggest teammates. With the flag, a team comes about like this: you ask for teammates explicitly, or Claude suggests them itself and waits for confirmation. But there is also a third path: a subagent that Claude has given a name starts as a teammate. So a team can appear even without your asking.</p><p>There is no separate setup step: a teammate spawns right away, and everything is cleaned up when the session exits. The <code>TeamCreate</code> and <code>TeamDelete</code> tools are gone. In <code>-p</code> and the Agent SDK, teammates are not created.</p>',
      cc: 'In settings.json: <code>{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }</code>. The <code>team_name</code> parameter of the <code>Agent</code> tool is accepted but ignored.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'The flag and the experimental status are unchanged. New: a subagent that Claude has given a name starts as a teammate, so a team can appear without being asked for; in -p and the SDK, teammates are not created.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' }
      ]
    },
    { type: 'lab', id: 'topologies' },
    {
      type: 'concept',
      id: 'architecture',
      title: 'Architecture: lead, teammates, task list, mailbox',
      essence: 'The lead is the main session; teammates are separate Claude Code instances. A shared task list and mailbox on disk connect everyone with everyone.',
      body: '<p>The <b>lead</b> is your session: it spawns teammates, hands out work, and synthesizes the result. It cannot be changed. A <b>teammate</b> is a separate Claude Code instance with its own context window. The lead holds the plan, turn by turn, but the work itself sits in a shared <b>task list</b> that everyone sees.</p><p>The <b>mailbox</b> is each agent\'s inbox. Messages are delivered automatically; no polling needed. Messages are addressed by name, and a broadcast to everyone is one message per recipient. A teammate that finishes notifies the lead on its own, and on an API error it includes the error text. You talk to the lead, but you can open any teammate and message it directly. The lead assigns names at spawn, so set predictable names in your instructions.</p>',
      cc: 'State: <code>~/.claude/teams/{team}/config.json</code> (runtime; don\'t edit by hand; deleted together with the session), <code>~/.claude/teams/{team}/inboxes/{agent}.json</code>, <code>~/.claude/tasks/{team}/</code> (outlives the session). The team name is <code>session-</code> plus the first 8 characters of the session ID. Teammates read the <code>members</code> array in the config to learn about each other.',
      others: 'Antigravity <code>/swarm</code> (preview): instead of a private mailbox, a single public board with <code>@name</code>, <code>@group</code>, and <code>@all</code> mentions. Workers don\'t message each other privately, so the whole team conversation sits in one place, in order; idle members sleep without spending tokens, and <code>@monitor</code> posts only if everyone has gone quiet. Cline <code>/team</code> (CLI and SDK): a coordinator, a task board, a mailbox, and a mission log; the team belongs to the session and comes back with it.',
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
      title: 'Tasks: claiming and dependencies',
      essence: 'A task goes pending → in_progress → completed. A teammate claims a free one under a file lock; dependent tasks unblock on their own.',
      body: '<p>A task with unfinished dependencies stays pending and cannot be claimed. When the blocking task closes, its dependents unblock automatically. There are two ways to distribute work: the lead assigns tasks explicitly, or a teammate, after finishing its task, claims the next free, unblocked one on its own. Claiming is protected by a file lock, so two teammates won\'t take the same task.</p><p>The task list is shared state, not messaging: progress is visible to everyone without messages. This kind of coordination scales better than messaging. In an Anthropic experiment, 1000 agents coordinated only through a shared Postgres database and git.</p>',
      cc: 'Teammates always have <code>TaskCreate</code>, <code>TaskGet</code>, <code>TaskList</code>, and <code>TaskUpdate</code>, even if <code>tools</code> doesn\'t list them. In in-process mode, <kbd>Ctrl+T</kbd> shows the task list.',
      cost: 'Teammates sometimes fail to mark a task as completed, and its dependents hang. Check the status and give them a nudge.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Safely scaling multi-agent teams with Claude Fable 5.2', url: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }
      ]
    },
    {
      type: 'concept',
      id: 'gates',
      title: 'Gates: plan approval and hooks',
      essence: 'Plan approval is the lead\'s judgment before implementation. TaskCreated, TaskCompleted, and TeammateIdle hooks with exit code 2 are a gate enforced by code.',
      body: '<p><b>Plan approval.</b> Ask: “spawn a teammate … require plan approval.” The teammate works in read-only plan mode and sends the lead a plan. If the lead rejects it with feedback, the teammate revises the plan and stays in plan mode. If the lead approves, the teammate exits plan mode and implements. The lead decides on its own, without asking you, so put the criteria in your prompt: “only approve plans that include tests,” “reject plans that change the database schema.”</p><p><b>Hooks</b> fire on team events. Exit code 2 blocks the action and sends feedback. Only this way is the done criterion guaranteed by code rather than by the model\'s judgment.</p>',
      cc: 'A typical gate: <code>TaskCompleted</code> runs <code>pytest</code>, <code>ruff</code>, and <code>mypy</code> and exits with code 2 on red.',
      others: 'Antigravity <code>/teamwork</code> (projects spanning hours to days): every milestone passes independent gates. Critic reviews the code, Challenger runs adversarial tests and edge cases, and Auditor checks test results against real command output so tests aren\'t mocked or skipped. Between milestones, work goes to a fresh successor so the context doesn\'t degrade, and before the start there\'s an interview under the principle “specify what, not how.”',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Antigravity docs: Teamwork', url: 'https://antigravity.google/docs/teamwork/' }
      ]
    },
    {
      type: 'table',
      title: 'Team hooks',
      head: ['Hook', 'When it fires', 'What exit code 2 does'],
      rows: [
        ['<code>TaskCreated</code>', 'a task is being created', 'cancels the creation, sends feedback'],
        ['<code>TaskCompleted</code>', 'a task is being marked as completed', 'cancels the closing, sends feedback'],
        ['<code>TeammateIdle</code>', 'a teammate is about to go idle', 'sends feedback; the teammate keeps working']
      ]
    },
    { type: 'lab', id: 'teamflow' },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Teammates close tasks as completed even though pytest is red. Telling the lead “don\'t accept work without green tests” didn\'t help. How do you guarantee that a task can\'t be closed while the tests are red?',
      options: [
        { t: 'A TaskCompleted hook: the script runs pytest and exits with code 2 on red', ok: true, why: 'Exit code 2 cancels the closing and sends the teammate feedback. Code decides, not the model\'s judgment.' },
        { t: 'A TeammateIdle hook with exit code 2', ok: false, why: 'It keeps the teammate working when it is about to go idle, but it doesn\'t prevent marking a task as completed.' },
        { t: 'Plan approval with the criterion “only plans with tests”', ok: false, why: 'That is the lead\'s judgment, and it kicks in before implementation: a plan with tests doesn\'t guarantee the tests will be green later.' },
        { t: '/goal at the lead: “all tests are green”', ok: false, why: '/goal is checked by an evaluator model reading the lead\'s transcript. It is not a deterministic gate on closing each task.' }
      ]
    },
    { type: 'section', id: 'setup', title: 'Setup' },
    {
      type: 'concept',
      id: 'roles',
      title: 'A subagent definition as a teammate role',
      essence: 'One definition from .claude/agents/ works both as a subagent and as a teammate. Which parts of it apply depends on the display mode.',
      body: '<p>Ask “Spawn a teammate using the security-reviewer agent type,” and a definition from any scope becomes the teammate\'s role. A regular call of the same definition gives you a subagent. The role is described once.</p><p>What applies depends on the mode. For a split-pane teammate, the definition body <b>replaces</b> the system prompt, and <code>mcpServers</code> applies. For an in-process one, the body is <b>appended</b> to the teammate\'s prompt, and <code>effort</code>, <code>autoCompactWindow</code>, and <code>disallowedTools</code> apply. The <code>tools</code> allowlist and <code>model</code> take effect, while <code>skills</code> does not apply in any mode. <code>SendMessage</code> and the task tools are always available.</p>',
      cc: 'In the config file\'s <code>members</code>, a teammate\'s type is listed only if it was spawned from a definition; the lead\'s type is always <code>team-lead</code>.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'Previously, the body was always appended, and skills and mcpServers did not apply. Now, for a split-pane teammate, the body replaces the prompt and mcpServers applies; skills still don\'t.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    {
      type: 'concept',
      id: 'models-display',
      title: 'Models and display modes',
      essence: 'Teammate model: spawn prompt → model from the definition → env → the lead\'s model. Fixed at spawn. Panes: in-process or split-pane.',
      body: '<p>Model resolution order: the model named in the spawn prompt (“Use Sonnet for each teammate”) → <code>model</code> from the definition → <code>CLAUDE_CODE_SUBAGENT_MODEL</code> → the lead\'s current model. Effort is inherited from the lead. The model and fast mode are fixed at spawn: afterwards, <code>/model</code> and <code>/fast</code> change only the lead, while <code>/effort</code> applies to the next turns of the teammate you are viewing.</p><p>The display is set by <code>teammateMode</code>. The default is <code>in-process</code>: all teammates inside the main terminal; it works everywhere. Split-pane requires tmux or iTerm2.</p>',
      cc: '<code>teammateMode</code> in <code>~/.claude/settings.json</code> or the <code>--teammate-mode</code> flag. Split-pane doesn\'t work in the VS Code integrated terminal, Windows Terminal, or Ghostty.',
      status: 'experimental',
      since: '2.1.234',
      delta: 'changed',
      deltaNote: 'The teammateDefaultModel setting (Default teammate model in /config) was removed; the model follows the order spawn prompt → definition → env → the lead\'s model.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'table',
      title: 'teammateMode modes',
      head: ['Mode', 'What it does'],
      rows: [
        ['<code>in-process</code>', 'the default, everyone in the main terminal. Arrows select, <kbd>Enter</kbd> opens the transcript so you can write, <kbd>Esc</kbd> interrupts the turn, <kbd>x</kbd> stops'],
        ['<code>auto</code>', 'split-pane if you are already in tmux or in iTerm2 with <code>it2</code>, otherwise in-process'],
        ['<code>tmux</code>', 'forces split-pane'],
        ['<code>iterm2</code>', 'native iTerm2 panes, requires the <code>it2</code> CLI']
      ]
    },
    {
      type: 'concept',
      id: 'permissions-context',
      title: 'Permissions and context',
      essence: 'Teammates start with the lead\'s permissions, and their requests pop up at the lead. They load project context themselves, but not the lead\'s conversation history.',
      body: '<p><b>Permissions.</b> A teammate starts in the lead\'s mode: if the lead runs with <code>--dangerously-skip-permissions</code>, so will everyone. A teammate\'s own mode can\'t be set at spawn, only changed later. If the lead is in <code>dontAsk</code>, the teammate starts in Manual; an in-process teammate follows the lead\'s current allow/deny. Permission requests pop up in the lead\'s session. A message from another agent is marked as coming from a Claude session, not from you: a teammate won\'t approve permissions on your behalf or pass a forbidden action on to a neighbor.</p><p><b>Context.</b> At spawn, a teammate loads CLAUDE.md, MCP servers, and skills like a regular session, plus the lead\'s spawn prompt. It doesn\'t see the lead\'s conversation history: put everything it needs into the spawn prompt or CLAUDE.md. <a href="#/lab/context/teams">See how it looks in the context windows</a>.</p>',
      cc: 'Pre-approve common operations before spawning, or you\'ll drown in confirmations. <kbd>Shift+Tab</kbd> switches the permission mode, including a teammate\'s when you are viewing its session. <code>permissions.denyInsteadOfPrompting</code> denies a call instead of prompting, and the turn continues.',
      status: 'experimental',
      since: '2.1.317',
      delta: 'changed',
      deltaNote: 'Clarified: with the lead in dontAsk, a teammate starts in Manual, and an in-process teammate works by the lead\'s live allow/deny.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'sizing',
      title: 'Size and slicing',
      essence: '3–5 teammates and 5–6 tasks for each. A task is a self-contained unit with a clear result; files are split by owner.',
      body: '<ul><li><b>3–5 teammates</b> for most tasks. Tokens grow linearly; coordination overhead grows faster. Three focused teammates often outpace five unfocused ones.</li><li><b>5–6 tasks per participant</b>: everyone stays busy, and the lead has something to reassign if someone gets stuck. 15 independent tasks means three participants.</li><li><b>Task size</b>: a function, a review. Too small, and coordination costs more than it brings; too large, and it runs too long without a check-in.</li><li><b>Files by owner</b>: two teammates in one file means overwrites. Teams are not isolated in worktrees, so the splitting has to be done by hand.</li><li>Start with review and research that don\'t write code; monitor and redirect as you go.</li></ul>',
      others: 'Antigravity <code>/swarm</code>: the coordinator usually adds one <code>@verifier</code> for every 2–4 workers. It reads diffs, runs tests, and sends problems back to the worker that wrote the code. The Claude Code docs give no such ratio.',
      cost: 'The docs: a team uses about 7x the tokens of a regular session when teammates are in plan mode. Anthropic\'s blog: multi-agent systems typically use 3–10x compared with a single agent.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'The “3–7x” figure from the cheat sheet is not confirmed: the docs give about 7x with teammates in plan mode, and Anthropic\'s blog gives 3–10x for multi-agent in general.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' }
      ]
    },
    {
      type: 'numbers',
      title: 'Numbers',
      items: [
        { value: '3–5', label: 'teammates are enough for most tasks', source: 'https://code.claude.com/docs/en/agent-teams' },
        { value: '5–6', label: 'tasks per participant keep everyone busy', source: 'https://code.claude.com/docs/en/agent-teams' },
        { value: '≈7x', label: 'tokens vs. a regular session, when teammates are in plan mode', source: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'code',
      lang: 'text',
      title: 'Two prompt templates from the docs',
      code: 'Spawn three teammates to review PR #142:\n- One focused on security implications\n- One checking performance impact\n- One validating test coverage\nHave them each review and report findings.\n\nUsers report the app exits after one message instead of staying connected.\nSpawn 5 agent teammates to investigate different hypotheses. Have them talk to\neach other to try to disprove each other\'s theories, like a scientific debate.\nUpdate the findings doc with whatever consensus emerges.'
    },
    {
      type: 'concept',
      id: 'limits',
      title: 'Limitations of an experimental feature',
      essence: 'One team per session, a fixed lead, no nested teams, and /resume doesn\'t bring back in-process teammates.',
      body: '<ul><li><code>/resume</code> and <code>/rewind</code> don\'t restore in-process teammates.</li><li>Task status lags: a teammate didn\'t mark a task, and its dependents are stuck.</li><li>Shutdown is slow: a teammate finishes its current request or call first.</li><li>One team per session, with no named teams and no sharing between sessions.</li><li>A teammate doesn\'t spawn teammates of its own. The lead can\'t be changed or handed over.</li><li>An in-process teammate has no background subagents; its subagents run in the foreground: background work would not survive the lead\'s process.</li></ul>',
      cc: 'If Claude spun up subagents instead of a team, ask again, explicitly requiring an agent team: a panel of agents alone doesn\'t confirm one. Idle teammate rows are hidden, not stopped. Orphaned tmux sessions: <code>tmux ls</code>, then <code>tmux kill-session -t &lt;name&gt;</code>.',
      status: 'experimental',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    { type: 'section', id: 'when', title: 'When and what to combine it with' },
    {
      type: 'concept',
      id: 'delegate-mode',
      title: 'Delegate mode',
      essence: 'In the cheat sheet: Shift+Tab after assembling the team, and the lead only coordinates. The current docs have no such mode.',
      body: '<p>The problem it solved remains: the lead may start doing the work itself instead of delegating, or wrap up before the teammates finish. The fix is in words: tell the lead to wait for the teammates and only coordinate. <kbd>Shift+Tab</kbd> now just switches the permission mode, including a teammate\'s when you are viewing its session.</p>',
      others: 'In Antigravity <code>/swarm</code> this is the default: the coordinator splits the task, adds workers, and reports to you, but doesn\'t do the technical work itself. Cursor\'s root planner works the same way: it holds the whole scope and hands out tasks but writes no code.',
      status: 'removed',
      delta: 'stale',
      deltaNote: 'Delegate mode (Shift+Tab) was not found in the current docs; to keep the lead from doing the work itself, tell it so in words.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' },
        { title: 'Cursor: Towards self-driving codebases', url: 'https://cursor.com/blog/self-driving-codebases' }
      ]
    },
    {
      type: 'concept',
      id: 'hybrid',
      title: 'Hybrid: a team on top, subagents below',
      essence: 'A teammate can call its own subagents, but not its own teammates. Roles are laid out along context boundaries, not by type of work.',
      body: '<p>A two-tier scheme: you → lead → teammates, each with its own slice (backend, security) → each teammate with its own subagents for exploration and scans. Teammates argue with each other, while the noisy work stays in their subagents\' windows. Not allowed: nested teams, changing the lead, a second team in the session. An in-process teammate\'s subagents run only in the foreground.</p><p>Role layout: one agent does the feature and its tests, because that is one implementation context. What doesn\'t need the implementation context is moved out separately: blackbox verification, review, independent research branches. A debate between two security agents and competing hypotheses are work for teammates.</p>',
      others: 'Cursor in long autonomous runs (01–02.2026): a flat team of equals that coordinated through a shared file failed, because without hierarchy the agents became risk-averse. A hierarchy worked: planners explore the code and create tasks, spawning subplanners for specific areas, while workers drive their own task to completion and talk to no one.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'The role layout from the cheat sheet (test-writer as a separate agent) contradicts splitting along context boundaries: the same agent that writes the feature writes the tests.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'Cursor: Scaling long-running autonomous coding', url: 'https://cursor.com/blog/scaling-agents' }
      ]
    },
    {
      type: 'table',
      title: 'Role layout along context boundaries',
      head: ['Role', 'Mechanism', 'Why'],
      rows: [
        ['a feature together with its tests', 'one agent: main or the teammate that owns the slice', 'one implementation context'],
        ['diff review', 'subagent, read-only', 'needs a verdict and a fresh look'],
        ['blackbox verification', 'subagent with no implementation history', 'not contaminated by the author\'s reasoning'],
        ['independent research branches', 'parallel subagents', 'fresh, disposable contexts'],
        ['a debate between two security agents', 'teammates', 'needs an adversarial exchange'],
        ['competing hypotheses about a bug', 'teammates, 3–5', 'against anchoring on the first theory'],
        ['orchestrator', 'main or the lead', 'synthesis of the result']
      ]
    },
    {
      type: 'versus',
      title: 'Subagents or an agent team',
      left: { title: 'Subagents', items: [
        'report only to their caller',
        'main manages all the work',
        'results are summarized into main\'s context',
        'cheaper',
        'stable'
      ] },
      right: { title: 'Agent team', items: [
        'message each other directly by name',
        'shared task list, tasks are self-claimed',
        'each is a separate full session',
        'about 7x the tokens when teammates are in plan mode',
        'experimental, behind a flag'
      ] }
    },
    {
      type: 'concept',
      id: 'when-team',
      title: 'When a team is justified',
      essence: 'A team is needed when workers have to argue and share findings, and the pieces are independent in their files. Otherwise, subagents or a single agent.',
      body: '<p>The questions, in order. Does the task really need parallelism? No—one session plus skills for self-checking. Do the workers need to communicate with each other? No, only the result matters—subagents. Yes, but they edit the same files or there are many dependencies between the pieces—still subagents. The pieces are independent—an agent team.</p><p>In debugging, the debate is the mechanism. Sequential investigation suffers from anchoring on the first theory. When several independent teammates try to disprove each other, the theory that survives is most likely the root cause.</p>',
      when: [
        'review and research where participants challenge each other\'s conclusions',
        'debugging with competing hypotheses',
        'new modules where each participant has their own slice of files',
        'frontend and backend, one owner per layer'
      ],
      whenNot: [
        'sequential tasks',
        'edits to a single file',
        'many dependencies between the pieces',
        'routine work'
      ],
      cc: 'The cheat sheet sent deterministic retry logic to the Agent SDK. Now dynamic workflows cover it: there, the script holds the plan.',
      others: '<a href="https://cognition.com/blog/multi-agents-working">Cognition</a> (04.2026): a narrow class of setups works, with one writer while the other agents contribute intelligence rather than actions; for parallel-writer swarms the original “Don’t Build Multi-Agents” conclusion still holds. <a href="https://www.thoughtworks.com/radar/techniques/coding-agent-swarms">Thoughtworks Radar</a> put coding agent swarms in Caution in 04.2026: costly and immature. Why swarms were dropped, Gas Town included: <a href="#/ch/outdated/swarms">chapter 16</a>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'For deterministic retry logic, there are now dynamic workflows, not just the Agent SDK; by default, Anthropic advises starting with a single agent.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'When to fold subagents into your main agent loop', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' }
      ]
    },
    {
      type: 'steps',
      title: 'What to set up before enabling teams',
      items: [
        { title: 'Roles in .claude/agents/', html: 'Project definitions in git, reviewers read-only. Later, these same definitions become teammate roles.' },
        { title: 'A hook where tools is too coarse', html: '<code>PreToolUse</code> on Bash, if access is needed, but not to every command.' },
        { title: 'TaskCompleted on red tests', html: 'Exit code 2 until the tests are green.' },
        { title: 'The flag and the first team', html: 'Enable <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS</code> and start with a PR review by three teammates with different lenses.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'You need a feature: a new FastAPI endpoint, a migration, and tests for them, all in one module. A colleague proposes a team: a backend teammate, a test-writer teammate, and a reviewer teammate. What is better?',
      options: [
        { t: 'One agent does the endpoint, the migration, and the tests; a read-only subagent with a fresh context checks the diff', ok: true, why: 'A feature and its tests are one implementation context. Review doesn\'t need that context, which is exactly why it is worth moving out. A team won\'t pay off here.' },
        { t: 'The team, as the colleague proposed', ok: false, why: 'Shared files and sequential dependencies are exactly the case where a team is not justified. Plus several times the token spend and a “telephone game” between the roles.' },
        { t: 'Subagents by role: implementer, test-writer, reviewer', ok: false, why: 'That is splitting by type of work. The test-writer doesn\'t see the implementation context, and coordination eats more than the work itself.' },
        { t: 'A team of 5 teammates, let them argue about the design', ok: false, why: 'Debate pays off with competing hypotheses. Here the task is clear and sequential.' }
      ]
    },
  ]
});
