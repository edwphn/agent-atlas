ATLAS.addChapter({
  lang: 'en',
  id: 'split',
  num: 5,
  part: 'design',
  title: 'When to split and when not to',
  subtitle: 'One agent first; subagents only for three reasons',
  lead: 'Multi-agent wins by spreading tokens across independent contexts, but it pays for this with several times the spend and with losses at every handoff. In 2026, Anthropic puts it more strictly than the July notes: a single agent loop by default, subagents only for three reasons. This chapter covers how to make that decision, which axis to split along and what independent data say.',
  checked: '2026-11-26',
  related: ['subagents', 'teams', 'verification', 'outdated'],
  blocks: [
    { type: 'section', id: 'whether', title: 'One agent or a team' },
    {
      type: 'callout', tone: 'new', title: 'The emphasis has shifted since July',
      html: '<p>Articles 2 and 3 from the notes are not outdated, but without a counterweight they push toward multi-agent designs where those lose. Anthropic now recommends a single agent loop with skills and tool search by default. Even with many domains, skills and tools in one loop come first, and subagents only for three reasons.</p><p>In November 2026, the Claude Code best practices went a step further: they no longer recommend subagents to protect the window or to get a “better answer” (<a href="#/ch/outdated/subagent-default">outdated approach</a>). Independent studies from 2025–26 say the same: a team wins only on decomposable tasks.</p>'
    },
    {
      type: 'concept',
      id: 'single-loop',
      title: 'One loop first: skills and tool search',
      essence: 'One model, one context. Procedures go into skills, reference material into search, limits and hard constraints into the harness and tools.',
      body: '<p>The same agent that executes also writes and revises the plan. The plan has nowhere to get lost: it is not handed between agents.</p><ul><li>limits (turns, budget, write gates) live in the harness;</li><li>tool calls go out in parallel batches;</li><li>the order of actions and domain procedures go into skills;</li><li>hard constraints (validation, approval) live inside the tools;</li><li>reference material is available through a search tool.</li></ul><p><b>Progressive disclosure:</b> skills and tool search load on demand. More than 30–50 tool definitions in the prompt degrade tool selection. In several enterprise deployments, a single agent with skills often beat both “one prompt for everything” and the subagent setup: on quality, and often cheaper and faster too (roughly twofold in one case).</p>',
      when: ['by default, including when there are many domains', 'the task is tightly connected: the steps depend on shared context'],
      whenNot: ['quality measurably drops for one of the three reasons in the next block'],
      cc: 'Skills and tool search with deferred loading. Claude Code\'s own system prompt was cut by more than 80% for the new models. Most current models have a 1M window and compaction kicks in on its own, so the window rarely runs out; <code>/clear</code> between tasks is still worth it.',
      others: 'OpenAI: “maximize a single agent’s capabilities first.” Azure Architecture Center: a single agent with tools is “often the right default” for enterprise. Google: “start with a single agent.”',
      status: 'principle',
      since: '2026-10',
      delta: 'changed',
      deltaNote: 'In July: “move up a level when the current one stops coping.” Now: even with many domains, skills and tool search in one loop come first.',
      sources: [
        { title: 'Building agents: When to fold subagents into your main agent loop (22.10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' },
        { title: 'Building Effective Agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Best practices', url: 'https://code.claude.com/docs/en/best-practices' }
      ]
    },
    {
      type: 'concept',
      id: 'three-reasons',
      title: 'Three legitimate reasons for a subagent',
      essence: 'Noise in the context measurably hurts quality; you need parallel disposable contexts; the agent gets confused by its tools or instructions.',
      body: '<p>A subagent is justified only if things are worse without it for one of three reasons:</p><ol><li><b>Context bloat.</b> Noise in the context (search results, logs, unrelated files) measurably hurts quality. The subagent spends its own window on it and returns a summary.</li><li><b>Parallel tasks with fresh, disposable contexts.</b> The worker\'s context is not needed after the task; only the result matters.</li><li><b>Confusion.</b> The agent gets confused by its tools, or instructions in the prompt conflict. The subagent gets its own prompt and its own tool set.</li></ol><p>Two reasons are not on the list: “protect the window” and “get a better answer” (<a href="#/ch/outdated/subagent-default">outdated approach</a>). The window now rarely runs out, and the same model on the same task won\'t get any smarter. A fresh reviewer helps for a different reason: it hasn\'t seen your reasoning. An eval confirms the reason, not a gut feeling.</p>',
      cc: 'The best practices list when subagents pay off: parallel work, long output kept out of main, a reviewer that hasn\'t seen how the code was written, and fewer tools than main has. You pay in tokens, sometimes in time too: a fresh subagent has to gather context again that main already had.',
      others: 'Thoughtworks Radar (11.2026) keeps “subagents for better context management” in Trial: the benefit hasn\'t been measured systematically yet. Its advice: 2–4 subagents at a time, and tasks that need the same understanding of the code stay in one agent.',
      status: 'principle',
      since: '2026-10',
      delta: 'changed',
      deltaNote: 'In the notes, the reasons read as benefits (compression, separation of concerns, token scale, the five benefits from the docs). Now it is a closed list of three conditions, and “protect the window” and “a better answer” no longer count as reasons.',
      sources: [
        { title: 'Building agents: When to fold subagents into your main agent loop (22.10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' },
        { title: 'Claude Code docs: Best practices — What you can stop doing', url: 'https://code.claude.com/docs/en/best-practices' },
        { title: 'Thoughtworks Technology Radar: Subagents for better context management (04.11.2026)', url: 'https://www.thoughtworks.com/radar/techniques/subagents-for-better-context-management' }
      ]
    },
    {
      type: 'callout', tone: 'warn', title: 'Anti-patterns',
      html: '<ul><li><b>Conway\'s law:</b> the agent architecture copies the org structure.</li><li><b>Subagent sprawl:</b> there are more subagents than reasons.</li><li><b>Frankenprompt:</b> every team appends its own sentence to the prompt.</li><li><b>Local evals with no owner.</b></li><li><b>Parallel writers:</b> several agents edit the same code without a coordinator (<a href="#/ch/outdated/swarms">swarms</a>).</li></ul>'
    },
    {
      type: 'concept',
      id: 'scaling-data',
      title: 'Independent data: single agent or team',
      essence: 'A team wins on decomposable tasks and loses on sequential ones. With an equal token budget, a single agent is no worse than a team.',
      body: '<p><b>Kim et al.</b> (Google Research, Google DeepMind, MIT; 260 configurations, 6 benchmarks, models from three families):</p><ul><li>decomposable task (financial analysis): up to +80.8% over a single agent; sequential planning (PlanCraft): −39 to −70%; on average −0.3%;</li><li>errors are amplified 17.2 times with independent parallel agents, 7.8 with decentralized ones, 4.4 with a central orchestrator. These are errors per execution step; by share of failed tasks the gap is smaller, 1.1–1.3x;</li><li>if a single agent is already above ~45%, extra agents more often hurt. The threshold comes from a regression; it is not a law.</li></ul><p><b>Tran &amp; Kiela</b>: with an equal budget of thinking tokens, a single agent is no worse than a team on multi-hop tasks. <b>MAST</b> (1,642 traces, 14 failure modes): 44% of failures are system design, 32% inter-agent misalignment, 24% verification. All of these are preprints.</p>',
      when: ['the task decomposes into independent parallel streams', 'a single agent has room to grow: it is well below ~45%'],
      whenNot: ['the steps are sequential: each waits for the result of the previous one', 'a single agent already does well', 'there is no central check of the results'],
      cost: 'Efficiency per token: 67.7 success per 1k tokens for a single agent vs 13.6–42.4 for multi-agent topologies.',
      status: 'principle',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'The notes had only Anthropic\'s numbers; now there are independent measurements from Google/MIT, Tran &amp; Kiela and MAST.',
      sources: [
        { title: 'Kim et al. Towards a Science of Scaling Agent Systems (arXiv 2512.08296, v3 04.2026)', url: 'https://arxiv.org/abs/2512.08296' },
        { title: 'Tran, Kiela. Single-Agent LLMs Outperform Multi-Agent Systems on Multi-Hop Reasoning Under Equal Thinking Token Budgets (04.2026)', url: 'https://arxiv.org/abs/2604.02460' },
        { title: 'Cemri et al. Why Do Multi-Agent LLM Systems Fail? (MAST, arXiv 2503.13657)', url: 'https://arxiv.org/abs/2503.13657' }
      ]
    },
    {
      type: 'numbers', title: 'Single agent vs team (Google/MIT)',
      items: [
        { value: '+80.8%', label: 'for a team vs a single agent on a decomposable task (Finance-Agent)', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '−70%', label: 'on sequential planning (PlanCraft), worst topology', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '17.2x', label: 'error amplification per execution step with independent agents; with an orchestrator, 4.4x', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '67.7', label: 'success per 1k tokens for a single agent; for teams 13.6–42.4', source: 'https://arxiv.org/abs/2512.08296' }
      ]
    },
    { type: 'lab', id: 'scaling' },
    {
      type: 'quiz',
      id: 'q2',
      q: 'A support agent with a dozen domains (billing, shipping, returns…) mixes up its tools. The prompt has 70 tool definitions. The team proposes one subagent per domain. What do you do first?',
      options: [
        { t: 'Keep one loop: domain procedures in skills, tools behind tool search with deferred loading; check on a small end-to-end eval', ok: true, why: 'More than 30–50 definitions in the prompt degrade tool selection on their own. Progressive disclosure removes the cause of the confusion.' },
        { t: 'One subagent per domain with a router in front of them', ok: false, why: 'Tool confusion is a legitimate reason, but here its source is the 70 definitions. Remove the cause first; subagents come in if the confusion remains. Otherwise the architecture copies the org structure.' },
        { t: 'An agent team: one teammate per domain, let them negotiate', ok: false, why: 'Exchange between workers is not the mechanism here, just extra coordination. The most expensive option, and still experimental.' },
        { t: 'Ask each domain team to add rules for choosing their tools to the prompt', ok: false, why: 'That\'s a Frankenprompt: the prompt grows, and the instructions start to conflict.' }
      ]
    },
    { type: 'section', id: 'how', title: 'How to split' },
    {
      type: 'concept',
      id: 'context-boundaries',
      title: 'Split by context, not by type of work',
      essence: 'An agent\'s boundary runs where the context it needs ends. One agent does a feature and its tests; what doesn\'t need the implementation history goes outside.',
      body: '<p><b>Problem-centric</b> splitting copies a human assembly line: planner → implementer → tester → reviewer. But the tester needs the same context as the implementer: which decisions were made, where the edge cases are. Every handoff loses part of the context, and it has to be retold. In an experiment, such subagents spent more tokens on coordination than on the work itself.</p><p><b>Context-centric</b> splitting asks: what context does this work need? The same one means one agent. A different one, or none, means it can be moved out.</p><ul><li>a feature and its tests—one agent;</li><li>blackbox verification, review, independent research branches—separately.</li></ul>',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'Notes file 1, §4.3, made the test-writer a separate subagent. Now the same agent that writes the feature writes the tests; review, blackbox checks, and independent research are moved out.',
      sources: [
        { title: 'Building multi-agent systems: When and how to use them (23.01.2026)', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' }
      ]
    },
    {
      type: 'versus', title: 'One feature, two ways to split',
      left: { title: 'By type of work', items: ['planner, implementer, tester, reviewer—four agents', 'the implementation context is retold at every handoff', 'coordination eats more tokens than the work', 'the tests are written by someone who didn\'t see the decisions'] },
      right: { title: 'By context boundaries', items: ['one agent does the feature and its tests', 'only what doesn\'t need the implementation context goes outside', 'the verifier looks at the result as a black box', 'few handoffs, nothing to lose'] }
    },
    {
      type: 'concept',
      id: 'split-axes',
      title: 'Which axis to split along',
      essence: 'Context, role or domain, task decomposability, security boundary. A role without one of the three reasons is no reason; sequential tasks aren\'t split.',
      body: '<p>Systems get split along four axes:</p><ul><li><b>context</b> (Anthropic): move out work that doesn\'t need the implementation context;</li><li><b>role or domain</b> (OpenAI, Google, Azure): a specialized agent per domain or subtask;</li><li><b>decomposability</b> (<a href="#/ch/split/scaling-data">Google/MIT</a>): independent parallel streams win, a sequential chain loses;</li><li><b>security boundary</b> (Azure): agents need different permissions, data or network access.</li></ul><p>How to combine them: check decomposability first and don\'t split a sequential task. Then cut along context. A role is legitimate only if one of the three reasons stands behind it, usually tool confusion. A security boundary is a separate legitimate reason, even when quality doesn\'t suffer.</p>',
      cc: 'A subagent\'s security boundary is <code>tools</code>, <code>permissionMode</code> and <code>isolation: worktree</code>. A reviewer with <code>tools: Read, Grep, Glob</code> can\'t edit code, and Claude Code enforces that, not the prompt.',
      others: 'OpenAI: split when the prompt has many if-then-else branches or tools overlap; some setups handle more than 15 distinct tools while others struggle with fewer than 10 overlapping ones. Google: a coordinator dispatches subtasks to specialized agents. Azure: multi-agent is justified by prompt complexity, tool overload or security requirements, up to a separate security boundary for each agent.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'The notes had one axis: context. Now there are four axes from vendor guides and Google/MIT data, plus a rule for combining them.',
      sources: [
        { title: 'Azure Architecture Center: AI agent orchestration patterns (21.09.2026)', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'OpenAI: A practical guide to building agents', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
        { title: 'Google Cloud: Choose a design pattern for your agentic AI system', url: 'https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system' }
      ]
    },
    {
      type: 'concept',
      id: 'telephone',
      title: '“Telephone”',
      essence: 'A retelling at handoff keeps the facts but loses the constraints. The cure is a file with a reference and a structured brief with explicit constraints.',
      body: '<p>When output goes as text through the lead, every handoff compresses and retells it. What gets lost first is not the facts but the rules for using them. In “Facts Without Rules,” summaries kept the facts but blurred markers like “don\'t tell X.” A vague constraint (“use discretion”) leaked in 50–73% of cases, an explicit one (“X is confidential”) in under 15%. In a small closed-world study, the share of feasible decisions after a JSON handoff was 0.96, after a narrative summary 0.48.</p><p>The rule: write constraints into the brief explicitly, as a separate item. The subagent puts a large result into a file and hands the lead a reference, so it is read without retelling. Splitting by type of work lengthens the chain of handoffs, which is why it loses.</p>',
      cc: 'The subagent writes its report to a file and passes up the path, not the whole text. Repeat critical constraints in the delegation prompt: the subagent doesn\'t see main\'s conversation.',
      others: '<a href="https://cognition.com/blog/multi-agents-working">Cognition</a> (04.2026): multi-agent works when “writes stay single-threaded”: one agent writes, the others add knowledge, not actions. A consultant gets a fork of the full context. Parallel writers never caught on (<a href="#/ch/outdated/swarms">swarms</a>).',
      status: 'principle',
      since: '2026-08',
      delta: 'changed',
      deltaNote: 'In the notes this was a metaphor. Now there is data: constraints get lost, not facts, and a structured handoff is more reliable than a narrative one.',
      sources: [
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Wang et al. Facts Without Rules: Boundary Metadata Collapse in Multi-Agent LLM Handoffs (arXiv 2608.29028)', url: 'https://arxiv.org/abs/2608.29028' },
        { title: 'Sharma et al. State Compression in Two-Agent LLM Relays (arXiv 2607.18265)', url: 'https://arxiv.org/abs/2607.18265' }
      ]
    },
    { type: 'lab', id: 'telephone' },
    {
      type: 'concept',
      id: 'verifier',
      title: 'Verification subagent',
      essence: 'A black-box check: a fresh context with no implementation history; the only input is the result and the criteria. The pattern works almost everywhere.',
      body: '<p>The verifier doesn\'t need the implementation context, so it can be moved out without a “telephone game.” It receives an artifact (a diff, a running app) and the done criteria, and returns a verdict with evidence.</p><p>The fresh context is the whole point here: the verifier is not contaminated by the main agent\'s reasoning and doesn\'t know “how it was meant to work.” It sees what actually came out.</p><p>A caveat from the same article: with a strong orchestrator (starting with Opus 4.5), a separate check is needed less and less.</p>',
      when: ['the result can be checked from outside: tests, a run, a diff', 'the author grades their own work too leniently'],
      whenNot: ['the check requires knowing the implementation\'s internal decisions'],
      cc: 'A read-only subagent or a <code>type: agent</code> hook: a verifier subagent with Read/Grep/Glob (experimental). <code>/code-review</code> checks the diff in a fresh subagent that hasn\'t seen the conversation.',
      others: 'Cognition: the reviewer and the coder share no context beforehand, and the reviewer looks only at the diff. In their experience, review works best that way.',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'In July, a general tip: “a second agent with a fresh context.” Now it is a pattern that works almost everywhere, but it is needed less and less with a strong orchestrator.',
      sources: [
        { title: 'Building multi-agent systems: When and how to use them (23.01.2026)', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'You need a new FastAPI endpoint with tests and review. You are designing the agent layout. What do you choose?',
      options: [
        { t: 'One agent writes the endpoint and its tests; a separate subagent with a fresh context checks the result as a black box', ok: true, why: 'Splitting by context: the tests need the implementation context, so they stay with the same agent. The verifier doesn\'t need that context, so it is moved out.' },
        { t: 'A chain of subagents: planner → implementer → test-writer → reviewer', ok: false, why: 'Problem-centric splitting: the implementation context is retold at every handoff, and coordination eats more tokens than the work.' },
        { t: 'An agent team of three teammates: backend, tests, review', ok: false, why: 'The workers have nothing to argue about, and the pieces depend on each other. You get several times the spend and an experimental mechanism with no gain.' },
        { t: 'One agent that reviews itself at the end of the same context', ok: false, why: 'A review in the same context is contaminated by the author\'s reasoning, and the agent is too lenient with its own work. A blackbox check works almost everywhere.' }
      ]
    },
    { type: 'section', id: 'decide', title: 'Cost and the decision' },
    {
      type: 'concept',
      id: 'cost',
      title: 'Multi-agent costs 3–10x the tokens',
      essence: 'Multi-agent implementations typically use 3–10x the tokens of a single agent on the same task. The task\'s value has to pay for the spend.',
      body: '<p>Each worker loads its own context from scratch: system prompt, project context, task. On top of that come coordination messages and synthesis at the lead. Hence the multiplier.</p><p>The research system shows what these tokens buy: on BrowseComp, token usage alone explained 80% of the variance in quality. Multi-agent wins not by being “smarter,” but by spending more tokens on the task in independent contexts.</p><p>Independent measurements are in the same range: 1.39x and 4.34x the tokens for two multi-agent configurations, and five of six lost to a single agent on accuracy (<a href="https://arxiv.org/abs/2606.05670">Do More Agents Help?</a>); 2.2–2.4x for a team of three reviewers (<a href="https://arxiv.org/abs/2610.27488">financial review</a>). The question is not “is this smarter?” but “does the task\'s value pay for the spend?” Teams spent months building complex architectures, only to find that an improved prompt for a single agent gives the same result.</p>',
      cc: '<code>/usage</code> shows spend by skills, subagents, and MCP.',
      others: 'Factory Missions: at the median, a mission uses 12 times more tokens than a regular session. For them, “serial execution with targeted parallelization” worked better than broad parallelism.',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'In file 1: subagents up to ~7x, teams ~3–7x. Now: multi-agent 3–10x (blog, January 2026), a team ~7x with teammates in plan mode (docs); “subagents up to 7x” is not in the docs. Independent measurements from 2026 are in the same range.',
      sources: [
        { title: 'Building multi-agent systems: When and how to use them (23.01.2026)', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Claude Code docs: Costs', url: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'numbers', title: 'Numbers',
      items: [
        { value: '3–10x', label: 'tokens a multi-agent system uses vs. a single agent on the same task', source: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { value: '≈7x', label: 'tokens for an agent team vs. a regular session, with teammates in plan mode', source: 'https://code.claude.com/docs/en/costs' },
        { value: '15x', label: 'tokens for a multi-agent system vs. chat (a single agent: ~4x)', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '80%', label: 'of quality variance on BrowseComp is explained by token usage alone', source: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'concept',
      id: 'team-justified',
      title: 'When a team is actually justified',
      essence: 'An agent team pays off when the exchange between workers is the mechanism itself: debate, challenging conclusions, parallel hypotheses, independent slices of files.',
      body: '<p>A team is separate sessions with a shared task list and messaging. You need one when the workers have something to talk about:</p><ul><li>research and review where participants challenge each other\'s conclusions;</li><li>debugging with competing hypotheses: debate against anchoring on the first theory;</li><li>new modules where each participant owns a slice of files;</li><li>frontend and backend with one owner per layer, but the tests stay with the feature owner.</li></ul><p>Not justified: sequential tasks, edits to a single file, many dependencies, routine work. <b>Coupling decides:</b> one agent runs a tightly coupled pipeline; a loosely coupled one (like a compiler) can be split. <b>Parallelism needs independent failures:</b> when building the kernel, all 16 agents got stuck on the same bug.</p>',
      cc: 'Agent teams are still experimental and are enabled with a flag. For most scenarios, 3–5 teammates.',
      cost: 'Each teammate is a separate instance. Tokens grow linearly; coordination overhead grows faster.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'The separate test owner is gone from the list in file 1 §3.4: tests stay with the feature. Criteria from 2026 articles were added: code coupling and independence of failures.',
      sources: [
        { title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' },
        { title: 'Long-running Claude for scientific computing (23.03.2026)', url: 'https://www.anthropic.com/research/long-running-claude' },
        { title: 'Building a C compiler with parallel Claudes (05.02.2026)', url: 'https://www.anthropic.com/research/building-c-compiler' }
      ]
    },
    {
      type: 'steps', title: 'The decision tree, updated',
      items: [
        { title: 'One loop', html: 'One session, skills, tool search, a skill for self-checking. Most tasks stay here.' },
        { title: 'Is one of the three reasons present?', html: 'Noise in the context hurts quality, you need parallel disposable contexts, the agent gets confused by its tools or instructions. No—stay in one loop. “Protect the window” is not a reason.' },
        { title: 'Cut along context boundaries', html: 'Don\'t split a sequential task. Move out what doesn\'t need the implementation context: blackbox checks, review, independent research branches. Constraints go into the brief explicitly, the report goes to a file, the path goes up.' },
        { title: 'Do the workers need to argue?', html: 'No—subagents: they report only to their caller. Yes, and the pieces don\'t overlap in files—an agent team. They touch the same files—worktrees; agent teams are not isolated in worktrees, so the files are split by hand.' },
        { title: 'Need repeatable orchestration?', html: 'The plan can be fixed in code and there are dozens of agents—a dynamic workflow: the script holds the plan. In July, the Agent SDK stood here.' }
      ]
    },
    { type: 'lab', id: 'wizard' },
    {
      type: 'concept',
      id: 'fold',
      title: 'How to fold subagents',
      essence: 'Fold them one at a time under a small end-to-end eval and see which tasks “flipped.” Keep the ones without which quality drops.',
      body: '<p>If you already have subagents, don\'t tear them all out at once. The order from the article on folding:</p><ol><li>Build a small end-to-end eval: 10 golden examples are enough.</li><li>Fold one subagent into the main loop: its procedures go into a skill, its reference material into search.</li><li>See which tasks “flipped,” and run each one more than once: runs are nondeterministic.</li><li>Move on to the next one.</li></ol><p>Only the subagents without which quality measurably drops remain.</p>',
      cc: '<code>/claude-api build-eval</code>, <code>prompt-audit</code> (finds rules written for older models), <code>hillclimb</code>, <code>cost-optimize</code>, as well as <code>/skill-creator</code> and <code>/skill-doctor</code>.',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'Not in the notes: a recipe for migrating from subagents to a single loop (article of 2026-10-22).',
      sources: [
        { title: 'Building agents: When to fold subagents into your main agent loop (22.10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' }
      ]
    }
  ]
});
