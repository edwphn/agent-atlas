ATLAS.addChapter({
  lang: 'en',
  id: 'patterns',
  num: 2,
  part: 'base',
  title: 'Workflow patterns and the autonomous agent',
  subtitle: 'Five templates, the agent loop, and how to combine them',
  lead: 'The five workflow patterns are ready-made templates built from the augmented LLM, and an autonomous agent is an LLM with tools in a loop. For each: how it works, when to use it, and what to build it with in Claude Code as of November 2026. At the end: what other vendors call the same patterns, how a handoff differs from calling an agent as a tool, and what is known about decentralized setups.',
  checked: '2026-11-26',
  related: ['basics', 'research', 'landscape', 'outdated'],
  blocks: [
    { type: 'section', id: 'workflows', title: 'Five workflow patterns' },
    {
      type: 'concept',
      id: 'overview',
      title: 'Pattern = how code connects calls',
      essence: 'In all five patterns, code sets the connections between LLM calls. They differ in who decides where to go next and how many steps there will be.',
      body: '<p>A node in a pattern is an augmented LLM call; an edge is passing the output on. Who decides what:</p><ul><li><b>Prompt chaining</b>: code fixes the order of steps;</li><li><b>Routing</b>: a classifier picks one branch out of a predefined set;</li><li><b>Parallelization</b>: code runs predefined calls at the same time and aggregates them;</li><li><b>Orchestrator–workers</b>: the LLM itself decides which subtasks to split the input into;</li><li><b>Evaluator–optimizer</b>: the LLM decides whether to accept the result or send it back for rework.</li></ul><p>The more decisions the model makes, the closer the pattern is to an agent. An autonomous agent decides everything itself, including when to stop.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Cookbook: basic workflow patterns', url: 'https://platform.claude.com/cookbook/patterns-agents-basic-workflows' }
      ]
    },
    { type: 'lab', id: 'patterns' },
    {
      type: 'concept',
      id: 'chaining',
      title: 'Prompt chaining',
      essence: 'The task is split into a fixed sequence of calls, with programmatic checks (gates) between steps.',
      body: '<p>Each call receives the output of the previous one. Between steps you can put a <b>gate</b>—a check in code. If a step goes off the rails, the process stops or rolls back instead of carrying the error forward.</p><p>The trade-off: you pay in latency, because there are more calls, and gain accuracy, because each call solves a simpler task.</p><p>Examples: generate marketing copy, then translate it. Write a document outline, check the outline against criteria, then write the document from the outline.</p>',
      when: ['the task cleanly decomposes into fixed subtasks'],
      whenNot: ['the number and order of steps depend on the input'],
      cc: 'Plan mode (plan → approval → execution), a skill with a fixed sequence of steps, hooks as programmatic gates between steps.',
      cost: 'Latency grows with the number of steps.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' }
      ]
    },
    {
      type: 'concept',
      id: 'routing',
      title: 'Routing',
      essence: 'A classifier determines the type of input and sends it to a specialized branch with its own narrow prompt and tools.',
      body: '<p>First, a classifier (an LLM or a conventional ML model) assigns the input to a category. Then the input is handled by a branch tuned for that category only.</p><p>Why: without routing, a single prompt has to be optimized for all input types at once, and an improvement for one type hurts quality on the others. Routing separates concerns.</p><p>Examples: general questions, refunds, and technical support go to different processes. Simple, frequent questions go to a cheap, fast model; complex and unusual ones go to a stronger one.</p>',
      when: ['there are distinct categories that are better handled separately', 'classification can be done accurately enough'],
      whenNot: ['the categories are fuzzy, and the classifier often gets them wrong'],
      cc: 'Choosing the model and effort level, conditions in CLAUDE.md, choosing a subagent by its <code>description</code> field. Model routing is now also done by the <b>advisor tool</b> (experimental): a cheap model does the work and consults a strong one before choosing an approach, on a recurring error, and before declaring “done.” Turn it on with <code>/advisor</code>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Model routing gained the advisor tool: a cheap model does the work, and a strong one steps in only at decision points.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' }
      ]
    },
    {
      type: 'concept',
      id: 'parallelization',
      title: 'Parallelization: sectioning and voting',
      essence: 'Several calls run at the same time, and code collects the results. Sectioning splits the task into parts; voting solves the same task several times.',
      body: '<p><b>Sectioning</b>: independent subtasks run in parallel, and code stitches the answers together. Example: one instance answers a request while another screens it in parallel for inappropriate content. This works better than combining both roles in one call.</p><p><b>Voting</b>: the same task is solved several times, and a vote threshold decides the outcome. Example: reviewing code for vulnerabilities with several different prompts.</p><p>An observation from the article: on a complex task with several criteria, the model does better when each criterion is handled by a separate call. Attention isn\'t spread thin.</p>',
      when: ['the subtasks are independent, and speed matters', 'you need several independent attempts or perspectives for confidence'],
      whenNot: ['the steps depend on each other'],
      cc: '<b>Sectioning</b>: subagents on independent aspects; <code>/batch</code> splits one large change across 5–30 subagents, each in its own worktree. <b>Voting</b>: several teammates with the same task and different lenses; the built-in <code>/deep-research</code> cross-checks sources and votes on each claim.',
      others: 'Karpathy’s LLM council is voting across different models with cross-review: the models answer independently, then each ranks the others’ answers with the authors anonymized, and a chairman model compiles the result. It is an open-source “Saturday hack” with no support and no quality measurements.',
      cost: 'N times as many calls; code sets the aggregation and the vote threshold.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Sectioning has /batch (5–30 subagents in their own worktrees); voting has /deep-research, which votes on each claim.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Run agents in parallel', url: 'https://code.claude.com/docs/en/agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' },
        { title: 'GitHub: karpathy/llm-council', url: 'https://github.com/karpathy/llm-council' }
      ]
    },
    {
      type: 'versus',
      title: 'Sectioning or voting',
      left: { title: 'Sectioning', items: ['different subtasks of one input', 'each call sees its own piece or its own aspect', 'aggregation stitches the parts together', 'goal: speed or focused attention'] },
      right: { title: 'Voting', items: ['the same task N times', 'calls with different prompts or thresholds', 'aggregation counts the votes', 'goal: confidence and balancing false positives'] }
    },
    {
      type: 'concept',
      id: 'orchestrator-workers',
      title: 'Orchestrator–workers',
      essence: 'A central LLM decides on the fly which subtasks to split the input into, hands them out to workers, and synthesizes the answers.',
      body: '<p>Topologically it resembles sectioning, but the subtasks are <b>not predefined</b>: the orchestrator chooses what they are and how many based on the specific input. That is where the flexibility comes from.</p><p>How context flows: the plan lives in the orchestrator\'s context. A worker receives only its own subtask and returns a result; the orchestrator again stitches the results together.</p><p>When to use it: complex tasks where the set of subtasks can\'t be predicted. An example from the article: in coding, the number of files to change and the nature of the change in each depend on the task itself. Another example is search that gathers and analyzes information from many sources.</p>',
      cc: 'Main session + subagents, or team lead + teammates: Claude holds the plan turn by turn. At scale—<b>dynamic workflows</b>: Claude writes a JS script for the task, the runtime executes it in the background, intermediate results live in the script\'s variables, and only the final result reaches Claude\'s context. To launch: ask “use a workflow” or include <code>ultracode</code> in a prompt you type by hand.',
      cost: 'All results converge in the orchestrator\'s context: large outputs cost tokens and lose details when retold.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Dynamic workflows appeared for scale: a script holds the plan, not Claude, and a single run can spin up dozens to hundreds of agents.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'evaluator-optimizer',
      title: 'Evaluator–optimizer',
      essence: 'One call generates, another evaluates against explicit criteria and returns critique until the result is accepted.',
      body: '<p>The generator produces a draft. The evaluator checks it against explicit criteria: if accepted, that is the output; if rejected, the critique goes back to the generator, and the loop repeats. The analogy is a writer polishing a text based on feedback.</p><p>Two signs of a good fit:</p><ul><li>responses improve noticeably when a human articulates feedback;</li><li>the model can produce such feedback itself.</li></ul><p>Examples: literary translation, where the evaluator catches nuances missed the first time; multi-round search, where the evaluator decides whether another round is needed.</p>',
      when: ['there are explicit evaluation criteria', 'iterations bring measurable improvement'],
      whenNot: ['there are no criteria, and “good” can\'t be put into words'],
      cc: '<code>/goal</code>: an evaluator model checks the condition after each turn; plan approval by the team lead; a <code>TaskCompleted</code> hook with exit code 2. New: <code>type: agent</code> hooks (a verifier subagent with Read/Grep/Glob, experimental) and <b>outcomes</b> in Managed Agents: you define what “done” looks like and a rubric, the harness spins up a grader with a separate context, and the agent iterates until it passes.',
      cost: 'Each round is one more generation and evaluation. Without a cap on rounds, the loop may not converge.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Agent hooks (a verifier subagent) and outcomes in Managed Agents were added, that is, evaluator–optimizer as a platform feature.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' },
        { title: 'Managed Agents: Define outcomes', url: 'https://platform.claude.com/docs/en/managed-agents/define-outcomes' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'A support bot, in a single prompt, both answers the customer and checks the request for inappropriate content. Quality has dropped in both roles. What do you do?',
      options: [
        { t: 'Sectioning: one call answers while a second screens the request in parallel', ok: true, why: 'This is the example from the article: separate roles work better than roles combined in one call, and running them in parallel adds no latency.' },
        { t: 'Voting: run the same combined prompt three times and take the majority', ok: false, why: 'Voting increases confidence in the answer, but the roles remain mixed in one prompt.' },
        { t: 'Evaluator–optimizer: an evaluator checks the finished answer and sends it back for rework', ok: false, why: 'The evaluator looks at the answer after generation and drives a rework loop. Screening the request is a separate, independent task; it doesn\'t need iterating.' },
        { t: 'Move the checking requirements to the end of the system prompt and write them in all caps', ok: false, why: 'The roles stay combined: the model\'s attention is still split between two tasks.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'You need to rename a field across the whole monorepo. The change is mechanical, there are several hundred files, and they don\'t depend on each other. What do you use in Claude Code?',
      options: [
        { t: '/batch: the change is split across 5–30 subagents, each in its own worktree', ok: true, why: 'This is sectioning: the parts are independent, and worktrees keep the workers from getting in each other\'s way in the files.' },
        { t: 'An agent team of five teammates who coordinate among themselves', ok: false, why: 'The workers have nothing to talk about with each other, and teammates are not isolated in worktrees, so the files would have to be divided by hand. And a team costs more.' },
        { t: 'The advisor tool with a strong advisor model', ok: false, why: 'The advisor is model routing at decision points. It provides no parallelism; the whole change would go through a single stream.' },
        { t: 'A single session with /goal “all references renamed, tests green”', ok: false, why: 'It will work, but sequentially, and a single session\'s context will fill up with hundreds of files. Independent parts are better handed out in parallel.' }
      ]
    },
    { type: 'section', id: 'agents', title: 'The agent, composition and links between agents' },
    {
      type: 'concept',
      id: 'autonomous-agent',
      title: 'Autonomous agent',
      essence: 'An LLM that uses tools in a loop and gets ground truth from the environment at every step. It stops on its own or when it hits a limit.',
      body: '<p>Mechanically, it is an LLM using tools in a loop based on feedback from the environment. The path is not set: the model itself holds the plan.</p><p>Agents became possible once models matured in four areas: understanding complex inputs, reasoning and planning, using tools reliably, and recovering from errors.</p><p>Two conditions without which the loop doesn\'t work:</p><ul><li><b>ground truth at every step</b>: a call\'s result, the output of code execution. Without it, the agent can\'t see its own progress;</li><li><b>well-designed tools</b> and their documentation.</li></ul>',
      when: ['open-ended tasks where the number of steps can\'t be predicted', 'a trusted environment and enough trust in the model\'s decisions'],
      whenNot: ['the path can be fixed in code'],
      cc: '<code>/goal</code> with a turn cap in the condition, <code>/loop</code>, <b>cloud scheduled tasks</b>: the <code>/schedule</code> command (alias <code>/routines</code>), research preview; triggers are a schedule, the HTTP API, and GitHub events.',
      cost: 'Higher cost and risk of compounding errors. You need testing in a sandbox, guardrails, and a stopping condition, such as a maximum number of iterations.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Routines were renamed cloud scheduled tasks: the /schedule command, alias /routines, research preview status.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Scheduled tasks', url: 'https://code.claude.com/docs/en/scheduled-tasks' },
        { title: 'Claude Code docs: Goal', url: 'https://code.claude.com/docs/en/goal' }
      ]
    },
    {
      type: 'steps',
      title: 'One pass through the agent loop',
      items: [
        { title: 'Task', html: 'A human gives a command or discusses the task with the agent.' },
        { title: 'Plan and act', html: 'The agent plans and calls a tool.' },
        { title: 'Ground truth', html: 'The environment returns a fact: a call\'s result, the output of code execution.' },
        { title: 'Assess progress', html: 'Continue—act again. Need information or judgment—pause and ask the human at a checkpoint or blocker. Done—finish.' },
        { title: 'Iteration limit', html: 'A forced stop if the agent hasn\'t finished on its own. This way the human stays in control.' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'What became of the classic architectures',
      html: '<p>ReAct—reasoning interleaved with tool calls—became the standard agent loop: it is the autonomous agent above. Other architectures from 2023–2024 were either absorbed by reasoning models or refuted by data:</p><ul><li>self-correction without an external signal (Self-Refine, Reflexion without tests) mostly just confirms the answer it already has—<a href="#/ch/outdated/intrinsic-reflection">why it was dropped</a>;</li><li>multi-agent debate gets almost all of its gain from majority voting—<a href="#/ch/outdated/debate">why it was dropped</a>;</li><li>reasoning models replaced Tree of Thoughts and other external reasoning scaffolds with their own reasoning—<a href="#/ch/outdated/reasoning-scaffolds">why it was dropped</a>.</li></ul><p>What survives are patterns with an external signal: tests, the environment, a separate checker with explicit criteria.</p>'
    },
    {
      type: 'concept',
      id: 'composition',
      title: 'Composition',
      essence: 'Patterns are templates, not prescriptions. They nest inside one another, and success depends on measuring quality, not on the diagram.',
      body: '<p>Typical nestings:</p><ul><li>routing leads into a chain: a simple case goes through prompt chaining with a gate between steps;</li><li>orchestrator–workers wraps evaluator–optimizer: each worker has its own evaluator, and only accepted results make it into the synthesis;</li><li>parallelization can sit inside any of the others.</li></ul><p>A full example: routing sends a complex case to the orchestrator, which spins up workers; each one loops with its own evaluator until “accepted,” and the orchestrator synthesizes the answer. The key is the same as for any LLM feature: measure quality and iterate on the implementation.</p>',
      cc: 'A composition can be written as a single dynamic workflow script. Phrasings from the docs: “audit all routes for auth with adversarial verification of each finding” (fan-out + verification of each finding), “fix until <code>tsc</code> passes or two rounds in a row make no progress” (evaluator–optimizer with a stopping condition).',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'A composition of patterns can now be written as a single dynamic workflow script: fan-out, checks, and loops with a stopping condition.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'table',
      title: 'Pattern → Claude Code (November 2026)',
      head: ['Pattern', 'Built with', 'Added since July'],
      rows: [
        ['Augmented LLM', 'session + MCP servers + skills', '—'],
        ['Prompt chaining + gate', 'plan mode, skills, hooks as gates', '—'],
        ['Routing', 'model and effort, conditions in CLAUDE.md, subagent by <code>description</code>', 'advisor tool'],
        ['Sectioning', 'subagents on independent aspects', '<code>/batch</code>'],
        ['Voting', 'teammates with the same task and different lenses', '<code>/deep-research</code>'],
        ['Orchestrator–workers', 'main + subagents, lead + teammates', 'dynamic workflows'],
        ['Evaluator–optimizer', '<code>/goal</code>, plan approval, <code>TaskCompleted</code> with exit code 2', 'agent hooks, outcomes in Managed Agents'],
        ['Autonomous agent', '<code>/goal</code> with a turn cap, <code>/loop</code>', '<code>/schedule</code> instead of routines']
      ]
    },
    {
      type: 'table',
      title: 'One pattern, different names (approximate mapping)',
      head: ['Anthropic', 'OpenAI', 'Google', 'Microsoft (Azure, MAF)', 'AWS Strands'],
      rows: [
        ['Prompt chaining', 'a chain of agents in code: one agent’s output is the next one’s input', 'Sequential; in ADK 2.0, a workflow graph', 'Sequential (also known as prompt chaining)', 'workflow in code, Graph'],
        ['Routing', 'structured output that code uses to pick the agent, or a handoff from a triage agent', 'Coordinator: in the simple case, sends the request to one agent', 'Handoff (also known as routing, triage); if the agent is clear from the input, deterministic routing', 'Graph with conditional edges'],
        ['Parallelization', 'running agents in parallel, e.g. <code>asyncio.gather</code>', 'Parallel', 'Concurrent (fan-out/fan-in)', 'parallel Graph edges'],
        ['Orchestrator–workers', 'Manager (agents as tools)', 'Coordinator, hierarchical task decomposition', 'Magentic: the manager keeps a task ledger', 'Agents as tools'],
        ['Evaluator–optimizer', 'evaluator loop: a <code>while</code> loop until the evaluator accepts the result', 'Review and critique (generator and critic), iterative refinement', 'Maker-checker, a kind of group chat', 'Graph with a loop'],
        ['— (none)', 'Decentralized: agents hand work to each other via handoffs', 'Swarm', 'Group chat, handoff', 'Swarm']
      ]
    },
    {
      type: 'concept',
      id: 'handoff-vs-tools',
      title: 'Agents as tools or handoff',
      essence: 'A manager calls a specialist as a tool and keeps the conversation. With a handoff, the specialist takes over the conversation and the passing agent steps out.',
      body: '<p>There are two ways to pass work to another agent:</p><ul><li><b>Agents as tools</b> (manager): a central agent calls a specialist as a tool, gets the result, and answers the user itself. This is orchestrator–workers;</li><li><b>Handoff</b>: an agent hands over control, and another agent carries the conversation from there. The transfer is one-way, usually with the entire history.</li></ul><p>A handoff is riskier. There is no center: agents can bounce the task around in circles, the path is hard to predict, and the whole history, including tool output, goes to the next agent. If the right specialist is clear from the first message, routing is enough.</p>',
      when: ['a specialist handles a bounded subtask while one agent talks to the user: agents as tools', 'the whole conversation moves to a specialist, and the need for one emerges along the way, as in support triage: handoff'],
      whenNot: ['the right agent is clear from the first message: routing is enough', 'subtasks need to run in parallel: with a handoff, one agent is active at a time'],
      cc: 'Claude Code subagents work as agents as tools: the main session calls them through a tool, gets a report, and carries on the conversation with you itself.',
      others: 'OpenAI Agents SDK: a manager via <code>Agent.as_tool()</code>, a handoff as the agent’s <code>handoffs</code> list. The model sees a handoff as a tool; by default the new agent gets the entire history, which you can trim with <code>input_filter</code>. Azure names the main handoff risks: “Infinite handoff loops. Unpredictable routing paths.”',
      cost: 'Handoff: handoff loops and an unpredictable path. Agents as tools: all results converge in the manager’s context.',
      status: 'principle',
      since: '2025-04',
      delta: 'new',
      deltaNote: 'The July notes had only orchestrator–workers; handing over control of the conversation (handoff) as a separate pattern is new.',
      sources: [
        { title: 'OpenAI Agents SDK: Agent orchestration', url: 'https://openai.github.io/openai-agents-python/multi_agent/' },
        { title: 'OpenAI: A practical guide to building agents (04.2025)', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' }
      ]
    },
    {
      type: 'concept',
      id: 'decentralized',
      title: 'Swarm, group chat, magentic',
      essence: 'Agents hand work to each other or discuss it in a shared thread. Many vendors ship these as standard patterns, but without central verification errors grow.',
      body: '<p>Three setups that vendors often offer:</p><ul><li><b>Swarm</b>: a pool of specialists passes the task among themselves via handoffs; there is no fixed path;</li><li><b>Group chat</b>: agents write into a shared thread, and a chat manager picks who speaks next. A special case is maker-checker;</li><li><b>Magentic</b>: a manager keeps a task ledger, a plan with goals that it rewrites as it goes, while agents with tools change external systems.</li></ul><p>They are used for open-ended tasks with no known path, brainstorming, and reaching agreement on decisions. The case against: without central verification, errors spread further (numbers below), and loops are hard to stop. Unstructured swarms are covered in <a href="#/ch/outdated/swarms">chapter 16</a>.</p>',
      when: ['an open-ended task with no known path: magentic', 'you need discussion or maker-checker in one transparent thread: group chat, no more than three agents'],
      whenNot: ['the path is known, or the right agent is clear from the input', 'there is no objective way to tell that the task is done'],
      cc: 'The closest thing is agent teams: teammates message each other, but the lead and the shared task list remain. More in <a href="#/ch/teams">chapter 7</a>.',
      others: 'OpenAI: a decentralized pattern built on handoffs, “especially effective for scenarios like conversation triage.” Microsoft Agent Framework: group chat, handoff, and magentic are built-in orchestrations; Azure advises limiting group chat to “three or fewer agents.” Google Cloud calls swarm “the most complex and costly multi-agent pattern to implement.”',
      cost: 'Loops and hard debugging; without central verification, one agent’s error travels further down the chain.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'The July notes had no decentralized patterns; other vendors ship them as standard, and independent data argues against them.',
      sources: [
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'Kim et al.: Towards a Science of Scaling Agent Systems (arXiv 2512.08296)', url: 'https://arxiv.org/abs/2512.08296' },
        { title: 'Google Cloud: Choose a design pattern for your agentic AI system', url: 'https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system' }
      ]
    },
    {
      type: 'numbers',
      title: 'Error amplification by topology (Google/MIT, 260 configurations)',
      items: [
        { value: '17.2x', label: 'independent agents with no verification: errors per execution step vs. a single agent', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '7.8x', label: 'decentralized setup: agents discuss all-to-all', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '4.4x', label: 'centralized setup: an orchestrator checks the results', source: 'https://arxiv.org/abs/2512.08296' },
        { value: '≤ 3', label: 'agents in a group chat is Azure’s advice; beyond that, control gets hard to keep', source: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' }
      ]
    },
    {
      type: 'quiz',
      id: 'q3',
      q: 'A support bot: the customer starts with a question about an order, and a couple of messages later it turns out they need a refund. From here on, the refunds agent with its own prompt and tools should run the whole conversation; the first agent has nothing left to do. What fits?',
      options: [
        { t: 'Handoff: the first agent passes the conversation to the refunds agent', ok: true, why: 'The need for a specialist emerged along the way, and the specialist should run the conversation itself. That is exactly a handoff: a one-way transfer of control together with the history.' },
        { t: 'Routing at the entry: a classifier sends the request straight to the refunds branch', ok: false, why: 'Routing decides once, on the first message. The refund came up later, and based on the first message the classifier would have sent the customer the wrong way.' },
        { t: 'Agents as tools: the first agent calls the refunds agent as a tool and relays its answers to the customer', ok: false, why: 'It would work, but the first agent stays a go-between on every message: extra calls and retelling where the specialist could talk to the customer directly.' },
        { t: 'Group chat: both agents write into a shared thread, and a chat manager decides who answers', ok: false, why: 'There is nothing to discuss: you need one active agent. A group chat adds rounds and the risk of loops.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q4',
      q: 'Someone proposes a setup: five expert agents freely discuss an architecture decision in a shared thread, with no lead and no checker, until they agree. What do you say?',
      options: [
        { t: 'Add a center: a checker with explicit criteria, or a group chat with a manager and no more than three agents', ok: true, why: 'Without central verification, one agent’s errors spread to the others. Azure advises keeping a group chat to three agents at most, and the manager needs an objective way to tell that the task is done.' },
        { t: 'Add more agents: the majority will cover individual errors', ok: false, why: 'More participants without verification don’t help: for the decentralized setup, Google/MIT measured 7.8x error amplification versus 4.4x for the centralized one.' },
        { t: 'Leave it as is: the agents will figure out when to stop', ok: false, why: 'Without a stop condition, the discussion risks going into a loop. Azure names this as a reason not to use group chat: no objective way to tell that the task is done.' },
        { t: 'Replace the discussion with a swarm: let the agents hand the task to each other via handoffs', ok: false, why: 'A swarm also has no central checker, and Google Cloud calls it the most complex and costly multi-agent pattern.' }
      ]
    }
  ]
});
