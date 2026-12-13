ATLAS.addChapter({
  lang: 'en',
  id: 'landscape',
  num: 15,
  part: 'beyond',
  title: 'Landscape: vendors, frameworks, standards',
  subtitle: 'Who shipped what in 2026 and how it maps onto the Claude Code model',
  lead: 'The atlas teaches on Claude Code; this chapter is a map of everything else: other vendors’ harnesses, frameworks, coding agents, protocols, and platforms as of November 2026. The main takeaway: the industry has converged on the “one agent loop” model, so what you know about Claude Code carries over to the rest.',
  checked: '2026-11-26',
  related: ['patterns', 'basics', 'outdated'],
  blocks: [
    { type: 'section', id: 'vendors-azure', title: 'Vendors and Azure' },
    {
      type: 'callout',
      tone: 'tip',
      title: 'How to read this chapter',
      html: '<p>The atlas shows its mechanisms on Claude Code because the industry arrived at the same model. This chapter does not teach you to use every product. It shows what lives where and what it is called elsewhere.</p><ul><li>Statuses and dates were checked on 2026-11-26 and go stale fast: open the source before you decide.</li><li>Patterns under different names are in <a href="#/ch/patterns/handoff-vs-tools">chapter 2</a>; outdated approaches are in <a href="#/ch/outdated">chapter 16</a>.</li></ul>'
    },
    {
      type: 'concept',
      id: 'convergence',
      title: 'Convergence: everyone runs one loop',
      essence: 'In 2026 every major vendor and framework shipped its own harness: loop, tools, files, skills, compaction, subagents. “One loop” became the industry default.',
      body: '<p>A harness is the scaffolding around the model: it runs the call loop, executes tools, and manages context and permissions. In 2026 almost everyone shipped one, and the parts match Claude Code:</p><ul><li>a loop with an iteration limit;</li><li>a file system or sandbox;</li><li>skills loaded on demand;</li><li>compaction of long history;</li><li>todos and a plan mode;</li><li>subagents or background agents.</li></ul><p>Frameworks that used to sell graphs and roles now put such a harness on top. The “one agent loop by default” model has become the industry standard, and knowing Claude Code carries over to the rest.</p>',
      cc: 'Claude Code is the same kind of harness in a CLI. The Agent SDK ships it as a library, <a href="#/ch/memory/managed-agents">Managed Agents</a> as a cloud service.',
      cost: 'Harnesses differ in the details. In Microsoft Agent Framework, compaction runs only when you set a token budget or a custom strategy, and in Python skills are opt-in.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'The notes described a harness only through Claude Code; now every major vendor and framework has the same kind of loop.',
      sources: [
        { title: 'Microsoft Learn: Agent Harness', url: 'https://learn.microsoft.com/en-us/agent-framework/concepts/harness' },
        { title: 'OpenAI: Introducing the Agents API', url: 'https://openai.com/index/introducing-the-agents-api/' },
        { title: 'AWS: AgentCore harness is now generally available', url: 'https://aws.amazon.com/about-aws/whats-new/2026/06/amazon-bedrock-agentcore-harness-generally-available' }
      ]
    },
    {
      type: 'table',
      title: 'Harnesses across vendors and frameworks',
      head: ['Harness', 'Whose', 'What is inside', 'Status as of 2026-11'],
      rows: [
        ['Agent Harness', 'Microsoft Agent Framework', 'compaction, todos and plan/execute, file memory, skills, approvals, OpenTelemetry; background agents optional', 'released 2026-07-22'],
        ['Agents API', 'OpenAI', 'the Codex harness as a service: subagents, compaction, tool search, skills, sandboxes', 'public beta since 2026-09-10'],
        ['AgentCore harness', 'AWS', 'loop, tools through a gateway, file system and shell, skills, memory', 'GA since 2026-06-17'],
        ['Strands Harness', 'AWS, open source', 'a harness on top of the Strands Agents SDK', 'open source since 2026-09-21'],
        ['Microsoft Copilot harness', 'Foundry Agent Service', 'Microsoft runs the loop and the sandbox; you bring knowledge, skills, and tools', 'public preview'],
        ['Deep Agents', 'LangChain', 'a harness on top of LangGraph, async subagents', 'async subagents since 2026-11-05'],
        ['Pydantic AI v2', 'Pydantic', 'the capability as a single primitive, plus a separate Harness package', 'v2 since 2026-06-23'],
        ['Letta Code', 'Letta', 'memory in git files, skills, subagents', 'Letta’s flagship since 2026-03']
      ]
    },
    {
      type: 'concept',
      id: 'vendors',
      title: 'Where OpenAI, Google, and AWS stand',
      essence: 'All three start with a single agent. OpenAI offers the Codex harness as an API, Google makes the graph the core of ADK 2.0, AWS builds a ladder in Strands.',
      body: '<ul><li><b>OpenAI.</b> Practical guide: “maximize a single agent’s capabilities first.” Split when the logic gets too complex or tools are overloaded: some agents handle 15+ well-defined tools, others struggle with fewer than 10 overlapping ones. The Agents SDK offers two patterns: manager (agents as tools) and decentralized handoffs. The <b>harness engineering</b> post (2026-02-11): about a million lines with no hand-written code, an AGENTS.md of ~100 lines used as a table of contents.</li><li><b>Google.</b> ADK 2.0 builds workflows as graphs: “for production-grade reliability, you need full deterministic control over your application flow.” SequentialAgent, ParallelAgent, and LoopAgent are marked deprecated in ADK TypeScript 2.0.</li><li><b>AWS.</b> Strands: a single agent first, then agents as tools, then swarm, graph, or workflow. A2A is for agents on other platforms.</li></ul><p>How the pattern names line up: see <a href="#/ch/patterns/handoff-vs-tools">handoff or agents as tools</a> and <a href="#/ch/patterns/decentralized">decentralized patterns</a>.</p>',
      cc: 'Anthropic’s counterpart to the Agents API is <a href="#/ch/memory/managed-agents">Managed Agents</a>. Claude Code reads AGENTS.md if the project has no CLAUDE.md.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'The notes had only Anthropic’s position; now it is clear that OpenAI, Google, and AWS also start with a single agent.',
      sources: [
        { title: 'OpenAI: A practical guide to building agents', url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf' },
        { title: 'OpenAI: Harness engineering', url: 'https://openai.com/index/harness-engineering/' },
        { title: 'Google: Welcome to ADK 2.0', url: 'https://adk.dev/2.0/' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'What OpenAI shut down',
      html: '<ul><li><b>Assistants API</b> was turned off on 2026-08-26. Use the Responses API instead (<a href="https://developers.openai.com/api/docs/assistants">docs</a>).</li><li><b>Agent Builder</b> shuts down on 2026-11-30. ChatKit stays; workflows move to code on the Agents SDK (<a href="https://developers.openai.com/api/docs/guides/agent-builder">docs</a>).</li><li><b>Evals</b> on the OpenAI platform shut down at the same time, 2026-11-30.</li></ul>'
    },
    {
      type: 'concept',
      id: 'azure',
      title: 'Azure: Architecture Center, Agent Framework, Foundry',
      essence: 'The most complete vendor catalog: a complexity ladder, five patterns, reasons for multi-agent, and antipatterns. MAF and Foundry are what you build it with.',
      body: '<p>The Azure Architecture Center article “AI agent orchestration patterns” (updated 2026-09-21) opens with a ladder: direct model call → single agent with tools (“often the right default for enterprise use cases”) → multi-agent. Pick the lowest level that reliably does the job.</p><ul><li><b>Five patterns:</b> sequential, concurrent, group chat (kept to three agents or fewer), handoff, magentic.</li><li><b>When to go multi-agent:</b> a single agent can’t cope because of prompt complexity, tool overload, or security requirements, that is, agents need different security boundaries.</li><li><b>Context between agents:</b> decide what the next one needs: the full context, a summary, or only a new instruction. Validate an agent’s output before passing it on.</li><li><b>Antipatterns:</b> agents without real specialization, shared mutable state between concurrent agents.</li></ul>',
      cc: 'The atlas has the same ladder—<a href="#/ch/basics/ladder">complexity ladder</a> and <a href="#/ch/split/single-loop">one loop first</a>. What Azure adds is the security boundary as a reason of its own to split: it is not among <a href="#/ch/split/three-reasons">Anthropic’s three reasons</a>.',
      when: ['agents need different permissions or data—that is a security boundary', 'you design on Azure: the catalog of patterns and antipatterns is not tied to an SDK'],
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'The notes had no Azure; this is the most complete vendor pattern catalog, and it adds the security boundary as a reason to split.',
      sources: [
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'Microsoft Learn: Agent Framework overview', url: 'https://learn.microsoft.com/en-us/agent-framework/overview/' },
        { title: 'Microsoft Learn: What is Foundry Agent Service?', url: 'https://learn.microsoft.com/en-us/azure/foundry/agents/overview' }
      ]
    },
    {
      type: 'table',
      title: 'The Microsoft stack: what is for what',
      head: ['What', 'For what', 'Status'],
      rows: [
        ['Azure Architecture Center', 'patterns and antipatterns, not tied to an SDK', 'guidance, updated 2026-09-21'],
        ['Microsoft Agent Framework', 'open-source SDK for .NET and Python, the direct successor to AutoGen and Semantic Kernel: agents, graph workflows, all five patterns, Harness Agent', '1.0 since 2026-04-03; Harness released 2026-07-22; Go in public preview'],
        ['CodeAct in MAF', 'the model writes code that calls tools in a single step instead of a chain of separate calls', 'alpha in Python, preview in .NET'],
        ['Foundry Agent Service', 'managed platform: prompt agents, hosted agents, Toolboxes, A2A, Entra identity', 'GA since 2026-03-16; hosted agents GA since 2026-07-09']
      ]
    },
    {
      type: 'callout',
      tone: 'quote',
      title: 'Microsoft Agent Framework, overview',
      html: '<p>“If you can write a function to handle the task, do that instead of using an AI agent.”</p>'
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Foundry at Ignite 2026',
      html: '<ul><li><b>Microsoft Copilot harness</b> (public preview): Microsoft runs the loop and the sandbox of a prompt agent; you bring knowledge, skills, and tools.</li><li><b>Hosted agents</b>—your code in a container on any framework: Agent Framework, LangGraph, OpenAI Agents SDK, Anthropic Agent SDK. Recovery of long-running jobs and egress control are GA.</li><li><b>Toolboxes</b> put tools behind one managed MCP endpoint. The A2A tool is GA.</li><li><b>Agent Optimizer</b> (preview) proposes changes to instructions, skills, and tool descriptions and tests them against evals.</li></ul><p>Source: <a href="https://devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/">What’s new in Foundry Agent Service at Ignite 2026</a>.</p>'
    },
    {
      type: 'numbers',
      title: 'Microsoft numbers',
      items: [
        { value: '≤ 3', label: 'agents in a group chat, as Azure Architecture Center advises; beyond that control is hard to keep', source: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { value: '63.9%', label: 'fewer tokens with CodeAct in one run of the MAF benchmark; latency −52.4% (alpha, 2026-04)', source: 'https://devblogs.microsoft.com/agent-framework/codeact-with-hyperlight/' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'A corporate assistant on Foundry: one agent with tools answers employees. A new feature needs access to payroll data that the rest of the system must not see. What does Azure Architecture Center advise?',
      options: [
        { t: 'Move it into a separate agent with its own identity and access rights', ok: true, why: 'Different security boundaries are one of the reasons Azure explicitly names for multi-agent. The boundary is held by permissions and identity, not by prompt text.' },
        { t: 'Keep one agent and tell it in the prompt not to reveal salaries', ok: false, why: 'A prompt instruction is not an access boundary: the agent still sees the data. Azure calls for least privilege and security trimming in every agent.' },
        { t: 'Build a group chat of five checker agents around the main one', ok: false, why: 'Azure advises keeping group chat to three agents or fewer, and agents without real specialization are an antipattern. It does not restrict data access either.' },
        { t: 'Switch to magentic so the manager decides who sees what', ok: false, why: 'Magentic is for open-ended tasks without a ready plan. A manager model does not enforce access rights.' }
      ]
    },
    { type: 'section', id: 'stack', title: 'Frameworks, coding agents, protocols, platforms' },
    {
      type: 'concept',
      id: 'frameworks',
      title: 'Frameworks: graphs moved into the runtime',
      essence: 'Graphs and crews became the lower execution layer, and frameworks put a harness on top. The default is an agent in a loop; a graph where strict order matters.',
      body: '<p>Frameworks used to sell orchestration: the LangGraph graph, CrewAI crews, AutoGen group chat. In 2026 they repackaged themselves:</p><ul><li>the graph stayed as the runtime for deterministic steps, checkpoints, and resumption;</li><li>a harness appeared on top—an agent in a loop with tools, skills, and compaction;</li><li>multi-agent work moved into that harness’s subagents.</li></ul><p>CrewAI says it outright: “when building production AI applications with CrewAI, we recommend starting with a Flow,” with a crew working inside a Flow step. Letta is replacing server-side multi-agent tools with subagents and skills. It is the same fork as in Claude Code: the model holds the plan, or code does.</p>',
      cc: 'Claude Code has both sides: with subagents Claude holds the plan, in <a href="#/ch/workflows/dynamic-workflows">dynamic workflows</a> a script does.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'The notes treated frameworks as one general concept; now it is clear that graphs and crews moved into the runtime, with a harness on top everywhere.',
      sources: [
        { title: 'CrewAI docs: Introduction', url: 'https://docs.crewai.com/en/introduction' },
        { title: 'Letta: Letta’s Next Phase', url: 'https://www.letta.com/blog/our-next-phase' },
        { title: 'LangChain: Agents are going async', url: 'https://www.langchain.com/blog/agents-are-going-async' }
      ]
    },
    {
      type: 'table',
      title: 'Frameworks as of 2026-11',
      head: ['Framework', 'Model', 'Key point', 'Status'],
      rows: [
        ['LangGraph + Deep Agents', 'graph as the runtime, Deep Agents as the harness on top', 'async subagents: return a task ID right away and work in the background', 'async subagents since 2026-11-05, task notifications in beta'],
        ['CrewAI', 'Flow (control flow) plus Crews inside steps', '“start with a Flow” for production', 'recommendation in the docs'],
        ['Microsoft Agent Framework', 'graph workflows plus Harness Agent', 'five orchestration patterns on one API, A2A and MCP', '1.0 since 2026-04-03'],
        ['Google ADK 2.0', 'graph workflows', 'Sequential/Parallel/LoopAgent → graph', 'GA: Python 2026-05-19, Go 2026-06-30, TypeScript 2026-08-21'],
        ['Strands Agents', 'agents as tools → swarm, graph, workflow', 'Strands Harness on top of the SDK', 'Harness open source since 2026-09-21'],
        ['Pydantic AI v2', 'typed agent, the capability as a single primitive', 'Harness package; durable execution via Temporal, DBOS, and others', 'v2 since 2026-06-23, Harness at 0.x'],
        ['Letta', 'Letta Code: memory in git files', 'server-side multi-agent tools give way to subagents and skills', 'new course announced 2026-03'],
        ['Vercel AI SDK 7', '<code>HarnessAgent</code>', 'runs existing harnesses: Claude Code, Codex, Pi, Deep Agents, OpenCode', 'experimental']
      ]
    },
    {
      type: 'concept',
      id: 'coding-agents',
      title: 'Coding agents: the common ground and others’ ideas',
      essence: 'Almost all Claude Code mechanisms became common ground. Others have what Claude Code lacks: a public board, a verifier per group of workers, review from the base branch.',
      body: '<p>Codex, Cursor, Copilot, Antigravity, Devin, Factory, Amp, Kiro, and Cline share nearly the same set: subagents with their own window, parallel sessions in a worktree or VM, plan mode, hooks, SKILL.md and AGENTS.md, a cloud agent that delivers a PR, an auto-review bot. The differences moved to how verification and coordination work.</p><p>What Claude Code lacks:</p><ul><li>a public board instead of private messages, and a <code>@verifier</code> for every 2–4 workers (Antigravity <code>/swarm</code>);</li><li>review by several models at once (Copilot code review, Max level);</li><li>a review config read from the base branch (Cursor Bugbot);</li><li>multi-harness: Claude Code becomes one of the agents in someone else’s UI.</li></ul>',
      cc: 'The closest thing to a board is the shared task list and mailbox in <a href="#/ch/teams/tasks">agent teams</a>. In Claude Code a verifier is added as a separate workflow phase or a hook, not as a share of the team.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'The notes covered only Claude Code; now it is clear that its mechanisms became common ground, and others have their own ideas for verification and coordination.',
      sources: [
        { title: 'Antigravity docs: Swarm', url: 'https://antigravity.google/docs/swarm/' },
        { title: 'Cursor docs: Bugbot', url: 'https://cursor.com/docs/bugbot' },
        { title: 'GitHub docs: Copilot code review', url: 'https://docs.github.com/en/copilot/concepts/agents/code-review' }
      ]
    },
    {
      type: 'table',
      title: 'Ideas elsewhere that Claude Code lacks',
      head: ['Idea', 'Where', 'What it gives'],
      rows: [
        ['Public board', 'Antigravity <code>/swarm</code> (preview)', 'assignments, questions, diffs, and test results in one shared log; no private messages between workers'],
        ['<code>@verifier</code> per 2–4 workers', 'Antigravity <code>/swarm</code>', 'verification is built into the team: the verifier reads diffs, runs tests, and sends defects back to the author'],
        ['Review by several models', 'Copilot code review, Max level (public preview)', 'several high-reasoning models on a risky PR'],
        ['Review config from the base branch', 'Cursor Bugbot', 'a PR cannot weaken its own review'],
        ['Multi-harness', 'GitHub Agent HQ, JetBrains Air', 'Claude, Codex, and other agents side by side in one UI; Air connects agents over the Agent Client Protocol']
      ]
    },
    {
      type: 'concept',
      id: 'protocols',
      title: 'Protocols and AAIF',
      essence: 'Standards gathered in the Agentic AI Foundation under the Linux Foundation. MCP 2026-07-28 went stateless and marked Roots, Sampling, and Logging deprecated.',
      body: '<p><b>AAIF</b> (Agentic AI Foundation under the Linux Foundation, since 2025-12) hosts ten projects: MCP, A2A, AGENTS.md, Agent Skills, goose, Open Responses, OpenEnv, OpenSandbox, agentgateway, Agent Router.</p><p><b>MCP 2026-07-28:</b></p><ul><li>stateless: no <code>initialize</code> and no sessions, the protocol version and client capabilities travel with every request, the server describes itself via <code>server/discover</code>;</li><li>extensions became part of the protocol: Tasks, MCP Apps, Enterprise-Managed Authorization, Skills over MCP;</li><li>servers should return <code>tools/list</code> in a deterministic order for the sake of the prompt cache;</li><li>deprecated: Roots, Sampling, Logging, the HTTP+SSE transport, Dynamic Client Registration.</li></ul>',
      cc: 'If your MCP server relies on Sampling or Roots, migrate: call the model directly through the provider’s API, and pass directories as tool parameters or server config.',
      status: 'principle',
      since: '2026-07',
      delta: 'new',
      deltaNote: 'The notes mentioned MCP without a version and AGENTS.md in one line; now the standards are gathered in AAIF, and MCP went stateless.',
      sources: [
        { title: 'MCP specification 2026-07-28: Key changes', url: 'https://modelcontextprotocol.io/specification/2026-07-28/changelog' },
        { title: 'MCP: Extensions overview', url: 'https://modelcontextprotocol.io/extensions/overview' },
        { title: 'AAIF: Projects', url: 'https://aaif.io/projects/' }
      ]
    },
    {
      type: 'table',
      title: 'Who talks to whom',
      head: ['Standard', 'What it connects', 'Status'],
      rows: [
        ['MCP', 'agent ↔ tools and data', 'revision 2026-07-28; AAIF'],
        ['A2A', 'agent ↔ agents on other platforms over the network', 'v1.0 since 2026-03, more than 150 organizations; AAIF'],
        ['AGENTS.md', 'repository → coding agent: short instructions', 'AAIF'],
        ['Agent Skills', 'a portable skills format across vendors', 'AAIF; supported by MAF and Foundry, plus the Skills over MCP extension'],
        ['Agent Client Protocol', 'editor ↔ coding agent', 'open protocol from JetBrains and Zed'],
        ['AG-UI', 'agent ↔ application frontend', 'open source'],
        ['A2UI', 'the agent sends an interface, the app renders it with its own components', '1.0 since 2026-11-11, Google']
      ]
    },
    {
      type: 'concept',
      id: 'platforms',
      title: 'Platforms: the loop as a service',
      essence: 'Five clouds host the harness for you: Claude Managed Agents, OpenAI Agents API, Foundry Agent Service, Bedrock AgentCore, Gemini Enterprise Agent Platform.',
      body: '<p>A platform takes over what you write yourself with an Agent SDK: the loop, sandbox, sessions, identity, tracing. You set the model, instructions, tools, and skills. Platforms differ in three things:</p><ul><li><b>whose harness:</b> Anthropic and OpenAI provide their own; Foundry and AgentCore provide their own plus your code in a container on any framework;</li><li><b>where the security boundary is:</b> egress, policies on tool calls, a separate agent identity;</li><li><b>what is built in on top:</b> multi-agent, evals, instruction optimization.</li></ul>',
      cc: 'Anthropic’s counterpart is <a href="#/ch/memory/managed-agents">Managed Agents</a>: a multiagent block with subagents, workflows, and advisor, and outcomes with a separate grader.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'The November review had only Managed Agents; now every major cloud has a platform that hosts the loop.',
      sources: [
        { title: 'OpenAI: Introducing the Agents API', url: 'https://openai.com/index/introducing-the-agents-api/' },
        { title: 'What’s new in Foundry Agent Service at Ignite 2026', url: 'https://devblogs.microsoft.com/foundry/whats-new-in-foundry-agent-service-at-ignite-2026/' },
        { title: 'Google Cloud: Introducing Gemini Enterprise Agent Platform', url: 'https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform' }
      ]
    },
    {
      type: 'table',
      title: 'Platforms as of 2026-11',
      head: ['Platform', 'What it gives', 'Status'],
      rows: [
        ['Claude Managed Agents', 'Anthropic’s harness and sandbox; multiagent (subagents, workflows, advisor), outcomes, Dreams', 'beta since 2026-04; self-hosted option since 2026-11'],
        ['OpenAI Agents API', 'the Codex harness: subagents, compaction, tool search, skills; OpenAI’s sandbox, your own, or a partner’s', 'public beta since 2026-09-10'],
        ['Foundry Agent Service', 'prompt agents (including on the Copilot harness), hosted agents on any framework, Toolboxes via MCP, A2A, Entra identity', 'GA since 2026-03-16; hosted agents GA since 2026-07-09; Copilot harness in public preview'],
        ['Bedrock AgentCore', 'managed harness, Gateway with Policy on tool calls, Evaluations, memory, identity', 'harness GA since 2026-06-17; Policy and Evaluations GA since 2026-03'],
        ['Gemini Enterprise Agent Platform', 'successor to Vertex AI: ADK, Agent Runtime, Memory Bank, Agent Identity, Registry, Gateway', 'introduced 2026-04-22; component statuses vary']
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'You are writing a new MCP server for revision 2026-07-28. The server needs to query a language model, and you planned to do it through the client’s Sampling. What should you do?',
      options: [
        { t: 'Call the model directly through the provider’s API: Sampling is deprecated', ok: true, why: 'In 2026-07-28 Sampling, Roots, and Logging are deprecated: they still work, but new implementations are advised not to add them. The migration for Sampling is direct integration with the provider’s API.' },
        { t: 'Sampling has already been removed, so a server using it will not start', ok: false, why: 'Deprecated does not mean removed: the feature works during the deprecation window, at least 12 months. New implementations just should not adopt it.' },
        { t: 'Get access to the client’s model through Roots', ok: false, why: 'Roots is about the client’s directories and files, not the model. It is deprecated too: directories are now passed as tool parameters or server config.' },
        { t: 'Switch to the HTTP+SSE transport, where Sampling is fully supported', ok: false, why: 'The transport has nothing to do with it, and HTTP+SSE is itself deprecated: use Streamable HTTP instead.' }
      ]
    },
  ]
});
