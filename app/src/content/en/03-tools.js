ATLAS.addChapter({
  lang: 'en',
  id: 'tools',
  num: 3,
  part: 'base',
  title: 'Tools as an interface (ACI)',
  subtitle: 'A tool description is a prompt too',
  lead: 'An agent sees the world only through its tools, so their definitions and their output deserve as much attention as the main prompt. The chapter goes from the ACI of 2024 to the practice of 2025–26: tools built around workflows, tool search and calling tools from code, context engineering and prompt caching. At the end come the implementation principles and the signs of tasks where an agent pays off.',
  checked: '2026-11-26',
  related: ['basics', 'patterns', 'split', 'workflows'],
  blocks: [
    { type: 'section', id: 'design', title: 'How to design a tool' },
    {
      type: 'callout',
      tone: 'new',
      title: 'Tools have changed a lot since 2024',
      html: '<p>The chapter is built on Building effective agents (12.2024). The article now carries a note: much of the tooling it describes has changed since December 2024. The ACI ideas held up, but they gained additions:</p><ul><li>tools built around a whole workflow instead of wrappers over an API (09.2025);</li><li>tool search, calling tools from code, and tool use examples (11.2025);</li><li>context engineering and prompt caching as a discipline of their own (2025–26).</li></ul>'
    },
    {
      type: 'concept',
      id: 'aci',
      title: 'Agent–computer interface',
      essence: 'Tool definitions are as much a prompt as the main one. Plan to put as much effort into ACI as usually goes into HCI.',
      body: '<p>All the model knows about a tool is what its name, description, and parameters say. The same action can be described in different ways, and for the model these variants are <b>not equivalent</b>, even if to a human they look cosmetically identical. When building an agent for SWE-bench, more time went into optimizing the tools than into the main prompt.</p><p><b>Seeing like an agent</b> (04.2026): tools are shaped to the abilities of a specific model and revisited with each new one. What helped a weaker model constrains a stronger one: <a href="#/ch/outdated/todo-list">TodoWrite was replaced by the Task tool</a>, <a href="#/ch/outdated/rag-tools">RAG over code by Grep</a>, and since 12.2025 Anthropic recommends <a href="#/ch/outdated/reasoning-scaffolds">extended thinking</a> instead of the think tool in most cases. The bar for a new tool is high: it is one more option the model has to think about.</p>',
      cc: 'Tool descriptions in subagent definitions and the <code>tools</code> allowlist: what the agent sees and what it can use. Claude Code itself has about 20 tools. The team tries to add new capabilities without a new tool: questions about Claude Code go to the Claude Code Guide subagent.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Seeing like an agent (04.2026): tools are revisited with each model; TodoWrite, RAG over code, and the think tool have already been replaced.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Seeing like an agent: how we design tools in Claude Code (04.2026)', url: 'https://claude.dev/blog/seeing-like-an-agent/' },
        { title: 'Anthropic: The “think” tool (12.2025 update)', url: 'https://www.anthropic.com/research/claude-think-tool' }
      ]
    },
    {
      type: 'concept',
      id: 'formats',
      title: 'A format the model finds easy to write',
      essence: 'Choose an output format the model has often seen in text and that requires no exact counting or escaping.',
      body: '<p>Two examples from the article:</p><ul><li><b>A diff vs. rewriting the file.</b> A diff chunk header must state the number of changed lines <i>before</i> the new code is written. Rewriting the whole file is easier.</li><li><b>Code in JSON vs. code in Markdown.</b> JSON requires escaping newlines and quotes; Markdown doesn\'t.</li></ul><p>Three rules for choosing:</p><ul><li>give the model enough tokens to “think” before it writes itself into a corner;</li><li>keep the format close to what the model has naturally seen in text on the internet;</li><li>remove overhead: don\'t make it keep an exact count of thousands of lines or escape code.</li></ul>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'tool-docs',
      title: 'A description as a docstring for a junior developer',
      essence: 'A good tool definition reads like a docstring for a new colleague: an example, edge cases, unambiguous parameters, boundaries with neighboring tools.',
      body: '<p>The test: put yourself in the model\'s place. Is it obvious from the description and parameters how to use the tool? Describe it the way you would to a new hire: query formats, niche terms, how the underlying resources relate.</p><ul><li>an example of usage and edge cases;</li><li>unambiguous parameters: <code>user_id</code>, not <code>user</code>;</li><li>clear boundaries with neighboring tools. When there are hundreds of them, namespacing helps: <code>asana_search</code>, <code>jira_search</code>. Prefix vs. suffix noticeably affects evals—choose by your own.</li></ul><p>Then run an eval on realistic tasks that take several calls. Hand the run transcripts to Claude Code: it spots contradictions in the descriptions and rewrites tools in bulk. Check on a held-out set so you don\'t overfit the tools to the eval.</p>',
      cc: 'Connect your own MCP server with <code>claude mcp add &lt;name&gt; &lt;command&gt;</code>: an easy way to try the tools by hand before the eval.',
      others: 'Manual tuning of descriptions can be handed to an optimizer. DSPy has GEPA: it rewrites prompts based on a metric and textual feedback. Agent Optimizer in Microsoft Foundry uses a dataset and evaluators to rewrite the agent\'s instructions and the descriptions of function-calling tools.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Writing effective tools (09.2025): unambiguous parameters, namespacing, and an eval that Claude Code uses to rewrite the tools itself.',
      sources: [
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' },
        { title: 'Microsoft Foundry: Agent optimizer', url: 'https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agent-optimizer-overview' },
        { title: 'GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning', url: 'https://arxiv.org/abs/2507.19457' }
      ]
    },
    {
      type: 'concept',
      id: 'poka-yoke',
      title: 'Poka-yoke',
      essence: 'Change the tool\'s arguments so that mistakes become hard to make, instead of asking the model to be more careful.',
      body: '<p>Poka-yoke is mistake-proofing built into the design itself: the interface is arranged so that the wrong action is hard to take.</p><p>A case from SWE-bench: the agent would move out of the root directory and start making mistakes with relative paths. The fix was not in the prompt but in the tool: it was reworked to <b>always require an absolute path</b>, and the mistakes stopped.</p><p>The mechanism: a class of errors is removed in the tool definition. The model no longer needs to remember the current directory, because nothing depends on it.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'tool-output',
      title: 'Environment output is an interface too',
      essence: 'Ground truth reaches the agent through tool output. That output is designed for an LLM: signal only, readable names, limits, and errors with a hint.',
      body: '<p>The agent assesses progress by what the environment returned. Thousands of lines clutter the context, and the gist drowns in them.</p><ul><li><b>Signal only:</b> <code>name</code> and <code>file_type</code> instead of <code>uuid</code> and <code>mime_type</code>. Human-readable identifiers instead of UUIDs noticeably reduce hallucinations.</li><li><b><code>response_format</code>:</b> the agent itself picks <code>concise</code> or <code>detailed</code>. In the Slack example, 72 tokens vs. 206.</li><li><b>Limits:</b> pagination, filters, and truncation with sensible defaults and a hint on how to narrow the query.</li><li><b>Errors</b> say what to fix instead of returning an error code or a traceback.</li></ul><p>Building a C compiler (02.2026): <code>ERROR</code> and the reason on one grep-able line, details in a log, a <code>--fast</code> mode on 1% or 10% of tests. The verifier must be nearly perfect, or the agent solves the wrong problem.</p>',
      cc: 'In Claude Code, a single tool response is capped at 25k tokens by default.',
      status: 'principle',
      since: '2026-02',
      delta: 'new',
      deltaNote: 'The C compiler (02.2026) and Writing effective tools (09.2025): output is designed for an LLM—signal, response_format, limits, errors with a hint.',
      sources: [
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' },
        { title: 'Anthropic: Building a C compiler with parallel Claudes', url: 'https://www.anthropic.com/research/building-c-compiler' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'A tool delete_rows(table, where): sometimes the agent passes an empty where and wipes the entire table. What is most reliable?',
      options: [
        { t: 'Make where required and non-empty, and make deleting everything a separate explicit flag', ok: true, why: 'Poka-yoke: the error becomes impossible at the interface level, whatever the model remembers.' },
        { t: 'Add to the tool description, in caps: NEVER pass an empty where', ok: false, why: 'It helps, but guarantees nothing: the model can still make the mistake. Protection in the arguments is more reliable than protection in the text.' },
        { t: 'Add an evaluator that checks the result after deletion', ok: false, why: 'The evaluator will see the error after the data is already wiped. An irreversible action has to be guarded before the call.' },
        { t: 'Move the agent to a stronger model', ok: false, why: 'The frequency will drop, but the class of error will remain. It is cheaper to remove it in the tool definition.' }
      ]
    },
    { type: 'section', id: 'context', title: 'Context and scale' },
    {
      type: 'concept',
      id: 'progressive-disclosure',
      title: 'Context engineering: the minimum, on demand',
      essence: 'Context is an attention budget. It holds a minimal set of high-signal tokens; the agent loads the rest itself when needed.',
      body: '<p>The longer the context, the worse the model gets at pulling out what it needs (context rot). So the goal is <b>a minimal set of high-signal tokens</b>. The agent keeps lightweight references (paths, queries, URLs) and loads data through tools as it works.</p><p>The same principle applies to instructions—<b>progressive disclosure</b>. More than 30–50 tool definitions degrade selection, so skills and tool search load what is needed on demand. If an engineer can\'t say which tool to use in a situation, the agent can\'t either.</p><p>For Claude 5–generation models, more than 80% of the Claude Code system prompt was removed with no measurable loss on coding evals. Rules gave way to the model\'s judgment, examples to well-designed interfaces, repetition to short tool descriptions. More: <a href="#/ch/outdated/prompt-bloat">bloated prompts</a>.</p>',
      when: ['there are dozens of tools, and the agent confuses similar ones', 'many domain procedures that aren\'t needed in every task'],
      cc: 'Some Claude Code tools load lazily: the agent finds the full definition through <code>ToolSearch</code>. Keep <code>CLAUDE.md</code> short: what the repository is for and where the gotchas are; the rest goes into skills and the files it points to.',
      status: 'principle',
      since: '2026-07',
      delta: 'new',
      deltaNote: 'Effective context engineering (09.2025) and the new rules for Claude 5 (07.2026): a minimum of high-signal tokens, progressive disclosure, −80% system prompt.',
      sources: [
        { title: 'Anthropic: Effective context engineering for AI agents (09.2025)', url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents' },
        { title: 'The new rules of context engineering for Claude 5 generation models (07.2026)', url: 'https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/' },
        { title: 'Claude: When to fold subagents into your main agent loop (10.2026)', url: 'https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop' }
      ]
    },
    {
      type: 'concept',
      id: 'advanced-tool-use',
      title: 'Advanced tool use: search, code, examples',
      essence: 'Three API features for three bottlenecks: tool search for bloated definitions, programmatic calling for intermediate data, examples for parameter errors.',
      body: '<p>The features shipped in beta in 11.2025. The advice is to turn them on one at a time, starting with the biggest bottleneck.</p><ul><li><b>Tool search.</b> Tools are marked <code>defer_loading: true</code>; the context keeps the search tool and the 3–5 most used ones. The model searches for what it needs, and those definitions get loaded. The cache stays intact: deferred tools are not in the initial prompt.</li><li><b>Programmatic tool calling.</b> The model writes Python that calls tools in a sandbox; only the final result enters the context. More in the “Code instead of a chain of calls” block.</li><li><b>Tool use examples.</b> The <code>input_examples</code> field, 1–5 realistic calls: date format, what IDs look like, which optional fields go together.</li></ul><p>A caveat: for Claude 5 models, Anthropic writes that examples narrow the exploration space and advises expressive parameters first, such as an enum.</p>',
      cost: 'Tool search adds a search step before the call, programmatic tool calling adds a code execution step, examples add tokens to the definitions.',
      status: 'stable',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'Advanced tool use (11.2025): tool search, programmatic tool calling, and tool use examples; tool search and PTC are now in the API docs without a beta header.',
      sources: [
        { title: 'Anthropic: Introducing advanced tool use (11.2025)', url: 'https://www.anthropic.com/research/advanced-tool-use' },
        { title: 'Claude API docs: Tool search tool', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool' },
        { title: 'The new rules of context engineering for Claude 5 generation models (07.2026)', url: 'https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/' }
      ]
    },
    {
      type: 'numbers',
      title: 'Advanced tool use in numbers (Anthropic internal tests)',
      items: [
        { value: '−85%', label: 'tokens spent on definitions with tool search: about 77k → 8.7k with 50+ MCP tools', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '49 → 74%', label: 'Opus 4 accuracy on MCP evals with a large tool library after turning on tool search (Opus 4.5: 79.5 → 88.1%)', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '−37%', label: 'tokens with programmatic tool calling on complex research tasks: 43,588 → 27,297 on average', source: 'https://www.anthropic.com/research/advanced-tool-use' },
        { value: '72 → 90%', label: 'accuracy on complex parameters with tool use examples', source: 'https://www.anthropic.com/research/advanced-tool-use' }
      ]
    },
    {
      type: 'table',
      title: 'What to turn on',
      head: ['Bottleneck', 'What to turn on', 'When not to'],
      rows: [
        ['Tool definitions take more than 10k tokens, the agent confuses similar ones', 'tool search', 'fewer than 10 compact tools, all needed in every session'],
        ['Intermediate data clutters the context: aggregates, filters, three or more dependent calls', 'programmatic tool calling', 'a single call with a small response; the model has to see every intermediate result'],
        ['Parameter errors: nested structures, API conventions the schema doesn\'t capture', 'tool use examples', 'a simple single-parameter tool; constraints JSON Schema can express']
      ]
    },
    {
      type: 'concept',
      id: 'code-actions',
      title: 'Code instead of a chain of calls',
      essence: 'The model writes a program that calls the tools itself: loops, filters, and aggregates live in code, and only the result enters the context.',
      body: '<p>Ordinary tool use is one call per turn: every result passes through the context, and every step costs a separate model pass. Let the model write code, and tools become functions while loops, conditions, and filtering move into a sandbox.</p><ul><li><b>Code execution with MCP</b> (11.2025): MCP servers sit as a file tree of code APIs, and the agent reads only the ones it needs. In the example, 150k → 2k tokens.</li><li><b>Programmatic tool calling</b> is the same thing in the Claude API: Python in code execution.</li><li><b>CodeAct</b> is the original idea from the paper “Executable Code Actions Elicit Better LLM Agents”: an agent\'s action is code, not JSON.</li></ul><p>In Claude Code this is <a href="#/ch/workflows/code-mode">Code Mode</a>.</p>',
      when: ['many small chained calls: lookups, calculations, assembling a report', 'large data where only an aggregate is needed', 'many MCP servers, but only a handful of tools are needed'],
      whenNot: ['a simple single call', 'every tool call needs its own approval'],
      cost: 'You need a sandbox with limits and monitoring: infrastructure and risks that direct calls don\'t have. Approval covers the whole code block, not each call inside it.',
      others: 'Microsoft Agent Framework: CodeAct in the alpha package <code>agent-framework-hyperlight</code>, code runs in a micro-VM; on its own benchmark, −63.9% tokens and −52.4% latency. Hugging Face smolagents: CodeAgent writes its actions in Python. Cloudflare calls the same approach Code Mode.',
      status: 'principle',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'Code execution with MCP (11.2025), programmatic tool calling, and CodeAct: tools are called from code, and intermediate data skips the context.',
      sources: [
        { title: 'Anthropic: Code execution with MCP (11.2025)', url: 'https://www.anthropic.com/research/code-execution-with-mcp' },
        { title: 'Microsoft Agent Framework: CodeAct with Hyperlight (04.2026)', url: 'https://devblogs.microsoft.com/agent-framework/codeact-with-hyperlight/' },
        { title: 'Hugging Face smolagents: Code agents', url: 'https://huggingface.co/docs/smolagents/conceptual_guides/intro_agents' }
      ]
    },
    {
      type: 'concept',
      id: 'prompt-caching',
      title: 'Prompt caching: a stable prefix',
      essence: 'The cache works by prefix match. Static content goes first, updates go in messages, and the tool set and model stay fixed mid-session.',
      body: '<p>An agent has orders of magnitude more input tokens than output: at Manus, 100:1 on average. Cached input on Claude Sonnet cost 10 times less than regular input, so Manus calls the cache hit rate the key metric of a production agent.</p><p>The cache hits by prefix match: any change invalidates everything after it. Hence the Claude Code rules (04.2026):</p><ul><li>order: system prompt and tools → CLAUDE.md → session context → messages;</li><li>anything new (the time, a changed file) goes in a <code>&lt;system-reminder&gt;</code> in the next message, not as a prompt edit;</li><li>don\'t add or remove tools mid-session: plan mode is built as a pair of tools, <code>EnterPlanMode</code> and <code>ExitPlanMode</code>;</li><li>don\'t switch models: each has its own cache; for another model, use a subagent;</li><li>compaction runs with the same prefix as the parent.</li></ul>',
      cc: 'The Claude Code team watches the cache hit rate like uptime and declares an incident when it drops. For the same reason a <a href="#/ch/subagents/fork">fork</a> is cheaper than a fresh subagent: it repeats main\'s prefix.',
      others: 'Manus (07.2025): “mask, don’t remove.” The tool set stays the same, and unavailable actions are cut off by masking logits during decoding. Shared name prefixes (<code>browser_</code>, <code>shell_</code>) make it possible to cut off a whole group.',
      status: 'principle',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'Prompt caching is everything (04.2026) and Manus (07.2025): the agent is built around the cache, and the tool set doesn\'t change mid-session.',
      sources: [
        { title: 'Lessons from building Claude Code: Prompt caching is everything (04.2026)', url: 'https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/' },
        { title: 'Manus: Context Engineering for AI Agents (07.2025)', url: 'https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus' }
      ]
    },
    {
      type: 'versus',
      title: 'The debate: load tools on demand or keep the set fixed',
      left: { title: 'Tool search (Anthropic)', items: ['the full definition loads only once the model has found the tool', 'stubs with <code>defer_loading</code> are always the same and in the same order, so the prefix doesn\'t change', 'about −85% tokens on definitions and better selection accuracy', 'the cost: an extra search step; it finds only what is clearly named and described'] },
      right: { title: 'A small fixed set (Manus, Pi)', items: ['any change to the definitions invalidates the cache for everything after them', 'if earlier calls refer to a tool that has disappeared, the model gets confused and invents actions', 'Manus: tried RAG-style tool loading and dropped it; tools are masked, not removed', 'Pi (01.2026): four tools, system prompt plus tools under 1000 tokens, no MCP'] }
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Where things stood by 11.2026',
      html: '<p>The core rule is shared: the prefix doesn\'t change mid-session. Anthropic doesn\'t remove tools; it keeps constant stubs and loads definitions only after a search, without touching the start of the prompt. Pi 1.0 (09.2026) brought MCP back—with deferred loading and Codemode, where tools are called from a JS sandbox. What remains open is how many tools to show the model at all.</p><p>How tool search differs from <a href="#/ch/outdated/rag-tools">RAG over tool descriptions</a>: the model itself decides to search, and the set in the prefix doesn\'t change. With RAG, the harness picks tools before each turn and changes the set.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'An agent has 60 MCP tools. A developer wants every writing tool removed from the request when plan mode is entered: “fewer tools, better selection.” What is wrong?',
      options: [
        { t: 'Changing the tool set mid-session invalidates the prompt cache for the whole conversation. Keep the tools and announce the mode in a message, as Claude Code does', ok: true, why: 'Tools are part of the cached prefix. Claude Code keeps all tools at all times and turns plan mode on with a system message and the EnterPlanMode and ExitPlanMode tools.' },
        { t: 'Nothing: the fewer tools in the context, the better the selection', ok: false, why: 'It does help selection, but removing tools mid-session means paying full price for the whole context again. For volume, there is tool search with constant stubs.' },
        { t: 'Better to add ALWAYS/NEVER rules for plan mode to the system prompt', ok: false, why: 'Editing the system prompt also changes the prefix and invalidates the cache, and bloated rules are an anti-pattern for newer models. New information goes in a message.' },
        { t: 'Better to switch to a cheaper model for the duration of plan mode', ok: false, why: 'Each model has its own cache: in a long conversation, switching costs more than an answer from the same model. For another model, use a subagent.' }
      ]
    },
    { type: 'section', id: 'payoff', title: 'Principles and where agents pay off' },
    {
      type: 'concept',
      id: 'principles',
      title: 'Three implementation principles',
      essence: 'Simple design, transparent planning, a carefully crafted ACI. Success means the right system for the task, not the most sophisticated one.',
      body: '<ol><li><b>Simplicity</b> in the agent\'s design.</li><li><b>Transparency</b>: explicitly show the agent\'s planning steps.</li><li><b>A carefully crafted ACI</b>: tool documentation and testing.</li></ol><p>The approach from the article\'s conclusion: start with simple prompts, optimize them through proper quality evaluation, and add multi-step agentic systems only when simple solutions fall short. Frameworks help you get started quickly, but in production don\'t hesitate to strip away layers of abstraction.</p><p>Writing effective tools (09.2025) adds the key point to ACI: <b>more tools don\'t mean better results</b>. Don\'t wrap every API endpoint; build a few tools around frequent workflows: one tool performs several operations and returns only what matters.</p>',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Writing effective tools (09.2025): a few tools around frequent workflows instead of wrappers over every endpoint.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Anthropic: Writing effective tools for agents — with agents (09.2025)', url: 'https://www.anthropic.com/research/writing-tools-for-agents' }
      ]
    },
    {
      type: 'versus',
      title: 'An API wrapper or a tool built around a workflow',
      left: { title: 'Wrappers over endpoints', items: ['<code>list_users</code>, <code>list_events</code>, <code>create_event</code>', '<code>read_logs</code>', '<code>get_customer_by_id</code>, <code>list_transactions</code>, <code>list_notes</code>', '<code>list_contacts</code>: the agent reads the whole list token by token'] },
      right: { title: 'A tool built around a workflow', items: ['<code>schedule_event</code>: finds a free slot and creates the meeting', '<code>search_logs</code>: only the relevant lines and a bit of context around them', '<code>get_customer_context</code>: everything recent and relevant about the customer at once', '<code>search_contacts</code> or <code>message_contact</code>'] }
    },
    {
      type: 'concept',
      id: 'fit',
      title: 'Where agents pay off',
      essence: 'The task needs both conversation and action, and it has clear success criteria, a feedback loop, and a point of human oversight.',
      body: '<p>Four signs of a good application:</p><ul><li>it needs both dialogue and action;</li><li>clear success criteria;</li><li>a feedback loop from the environment;</li><li>meaningful human oversight.</li></ul><p>Two domains where they come together are customer support and coding. In support, the result is so measurable that some companies have moved to charging only for successfully resolved requests. In coding, automated tests verify the solution, but human review remains critical: tests verify functionality, not alignment with the system\'s broader requirements.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'table',
      title: 'Two domains where agents pay off',
      head: ['What we compare', 'Customer support', 'Coding'],
      rows: [
        ['Why it fits', 'the interaction naturally flows as a conversation, but needs external data and actions', 'solutions are verified by automated tests; the problem space is structured'],
        ['Tools and actions', 'customer data, order history, knowledge base articles; refunds and ticket updates done programmatically', 'code edits; test results are feedback for the next iteration'],
        ['Measure of success', 'a recorded resolution of the request', 'objectively measurable output quality']
      ]
    },
    {
      type: 'quiz',
      id: 'q3',
      q: 'A team is choosing where to launch its first autonomous agent. Which candidate fits best?',
      options: [
        { t: 'Handling refunds: a dialogue with the customer, access to orders, refunds via an API, success is a resolved request', ok: true, why: 'All the signs line up: conversation and action, a clear success criterion, feedback, a point of oversight.' },
        { t: 'A monthly report from a single table using a fixed template', ok: false, why: 'The path is known in advance: a single call or a simple workflow is enough. An agent would add cost without benefit.' },
        { t: 'Generating brand slogans that “sound fresh”', ok: false, why: 'There is no clear success criterion and no objective feedback: the agent has nothing to rely on in the loop.' },
        { t: 'Overnight translation of 10,000 product descriptions into the same language', ok: false, why: 'The task is large-scale, but the steps are identical: this is parallel single calls, not an autonomous agent.' }
      ]
    },
  ]
});
