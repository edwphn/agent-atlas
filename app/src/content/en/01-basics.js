ATLAS.addChapter({
  lang: 'en',
  id: 'basics',
  num: 1,
  part: 'base',
  title: 'Foundations: the augmented LLM and the complexity ladder',
  subtitle: 'The simplest thing that suffices: call, workflow, agent',
  lead: 'What all agentic systems are built from, and where the line between a workflow and an agent runs. The chapter\'s main rule: add complexity only when it demonstrably improves the result.',
  checked: '2026-11-26',
  related: ['patterns', 'tools', 'landscape'],
  blocks: [
    {
      type: 'concept',
      id: 'simple-patterns',
      title: 'Simple, composable patterns',
      essence: 'The most successful agentic systems didn\'t use complex frameworks: they were built from simple patterns that nest inside one another.',
      body: '<p>This is Anthropic\'s conclusion after working with dozens of teams building agents. What wins is not sophisticated architectures or specialized libraries, but a few simple building blocks combined to fit the task.</p><p>This changes the question itself. Not “which architecture is the most advanced,” but “which is the simplest one that suffices.” The patterns, tools, and multi-agent systems in the following chapters answer this question for different tasks.</p>',
      others: 'Vendors say the same. Microsoft Agent Framework: “If you can write a function to handle the task, do that instead of using an AI agent.” Strands (AWS) answers the question of whether you need a second agent with “Most tasks do not”: a single agent with the right tools is simpler to build, cheaper to run, and easier to debug.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents (12.2024)', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Microsoft Agent Framework: Overview', url: 'https://learn.microsoft.com/en-us/agent-framework/overview/' },
        { title: 'Strands Agents: Choose a multi-agent pattern', url: 'https://strandsagents.com/docs/user-guide/sdk/multi-agent/multi-agent-patterns/' }
      ]
    },
    {
      type: 'concept',
      id: 'augmented-llm',
      title: 'Augmented LLM',
      essence: 'The basic building block of every pattern: an LLM with retrieval, tools, and memory that decides on its own when to use them.',
      body: '<p>A plain LLM call takes input and returns output. An augmented LLM reaches for three augmentations on its own as it answers:</p><ul><li><b>Retrieval</b>: it writes its own search queries;</li><li><b>Tools</b>: it picks the right tool itself;</li><li><b>Memory</b>: it decides what to remember.</li></ul><p>The model decides to make a call; the code executes it and returns the result to the model. Two things matter when building one: tailor the augmentations to your use case, and give them a simple, well-documented interface. One way to connect them is MCP. In all the patterns that follow, every LLM call is such a block.</p>',
      cc: 'A Claude Code session + MCP servers + skills.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'workflow-vs-agent',
      title: 'Workflow or agent',
      essence: 'The line is who picks the next step. In a workflow, code sets the path; an agent directs the process and picks its tools itself.',
      body: '<p>Both are called agentic systems, but architecturally they are different things.</p><ul><li><b>Workflow</b>: LLMs and tools are connected through predefined paths in code. The programmer holds the plan; the model executes the steps.</li><li><b>Agent</b>: the LLM directs its own process: it decides which tool to call and when to stop. The model holds the plan in its context.</li></ul><p>A practical test: if the path can be predicted in advance, it is a workflow, and it is better fixed in code. If the number of steps can\'t be predicted, you need an agent.</p>',
      cc: 'A regular session is an agent: Claude picks tools turn by turn. A workflow in the article\'s sense is <b>dynamic workflows</b>: Claude writes a JS script for the task, and from then on the script holds the plan, not the model.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Claude Code gained dynamic workflows: the path is held by a script that Claude writes for the task, that is, a workflow in the article\'s sense.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'versus',
      title: 'Workflow or agent',
      left: { title: 'Workflow', items: ['the path is set by code in advance', 'the programmer holds the plan', 'predictable and consistent', 'easier to debug', 'suits well-defined tasks'] },
      right: { title: 'Agent', items: ['the model picks the path as it goes', 'the LLM holds the plan in its context', 'flexible; decisions are on the model\'s side', 'scales to open-ended tasks', 'more expensive; errors compound'] }
    },
    {
      type: 'concept',
      id: 'ladder',
      title: 'The complexity ladder',
      essence: 'Start with a single LLM call and move up a rung only when that demonstrably improves the result.',
      body: '<p>Agentic systems trade latency and cost for quality. So every step up has to pay off:</p><ol><li><b>A single LLM call</b> with retrieval and few-shot examples in context: cheap, fast, deterministic. For many applications, this is enough.</li><li><b>Workflow</b>: fixed paths in code, when a single call falls short on quality.</li><li><b>Autonomous agent</b>: a loop with tools, when the steps can\'t be predicted. Expensive; errors compound.</li></ol><p>A rule the article repeats twice: add complexity only when it demonstrably improves the result. “Demonstrably” means quality has been measured, not that it “seems smarter.”</p>',
      when: ['a single well-optimized call falls short on quality: try a workflow', 'the steps can\'t be predicted in advance: try an agent'],
      whenNot: ['an agent “for future growth” while a fixed path still solves the task', 'a new rung without measuring quality'],
      cost: 'Each rung adds latency and cost; an agent also adds the risk of compounding errors.',
      others: 'Azure Architecture Center builds the same ladder: direct model call → single agent with tools (“often the right default” for enterprise) → multi-agent, with the rule “Use the lowest level of complexity that reliably meets your requirements.” Google Cloud: if the task is predictable or fits in a single call, “explore non-agentic solutions”; early in development, start with a single agent.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Azure Architecture Center: AI agent orchestration patterns', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns' },
        { title: 'Google Cloud: Choose a design pattern for your agentic AI system', url: 'https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'One rung up: multi-agent (the 2026 position)',
      html: '<p>Anthropic\'s 2026 articles continue the same ladder. Even with many domains, start with a single agent loop with skills and tools. Subagents are justified in three cases:</p><ul><li>quality measurably drops from a bloated context;</li><li>you need parallel tasks with fresh, disposable contexts;</li><li>the agent gets confused by its tools, or instructions in the prompt conflict.</li></ul><p>Multi-agent implementations typically use 3–10x the tokens of a single agent on the same task. Independent data on when a team of agents helps and when it hurts is in <a href="#/ch/split/scaling-data">chapter 5</a>.</p>'
    },
    {
      type: 'concept',
      id: 'frameworks',
      title: 'Frameworks',
      essence: 'They take care of the routine but hide the actual prompts and responses. Start with the API directly; if you use a framework, know what is under the hood.',
      body: '<p>Frameworks (Claude Agent SDK, Strands Agents SDK from AWS, Rivet, Vellum) handle the low-level work: calling LLMs, defining and parsing tools, chaining calls together.</p><p>The price is layers of abstraction. They hide which prompt actually went to the model and what it answered, so debugging gets harder. And they invite complexity where a simple solution would do.</p><p>Many patterns can be written directly against the API in a few lines. If you do need a framework, understand its internals: wrong assumptions about them are a common source of errors. When moving to production, don\'t hesitate to strip away layers and build from basic components.</p><p>In 2026, frameworks repackaged themselves as harnesses: a ready-made agent loop with planning, files, compaction, and subagents. Overview in the <a href="#/ch/landscape/frameworks">landscape chapter</a>.</p>',
      when: ['spin up a prototype quickly', 'you understand which prompts and calls it generates'],
      whenNot: ['the pattern fits in a few lines against the API', 'the agent behaves oddly, and the actual prompts and responses are not visible'],
      others: 'Microsoft Agent Framework introduced a Harness Agent: planning and todos, compaction, file access and memory, approvals, observability. LangChain Deep Agents describes itself as an agent harness: a tool-calling loop plus planning, a virtual file system, and subagents.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'In 2026, frameworks repackaged themselves as harnesses: a ready-made agent loop instead of a set of low-level building blocks.',
      sources: [
        { title: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents' },
        { title: 'Cookbook: basic workflow patterns', url: 'https://platform.claude.com/cookbook/patterns-agents-basic-workflows' },
        { title: 'Microsoft Agent Framework: Overview', url: 'https://learn.microsoft.com/en-us/agent-framework/overview/' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'You need to extract 8 fields into JSON from each PDF invoice. Invoice layouts vary, but the steps are always the same: read, extract, return. Where do you start?',
      options: [
        { t: 'A single LLM call with a few examples in context and JSON validation in code', ok: true, why: 'The bottom rung of the ladder: the path is known, and the task fits in a single call. Move up only if measurement shows quality falls short.' },
        { t: 'An autonomous agent with a PDF-reading tool that decides on its own which fields to look for', ok: false, why: 'The steps are predictable. An agent would add latency, cost, and the risk of compounding errors, with no gain.' },
        { t: 'Orchestrator–workers: a separate worker for each field', ok: false, why: 'The set of subtasks is known in advance and the same for every invoice. Dynamic decomposition adds nothing here, and the number of calls grows a lot.' },
        { t: 'Adopt an agent framework right away so it\'s easier to scale up later', ok: false, why: 'A framework hides the actual prompts and invites unnecessary complexity. The advice is to start with the API directly.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'You need to fix a bug from an issue in an unfamiliar repository. How many files you\'ll have to change and how many times you\'ll run the tests is unknown in advance. What fits?',
      options: [
        { t: 'Prompt chaining: find the file → write a patch → run the tests, with a gate after each step', ok: false, why: 'A chain fixes the number and order of steps. When the tests fail and you need to go back to searching or touch two more files, the fixed path breaks.' },
        { t: 'An autonomous agent: tools in a loop, test results as ground truth, an iteration limit', ok: true, why: 'The number of steps can\'t be predicted, and that is exactly the criterion for an agent. Tests provide feedback from the environment; the iteration limit keeps you in control.' },
        { t: 'A single LLM call: the whole repository and the issue in context, a patch as output', ok: false, why: 'The model gets no feedback from the environment: it can\'t run the tests and find out whether the patch works.' },
        { t: 'Routing: classify the issue and send it to a branch for that bug type', ok: false, why: 'Routing picks a branch, but the problem remains inside the branch: the fix steps are unknown in advance.' }
      ]
    }
  ]
});
