ATLAS.addChapter({
  lang: 'en',
  id: 'longrun',
  num: 11,
  part: 'practice',
  title: 'Long-running tasks and harnesses',
  subtitle: 'State in files, fresh sessions, a skeptical evaluator',
  lead: 'A long task does not fit in one context window, so the plan and the progress have to live outside the model. This chapter covers harnesses for work that runs for hours and weeks: how to pass state between sessions, who checks the result and whether to trust the evaluator, which components to remove with a new model, and how to keep an autonomous loop within bounds.',
  checked: '2026-11-26',
  related: ['verification', 'split', 'security', 'outdated'],
  blocks: [
    { type: 'section', id: 'harnesses', title: 'A harness for long tasks' },
    {
      type: 'concept',
      id: 'external-state',
      title: 'Work longer than a context window',
      essence: 'The plan and phase results live in external memory. When the context runs out, fresh agents continue the work, not a truncated conversation.',
      body: '<p>A conversation of hundreds of turns hits the context limit. A technique from Anthropic\'s research system:</p><ol><li>The lead saves the plan to external memory right away, so the plan can\'t be lost when the context is truncated.</li><li>The agent summarizes completed phases and saves what matters.</li><li>Near the context limit, fresh subagents are spawned with a clean context and a careful handoff.</li><li>The plan is retrieved from memory, and no work is lost.</li></ol><p>All the harnesses in this chapter develop the same idea: the task\'s state is stored in files and git, and the context window is a consumable.</p>',
      others: '<a href="https://openai.com/index/harness-engineering/">OpenAI</a> (Harness engineering, 02.2026): about a million lines, all code written by Codex. Knowledge lives in the repository as the system of record (the <code>docs/</code> directory), and an <code>AGENTS.md</code> of about 100 lines serves as a table of contents, not an encyclopedia. Custom linters put instructions on how to fix the error into the error message.',
      status: 'principle',
      sources: [
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'OpenAI: Harness engineering: leveraging Codex in an agent-first world (11.02.2026)', url: 'https://openai.com/index/harness-engineering/' }
      ]
    },
    {
      type: 'concept',
      id: 'initializer',
      title: 'Initializer agent, progress file, feature list',
      essence: 'The first session prepares the environment: init.sh, claude-progress.txt, and a JSON feature list. Each following session does one feature and changes only “passes.”',
      body: '<p>One harness, two roles; only the first prompt differs.</p><ul><li>In the first session, the <b>initializer agent</b> creates <code>init.sh</code>, <code>claude-progress.txt</code>, the feature list, and the first commit.</li><li>The <b>coding agent</b> runs all the following sessions. One session, one feature; at the end, a meaningful commit and a progress entry, with the code in a clean state, ready to merge.</li></ul><p>The feature list is more than 200 end-to-end features in JSON, all initially <code>"passes": false</code>. The agent may change only that field. JSON was chosen because the model rewrites it wholesale less often than Markdown.</p><p>This cures attempts to do everything at once, a premature “done,” and marking features as passing without an E2E test. Compaction alone is not enough for this.</p>',
      cc: 'In the article, E2E checks ran through Puppeteer MCP.',
      status: 'principle',
      since: '2025-11',
      delta: 'new',
      deltaNote: 'Not in the notes (November 2025 article): state between sessions in init.sh, a progress file, and a JSON feature list.',
      sources: [
        { title: 'Effective harnesses for long-running agents (26.11.2025)', url: 'https://www.anthropic.com/research/effective-harnesses-for-long-running-agents' }
      ]
    },
    {
      type: 'steps', title: 'How every session starts',
      items: [
        { title: 'Get oriented', html: '<code>pwd</code>, git log, and <code>claude-progress.txt</code>.' },
        { title: 'Pick a feature', html: 'The top feature with <code>"passes": false</code>.' },
        { title: 'Bring up the environment', html: 'Run <code>init.sh</code>.' },
        { title: 'Smoke test', html: 'Run the E2E smoke test <b>before</b> any new work: if the previous session broke something, you see it right away.' },
        { title: 'Close out', html: 'The feature passed E2E—change <code>passes</code>, commit, and append to the progress file.' }
      ]
    },
    { type: 'lab', id: 'harness' },
    {
      type: 'concept',
      id: 'evaluator',
      title: 'Skeptical evaluator and sprint contract',
      essence: 'Agents grade their own work too leniently. A separate evaluator is easier to tune for skepticism; before any code, it and the generator agree on what to check and how.',
      body: '<p>Out of the box, Claude is a “poor QA”: it finds bugs and approves anyway. Teaching the generator to critique itself is hard, but a separate evaluator can be tuned: read its logs, find where it diverges from you, and edit its prompt.</p><ul><li><b>Planner</b> turns 1–4 sentences into an ambitious high-level spec.</li><li><b>Generator</b> builds one feature per sprint.</li><li><b>Evaluator</b> uses Playwright to exercise the UI, the API, and the database state of the running app. Each criterion has a hard threshold: a single miss fails the sprint.</li></ul><p><b>Sprint contract:</b> before any code, the generator proposes what it will build and how it will be checked, and the evaluator edits the proposal until they agree. The agents communicate only through files. An example of a caught bug: in FastAPI, <code>PUT /frames/reorder</code>, declared after <code>/{frame_id}</code>, returned 422.</p>',
      cost: 'An evaluator pays off only when the task is at the edge of what the model reliably does on its own.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'Not in the notes (March 2026 article): a separate skeptical evaluator and an agreement on verification before any code.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'numbers', title: 'Solo vs. the full harness',
      items: [
        { value: '$9', label: '20 minutes solo, the core feature broken', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { value: '$200', label: '6 hours of the full harness, everything works', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { value: '27', label: 'criteria in a single sprint contract', source: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'concept',
      id: 'failed-log',
      title: 'Log of failed approaches',
      essence: 'CHANGELOG.md as portable long-term memory: status, accuracy tables, limitations, and failed approaches with the reasons.',
      body: '<p>A fresh session does not know what has already been tried. Without a section on failed approaches, every new session walks into the same dead ends. So CHANGELOG.md stores not only the status but also what did not work and why.</p><p>Other techniques from the same work on scientific computing:</p><ul><li>a reference implementation as a test oracle;</li><li>commit and push after every unit of work, <code>pytest -x -q</code> before every commit;</li><li>against “agentic laziness”—the Ralph plugin with an iteration limit and a completion promise.</li></ul><p>There, a tightly coupled pipeline was handled by a single agent sequentially, with subagents and bisection against the reference.</p>',
      cc: 'Ralph technique: an agent in a simple <code>while</code> loop against a written spec, a fresh instance every time.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'Not in the notes (March 2026 article): failed approaches with the reasons as part of memory between sessions.',
      sources: [
        { title: 'Long-running Claude for scientific computing (23.03.2026)', url: 'https://www.anthropic.com/research/long-running-claude' }
      ]
    },
    {
      type: 'concept',
      id: 'ablation',
      title: 'Harness ablation with every model',
      essence: 'Each harness component encodes an assumption about what the model cannot do. With a new model, remove components one at a time and measure.',
      body: '<p>A harness accumulates components for the weaknesses of a specific model. A new model removes some of those weaknesses, but the components keep costing tokens and time.</p><ul><li>Sonnet 4.5 needed context resets; on Opus 4.5 they were removed.</li><li>On Opus 4.6, sprints went away, but the planner stayed.</li><li>The evaluator pays off only when the task is at the edge of what the model reliably does on its own.</li></ul><p>One at a time, to see which component was holding up quality. Measure with an eval, not by impression.</p>',
      cc: '<code>prompt-audit</code> finds rules in prompts that were written for old models.',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'Not in the notes: the harness is revisited with every new model.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'An agent builds an app from a list of 200 features. In the third session, it rewrote the list: it merged items and marked half of them as passing, even though it never ran E2E. What do you fix in the harness?',
      options: [
        { t: 'The list is in JSON, and the agent may change only the passes field; every session starts with init.sh and an E2E smoke test, and a feature is marked only after E2E', ok: true, why: 'The agent can\'t reshape the list, and the “passing” mark is tied to a check, not to the agent\'s claim.' },
        { t: 'Convert the list to Markdown so it is easier for the agent to read', ok: false, why: 'The opposite: JSON was chosen because the model rewrites it wholesale less often than Markdown.' },
        { t: 'Keep all the work in one session with auto-compaction so the agent remembers the whole list', ok: false, why: 'Compaction alone is not enough. State must live in files, and one session must do one feature.' },
        { t: 'At the end of the session, ask the same agent to recheck the marked features', ok: false, why: 'Agents grade their own work too leniently. You need E2E and, at the edge of the model\'s abilities, a separate skeptical evaluator.' }
      ]
    },
    { type: 'section', id: 'autonomy', title: 'Autonomy and containment' },
    {
      type: 'concept',
      id: 'anxiety-drift',
      title: 'Context anxiety and goal drift',
      essence: 'Two failures of long runs: the model wraps up its work, thinking the context is running out, or loses the goal over time.',
      body: '<ul><li><b>Context anxiety.</b> The model starts wrapping up its work when it thinks the context is running out. On Sonnet 4.5, this was treated with context resets: a new session, state in files. On Opus 4.5, the resets were removed.</li><li><b>Goal drift.</b> Older models lost the goal over time, and it had to be repeated. Newer ones hold invariants on their own: in the chaos loop, two written invariants survived many compactions.</li></ul><p>A related failure: agents underestimate their own abilities. In the experiment with 1000 agents, they first declared 47 of 60 statements infeasible, then proved most of them. The harness reminded the lead of the remaining time 19 times.</p>',
      status: 'principle',
      delta: 'new',
      deltaNote: 'Not in the notes: behavioral failures of long runs and how they went away on newer models.',
      sources: [
        { title: 'Harness design for long-running apps (24.03.2026)', url: 'https://www.anthropic.com/research/harness-design-long-running-apps' },
        { title: 'Using a "chaos loop" to harden the Claude Docs launch (17.11.2026)', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' },
        { title: 'Safely scaling multi-agent teams with Claude Fable 5.2 (09.11.2026)', url: 'https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/' }
      ]
    },
    {
      type: 'concept',
      id: 'autonomy-slop',
      title: 'Autonomy vs. slop',
      essence: 'A long unsupervised run accumulates slop: the agent copies patterns from the repository. Tolerating errors works where there is a simple, verifiable success criterion.',
      body: '<p><b>Against.</b> Dex Horthy: agents read the repository and imitate its patterns, so one bad decision becomes precedent, and precedent becomes architecture. Tests catch bugs but not “taste failures.” HumanLayer ran a lightly supervised “factory” for three or four months, ended up with 30–40k lines, and archived the whole codebase. The bottleneck is verification.</p><p><b>Counterexample.</b> Cursor: hundreds of agents spent a week building a browser in a planner → subplanners → workers hierarchy. They removed the judge, accepted a small, constant error rate, and kept a “green” branch with a fix-up pass before release.</p><p>Cognition points out that demos like the browser and the C compiler have a simple, verifiable success criterion. Most real software does not.</p>',
      others: '<a href="https://openai.com/index/harness-engineering/">OpenAI</a> used to spend every Friday (20% of the week) cleaning up “AI slop.” Now “golden principles” are written into the repository, and background Codex tasks regularly scan for deviations and open refactoring PRs, like garbage collection.',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'Not in the notes: the debate over long autonomy—slop compounds (Dex Horthy), yet at Cursor hundreds of agents work with an acceptable error rate when the goal is verifiable.',
      sources: [
        { title: 'AAIF: Dex Still Thinks Long-Running Coding Agents Stink (10.09.2026)', url: 'https://aaif.io/blog/dex-still-thinks-long-running-coding-agents-stink' },
        { title: 'Cursor: Towards self-driving codebases (05.02.2026)', url: 'https://cursor.com/blog/self-driving-codebases' },
        { title: 'Cognition: Multi-Agents: What\'s Actually Working (2026)', url: 'https://cognition.com/blog/multi-agents-working' }
      ]
    },
    {
      type: 'concept',
      id: 'auto-containment',
      title: 'Auto mode and containment',
      essence: 'Isolate the environment first, then turn on auto mode. A sandbox limits the possible damage; a classifier only screens actions.',
      body: '<p><b>Auto mode</b> replaces permission requests with two layers: a probe for prompt injection in tool output and a transcript classifier before each action. The classifier is reasoning-blind: it sees only user messages and tool calls, so the agent cannot talk it around. It checks subagents at delegation (it can block them) and on return (it only warns). After 3 denials in a row or 20 in total, the decision goes to a human, and <code>claude -p</code> exits.</p><p><b>Containment:</b> isolation matters more than oversight. Model-level protection does not catch instructions inserted by the user themselves; only network and file system restrictions stop those.</p>',
      cc: 'OS sandbox: bubblewrap on Linux, network off by default.',
      cost: 'The classifier wrongly blocks 0.4% of real actions and lets through 17% of real “overeager” ones (a sample of 52 cases).',
      status: 'principle',
      since: '2026-03',
      delta: 'new',
      deltaNote: 'File 1 mentions auto mode only in passing. How the classifier works and the “isolation first” principle come from the March and May 2026 articles.',
      sources: [
        { title: 'How we built Claude Code auto mode (25.03.2026)', url: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { title: 'How we contain Claude across products (25.05.2026)', url: 'https://www.anthropic.com/research/how-we-contain-claude' }
      ]
    },
    {
      type: 'numbers', title: 'Why isolation matters more than oversight',
      items: [
        { value: '93%', label: 'of permission requests users approved anyway', source: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { value: '17%', label: 'of real “overeager” actions get past the classifier', source: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { value: '84%', label: 'fewer permission requests with an OS sandbox', source: 'https://www.anthropic.com/research/how-we-contain-claude' },
        { value: '24 of 25', label: 'attempts in which a phishing prompt exfiltrated ~/.aws/credentials', source: 'https://www.anthropic.com/research/how-we-contain-claude' }
      ]
    },
    {
      type: 'callout', tone: 'warn', title: 'Risks of long loops',
      html: '<ul><li><b>Persistent memory poisoning:</b> CLAUDE.md, memory, and the state of scheduled agents reload an injection at every start.</li><li><b>Multi-agent trust escalation:</b> a subagent\'s output is trusted more than raw tool output.</li></ul>'
    },
    {
      type: 'concept',
      id: 'managed',
      title: 'Managed Agents: session, harness, sandbox',
      essence: 'The agent is split into an append-only event log, a harness, and a sandbox. A crashed harness comes back up and continues from the log.',
      body: '<ul><li><b>Session</b>—an append-only event log. “A session is not a context window”: the harness reads slices of the durable log, so compaction loses nothing.</li><li><b>Harness</b>—the loop around the model. A crashed harness resumes the work via <code>wake(sessionId)</code>.</li><li><b>Sandbox</b>—just a tool, <code>execute(name, input) → string</code>.</li></ul><p>Secrets never get into the sandbox: the git token is injected at startup, and MCP OAuth goes through a vault and a proxy. Starting sandboxes lazily cut the median time to first token by about 60%.</p>',
      cc: 'Claude Managed Agents: beta since April 2026, with a self-hosted option since November. <b>Outcomes:</b> you define what “done” looks like, plus a rubric; the harness spins up a grader with a separate context on its own, and the agent iterates until it passes.',
      status: 'beta',
      since: '2026-04',
      delta: 'new',
      deltaNote: 'Not in the notes: Managed Agents as a cloud alternative to the Agent SDK for “level 3” from file 1.',
      sources: [
        { title: 'Scaling Managed Agents: Decoupling the brain from the hands (08.04.2026)', url: 'https://www.anthropic.com/research/managed-agents' },
        { title: 'Claude Platform: Define outcomes', url: 'https://platform.claude.com/docs/en/managed-agents/define-outcomes' }
      ]
    },
    {
      type: 'concept',
      id: 'chaos-loop',
      title: 'Chaos loop',
      essence: 'For two weeks, a coordinator session ran rounds of “apply load, read telemetry, propose, roll out a reversible fix” within bounds set in advance.',
      body: '<p>A single Claude Code session worked as a coordinator for two weeks and handed out work to subagents: usually about 11 at a time, 30 at peak. One round:</p><ol><li>pick a failure scenario and put load on staging;</li><li>read telemetry through Datadog MCP;</li><li>propose a short menu of options with a recommendation;</li><li>roll out easily reversible fixes and repeat.</li></ol><p><b>Bounds set in advance:</b> anything hard to reverse (database schema, key layout, storage format) required approval. <b>Legibility:</b> on every iteration, Claude added the missing telemetry. The result: 2 billion requests and 60 server errors, not a single rollback; the estimate of pods needed fell from 500+ to ~50; inference cost about $125k.</p>',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Not in the notes (2026-11-17 article): a long supervised loop with bounds set in advance.',
      sources: [
        { title: 'Using a "chaos loop" to harden the Claude Docs launch (17.11.2026)', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'You want to leave an agent running overnight in auto mode on a laptop that holds ~/.aws/credentials and production configs. What do you do first?',
      options: [
        { t: 'Isolation first: an OS sandbox with the network off by default and a restricted file system, then auto mode', ok: true, why: 'Isolation matters more than oversight: only network and file system restrictions stop what model-level protection misses.' },
        { t: 'Rely on the classifier: it is reasoning-blind, so the agent can\'t talk it around', ok: false, why: 'The agent really can\'t talk it around, but the classifier lets through 17% of “overeager” actions and does not catch instructions inserted by the user themselves.' },
        { t: 'Write a “don\'t read secrets” rule in CLAUDE.md', ok: false, why: 'That is soft, model-level control. A phishing prompt exfiltrated ~/.aws/credentials in 24 of 25 attempts.' },
        { t: 'Turn off permission requests, but forbid touching ~/.aws in the prompt', ok: false, why: 'A prompt is the softest level of control, and without a sandbox nothing limits the actual access.' }
      ]
    },
    { type: 'section', id: 'measure', title: 'How to measure agents' },
    {
      type: 'concept',
      id: 'evals',
      title: 'Evals: outcome, regression, pass^k',
      essence: 'Grade the end state, not the agent\'s claim. Move mastered tasks into regression, and measure stability with pass^k.',
      body: '<ul><li><b>Outcome.</b> What gets checked is the end state of the environment, not what the agent claimed.</li><li><b>Two types.</b> Capability evals start at a low pass rate; regression evals stay near 100%. Mastered tasks “graduate” into regression.</li><li><b>pass^k</b> is the probability that all k attempts succeed. At 75% per attempt and k=3, it is 42%. Reliability is broader: robustness to perturbations and how success drops with task length. Capability gains added little reliability.</li><li><b>Getting started:</b> 20–50 tasks from real failures. Isolate the runs: Claude once read the git history of past runs.</li><li><b>Judges:</b> one judge per dimension, with an “Unknown” option, calibrated against humans. A single judge as the only evaluator is an <a href="#/ch/outdated/single-judge">outdated approach</a>.</li></ul><p>Fixing the graders and the scaffolding raised CORE-Bench from 42% to 95%. Public benchmarks age too: <a href="#/ch/outdated/swe-verified">SWE-bench Verified</a> is no longer a yardstick for agents.</p>',
      cc: '<code>/claude-api build-eval</code> and <code>/claude-api hillclimb</code>.',
      status: 'principle',
      since: '2026-01',
      delta: 'changed',
      deltaNote: 'File 3: one judge with one prompt for all criteria was the most consistent. The January 2026 article: one judge per dimension with “Unknown”; plus pass^k and graduating tasks into regression. November 2026: reliability is broader than pass^k; a single judge and SWE-bench Verified are outdated approaches.',
      sources: [
        { title: 'Demystifying evals for AI agents (09.01.2026)', url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents' },
        { title: 'Towards a Science of AI Agent Reliability (arXiv 2602.16666)', url: 'https://arxiv.org/abs/2602.16666' },
        { title: 'Beyond pass@1: A Reliability Science Framework for Long-Horizon LLM Agents (arXiv 2603.29231)', url: 'https://arxiv.org/abs/2603.29231' }
      ]
    },
    {
      type: 'concept',
      id: 'evaluator-validity',
      title: 'Evaluator validity',
      essence: 'The evaluator is a measuring instrument too, and it can be wrong. An LLM-judge is stable but blind to state errors; checking the end state and prohibitions is more reliable.',
      body: '<p>The conclusion of an eval depends on who evaluates. On tau2-bench (2160 episodes), an LLM-judge repeated its verdict 98.2% of the time but agreed with the end-state check only 56.2% of the time. Stability is not accuracy.</p><ul><li><b>Blind to state.</b> Of 11 episodes with a forbidden database write, the judge passed 10–11, while a rule-based check with no model call caught all of them. In production, a judge found 2 of 9 systematic problems: it catches single-turn errors and misses state errors across turns.</li><li><b>Silent pipeline errors.</b> A general-purpose agent trailed on a leaderboard by 13 points: only about half of its episodes were graded, and the rest were silently recorded as failures. Once all were graded, the gap closed.</li></ul><p>Check not only that “the goal is reached” but also that “nothing forbidden was done.”</p>',
      when: ['the eval decides which model or harness to use', 'the agent changes state: a database, files, external systems'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Not in the notes: independent data showing that an LLM-judge diverges from the end-state check and that silent pipeline errors reorder leaderboards.',
      sources: [
        { title: 'When Evaluators of AI Agents Disagree (arXiv 2611.14581, 10.11.2026)', url: 'https://arxiv.org/abs/2611.14581' },
        { title: 'Catching One in Five: LLM-as-Judge Blind Spots in Production Multi-Turn Transaction Agents (arXiv 2606.10315)', url: 'https://arxiv.org/abs/2606.10315' },
        { title: 'Silent Instrument Errors Reorder Agent Leaderboards (arXiv 2611.04399)', url: 'https://arxiv.org/abs/2611.04399' }
      ]
    },
    {
      type: 'numbers', title: 'LLM-judge vs. the end state',
      items: [
        { value: '98.2%', label: 'of the time, the LLM-judge repeated its verdict on a rerun', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '56.2%', label: 'agreement between the judge and the end-state check on tau2-bench', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '11 of 11', label: 'forbidden database writes caught by a rule-based check; the judge passed 10–11', source: 'https://arxiv.org/abs/2611.14581' },
        { value: '2 of 9', label: 'systematic problems found by the judge in production', source: 'https://arxiv.org/abs/2606.10315' }
      ]
    },
    {
      type: 'concept',
      id: 'time-horizon',
      title: 'Time horizon',
      essence: 'The task length, in expert time, that an agent completes 50% of the time. Per METR, it doubles roughly every 3.6 months, but the top of the scale is poorly measured.',
      body: '<p><b>Time horizon</b> is the length of a task, measured by how long it takes a human expert, that an agent completes with 50% probability. METR measures it on a suite of tasks of different lengths. In Q4 2026 it added TH2 to the suite: 36 tasks in 12 families, some of them on judgment and hard to verify.</p><ul><li><b>Pace:</b> doubling roughly every 3.61 months (95% CI 2.08–4.94).</li><li><b>Leaders:</b> GPT-6 Astra at 40 h (CI 13–2645 h), Opus 5.5 at 39 h (CI 12–1253 h).</li><li><b>Caveat:</b> METR itself says measurements above 16 h are unreliable with its current task suite. There are few long tasks, hence such intervals for the top models.</li></ul><p>Treat it as a trend indicator, not a promise that “the agent will work for 40 hours.”</p>',
      whenNot: ['planning a specific run: 50% also means half of the attempts fail'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Not in the notes: METR Q4 2026—how fast the time horizon grows and the limits of the metric itself.',
      sources: [
        { title: 'METR: Q4 2026 capability update (20.11.2026)', url: 'https://metr.org/blog/2026-11-20-q4-2026-capability-update' },
        { title: 'METR: Task-Completion Time Horizons of Frontier AI Models', url: 'https://metr.org/time-horizons/' }
      ]
    },
  ]
});
