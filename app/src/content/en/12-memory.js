ATLAS.addChapter({
  lang: 'en',
  id: 'memory',
  num: 12,
  part: 'practice',
  title: 'Scale, memory, and proactive agents',
  subtitle: 'Shared state instead of messaging, memory, always-on agents',
  lead: 'What changes when there are hundreds of agents and the work outlives a single session. Coordination moves from messaging to shared state, memory is built on the “one writer per artifact” rule and judged by how it helps action, and a proactive agent is assembled from an inbox, timers, and deferred calls.',
  checked: '2026-11-26',
  related: ['human'],
  blocks: [
    { type: 'section', id: 'scale', title: 'Scale through shared state' },
    {
      type: 'concept',
      id: 'shared-state',
      title: 'Coordination through shared state',
      essence: '1000 agents on Fable 5.2 coordinated not by messaging but through a shared Postgres database and Git: an agent reads and writes state, not messages.',
      body: '<p>An Anthropic experiment: 1 lead and 999 helpers reproduced a formal proof of Fermat\'s Last Theorem in Lean in 28.7 hours, with no specialized platform and no researcher at the helm.</p>'
        + '<p><b>Who holds the plan.</b> In the first 10 minutes, the lead designed 5 tables on its own: <code>announce</code>, <code>assign</code>, <code>notes</code>, <code>subtasks</code>, <code>landed</code>. The team broke the hardest statement down into a tree of 2418 tasks up to 10 levels deep.</p>'
        + '<p><b>Where context flows.</b> Not from agent to agent, but through tables and branches: each agent has its own branch and merge request, takes its task from the shared state, and reports back there. It is the same idea as the task list in agent teams, only three orders of magnitude larger.</p>',
      when: ['there are many agents, and messaging between them stops scaling', 'the status of every subtask must be visible to everyone without relaying'],
      cost: 'Infrastructure and security. One shared host topped out at about 100 agents; beyond that, each agent got its own lightweight VM. Layered defense: a sandbox with no network; a gateway signs every request with the agent\'s identity; an LLM classifier on every tool call, and its block halts the whole team until a human reviews it; in parallel, an action monitor and a chain-of-thought monitor; plus an offline monitor.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'New: the experience of a team of 1000 agents that coordinate through a shared database and Git rather than messaging.',
      sources: [{ title: 'Safely scaling multi-agent teams with Claude Fable 5.2', url: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }]
    },
    {
      type: 'numbers',
      title: 'Fable 5.2: a team of 1000 agents',
      items: [
        { value: '1000', label: 'agents: 1 lead and 999 helpers', source: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' },
        { value: '28.7 h', label: 'to reproduce a formal proof of Fermat\'s Last Theorem in Lean', source: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' },
        { value: '2418', label: 'tasks in the tree for the hardest statement, up to 10 levels deep', source: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' },
        { value: '~100', label: 'agents was the most one shared host could handle; beyond that, one VM per agent', source: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Agents underestimate their own abilities',
      html: '<p>At first, the team declared 47 of 60 statements infeasible, then proved most of them. The harness reminded the lead of the remaining time 19 times.</p><p>Keep this in mind when a goal can be dropped with an “impossible” verdict: <code>/goal</code> can now do that.</p>'
    },
    {
      type: 'concept',
      id: 'git-harness',
      title: 'C compiler: a harness made of a loop and git',
      essence: '16 parallel Claudes with no orchestrator and no messaging: each runs claude -p in its own container, and they divide the tasks through git.',
      body: '<p>Careful with the terms: “agent teams” in this article is a homemade harness, not the Claude Code feature. No single head holds the plan: the shared repository and the tests hold it.</p>'
        + '<ul>'
        + '<li><b>Loop.</b> Each isolated container runs an infinite loop around <code>claude -p</code> with a prompt from a file, without permission prompts.</li>'
        + '<li><b>Locks.</b> An agent claims a task by pushing a file to <code>current_tasks/</code>. Git synchronization forces a second claimant to take a different one.</li>'
        + '<li><b>Tests are written for Claude.</b> The verifier must be nearly perfect, otherwise Claude solves the wrong problem. Output is short, the rest goes to a log, <code>ERROR</code> and the reason on one grep-able line. Against “time blindness,” there is a <code>--fast</code> mode: a deterministic sample of 1% or 10% of the tests per agent.</li>'
        + '</ul>',
      cost: '16 agents ran about 2000 sessions over 2 weeks, for just under $20k. The result: a 100k-line C compiler in Rust that builds Linux 6.9 for x86, ARM, and RISC-V.',
      status: 'principle',
      since: '2026-02',
      delta: 'new',
      deltaNote: 'New case: parallel Claudes with no orchestrator, coordinating only through git and lock files.',
      sources: [{ title: 'Building a C compiler with parallel Claudes', url: 'https://www.anthropic.com/research/building-c-compiler' }]
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Parallelism needs independent failures',
      html: '<p>On the kernel build, all 16 agents hit the same bug, and parallelism stopped yielding anything. What helped was GCC as a known-correct oracle on random subsets of files: that way, each agent chased its own bug.</p>'
    },
    {
      type: 'versus',
      title: 'Messaging or shared state',
      left: {
        title: 'Messaging',
        items: [
          'a subagent reports to its caller; teammates message each other by name',
          'messaging between sessions: loop protection, at most 50 messages in the queue, and throttling',
          'a slow loop between two sessions can still drag on for thousands of messages, and each one spends quota'
        ]
      },
      right: {
        title: 'Shared state',
        items: [
          'agents read and write tables, files, and branches: Postgres and Git for Fable 5.2, <code>current_tasks/</code> for the C compiler',
          'task status is visible to everyone without relaying through the lead',
          'scales better than messaging; the task list in agent teams works the same way'
        ]
      }
    },
    {
      type: 'callout',
      tone: 'quote',
      title: 'Block: migrations across hundreds and thousands of PRs',
      html: '<p>“Fable on low may turn out better than another model on xhigh.”</p><p>Model and effort are a grid, not a slider. Fable does the high-level design (data models, API specs, algorithms) and hands out tasks to “up to dozens” of cheaper models (Opus, Sonnet); according to them, quality does not drop. The agents\' changes go through security checks, and two humans approve the deploy.</p>'
    },
    { type: 'section', id: 'memory', title: 'Memory' },
    {
      type: 'concept',
      id: 'memory-why',
      title: 'Memory: explain why, not how',
      essence: 'A model uses memory better when it understands what memory is for. Rigid “what to write down” rules eat up the gain.',
      body: '<p>An agent\'s memory is whatever outlives a session: notes, indexes, wikis. Two things have to be decided: what to write down and what to load into every run.</p>'
        + '<ul>'
        + '<li><b>Why, not how.</b> With a rigid “record only failures” rule, Opus 5 and Opus 4.7 lost most of the gain from memory. What matters is the significance of the entries, not their volume.</li>'
        + '<li><b>The injected layer is small.</b> The index goes into the context, not the full contents.</li>'
        + '<li><b>What to store.</b> Only what the agent cannot find again: the user\'s instructions and notes, past messages, task progress.</li>'
        + '</ul>',
      cc: 'This is how <code>MEMORY.md</code> works: the system prompt gets instructions on the memory directory and the first 200 lines or 25 KB of the file. A subagent has the <code>memory</code> field: <code>user</code>, <code>project</code> (the recommended default), or <code>local</code>.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'New: explain the purpose of memory to the model, not rules for writing it; inject only the index into the context.',
      sources: [
        { title: 'The components of agent memory', url: 'https://www.anthropic.com/research/components-of-agent-memory' },
        { title: 'Building always-on agents', url: 'https://claude.com/resources/articles/building-always-on-agents' },
        { title: 'Claude Code docs: Subagents', url: 'https://code.claude.com/docs/en/sub-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'memory-evidence',
      title: 'Memory by the data: usefulness, not recall',
      essence: 'Recall benchmarks are saturated and do not predict usefulness in action. Memory scaffolds can hurt; what matters is how memory is built and who manages it.',
      body: '<p>Good memory helps the agent act, not just remember.</p>'
        + '<ul>'
        + '<li><b>Recall ≠ usefulness.</b> Agents that nearly saturate LoCoMo perform poorly on MemoryArena, where memory from past sessions has to guide actions in new ones.</li>'
        + '<li><b>A scaffold can hurt.</b> On 396 tasks of four lengths, memory scaffolds worsened long-task results for all 10 models.</li>'
        + '<li><b>Implementation over type.</b> Eight memory systems and a simple harness were compared across five scenarios. The best overall ranking went to the harness in which the agent itself keeps flat text files through tool calls.</li>'
        + '</ul>'
        + '<p>Test memory with your own eval on your own tasks. Recall benchmarks as the yardstick for memory are an <a href="#/ch/outdated/recall-memory">outdated approach</a>.</p>',
      others: '<a href="https://www.letta.com/blog/our-next-phase">Letta</a> (03.2026) moved memory from a database into git: instead of special memory tools, the agent edits it with bash and file operations on git-backed files (context repositories). Server-side sleep-time agents and multi-agent tools are giving way to client-side subagents.',
      status: 'principle',
      since: '2026-06',
      delta: 'new',
      deltaNote: 'Not in the notes: independent data on agent memory—recall does not predict usefulness, scaffolds can hurt, and implementation matters more than type.',
      sources: [
        { title: 'MemoryArena: Benchmarking Agent Memory in Interdependent Multi-Session Agentic Tasks (arXiv 2602.16313)', url: 'https://arxiv.org/abs/2602.16313' },
        { title: 'Beyond pass@1: A Reliability Science Framework for Long-Horizon LLM Agents (arXiv 2603.29231)', url: 'https://arxiv.org/abs/2603.29231' },
        { title: 'Exploring Cross-Scenario Generality of Agentic Memory Systems (arXiv 2606.04315)', url: 'https://arxiv.org/abs/2606.04315' }
      ]
    },
    {
      type: 'concept',
      id: 'one-writer',
      title: 'One writer per artifact',
      essence: 'When several agents edit the same memory page, facts get lost. Each page should have its own writer agent.',
      body: '<p>An experiment from the memory article:</p>'
        + '<ul>'
        + '<li>several agents wrote to one shared page—41 of 57 facts survived;</li>'
        + '<li>each page had its own agent—all 57 survived.</li>'
        + '</ul>'
        + '<p><b>Mechanism.</b> The writer owns the artifact and is responsible for its integrity; the others only read it. For code, the same rule reads “two in one file—overwrites.”</p>'
        + '<p>A wiki plus search answered questions better than search alone (61% vs. 53%) and saved about 20k tokens per question.</p>',
      when: ['several agents accumulate shared knowledge: a wiki, notes, an index', 'memory lives longer than a single session'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'New rule, “one writer per artifact”: 57 of 57 facts survived vs. 41 of 57 with a shared page.',
      sources: [{ title: 'The components of agent memory', url: 'https://www.anthropic.com/research/components-of-agent-memory' }]
    },
    {
      type: 'concept',
      id: 'dreaming',
      title: 'Dreaming and Dreams',
      essence: 'An offline pass over past sessions: fix notes, merge duplicates, promote the essentials into the always-loaded context.',
      body: '<p><b>The idea.</b> The working agent writes memory as it goes, and a separate pass outside the session (“dreaming”) reads transcripts, fixes notes, builds wikis and indexes, and promotes key notes into the always-loaded context.</p>'
        + '<p><b>Dreams in Managed Agents</b> is the same idea as a platform feature. An asynchronous job reads a memory store and up to 100 past sessions. The output is a new store: duplicates merged, stale content replaced, new insights added. The source store does not change: the “dream” writes a new artifact rather than editing someone else\'s.</p>',
      status: 'preview',
      delta: 'new',
      deltaNote: 'New: offline memory consolidation; in Managed Agents, this is the Dreams feature (research preview).',
      sources: [
        { title: 'The components of agent memory', url: 'https://www.anthropic.com/research/components-of-agent-memory' },
        { title: 'Claude Platform: Dreams', url: 'https://platform.claude.com/docs/en/managed-agents/dreams' }
      ]
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Memory can be poisoned',
      html: '<p>CLAUDE.md, memory, and the state of scheduled agents are reloaded at every start, and with them any injection that got in there (“persistent memory poisoning”). Text planted in the sources can poison the notes the agent keeps between runs.</p><p>That is why a scheduled agent rereads its preferences from a store it cannot write to.</p>'
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Three agents maintain a project wiki, and all of them append facts to a shared page, architecture.md. A week later, some of the facts are gone. What do you change?',
      options: [
        { t: 'Give each page its own writer agent, and leave the others read access', ok: true, why: 'In the experiment, a shared page kept 41 of 57 facts, and a separate writer per page kept all 57. Integrity is held by the structure, not by each agent\'s diligence.' },
        { t: 'Add a “never delete other agents\' facts” rule to the prompt', ok: false, why: 'The rule depends on every agent in every run. In the experiment, the facts were preserved by split ownership, not by an instruction.' },
        { t: 'Load the whole wiki into every agent\'s context so everyone sees everything', ok: false, why: 'The injected layer is kept small: the index goes into the context, not the full contents. Visibility does not remove the write conflict.' },
        { t: 'Allow recording only failures so the page does not grow', ok: false, why: 'With a rigid “failures only” rule, Opus 5 and Opus 4.7 lost most of the gain from memory. What matters is the significance of the entries, not their volume.' }
      ]
    },
    { type: 'section', id: 'proactive', title: 'Proactive agents' },
    {
      type: 'concept',
      id: 'managed-agents',
      title: 'Managed Agents: multiagent and outcomes',
      essence: 'A cloud “level 3”: the platform hosts the loop and the sandbox, and you turn on multi-agent and “done” checking through configuration.',
      body: '<p>Claude Managed Agents hosts the agent together with a sandbox; since November, there is also a self-hosted option. It is an alternative to the Agent SDK if you don\'t want to run the loop yourself.</p>'
        + '<ul>'
        + '<li><b>The <code>multiagent</code> block</b> (type <code>multiagent_20261001</code>): the same three primitives as in Claude Code—subagents (each in its own session thread), dynamic workflows, and advisor.</li>'
        + '<li><b>Outcomes.</b> You define what “done” looks like, plus a rubric. The harness spins up a grader with a separate context on its own, and the agent iterates until it passes. This is evaluator–optimizer as a platform feature.</li>'
        + '<li><b>Also:</b> Dreams, session budgets, schedules, tracing via OpenTelemetry (public beta since 2026-10-14).</li>'
        + '</ul>'
        + '<p>Under the hood, the session is an append-only event log, separate from the harness and the sandbox. “A session is not a context window”: the harness reads slices of the log, so compaction loses nothing.</p>',
      status: 'beta',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'In the notes, “level 3” is only the Agent SDK; now the loop can be handed to the platform, together with the multiagent block and outcomes.',
      sources: [
        { title: 'Claude Platform: Multiagent orchestration', url: 'https://platform.claude.com/docs/en/managed-agents/multiagent-orchestration' },
        { title: 'Claude Platform: Define outcomes', url: 'https://platform.claude.com/docs/en/managed-agents/define-outcomes' },
        { title: 'Scaling Managed Agents: Decoupling the brain from the hands', url: 'https://www.anthropic.com/research/managed-agents' }
      ]
    },
    {
      type: 'concept',
      id: 'always-on',
      title: 'Always-on agent: run, session, inbox',
      essence: 'The agent mostly sleeps. Each wake-up is a run inside a long session, and events pile up in a durable inbox.',
      body: '<p><b>Five primitives:</b> incoming (event inbox), timers, memory, permissions, outgoing (outbox).</p>'
        + '<ul>'
        + '<li><b>Inbox</b>—a durable database table and the source of truth. The handler acknowledges receipt quickly; one worker serves one inbox. Events are deduplicated by source ID and batched. A failed run is simply retried: the events have not gone anywhere.</li>'
        + '<li><b>Timers</b> take the same path: the scheduler puts fired timers into the same inbox.</li>'
        + '<li><b>Memory</b> stores only what cannot be found again; only indexes are loaded into each run.</li>'
        + '<li><b>Outbox:</b> “start quiet and earn attention.”</li>'
        + '</ul>',
      when: ['the agent reacts to events and schedules without a human', 'watching over a system: “superfans”—one Claude per component, each with its own Slack channel and telemetry; they catch subtle problems that alerts miss'],
      others: 'Always-on agents: <a href="https://openai.com/index/introducing-dots/">OpenAI dots</a> work around the clock on their own cloud computer, and <a href="https://devblogs.microsoft.com/foundry/from-chatbots-to-automated-assistants-routines-in-microsoft-foundry-are-now-generally-available/">Foundry routines</a> start an agent on a timer, a schedule, or an event. Project coordinators that hand work out to agents: <a href="https://cursor.com/docs/agent/projects">Cursor Projects</a> (the coordinator writes no code itself; the shared context grows with the project), <a href="https://github.blog/changelog/2026-10-28-github-copilot-app-universe-releases/">Copilot Projects</a>, <a href="https://fortune.com/2026/11/17/exclusive-cognition-bets-on-devin-bots-coding-agents-in-challenge-to-anthropics-duet-and-openais-dots/">Devin Bots</a> (they remember context for weeks and message people when they are stuck). <a href="https://www.langchain.com/blog/from-tasks-to-goals">LangChain</a>: for an agent with a goal, sometimes the right action is to do nothing.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'New: the five primitives of an always-on agent; in the notes, the proactive stage was only a composition of commands.',
      sources: [
        { title: 'Building always-on agents', url: 'https://claude.com/resources/articles/building-always-on-agents' },
        { title: 'Redesigning source control at Anthropic', url: 'https://www.anthropic.com/research/redesigning-source-control' }
      ]
    },
    {
      type: 'concept',
      id: 'deferred-calls',
      title: 'Deferred tool calls',
      essence: 'A call that needs a human does not hold up the agent: the run ends, and the human\'s answer arrives as an event and resumes the session.',
      body: '<p>In an interactive session, the agent waits for confirmation until you answer. An always-on agent has nobody to wait for, so:</p>'
        + '<ol>'
        + '<li>a hook defers the tool call;</li>'
        + '<li>the run ends, and the session is saved mid-call;</li>'
        + '<li>the user\'s answer arrives as an event in the inbox;</li>'
        + '<li>the event resumes the session from the same point.</li>'
        + '</ol>'
        + '<p><b>Who decides:</b> the human, but at their own pace. Meanwhile, the agent sleeps instead of hanging on an open request.</p>',
      others: '<a href="https://www.langchain.com/blog/agents-are-going-async">LangChain Deep Agents</a> (async subagents, 11.2026): a subagent call returns right away, and the work runs in the background. A follow-up from the orchestrator either interrupts the subagent and restarts it with the new instruction (<code>interrupt</code>) or waits until the current run ends (<code>enqueue</code>). A subagent that needs approval waits for an answer in its own thread and does not block the orchestrator.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'New: asynchronous approval through a deferred call and an event in the inbox.',
      sources: [{ title: 'Building always-on agents', url: 'https://claude.com/resources/articles/building-always-on-agents' }]
    },
    {
      type: 'steps',
      title: 'A proactive loop from ready-made parts',
      items: [
        { title: 'Trigger', html: '<code>/schedule</code> (cloud scheduled task) checks the bug-report source once an hour.' },
        { title: 'Goal', html: '<code>/goal</code>: all reports from this run are triaged and answered.' },
        { title: 'Solutions', html: 'Dynamic workflow: 3 solutions in parallel worktrees. The <code>ultracode</code> keyword won\'t work here: it only takes effect in a prompt typed by hand.' },
        { title: 'Judge', html: 'A judge agent does an adversarial review. Fails—back to the workflow; passes—the task is closed, on to the next report.' },
        { title: 'Permissions', html: 'Auto mode, so the loop doesn\'t stall on every confirmation.' }
      ]
    },
    {
      type: 'concept',
      id: 'scheduled-rules',
      title: 'Six rules for scheduled runs',
      essence: 'From the daily brief breakdown: every run honestly reports what it read, what it checked, and what it actually sent.',
      body: '<p>The agent runs on Managed Agents: cron, memory stores, vault.</p>'
        + '<ol>'
        + '<li>Read the source from a bookmark, not “for the last 24 hours.”</li>'
        + '<li>If the source could not be read, say so instead of passing it off as a quiet day.</li>'
        + '<li>Recheck every item live right before publishing: “assert it or drop it.”</li>'
        + '<li>Consider a message sent only after confirmation; otherwise, mark it “maybe posted.”</li>'
        + '<li>Reread preferences on every run from a store the agent cannot write to.</li>'
        + '<li>Read-only credentials and a spending cap per run: start at 3–5x a normal run.</li>'
        + '</ol>',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'New: hygiene for scheduled agents—a bookmark, honest failure, “assert it or drop it,” a spending cap.',
      sources: [{ title: 'Building effective agent automations', url: 'https://claude.dev/blog/building-effective-agent-automations/' }]
    },
    {
      type: 'concept',
      id: 'hillclimb',
      title: 'Evals and hillclimbing',
      essence: 'A harness is improved against an eval: first check the eval itself and the noise, then make one patch per round.',
      body: '<p><b>A good eval:</b></p>'
        + '<ul>'
        + '<li>has “passable” headroom: the best model at maximum effort scores noticeably below 100%;</li>'
        + '<li>has low variance; a task that fails on every repeat is usually broken itself;</li>'
        + '<li>does not pick cases only from the current model\'s failures (“adversarial sampling”): that measures its “failure fingerprint,” not what matters to the application.</li>'
        + '</ul>'
        + '<p><b>Judge.</b> The rubric is a list of checkable statements, not a 1–5 scale. Comparison with the baseline is blind and pairwise. The judge is a different model, and the grader is run twice on the same output.</p>'
        + '<p>In the article\'s example, accuracy on the held-out set rose from 78.6% to 90.5%, and they moved to a cheaper model along the way.</p>',
      cc: '<code>/claude-api build-eval</code>, <code>/claude-api hillclimb</code>.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'New: how to design an eval and improve a harness in rounds with train/test (hillclimb).',
      sources: [{ title: 'Automating eval design and hillclimbing with Claude', url: 'https://claude.dev/blog/automating-eval-design-and-hillclimbing/' }]
    },
    {
      type: 'steps',
      title: 'A hillclimb round',
      items: [
        { title: 'Split and measure the noise', html: 'Cases are split into train and test. The noise is measured before any edits; otherwise, random variation is easy to mistake for progress.' },
        { title: 'One patch per root cause', html: 'One edit per round. It is kept only if both train and test go up.' },
        { title: 'A round without edits', html: 'After 2–3 rounds without progress, failures are sorted by cause, without changing anything.' },
        { title: 'No leaks', html: 'Failures are never pasted into the prompt.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Every morning, a cron agent reads Slack “for the last 24 hours” and posts a summary. Yesterday the Slack API did not respond, and the agent wrote “nothing important today.” How do you fix this according to the rules for scheduled runs?',
      options: [
        { t: 'Read from a bookmark, and when the source fails, state plainly that it could not be read', ok: true, why: 'These are rules 1 and 2: a bookmark does not lose a missed window, and an honest failure report does not pass a breakage off as a quiet day.' },
        { t: 'Widen the window to 48 hours to cover the gaps', ok: false, why: 'A time window still loses or duplicates messages and does not report the failure. Reading from a bookmark is more reliable.' },
        { t: 'Retry, and if that does not help, silently skip the post', ok: false, why: 'Silence hides the failure too: the reader cannot tell it apart from a quiet day. Rule 2 requires saying plainly that the source could not be read.' },
        { t: 'Give the agent write access to the preferences file so it remembers the failures itself', ok: false, why: 'Preferences are reread from a store the agent cannot write to: otherwise, text planted in the sources would poison them for all future runs.' }
      ]
    },
  ]
});
