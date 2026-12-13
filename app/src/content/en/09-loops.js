ATLAS.addChapter({
  lang: 'en',
  id: 'loops',
  num: 9,
  part: 'cc',
  title: 'Loops, goals, and gates',
  subtitle: 'Loop engineering: what you hand to the agent and where you stop it',
  lead: 'A loop is an agent that repeats work until a stop condition. This chapter walks up the delegation ladder: the check, the stop condition, the trigger, the prompt itself. It also covers how to safeguard each rung: /goal, /loop, scheduled tasks, and hook gates.',
  checked: '2026-11-26',
  related: ['workflows', 'teams', 'subagents'],
  blocks: [
    { type: 'section', id: 'goal', title: 'Loops and /goal' },
    {
      type: 'concept',
      id: 'loop-vocab',
      title: 'Loop engineering vocabulary',
      essence: 'A loop is an agent that repeats cycles of work until a stop condition is met. The harness is everything around the model that holds this loop together.',
      body: '<p>The Claude Code team\'s definition: <b>a loop is an agent that repeats cycles of work until a stop condition is met.</b></p><ul><li><b>Loop engineering</b>—designing such loops instead of prompting each step by hand.</li><li><b>Harness</b>—everything around the model: the loop, tools, permissions, context management, memory, gates.</li><li><b>Ralph technique</b>—an agent in a primitive <code>while</code> loop against a written spec, a fresh instance each time.</li><li><b>Evaluator–optimizer</b>—a separate agent or model checks the result and sends it back for rework.</li></ul><p>Every loop raises three questions: what starts it, who decides it is done, and what will stop it if “done” never comes.</p>',
      status: 'principle',
      sources: [{ title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' }]
    },
    {
      type: 'concept',
      id: 'harness-ladder',
      title: 'The harness ladder',
      essence: 'Move up a level only when the current one has stopped coping. Most tasks stay single-agent.',
      body: '<p>The notes built a three-level ladder: subagents (one session, <code>.claude/agents/*.md</code> files, zero code) → agent teams (several sessions, a shared task list) → Claude Agent SDK (your own loop and your own gates in code). Each step up was justified by a specific gap: the workers need to message each other—teams; you need deterministic retry logic—SDK.</p><p>The second gap is now covered by dynamic workflows: the retry logic lives in a JS script right inside Claude Code. The SDK remains for your own engine on top of the API. The rule is the same: <b>move up only when the current level has stopped coping</b>.</p>',
      when: ['you feel the pull to “go multi-agent right away”: first name exactly what the current level is missing'],
      cc: 'Teams are still experimental and are enabled with <code>CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS</code>. For the cloud, there are Projects and Managed Agents.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Deterministic retry logic, for which the notes moved up to the Agent SDK, is now covered by dynamic workflows inside Claude Code.',
      sources: [
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'four-loops',
      title: 'Four types of loops',
      essence: 'Turn-based, goal-based, time-based, proactive: each rung hands the agent one more thing—the check, the stop condition, the trigger, the prompt itself.',
      body: '<p>Loop types form a delegation ladder. On each rung, you hand the agent one more thing:</p><ol><li><b>Turn-based</b>—the check: Claude decides on its own when it is done (skills for self-checking).</li><li><b>Goal-based</b>—the stop condition: the loop runs until the condition is met or the turn limit runs out (<code>/goal</code>).</li><li><b>Time-based</b>—the trigger: an interval starts the work (<code>/loop</code>, <code>/schedule</code>).</li><li><b>Proactive</b>—the prompt itself: an event or a schedule starts the work with no human involved (everything above plus dynamic workflows and auto mode).</li></ol><p>Each rung adds risk. Climb one at a time, once the previous one has earned trust.</p>',
      status: 'principle',
      sources: [{ title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' }]
    },
    {
      type: 'table',
      title: 'Four loops: trigger and stop',
      head: ['Loop', 'Trigger', 'Stop', 'What for'],
      rows: [
        ['Turn-based', 'your prompt', 'Claude decided it is done', 'short one-off tasks'],
        ['Goal-based', 'your prompt', 'the condition is met or the turn limit is reached', 'there are checkable exit criteria'],
        ['Time-based', 'a time interval', 'you canceled it or the work finished', 'recurring work, external systems'],
        ['Proactive', 'an event or a schedule, with no human', 'each task by its own goal; a scheduled task runs until you turn it off', 'streams of well-defined work']
      ]
    },
    {
      type: 'concept',
      id: 'goal-evaluator',
      title: '/goal: an evaluator after every turn',
      essence: 'After every turn, a separate small fast model reads the transcript and returns a verdict: not met, met, or impossible.',
      body: '<p>Under the hood, <code>/goal</code> is a session-scoped prompt-based Stop hook. The turn starts right away, and the condition works as a directive. When Claude finishes a turn, the evaluator (your small fast model, Haiku by default) gets the transcript and the condition and returns one of three verdicts:</p><ul><li><b>not met</b>—the reason becomes a hint for the next turn;</li><li><b>met</b>—the goal is achieved and cleared;</li><li><b>impossible</b>—the goal is cleared automatically, so the loop doesn\'t spin in vain.</li></ul><p>The evaluator <b>does not call tools</b>: it judges only by what is already in the transcript. The loop also stops if Claude makes no tool calls for several turns in a row.</p>',
      cc: 'Requires v2.1.139+ and an accepted trust dialog; doesn\'t work with <code>disableAllHooks</code> or <code>allowManagedHooksOnly</code>. Check-in interval: <code>CLAUDE_CODE_GOAL_CHECKIN_MINUTES</code>.',
      others: 'Codex: <code>/goal</code> since version 0.128.0; if the command isn\'t in the list, enable it with the <code>features.goals</code> flag. There is no separate evaluator: the goal is stored as thread state, and the model marks it complete itself, but only after an audit against evidence (changed files, tests); an exhausted budget is not completion. Cursor CLI: <code>/goal [objective]</code> gives the agent a “long-lived objective,” status rolling out.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Before: the evaluator answered yes/no. Now there are three verdicts (including impossible), a stop after several turns without tools, deferred evaluation during background work, and a check-in every 30 minutes.',
      sources: [
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' },
        { title: 'OpenAI Cookbook: Using Goals in Codex', url: 'https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex' },
        { title: 'Cursor docs: CLI slash commands', url: 'https://cursor.com/docs/cli/reference/slash-commands' }
      ]
    },
    {
      type: 'steps',
      title: 'One round of /goal',
      items: [
        { title: 'You set a goal', html: '<code>/goal condition</code>: the turn starts right away, and the condition works as a directive.' },
        { title: 'Claude works', html: 'a regular turn: context, action, check.' },
        { title: 'The evaluator reads the transcript', html: 'the small fast model gets the transcript and the condition. It doesn\'t call tools.' },
        { title: 'Verdict', html: '<b>not met</b>—the reason goes into the next turn as a hint; <b>met</b>—the goal is cleared; <b>impossible</b>—the goal is cleared automatically.' },
        { title: 'Special cases', html: 'While background subagents are running, evaluation is deferred: a check-in every 30 minutes with backoff. Several turns without tool calls—stop. An unrecoverable error clears the goal; a transient one leads to an auto-retry or a pause.' }
      ]
    },
    {
      type: 'concept',
      id: 'goal-condition',
      title: 'How to write a /goal condition',
      essence: 'One measurable end state, a way to prove it in the output, and constraints that must not be violated. Plus a turn cap.',
      body: '<p>The evaluator sees only the transcript, so the condition has to be provable by Claude\'s output. Not “the code got better,” but “pytest exits with code 0.”</p><p>A good condition = <b>one measurable end state + a way to prove it + constraints that must not be violated</b>. The turn cap is written as text right in the condition: “or stop after 15 turns.” It is a safeguard for when “done” never comes and there is no impossible verdict.</p><ul><li>the condition limit is 4000 characters;</li><li>one goal per session;</li><li><code>/goal</code> with no arguments shows status, turns, tokens; <code>/goal clear</code> clears the goal.</li></ul>',
      when: ['there is a checkable exit criterion: tests, a linter, types'],
      whenNot: ['the criterion is subjective (“make it prettier”): the evaluator has nothing to prove it with'],
      cc: 'Headless: <code>claude -p "/goal …"</code> runs the whole loop. Add <code>--output-format stream-json --verbose</code>, or nothing is printed until the end.',
      others: 'The Codex cookbook recommends the same trio: the outcome, a way to verify it (a test, a benchmark, command output), and constraints that must not break.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' },
        { title: 'OpenAI Cookbook: Using Goals in Codex', url: 'https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex' }
      ]
    },
    {
      type: 'code',
      lang: 'text',
      title: 'A condition for a Python project',
      code: '/goal all tests in tests/api pass, pytest exit 0, ruff and mypy are clean,\nno files outside src/api are changed, or stop after 15 turns'
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'You set /goal “the code in app/api got cleaner and easier to understand, or stop after 20 turns.” Turn after turn, Claude makes more and more small edits, and the loop reaches the limit. What is wrong?',
      options: [
        { t: 'The condition can\'t be proven by Claude\'s output', ok: true, why: 'The evaluator doesn\'t call tools and judges only by the transcript, and “cleaner” can\'t be proven in a transcript. You need a measurable state: “ruff and mypy are clean, pytest exit 0, no files outside app/api are changed.”' },
        { t: 'Haiku is too weak as an evaluator: use a strong model', ok: false, why: 'A strong evaluator also sees only the transcript. No model can prove a subjective “cleaner” without a checkable criterion.' },
        { t: 'The turn cap is too large: the evaluator waits for the limit to run out', ok: false, why: 'A verdict is returned after every turn. The turn cap is only a safeguard in case “done” never comes.' },
        { t: 'It should have been run through /loop', ok: false, why: '/loop provides a time trigger, not a stop condition. The problem is in the wording of the condition, not in the mechanism.' }
      ]
    },
    { type: 'section', id: 'schedule', title: 'Schedules and proactive loops' },
    {
      type: 'concept',
      id: 'loop-vs-schedule',
      title: '/loop, desktop task, or cloud scheduled task',
      essence: 'Choose by two questions: must the work survive closing the laptop, and does it need access to local files.',
      body: '<p>Three mechanisms run a time-based loop:</p><ul><li><b><code>/loop</code></b>—locally, while the session is open; interval from 1 minute;</li><li><b>desktop scheduled task</b>—locally, with full file system access;</li><li><b>cloud scheduled task</b> (formerly routines)—on Anthropic infrastructure with a fresh clone; interval from 1 hour. It is triggered by a schedule, through the HTTP API, or by a GitHub event.</li></ul><p>Hence the decision tree. Doesn\'t need to survive closing the laptop—<code>/loop</code>. Needs to, and needs local files—desktop task. Needs to, but doesn\'t need local files—the cloud.</p>',
      cc: '<code>/schedule</code>, alias <code>/routines</code>. Cloud scheduled tasks are in research preview.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'Routines were renamed cloud scheduled tasks (/schedule, alias /routines, research preview); besides a schedule, they can be triggered by the HTTP API and GitHub events.',
      sources: [
        { title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' },
        { title: 'Claude Code docs: Routines', url: 'https://code.claude.com/docs/en/routines' }
      ]
    },
    {
      type: 'concept',
      id: 'loop-modes',
      title: '/loop without an interval, and Monitor',
      essence: 'Without an interval, Claude picks the pause between iterations itself; a bare /loop runs a maintenance prompt or your loop.md.',
      body: '<p><code>/loop</code> has three forms:</p><ul><li><code>/loop 5m …</code>—a fixed interval;</li><li><code>/loop …</code> without an interval—self-paced: Claude picks a pause from 1 minute to 1 hour itself;</li><li>a bare <code>/loop</code>—the built-in maintenance prompt or your <code>loop.md</code>.</li></ul><p>If the loop is actually waiting for an event (CI, a deploy, a line in a log), timer-based polling burns iterations for nothing. That is what the <b>Monitor</b> tool is for: a background script streams lines into the session, and Claude reacts to them instead of checking on a schedule.</p>',
      when: ['the rate of change is unpredictable: let Claude pick the pause', 'you are waiting for an event—Monitor instead of polling'],
      cc: 'Everything running in the background in the current session, including goal, <code>/loop</code>, and forks, is visible in <code>/tasks</code>.',
      cost: 'Each iteration is a model turn. Pick the interval to match how often things actually change.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'New: /loop without an interval picks a pause from 1 minute to 1 hour itself, a bare /loop runs a maintenance prompt or loop.md, and Monitor handles waiting for events.',
      sources: [{ title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' }]
    },
    {
      type: 'concept',
      id: 'proactive-composition',
      title: 'Composing a proactive loop',
      essence: 'The schedule provides the trigger, /goal holds the run\'s condition, the workflow generates solutions, and the judge weeds them out.',
      body: '<p>A proactive loop is assembled from familiar parts, each with its own role:</p><ul><li><b>schedule</b>—the trigger;</li><li><b><code>/goal</code></b>—the stop condition for the whole run;</li><li><b>dynamic workflow</b>—generation: several solutions in parallel worktrees;</li><li><b>judge agent</b>—an adversarial review that sends weak solutions back to the workflow;</li><li><b>auto mode</b>—so the workflow doesn\'t stall on permission requests.</li></ul><p>The human in this loop doesn\'t prompt the steps. They set the goal, the constraints, and the judge\'s criteria, and add the rungs one at a time.</p>',
      others: 'LangChain (11.2026) calls this shift “from tasks to goals”: a task is a bounded action (fix a bug), a goal is an ongoing outcome (maintain a blog), not a stopping condition as in <code>/goal</code>. An agent with a goal works in the background on heartbeats, cron, and events, and progress is measured with a metric plus explicit human feedback: blindly optimizing a metric is unwise. Ongoing responsibility doesn\'t mean the agent should always find something to do: “Sometimes doing nothing is the right action.”',
      status: 'principle',
      sources: [
        { title: 'Loop engineering: Getting started with loops', url: 'https://claude.com/blog/getting-started-with-loops' },
        { title: 'LangChain: From tasks to goals', url: 'https://www.langchain.com/blog/from-tasks-to-goals' }
      ]
    },
    {
      type: 'steps',
      title: 'Example: triaging bug reports every hour',
      items: [
        { title: '/schedule, every hour', html: 'check the bug report source.' },
        { title: '/goal', html: '“all reports in this run are triaged and answered.”' },
        { title: 'Dynamic workflow', html: 'three solutions in parallel worktrees.' },
        { title: 'Judge agent', html: 'adversarial review. Failed—back to the workflow; passed—the task is closed.' },
        { title: '/goal again', html: 'the evaluator checks whether everything has been triaged; if not, on to the next report.' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'ultracode won\'t work in a schedule',
      html: '<p>The <code>ultracode</code> keyword launches a workflow only in a prompt typed by hand. In <code>-p</code>, scheduled tasks, and webhooks, it has no effect. If a proactive loop needs to spin up a workflow, don\'t rely on this word in the task prompt.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Every night you need to run e2e tests against staging and triage the failures, even when the laptop is closed. Local files aren\'t needed; the repository is enough. What do you choose?',
      options: [
        { t: 'A cloud scheduled task via /schedule', ok: true, why: 'It runs on Anthropic infrastructure with a fresh clone and doesn\'t depend on the laptop. The interval starts at 1 hour, and a nightly run needs nothing more frequent.' },
        { t: '/loop with a daily interval in an open session', ok: false, why: '/loop lives as long as the session is open: close the laptop, and the loop stops.' },
        { t: 'Desktop scheduled task', ok: false, why: 'By the decision tree, you pick a desktop task when you need access to the local file system. Here you don\'t, and the cloud doesn\'t depend on your machine.' },
        { t: '/goal “all e2e tests green”', ok: false, why: '/goal provides a stop condition, not a trigger: someone has to start it every night.' }
      ]
    },
    { type: 'section', id: 'gates', title: 'Hook gates' },
    {
      type: 'concept',
      id: 'control-levels',
      title: 'Levels of control: from prompt to hook',
      essence: 'Prompt criteria → /goal → a hook with exit code 2. Only a hook guarantees “can\'t close until it\'s green.”',
      body: '<ol><li><b>Prompt criteria</b>—“only approve plans with test coverage.” Flexible, but it rests on the model\'s judgment. This is how the lead\'s plan approval works.</li><li><b><code>/goal</code></b>—a separate evaluator model checks the condition after every turn, but only by the transcript.</li><li><b>A hook with exit code 2</b>—a deterministic script: not the model\'s judgment, but an exit code.</li></ol><p>Hooks are no longer only <code>command</code>. The <code>agent</code> type (experimental) launches a checker subagent with Read/Grep/Glob: unlike the <code>/goal</code> evaluator, it looks into the files itself. There are also <code>prompt</code> (which <code>/goal</code> is built on), <code>http</code>, and <code>mcp_tool</code>.</p>',
      cc: 'New hook events: <code>PostToolBatch</code>, <code>StopFailure</code>, <code>PermissionDenied</code>, <code>PreModelSwitch</code>, and others.',
      cost: 'The stricter the level, the less flexibility: a script won\'t understand “almost green,” but you can\'t talk it around either.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Besides command hooks, there are now agent (a checker subagent with Read/Grep/Glob), http, and mcp_tool types, as well as new events like PostToolBatch and StopFailure.',
      sources: [
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' }
      ]
    },
    {
      type: 'concept',
      id: 'hook-gates',
      title: 'Gates on task hooks',
      essence: 'TaskCreated, TaskCompleted, and TeammateIdle with exit code 2 prevent creating a task, closing it, or going idle, and return feedback.',
      body: '<p>Hooks on task list events turn the done criterion into code. The script receives the event, runs its own check, and exits with code 2: the action is blocked, and the agent gets feedback.</p><p>The canonical gate is <code>TaskCompleted</code> running pytest + ruff + mypy. Until it is green, the task can\'t be closed, and the agent learns exactly what failed. <code>TeammateIdle</code> doesn\'t let a teammate go idle and keeps it working. <code>TaskCreated</code> rejects a poorly specified task right at the entrance.</p>',
      when: ['before enabling agent teams: first, <code>TaskCompleted</code> with exit code 2 on red tests'],
      cc: 'Next to it is plan approval: a teammate stays in read-only plan mode until the lead approves the plan. The lead decides on its own, by the criteria from your prompt.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }
      ]
    },
    {
      type: 'table',
      title: 'What exit code 2 does',
      head: ['Hook', 'When it fires', 'What exit code 2 does'],
      rows: [
        ['<code>TaskCreated</code>', 'a task is being created', 'prevents the creation and sends feedback'],
        ['<code>TaskCompleted</code>', 'a task is being marked as completed', 'prevents the closing and sends feedback'],
        ['<code>TeammateIdle</code>', 'a teammate is about to go idle', 'sends feedback and keeps it working']
      ]
    },
    {
      type: 'table',
      title: 'A minimal set of commands',
      head: ['Command', 'What it gives you', 'What changed since July'],
      rows: [
        ['<code>/goal</code> with no arguments', 'goal status, turns, tokens spent', '—'],
        ['<code>/goal clear</code>', 'clear the goal', '—'],
        ['<code>/loop</code>', 'a local loop while the session is open', 'without an interval—self-paced; bare—a maintenance prompt or <code>loop.md</code>'],
        ['<code>/schedule</code>', 'cloud scheduled task', 'formerly routines; alias <code>/routines</code>'],
        ['<code>/tasks</code>', 'everything in the background in the current session', 'since 2.1.329, also shows goal, <code>/loop</code>, forks'],
        ['<code>/usage</code>', 'spend by skills, subagents, MCP', '—'],
        ['<code>/workflows</code>', 'the dynamic workflows progress screen', 'previously: spend per agent'],
        ['<kbd>Shift+Tab</kbd>', 'switches the permission mode', 'delegate mode is no longer in the docs: to keep the lead from doing the work itself, tell it in words']
      ]
    },
  ]
});
