ATLAS.addChapter({
  lang: 'en',
  id: 'research',
  num: 4,
  part: 'base',
  title: 'Multi-agent research',
  subtitle: 'Orchestrator–worker, tokens as the main factor, evaluation',
  lead: 'A breakdown of the production Research system in Claude, based on Anthropic\'s article (June 2025). Why a multi-agent setup helps research and what it costs. How the lead delegates to subagents, and how to evaluate such a system and keep it running in production.',
  checked: '2026-11-26',
  related: ['patterns', 'tools'],
  blocks: [
    { type: 'section', id: 'system', title: 'How Research works' },
    {
      type: 'concept',
      id: 'why-multi',
      title: 'Why research needs a multi-agent system',
      essence: 'Research is path-dependent: the steps aren\'t known in advance. Subagents provide compression, separation of concerns, and more tokens per task.',
      body: '<p>A researcher constantly changes approach as findings come in and follows leads. A linear, one-pass pipeline can\'t handle that. Three reasons why it is subagents that help:</p><ul><li><b>Compression</b>: each subagent digs in its own context window and passes only what matters up;</li><li><b>Separation of concerns</b>: their own tools, prompts, and trajectories, less path dependency;</li><li><b>Token scale</b>: separate windows give more capacity for parallel reasoning.</li></ul><p>Example: find all board members of IT companies in the S&amp;P 500. The multi-agent system decomposed the task and succeeded; the single agent got bogged down in slow, sequential searches.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system (06.2025)', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'numbers',
      title: 'Numbers from the article',
      items: [
        { value: '90.2%', label: 'how much Opus 4 as lead + Sonnet 4 as subagents outperformed a single Opus 4 on an internal research eval', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '95%', label: 'of the variance in quality on BrowseComp was explained by three factors: tokens, number of tool calls, model choice', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '80%', label: 'of the variance is explained by token usage alone', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: 'up to 90%', label: 'reduction in time on complex queries came from parallel calls at two levels', source: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'concept',
      id: 'tokens',
      title: 'Tokens: the reason for success and the price',
      essence: 'A multi-agent system wins mainly by spending enough tokens on the task. The price is about 15x the tokens of a chat.',
      body: '<p>If token usage explains 80% of the variance in quality, then a multi-agent setup is above all a way to spend more tokens: each subagent reasons in its own window in parallel with the others. A model upgrade works as a multiplier: switching to Sonnet 4 gave more than doubling the token budget on Sonnet 3.7.</p><p>The flip side: agents use about 4x the tokens of a chat, and multi-agent systems about 15x. The value of the task has to justify the spend.</p><p>Poor fits are domains where all agents need shared context or where there are many dependencies between agents. Coding has fewer truly parallel tasks than research, and LLM agents are still poor at coordinating and delegating to each other in real time.</p>',
      when: ['a high-value task', 'parallelizes well', 'the information doesn\'t fit in one context window', 'many complex tools'],
      whenNot: ['all agents need shared context', 'many dependencies between agents', 'a low-value task'],
      cc: 'Spend tokens where quality is decided: a strong model for the lead, cheap ones for workers (the <code>model</code> field in a subagent definition).',
      cost: 'About 4x the tokens for an agent and 15x for a multi-agent system, compared with a chat.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: '2026: compare against a single agent',
      html: '<p>Anthropic\'s article <a href="https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them">“Building multi-agent systems: When and how to use them”</a> (01.2026) uses a different baseline: multi-agent implementations typically use 3–10x the tokens of a <b>single agent</b> on the same task. It also observes that teams spent months building complex architectures, only to find that an improved prompt for a single agent achieved the same result.</p>'
    },
    {
      type: 'concept',
      id: 'architecture',
      title: 'Orchestrator–worker in Research',
      essence: 'LeadResearcher plans, saves the plan to Memory, and hands out searches to subagents. They return condensed findings; a separate agent adds the citations.',
      body: '<p>An orchestrator–worker setup: a lead agent coordinates the process, and specialized subagents work in parallel. Three details that are easy to miss:</p><ol><li><b>The plan goes to Memory right away.</b> When the context exceeds 200,000 tokens, it gets truncated, and the plan must not be lost.</li><li><b>Subagents act as intelligent filters.</b> They search iteratively and pass a condensed result up, not raw search results.</li><li><b>Citation is a separate CitationAgent</b> at the exit from the research loop, not a side duty of the lead.</li></ol>',
      cc: 'The built-in <code>/deep-research &lt;question&gt;</code>, built on dynamic workflows: searches the web from different angles, cross-checks sources, votes on each claim, and produces a report with citations. Claims that fail verification are dropped; unverifiable ones are marked unverified.',
      others: 'OpenAI deep research (02.2025) is built differently: it is a single model, a version of o3 trained with end-to-end reinforcement learning on hard browsing and reasoning tasks. It plans its multi-step search itself; OpenAI says nothing about a multi-agent setup.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'The Research setup is now built into Claude Code: /deep-research on dynamic workflows, with a vote on each claim.',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'OpenAI: Introducing deep research (02.2025)', url: 'https://openai.com/index/introducing-deep-research/' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'steps',
      title: 'One query through Research',
      items: [
        { title: 'Plan', html: 'LeadResearcher thinks through the approach and saves the plan to Memory.' },
        { title: 'Spawn', html: 'It creates subagents, each with a specific task.' },
        { title: 'Search', html: 'Subagents search the web and evaluate the results using interleaved thinking.' },
        { title: 'Synthesis', html: 'The lead combines the condensed findings. If there isn\'t enough information, it spins up new subagents or refines the strategy, and the search runs again.' },
        { title: 'Citations', html: 'CitationAgent matches claims to locations in the sources. The output is a report with citations.' }
      ]
    },
    {
      type: 'versus',
      title: 'RAG or multi-step search',
      left: { title: 'Classic RAG', items: ['static retrieval', 'fetch the chunks most similar to the query', 'generate an answer from what was found', 'the query doesn\'t change along the way'] },
      right: { title: 'Research agents', items: ['multi-step search', 'find relevant information dynamically', 'adapt to new findings', 'analyze results before answering'] }
    },
    { type: 'section', id: 'prompts', title: 'Prompts and delegation' },
    {
      type: 'concept',
      id: 'prompting',
      title: 'The prompt is the main lever for coordination',
      essence: 'Each agent is steered by its prompt, so coordination failures were fixed with prompts: the heuristics of strong researchers instead of rigid rules.',
      body: '<p>Early versions of the system spun up 50 subagents for a simple query, searched endlessly for nonexistent sources, and distracted each other with excessive updates. Coordination complexity grows fast, and each agent\'s behavior is set by its prompt.</p><p>The overall philosophy: instill good <b>heuristics</b>, not rigid rules. The team studied how skilled human researchers work and encoded their strategies: decompose a complex question, evaluate sources critically, adjust the approach as new information arrives, recognize when depth is needed and when breadth is. Plus explicit guardrails against spiraling out of control, and a fast iteration loop with observability and test cases.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'The system\'s prompts in the Cookbook', url: 'https://platform.claude.com/cookbook' }
      ]
    },
    {
      type: 'steps',
      title: 'Eight prompting principles',
      items: [
        { title: 'Think like your agent', html: 'Simulations with the system\'s exact prompts and tools, watched step by step. Failure modes show up immediately: the agent keeps working when it already has enough results, writes verbose queries, picks the wrong tools.' },
        { title: 'Teach the orchestrator to delegate', html: 'For each subagent: an objective, an output format, guidance on tools and sources, clear task boundaries.' },
        { title: 'Scale effort to complexity', html: 'Agents are poor at judging on their own how much work is needed, so scaling rules are built into the prompt.' },
        { title: 'Tools are critical', html: 'An agent searching the web for something that exists only in Slack is doomed. Heuristics: examine all the tools, match them to the user\'s intent, go to the web for broad exploration, prefer specialized tools over general ones.' },
        { title: 'Let agents improve themselves', html: 'A tester agent runs a flawed MCP tool dozens of times and rewrites its description. Result: 40% less time per task for future agents.' },
        { title: 'Start wide, then narrow down', html: 'By default, agents write long, narrow queries that return few results. Start with short, broad ones, assess what is available, then narrow down.' },
        { title: 'Guide the thinking', html: 'Extended thinking is a controllable scratchpad: the lead plans tools, complexity, and the number and roles of subagents. After tool results, subagents use interleaved thinking.' },
        { title: 'Parallel calls', html: '3–5 subagents in parallel, and 3+ tools in parallel inside each one. Up to 90% less time on complex queries: minutes instead of hours.' }
      ]
    },
    {
      type: 'concept',
      id: 'delegation',
      title: 'The task description for a subagent',
      essence: 'Each subagent needs four things: an objective, an output format, guidance on tools and sources, and clear task boundaries.',
      body: '<p>A subagent works in its own context window, and all it knows about the task is what the lead wrote when delegating. Without details, agents duplicate work, leave gaps, or fail to find what is needed.</p><p>An example from the article: the instruction “research the semiconductor shortage” turned out to be too vague. One subagent went off into the 2021 automotive chip crisis, while two others duplicated each other on 2025 supply chains. There was no division of labor.</p><p>The four fields close these gaps: <b>objective</b>—what to find, <b>format</b>—what to return, <b>tools and sources</b>—where to look, <b>boundaries</b>—where your own part ends and someone else\'s begins.</p>',
      cc: 'This is a template for the spawn prompt of a subagent or a teammate.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'table',
      title: 'Effort scaling rules',
      head: ['Query type', 'Agents', 'Tool calls'],
      rows: [
        ['Simple fact-finding', '1', '3–10'],
        ['Direct comparison', '2–4 subagents', '10–15 each'],
        ['Complex research', 'more than 10 subagents', 'with clearly divided responsibilities']
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'The lead gave three subagents the same one-liner: “research the e-bike market in the EU.” Two brought back almost the same thing; the third went off into market history from ten years ago. What do you fix first?',
      options: [
        { t: 'The task descriptions: each subagent gets its own objective, output format, sources, and boundaries that don\'t overlap with its neighbors\'', ok: true, why: 'These are the four delegation fields. Without them, subagents don\'t know which part of the work is theirs, and they duplicate each other, as in the semiconductor example.' },
        { t: 'Add more subagents to cover the gaps', ok: false, why: 'With the same vague assignment, new agents will duplicate each other just the same, and more tokens will be spent.' },
        { t: 'Move the subagents to a stronger model', ok: false, why: 'The model is not to blame: from a single line, there is no way to tell which part of the work to take.' },
        { t: 'Let the subagents message each other and divide the work among themselves', ok: false, why: 'In Research, subagents don\'t coordinate, and LLM agents, according to the article, are still poor at delegating to each other in real time. Dividing the work is the lead\'s job.' }
      ]
    },
    { type: 'section', id: 'eval', title: 'Evaluation and production' },
    {
      type: 'concept',
      id: 'evaluation',
      title: 'Evaluation: the result, not the route',
      essence: 'Agents reach an answer by different valid paths, so evaluation checks the result, given a reasonable process. Start right away with ~20 real queries.',
      body: '<p>A classic eval expects that, given input X, the system follows path Y and produces Z. With a multi-agent system this doesn\'t work: one agent checks three sources, another ten, and both reach the correct answer. The question is different: was the correct result achieved through a reasonable process.</p><ul><li><b>A small sample right away</b>: ~20 queries from real usage patterns. Early changes have huge effects; success can rise from 30% to 80%.</li><li><b>LLM-as-judge</b> with a rubric for hundreds of outputs. A single call with a single prompt that outputs a 0.0–1.0 score and pass/fail turned out to be more consistent than multiple judges.</li><li><b>Humans</b> catch the rest. That is how they found that agents preferred SEO content farms over academic PDFs and personal blogs.</li></ul>',
      cc: 'A set of ~20 real tasks for testing changes to agent prompts.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'The 2026 articles advise differently from Research: one judge per dimension with an Unknown option, and a rubric made of verifiable statements.',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Anthropic: Demystifying evals for AI agents (01.2026)', url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents' },
        { title: 'Automating eval design and hillclimbing (09.2026)', url: 'https://claude.dev/blog/automating-eval-design-and-hillclimbing/' }
      ]
    },
    {
      type: 'table',
      title: 'The judge\'s rubric in Research',
      head: ['Criterion', 'Question'],
      rows: [
        ['Factual accuracy', 'do the claims match the sources?'],
        ['Citation accuracy', 'do the cited sources match the claims?'],
        ['Completeness', 'are all requested aspects covered?'],
        ['Source quality', 'were primary sources used rather than low-quality secondary ones?'],
        ['Tool efficiency', 'were the right tools used, and a reasonable number of calls?']
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Judges in 2026: one per dimension',
      html: '<p>In Research, a single judge for all criteria worked best. Anthropic\'s 2026 articles advise differently:</p><ul><li>one judge per dimension, with an “Unknown” answer option, and judges calibrated against humans;</li><li>the rubric is a list of verifiable statements, not a 1–5 scale;</li><li>a different model serves as the judge, and the grader is run twice on the same output.</li></ul>'
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Emergence',
      html: '<p>A small change to the lead\'s prompt changes subagent behavior unpredictably. You need to understand interaction patterns, not just the individual agent. That is why the best prompts for such systems are not strict instructions but frameworks for collaboration: division of labor, approaches to the problem, effort budgets.</p>'
    },
    {
      type: 'concept',
      id: 'reliability',
      title: 'Reliability in production',
      essence: 'Agents are stateful and nondeterministic: a minor error cascades into changed behavior. You need resumption, tracing, and rainbow deployments.',
      body: '<p>In regular software, a bug breaks a feature. In an agentic system, a minor change cascades into a major change in behavior: one failed step sends the agent down a different trajectory. Hence the article\'s line: the last mile often turns out to be most of the journey.</p><p>A telling case: users complained that the agent “wasn\'t finding obvious information.” Bad queries, bad sources, or tool failures? There was no way to tell until full production tracing was in place.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'table',
      title: 'Four production problems',
      head: ['Problem', 'What they did'],
      rows: [
        ['Agents are stateful; errors compound', 'resuming from the point of failure rather than restarting from scratch; telling the agent when a tool fails so it can adapt; retry logic and regular checkpoints'],
        ['Decisions are dynamic; runs are nondeterministic even with identical prompts', 'full production tracing; monitoring decision patterns and interaction structures without reading conversation contents'],
        ['During a deploy, agents can be at any point in their process', 'rainbow deployments: traffic is shifted gradually, and both versions run at the same time'],
        ['Synchronous execution is a bottleneck', 'a deliberate trade-off: the lead waits for the whole set of subagents and can\'t steer them mid-run, and one slow subagent blocks the system; asynchrony would give more parallelism at the cost of result coordination and error propagation']
      ]
    },
    {
      type: 'concept',
      id: 'end-state',
      title: 'End-state evaluation',
      essence: 'If an agent changes state over many turns, check whether it reached the correct final state, not each of its steps.',
      body: '<p>When an agent changes persistent state, each action changes the environment for the following steps. Step-by-step checking doesn\'t work here: different paths lead to the goal.</p><p>A different question works: did the agent reach the correct end state. For complex workflows, evaluation is broken into <b>discrete checkpoints</b>—points where specific state changes should have occurred. The intermediate steps between them are not validated one by one.</p>',
      cc: 'Tests and linters as the criterion instead of the question “did the process go right.”',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'concept',
      id: 'long-context',
      title: 'Long conversations',
      essence: 'Over hundreds of turns, the agent saves summaries of completed phases to external memory, hands work off to fresh subagents, and retrieves the plan from memory.',
      body: '<p>A conversation spanning hundreds of turns runs into the context limit. The sequence from the article:</p><ol><li>the agent summarizes completed phases of work;</li><li>it saves what matters to external memory;</li><li>near the context limit, it spins up fresh subagents with clean contexts and carefully hands off the work to them;</li><li>it retrieves the plan from memory instead of losing it along with the context.</li></ol><p>The same idea as LeadResearcher\'s plan in Memory: what must not be lost lives outside the context window.</p>',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'concept',
      id: 'artifacts',
      title: 'Subagent output goes to a file; a reference goes up',
      essence: 'A subagent saves its result to external storage and gives the lead a lightweight reference. This avoids the “telephone game” and copying large outputs.',
      body: '<p>If everything goes through the lead, you get a “telephone game”: the subagent returns its output as text, the lead retells it, and details are lost at every handoff. And tokens are spent copying large outputs through the conversation history.</p><p>The technique: the subagent uses a tool to save its work to an external system or the filesystem and returns a lightweight reference to the lead. The final result is read directly from storage.</p><p>This works especially well for structured outputs: code, reports, data visualizations. A specialized subagent prompt yields better results here than filtering through a general coordinator.</p>',
      cc: 'The subagent writes its report to a file and passes the path up.',
      status: 'principle',
      sources: [
        { title: 'Anthropic: How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'You tweaked the lead\'s prompt and want to know whether things got better. There is no ready-made eval. What do you do?',
      options: [
        { t: 'Right away, run ~20 queries from real usage patterns and compare the results', ok: true, why: 'At an early stage the effects are huge (a single change raised success from 30% to 80%), and they are visible even on twenty cases.' },
        { t: 'Postpone evaluation until you have several hundred labeled cases', ok: false, why: 'A common misconception the article warns about: while hundreds of cases pile up, you are iterating blind.' },
        { t: 'Compare the agent\'s trajectory against a reference sequence of steps', ok: false, why: 'Agents reach the correct answer by different valid paths. Check the result, given a reasonable process, not whether the steps match.' },
        { t: 'Ask the lead itself to evaluate its new answers', ok: false, why: 'Agents are too lenient in evaluating their own work. You need a separate judge with a rubric, or a human check.' }
      ]
    },
  ]
});
