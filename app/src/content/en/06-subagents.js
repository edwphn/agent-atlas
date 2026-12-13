ATLAS.addChapter({
  lang: 'en',
  id: 'subagents',
  num: 6,
  part: 'cc',
  title: 'Subagents and fork',
  subtitle: 'A separate context—only a summary goes up',
  lead: 'A subagent is a separate window for side work: the rough work stays there, and a summary comes back up. You use it for parallel work, noisy output, a fresh reviewer and narrow permissions, not to save the window. This chapter covers how to define a subagent, what it sees at startup, how a fork differs from it, and what has changed since July: nesting, fork mode, the order of model selection.',
  checked: '2026-11-26',
  related: ['split', 'teams', 'workflows'],
  blocks: [
    { type: 'section', id: 'basics', title: 'What it is and how to define one' },
    {
      type: 'concept',
      id: 'what',
      title: 'Subagent: its own window, only a summary goes up',
      essence: 'A separate instance with its own context window, prompt, tools, and permissions. It does the rough work on its side and returns only a report to the caller.',
      body: '<p>The main session calls the <code>Agent</code> tool and writes a delegation prompt. The subagent works in its own window: it searches, reads files, checks logs. All that output stays with it. Only the final report reaches main\'s window, so main grows by the summary, not by the raw output.</p><p>Main holds the plan: turn by turn, Claude decides whom to launch and with what, and synthesizes the results itself. A subagent reports only to whoever called it. Create your own definition when you keep spinning up the same worker with the same instructions.</p>',
      when: [
        'a side task would flood main with searches, logs, or files you won\'t come back to',
        'you need strict tool or permission restrictions',
        'independent pieces can run in parallel with a fresh context',
        'you need a reviewer that hasn\'t seen how the code was written'
      ],
      whenNot: [
        'frequent iteration and shared context between phases',
        'a quick, targeted edit where latency matters',
        'only to “protect the window” or to get a better answer (<a href="#/ch/outdated/subagent-default">outdated approach</a>)'
      ],
      cost: 'Each subagent is a separate token spend, and sometimes a time cost: a fresh subagent has to gather context again that main already had. Many detailed reports will also eat into main\'s context.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'The best practices (11.2026) no longer recommend a subagent to protect the window or for a “better answer”: it pays off through parallelism, noisy output, a fresh reviewer and narrow permissions.',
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
      title: 'Built-in agents',
      essence: 'Explore, Plan, general-purpose, and the new claude are available with no setup at all. Explore and Plan don\'t load CLAUDE.md, so exploration stays cheap.',
      body: '<p>Built-in agents inherit the parent\'s permissions plus their own tool restrictions.</p><ul><li><b>Explore</b>—code exploration, read-only. Claude sets the thoroughness: quick, medium, or very thorough.</li><li><b>Plan</b>—exploration for plan mode, read-only.</li><li><b>general-purpose</b>—multi-step tasks with exploration and actions.</li><li><b>claude</b>—an all-purpose agent, the default for background sessions.</li><li>the utility agents statusline-setup and claude-code-guide.</li></ul><p>Explore and Plan skip the parent\'s CLAUDE.md and git status. Explore\'s model is inherited from main, capped at Opus on the Claude API; if main is on Fable, Explore runs on Opus on a subscription. A custom agent named <code>Explore</code> overrides the built-in one, together with its own <code>model</code> field.</p>',
      cc: 'Deny one: <code>permissions.deny: ["Agent(Explore)"]</code>. Remove Explore and Plan: <code>CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS=1</code>. Remove all built-in agents in headless mode and the Agent SDK: <code>CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS=1</code>.',
      others: 'Other tools have built-in agents too: Codex has <code>default</code>, <code>worker</code> and <code>explorer</code>; Cursor has Explore and Browser; Gemini CLI has <code>codebase_investigator</code>, <code>cli_help</code>, <code>generalist</code> and <code>browser_agent</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'A built-in claude agent was added, the default for background sessions; with main on Fable, Explore runs on Opus on a subscription.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'definition',
      title: 'Definition: scope and frontmatter',
      essence: 'A Markdown file: the frontmatter sets tools, model, and permissions; the body becomes the system prompt. When the name matches, the higher scope wins.',
      body: '<p>The file body is the system prompt. The subagent gets it plus basic environment details, not the full Claude Code prompt. Only <code>name</code> and <code>description</code> are required; Claude uses <code>description</code> to decide whether to delegate, so the wording determines whether the agent gets called at all.</p><p>Precedence for the same <code>name</code>: managed settings → the <code>--agents</code> flag (JSON, session only) → <code>.claude/agents/</code> → <code>~/.claude/agents/</code> → plugin. Project directories are searched upward to the repository root, and subfolders are scanned recursively, but the identifier comes only from <code>name</code>. For a plugin, the subfolder is part of the id (<code>my-plugin:review:security</code>), and the <code>hooks</code>, <code>mcpServers</code>, and <code>permissionMode</code> fields are ignored.</p>',
      cc: 'A file edit is picked up by the next delegation, no restart needed. <code>/doctor</code> finds collisions between identical <code>name</code> values. Keep project definitions in git.',
      others: 'The format is almost the same everywhere. Codex: TOML files in <code>.codex/agents/</code> and <code>~/.codex/agents/</code>. Cursor: Markdown in <code>.cursor/agents/</code>; it also reads <code>.claude/agents/</code>, and <code>.cursor/</code> wins on a name clash. Copilot in VS Code: <code>.github/agents/*.agent.md</code>. Gemini CLI: Markdown in <code>.gemini/agents/</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'New fields omitClaudeMd, autoCompactWindow, experimental.cacheTtl, and the permissionMode value manual; name is up to 256 characters, with no “:”.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'code',
      lang: 'md',
      title: '.claude/agents/security-reviewer.md',
      code: '---\nname: security-reviewer\ndescription: Security review of a diff. Use proactively after code changes.\ntools: Read, Grep, Glob, Bash\nmodel: sonnet\neffort: high\nmaxTurns: 30        # returns a partial result when exhausted\nmemory: project\n---\nYou are a security reviewer for a FastAPI project. Check the diff for injection,\nauthorization flaws, and leaked secrets. Output the findings as a list\nwith severity. Never modify files.'
    },
    {
      type: 'table',
      title: 'Frontmatter fields without a section of their own',
      head: ['Field', 'What it does'],
      rows: [
        ['<code>name</code>', 'up to 256 characters, no <code>:</code>; hooks receive it as <code>agent_type</code>'],
        ['<code>maxTurns</code>', 'limit on agentic turns; when it runs out, the agent returns a partial result, and it can be continued'],
        ['<code>background</code>', '<code>true</code>—always run in the background'],
        ['<code>effort</code>', '<code>low</code> … <code>max</code>, overrides the session setting'],
        ['<code>isolation</code>', '<code>worktree</code>—a temporary git worktree; branches from the default branch, not from the parent\'s HEAD'],
        ['<code>experimental.cacheTtl</code>', 'extends the agent\'s prompt cache from 5 minutes to an hour'],
        ['<code>omitClaudeMd</code>, <code>autoCompactWindow</code>', 'new fields; <code>autoCompactWindow</code> also applies to an in-process teammate'],
        ['<code>initialPrompt</code>', 'the first turn, sent automatically when the agent runs as the main session via <code>--agent</code>']
      ]
    },
    { type: 'section', id: 'config', title: 'Model, tools, permissions' },
    {
      type: 'concept',
      id: 'model',
      title: 'Which model a subagent gets',
      essence: 'Call parameter → model in the definition → env → main\'s model. Env no longer comes first: the agent definition overrides it.',
      body: '<p>Resolution order:</p><ol><li>the <code>model</code> parameter of the specific call;</li><li>the <code>model</code> field in the definition (<code>sonnet</code>, <code>opus</code>, <code>haiku</code>, <code>fable</code>, a full ID, or <code>inherit</code>; the default is <code>inherit</code>);</li><li>the <code>CLAUDE_CODE_SUBAGENT_MODEL</code> variable;</li><li>the main session\'s model.</li></ol><p>Each value is checked against the organization\'s <code>availableModels</code>: a disallowed one is skipped, and the inherited model is used. Extended thinking is inherited from main; there is no separate per-subagent setting. A typical cost lever: a strong model in main, a cheap one in <code>model</code> for workers with a narrow task.</p>',
      cc: 'To give the env model to all subagents regardless of their definitions: <code>CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1</code>. Default subagent effort: <code>CLAUDE_CODE_SUBAGENT_EFFORT</code>.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'The CLAUDE_CODE_SUBAGENT_MODEL env used to come first; now it is third, and CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1 makes it take precedence.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'tools',
      title: 'Two tool filters',
      essence: 'Main\'s pool goes through a filter for all subagents, and for background ones through a second one as well. The same definition yields a different tool set in the foreground and in the background.',
      body: '<p><b>Filter 1</b> strips these from any subagent, even if the tool is listed in <code>tools</code>: <code>AskUserQuestion</code>, <code>EnterPlanMode</code>, <code>ExitPlanMode</code> (except with <code>permissionMode: plan</code>), <code>ScheduleWakeup</code>, <code>Workflow</code>, <code>propose_skills</code>, and a few internal ones.</p><p><b>Filter 2</b> applies to background agents: all MCP tools stay; of the built-in ones, only a short list: Read, Grep, Glob, Bash, Edit, Write, WebFetch, WebSearch, Skill, Monitor, SendMessage, LSP, skill and plugin search, <code>SubagentHandback</code>, and a few more.</p><p>A fork bypasses both filters and gets main\'s exact pool. The removal is silent. If no entry in <code>tools</code> resolves, the subagent usually does not start, and <code>Agent</code> returns an error listing the unresolved entries.</p>',
      cc: '<code>disallowedTools</code> is applied first, then <code>tools</code> against what is left; a tool in both lists is removed. A whole MCP server: <code>mcp__&lt;server&gt;</code> or <code>mcp__&lt;server&gt;__*</code>; all MCP in a denylist: <code>mcp__*</code>.',
      cost: 'With fork mode, named subagents in interactive sessions run in the background, so filter 2 applies almost always. Check that the tool you need has not been stripped.',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'TaskOutput left filter 1 and propose_skills was added; background agents got LSP, skill and plugin search, and SubagentHandback.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'permissions-hooks',
      title: 'Permissions and hooks',
      essence: 'permissionMode sets the mode, but the parent\'s mode is often stronger. A PreToolUse hook gives finer control than the tools list.',
      body: '<p>Modes: <code>default</code>, <code>acceptEdits</code>, <code>auto</code>, <code>dontAsk</code>, <code>bypassPermissions</code>, <code>plan</code>, and the new value <code>manual</code>. If the parent is in <code>bypassPermissions</code> or <code>acceptEdits</code>, this cannot be overridden. If the parent is in auto mode, the subagent is in auto too, and its <code>permissionMode</code> is ignored. A message from the parent agent is an instruction about the task, but never a permission approval on your behalf.</p><p><b>Hooks.</b> In frontmatter: <code>PreToolUse</code>, <code>PostToolUse</code>, and <code>Stop</code> (becomes <code>SubagentStop</code>); they apply while the agent is active. In settings.json: <code>SubagentStart</code> and <code>SubagentStop</code> with a matcher on the agent name. A technique: the agent is given Bash, and a <code>PreToolUse</code> script exits with code 2 on <code>INSERT|UPDATE|DELETE|DROP|…</code>. The call is blocked, and stderr goes to Claude.</p>',
      cc: '<code>permissions.denyInsteadOfPrompting</code>: a call that would wait for permission is denied, and the turn continues. Suits autonomous subagents. In auto mode, the classifier checks a subagent at delegation (it can block it) and on return (it only warns).',
      cost: '<code>tools</code> is coarse control (Bash or no Bash); a hook is fine control (which commands exactly).',
      status: 'stable',
      delta: 'changed',
      deltaNote: 'New permissionMode value: manual; the permissions.denyInsteadOfPrompting setting for autonomous agents.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'How we built Claude Code auto mode', url: 'https://www.anthropic.com/research/claude-code-auto-mode' }
      ]
    },
    {
      type: 'concept',
      id: 'skills-mcp-memory',
      title: 'Skills, MCP, and memory',
      essence: 'skills preloads knowledge, mcpServers gives tools to this agent only, and memory is a directory that persists across sessions.',
      body: '<ul><li><b><code>skills</code></b> injects the full content of the skills at startup. The field controls what is preloaded, not what is available: through the <code>Skill</code> tool the agent will find the rest too. To forbid that, remove <code>Skill</code> from <code>tools</code>. Skills with <code>disable-model-invocation: true</code> cannot be preloaded.</li><li><b><code>mcpServers</code></b>: an inline server starts when the agent starts and shuts down when it finishes; a string reference reuses main\'s connection. Tool descriptions don\'t consume main\'s context.</li><li><b><code>memory</code></b>: <code>user</code>—<code>~/.claude/agent-memory/&lt;agent&gt;/</code>, <code>project</code>—<code>.claude/agent-memory/&lt;agent&gt;/</code> (the recommended default, travels via git), <code>local</code>—the same, but outside git. The first 200 lines or 25 KB of <code>MEMORY.md</code> are added to the prompt, and Read/Write/Edit are enabled automatically.</li></ul>',
      when: ['a reviewer with <code>memory: project</code> accumulates the project\'s patterns', 'a heavy MCP (browser, GitHub) is needed by one agent, not the whole session'],
      cc: 'Subagent memory is part of auto memory: if auto memory is off, the <code>memory</code> field has no effect. The <code>--strict-mcp-config</code>, managed MCP, and allow/deny policies also apply to servers from frontmatter.',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code docs: Skills', url: 'https://code.claude.com/docs/en/skills' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'settings.json sets CLAUDE_CODE_SUBAGENT_MODEL=haiku to save money. security-reviewer has model: opus in its frontmatter. Claude calls it without a model parameter. Which model does it run on?',
      options: [
        { t: 'opus', ok: true, why: 'The model field in the definition ranks above env. To give haiku to everyone, you need CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1.' },
        { t: 'haiku: env always wins', ok: false, why: 'That was the case in the July notes. Now env is third, after the call parameter and the model field.' },
        { t: 'the main session\'s model', ok: false, why: 'Main\'s model is the last step; it is reached only if nothing above it is set.' },
        { t: 'haiku, because background subagents always run on a cheap model', ok: false, why: 'Background affects the tool set (filter 2), not the model.' }
      ]
    },
    { type: 'section', id: 'run', title: 'Invocation, context and fork' },
    {
      type: 'concept',
      id: 'invoke',
      title: 'Invocation, foreground, and background',
      essence: 'A subagent is called by description, by name, via an @-mention, or made the main session. With fork mode, Claude in interactive sessions doesn\'t wait for it: everything goes to the background.',
      body: '<p>Ways, from softest to strictest: Claude delegates on its own based on <code>description</code>; you name the agent in the prompt, but Claude decides; <code>@agent-&lt;name&gt;</code> guarantees that this exact agent runs, but not the content of the delegation prompt; <code>--agent &lt;name&gt;</code> runs the whole session with its prompt, tools, and model, and its prompt fully replaces the default one.</p><p>In the background, main is not blocked. A permission request pops up in main with the agent\'s name: approve it, or press Esc to deny that one call without killing the agent. The result arrives as a notification in one of the following turns. With fork mode, Claude in interactive sessions doesn\'t wait for subagents at all; they all run in the background.</p>',
      cc: 'To make Claude wait for the result again, turn off fork mode: <code>CLAUDE_CODE_FORK_SUBAGENT=0</code>. <kbd>Ctrl+B</kbd> sends a task to the background; <code>CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1</code> turns background off entirely. For proactive use, put “use proactively” in <code>description</code>. Default agent for a project: <code>"agent"</code> in <code>.claude/settings.json</code>.',
      status: 'stable',
      since: '2.1.302',
      delta: 'changed',
      deltaNote: 'Claude used to run a subagent in the foreground when the result was needed right away; with fork mode, all subagents in interactive sessions run in the background.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'context-resume',
      title: 'Startup context and resume',
      essence: 'A non-fork subagent starts with a clean window; main\'s history does not reach it. Resume continues it with its entire own history.',
      body: '<p>The subagent\'s window is assembled from scratch; its size is set by the subagent\'s model. Of main\'s conversation, it knows only what Claude wrote in the task message. CLAUDE.md reaches everyone except Explore and Plan; main reads their reports with the full CLAUDE.md already in place, so most rules don\'t need to reach the scout. Write constraints (“don\'t touch <code>vendor/</code>”) into the delegation prompt explicitly, on a separate line: they are what a retelling loses first (<a href="#/ch/split/telephone">telephone</a>).</p><p><b>Resume.</b> Each call creates a new instance. To continue an old one, Claude sends <code>SendMessage</code> by ID or name, and the finished agent continues in the background with its full history: calls, results, reasoning. Agent teams are not needed for this. Explore and Plan are single-use. <code>SendMessage</code> does not wake an agent you stopped yourself (<code>x</code> in <code>/tasks</code>).</p>',
      cc: 'Transcripts: <code>~/.claude/projects/{project}/{sessionId}/subagents/agent-{agentId}.jsonl</code>; main\'s compaction doesn\'t touch them, and they are cleaned up via <code>cleanupPeriodDays</code>. In <code>/tasks</code>, the “Earlier in this session” row opens a finished agent, and you can message it even after a restart. An agent that hit <code>maxTurns</code> can be continued too.',
      status: 'stable',
      since: '2.1.319',
      delta: 'changed',
      deltaNote: '/tasks gained an “Earlier in this session” row: you can message a finished subagent even after a restart.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'versus',
      title: 'What gets into a subagent\'s window',
      left: { title: 'Gets in', items: [
        'its system prompt and environment details, not the full Claude Code prompt',
        'the task message—the delegation prompt from Claude',
        'CLAUDE.md from the whole hierarchy and a git status snapshot (except Explore and Plan)',
        'skills from the <code>skills</code> field',
        'a list of main and named siblings, if <code>tools</code> includes <code>SendMessage</code>'
      ] },
      right: { title: 'Stays out', items: [
        'main\'s conversation history',
        'output style',
        'main\'s auto memory',
        'the parent\'s window size'
      ] }
    },
    {
      type: 'concept',
      id: 'fork',
      title: 'Fork vs. a named subagent',
      essence: 'A fork inherits main\'s whole conversation, prompt, tools, and model. A named subagent starts from zero and knows only the task prompt.',
      body: '<p>A named subagent gets its definition and the delegation prompt. A fork gets main\'s whole history, the same system prompt, the same tools (bypassing both filters), and the same model. Both return only the final result.</p><p>A fork\'s prefix matches the parent\'s, so its first request reuses main\'s prompt cache. For a task that needs the same context, a fork is cheaper than a fresh subagent. Fork mode is now on by default, and Claude decides on its own when to fork. A fork does not spawn further forks.</p>',
      when: [
        'a named agent would need too much background',
        'try several approaches in parallel from the same point',
        'a consultant that needs the whole picture: a second opinion mid-task'
      ],
      whenNot: [
        'you need a narrow tool set or a different model',
        'you need a fresh look without main\'s reasoning: review, blackbox testing'
      ],
      cc: '<code>/subtask</code> launches a fork subagent; <code>/fork</code> copies the whole session into a new background one (visible in agent view). A fork can be given <code>isolation: worktree</code>. To forbid forks: <code>Agent(fork)</code> in deny, or <code>CLAUDE_CODE_FORK_SUBAGENT=0</code>.',
      others: 'In Cursor, Copilot in VS Code and Gemini CLI, a subagent starts with a clean history; the Codex docs don\'t offer an option to inherit the conversation either. <a href="https://cognition.com/blog/multi-agents-working">Cognition</a> gives a consultant (“smart friend”) a fork of the full context and a reviewer a clean context.',
      status: 'stable',
      since: '2.1.302',
      delta: 'changed',
      deltaNote: 'Fork mode is on by default, and Claude forks on its own; /subtask launches a fork subagent, and /fork now copies the session into a new background one.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'table',
      title: 'Fork and named subagent',
      head: ['', 'Fork', 'Named subagent'],
      rows: [
        ['Context', 'main\'s whole history', 'fresh + task prompt'],
        ['Prompt and tools', 'same as main, no filters', 'from the definition, with filters'],
        ['Model', 'same as main', 'by resolution order'],
        ['Prompt cache', 'shared with main', 'its own'],
        ['Returns', 'final result', 'final result']
      ]
    },
    {
      type: 'concept',
      id: 'nesting',
      title: 'Nesting and limits',
      essence: 'By default, subagents spawn their own, up to 3 levels below main. There is no per-session limit anymore: only depth and 20 concurrent hold it back.',
      body: '<p>Why: a delegated task breaks into subtasks of its own, for example a reviewer sends a verifier to each finding. The grandchildren\'s output does not reach main; what comes up is the top subagent\'s summary. Each level compresses the result for its own caller.</p><p>There are two limits. <b>Depth</b>: up to 3 levels below main. <b>Concurrency</b>: 20 subagents; beyond that, a spawn fails with <code>Concurrent subagent limit reached</code> and an instruction not to retry. Resuming a finished agent takes a slot without a check, so the counter can go over the limit. The limit of 200 spawns per session has been removed.</p>',
      cc: 'Turn off nesting: <code>CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1</code>. Forbid children for one agent: remove <code>Agent</code> from its <code>tools</code>. Concurrency: <code>CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS</code>; with <code>ultracode</code>, the limit of 20 does not apply. The panel below the input box shows the tree with a descendant counter <code>(+N)</code>.',
      cost: 'Main sees only the top-level summary; the grandchildren\'s details stay in their transcripts.',
      others: 'Gemini CLI: subagents can\'t call other subagents. Copilot in VS Code: nesting is off by default; with <code>chat.subagents.allowInvocationsFromSubagents</code> it goes up to 5 levels.',
      status: 'stable',
      since: '2.1.219',
      delta: 'changed',
      deltaNote: 'Nesting is now on by default, up to 3 levels; the limit of 200 subagents per session (CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION) has been removed.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'Claude Code changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'numbers',
      title: 'Numbers',
      items: [
        { value: '3', label: 'levels of nesting below main by default', source: 'https://code.claude.com/docs/en/sub-agents' },
        { value: '20', label: 'subagents at once; the limit does not apply with ultracode', source: 'https://code.claude.com/docs/en/sub-agents' },
        { value: '5 min', label: 'default lifetime of a subagent\'s prompt cache; extendable to an hour', source: 'https://code.claude.com/docs/en/sub-agents' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'A subagent\'s report is untrusted text',
      html: '<p>The subagent read files, pages, and command output you never saw. Before Claude reads the report, it is scanned: text tagged as <code>&lt;system-reminder&gt;</code> and <code>Human:</code> or <code>Assistant:</code> lines are escaped with a backslash, and if the report imitates a system tag or mentions <code>bypassPermissions</code>, a marker is placed at the start. The scanner removes nothing and does not judge whether the text is harmful. Permissions and the sandbox are what protect you: a call the report nudges toward still goes through the checks. Anthropic calls this risk multi-agent trust escalation: a subagent\'s output is trusted more than raw tool output.</p>'
    },
    {
      type: 'concept',
      id: 'patterns',
      title: 'Patterns and choosing a mechanism',
      essence: 'Three working patterns: isolate the noisy, explore in parallel, chain together. But first check whether a single agent with skills can handle it.',
      body: '<ul><li><b>Noise isolation</b>: tests, fetching docs, log analysis—the verbose output stays with the subagent.</li><li><b>Parallel exploration</b>: several subagents on independent areas; Claude synthesizes.</li><li><b>Chain</b>: subagent A finds problems, B fixes them.</li></ul><p>Choosing: frequent iteration and shared context—main; self-contained work whose output isn\'t needed—a subagent; a reusable prompt in main\'s context—a skill; a quick question about what is already in the conversation—<code>/btw</code>; workers need to talk to each other—agent teams; dozens of agents following a repeatable plan—dynamic workflow.</p>',
      when: [
        'quality measurably drops from a bloated context',
        'you need parallel tasks with fresh, disposable contexts',
        'the agent gets confused by its tools, or instructions in the prompt conflict'
      ],
      whenNot: [
        'splitting “by org chart”: planner, implementer, tester',
        'a feature and its tests are one context; one agent does them'
      ],
      cc: 'Practices from the docs: one subagent, one task; a detailed <code>description</code>; minimal permissions; project definitions in git.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'In 2026, Anthropic advises starting with a single loop with skills and tool search, and using subagents only for three reasons; dynamic workflows appeared for dozens of agents.',
      sources: [
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' },
        { title: 'When to fold subagents into your main agent loop', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' },
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'You spent an hour discussing a module\'s architecture with the main session and rejected two options. Now you want to try three implementations in parallel, and each needs everything you agreed on. What do you launch?',
      options: [
        { t: 'Three forks, each with isolation: worktree', ok: true, why: 'A fork inherits main\'s whole history and reuses its prompt cache, so the background is not lost and costs less. Worktree keeps the edits apart in separate copies of the repository.' },
        { t: 'Three general-purpose subagents with a detailed delegation prompt', ok: false, why: 'A named subagent knows only the task prompt. Retelling an hour-long discussion loses details and does not use main\'s cache.' },
        { t: 'An agent team of three teammates', ok: false, why: 'A teammate does not get the lead\'s history either, only the spawn prompt and project context. And it is the most expensive option.' },
        { t: '/btw three times in a row', ok: false, why: '/btw sees the context but works without tools, and its answer does not enter the history. You can\'t build an implementation that way.' }
      ]
    }
  ]
});
