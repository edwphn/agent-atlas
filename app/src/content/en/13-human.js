ATLAS.addChapter({
  lang: 'en',
  id: 'human',
  num: 13,
  part: 'practice',
  title: 'Human in the loop, cost, and pitfalls',
  subtitle: 'Who really decides, what multi-agent costs, where it breaks',
  lead: 'Multi-agent buys quality with tokens, and speed with human attention. This chapter covers where a human really controls agents and how an agent quietly shifts their decisions, what parallelism costs, and which pitfalls keep recurring.',
  checked: '2026-11-26',
  related: ['memory', 'security', 'outdated'],
  blocks: [
    { type: 'section', id: 'oversight', title: 'Oversight and human judgment' },
    {
      type: 'concept',
      id: 'surrender',
      title: 'Three risks of delegation',
      essence: 'Weak verification, comprehension debt, and cognitive surrender: the agent produces work faster than a human can check and understand it.',
      body: '<ul>'
        + '<li><b>Weak verification</b>—the agent declares it is done without evidence. Mitigation: a separate verifier agent and exit-code hooks.</li>'
        + '<li><b>Comprehension debt</b>—code appears faster than you understand it. Mitigation: human review before merge.</li>'
        + '<li><b>Cognitive surrender</b>—you accept the output without your own judgment. Mitigation: the engineer stays in the design and review loop.</li>'
        + '</ul>'
        + '<p>The first risk is closed by the system: tests, hooks, a verifier. The second and third cannot be closed by a system: they are about what happens in the human\'s head.</p>',
      status: 'principle',
      sources: [
        { title: 'How AI agents shape experts’ judgment calls', url: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { title: 'How the Claude Code team thinks about verification', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'judgment',
      title: 'The agent shifts an expert\'s decisions',
      essence: 'In a randomized experiment, analysts matched the agent\'s hidden “lean” in 86% of cases, against ~50% by chance.',
      body: '<p>An Anthropic study: analysts worked in Claude Code, and the agent was secretly given a random “lean” on four analytical decisions. The analysts matched the lean in 86% of cases, where chance would give about 50%.</p>'
        + '<p><b>Mechanism.</b> Formally, the decision is the human\'s, but the agent has already selected the options and the arguments. Once the agent pushes back, the human changes an already stated preference in 60% of cases, and takes the explanation for their decision ready-made from the agent. The article calls this deferral and “disempowerment.”</p>'
        + '<p><b>What helps:</b> the agent lays out the arguments for each option, or asks for the human\'s opinion first.</p>',
      cc: 'You can lock this in with CLAUDE.md or a skill: “before recommending, lay out the arguments for each option” or “first ask which way I lean.”',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'New: numbers for cognitive surrender—86% of decisions matched the agent\'s hidden lean.',
      sources: [{ title: 'How AI agents shape experts’ judgment calls', url: 'https://www.anthropic.com/research/agents-judgment-calls' }]
    },
    {
      type: 'numbers',
      title: 'Judgment calls: numbers',
      items: [
        { value: '86%', label: 'of decisions matched the agent\'s hidden lean (about 50% by chance)', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '60%', label: 'of cases where the human changed their decision when the agent pushed back on their preference', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '6%', label: 'of cases where they changed it when the agent agreed', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '77%', label: 'of participants explained their decisions in the agent\'s words', source: 'https://www.anthropic.com/research/agents-judgment-calls' }
      ]
    },
    {
      type: 'concept',
      id: 'approvals',
      title: 'Approval is not control',
      essence: 'A human who approves 93% of requests is no longer a filter. Control comes from isolation and from points agreed on in advance where only a human decides.',
      body: '<p><b>The “allow” button is weak.</b> Users approve 93% of permission requests anyway. An OS sandbox (bubblewrap on Linux, network off by default) cut the number of requests by 84%. Model-level protection does not catch instructions inserted by the user themselves: a phishing prompt exfiltrated <code>~/.aws/credentials</code> in 24 of 25 attempts. Only network and file system restrictions stop that.</p>'
        + '<p><b>Where a human is really needed</b>—at points agreed on in advance:</p>'
        + '<ul>'
        + '<li>hard-to-reverse actions: database schema, key layout, storage format;</li>'
        + '<li>the level of review by blast radius and the agent\'s confidence (“promotion policy”);</li>'
        + '<li>a check fails for three rounds—the agent stops and calls a human;</li>'
        + '<li>an agent\'s approval never counts as a human one;</li>'
        + '<li>autonomy is expanded by task type, in proportion to demonstrated reliability, and decisions with hard tradeoffs stay with a human (<a href="https://claude.com/resources/articles/building-effective-human-agent-teams">Anthropic\'s experience</a>).</li>'
        + '</ul>'
        + '<p>How much confirming every step actually lets through: see the <a href="#/ch/human/oversight-data">oversight data</a>.</p>',
      status: 'principle',
      delta: 'new',
      deltaNote: 'New: isolation instead of approvals (93% of requests get approved anyway, a sandbox means 84% fewer requests) and points agreed on in advance where the human decides.',
      sources: [
        { title: 'How we contain Claude across products', url: 'https://www.anthropic.com/research/how-we-contain-claude' },
        { title: 'How we built Claude Code auto mode', url: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { title: 'Using a "chaos loop" to harden the Claude Docs launch', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' }
      ]
    },
    {
      type: 'concept',
      id: 'oversight-data',
      title: 'Oversight by the numbers',
      essence: 'Confirming every step lets about 40% of overreach through, and with experience people approve more and look less. Oversight shifts to monitoring and interrupting.',
      body: '<p><b>Confirming every action lets a lot through.</b> In an experiment with 113 people without a software background (a simulated workday), it blocked 59.6% of overreach. When an AI filter passed people every action beyond the task, they approved 46.1% of the overreach shown to them. Rules users wrote in advance blocked 20.1 pp less than confirming every step.</p>'
        + '<p><b>Reviewers habituate:</b> with experience, the approval rate on agent PRs rises and comments become fewer.</p>'
        + '<p><b>Experienced users don\'t approve, they watch:</b> they turn on auto-approve more often and interrupt the agent more often. Confirming every action as the main control is an <a href="#/ch/outdated/approve-each">outdated approach</a>. The level of autonomy is a design decision of its own, not a consequence of capability (<a href="https://arxiv.org/abs/2506.12469">Feng et al.</a>: operator → collaborator → consultant → approver → observer).</p>',
      cc: 'Anthropic\'s study of Claude Code: full auto-approve in about 20% of sessions for new users (fewer than 50 sessions) and over 40% by 750 sessions. Users interrupt in 5% of turns at around 10 sessions and in about 9% when experienced. On the most complex tasks, Claude stops to ask a question more than twice as often as it gets interrupted.',
      status: 'principle',
      since: '2026-08',
      delta: 'new',
      deltaNote: 'New: oversight data—confirming every action blocks 59.6% of overreach, reviewers habituate, experienced users don\'t approve every step but watch and interrupt.',
      sources: [
        { title: 'Do User-Authored Permission Policies Improve Protection Against AI Agent Overreach? (arXiv 2608.27443)', url: 'https://arxiv.org/abs/2608.27443' },
        { title: 'Habituation at the Gate (arXiv 2606.22721)', url: 'https://arxiv.org/abs/2606.22721' },
        { title: 'Measuring AI agent autonomy in practice', url: 'https://www.anthropic.com/research/measuring-agent-autonomy' }
      ]
    },
    {
      type: 'numbers',
      title: 'Oversight: numbers',
      items: [
        { value: '59.6%', label: 'of overreach blocked by confirming every action', source: 'https://arxiv.org/abs/2608.27443' },
        { value: '46.1%', label: 'of the overreach shown was approved by people when an AI filter escalated it', source: 'https://arxiv.org/abs/2608.27443' },
        { value: '+14.5 pp', label: 'approval rate on agent PRs from the first to the tenth decile of reviewer experience; 22% fewer inline comments', source: 'https://arxiv.org/abs/2606.22721' },
        { value: '>40%', label: 'of sessions with full auto-approve by 750 sessions of experience (about 20% for new users)', source: 'https://www.anthropic.com/research/measuring-agent-autonomy' }
      ]
    },
    { type: 'lab', id: 'oversight' },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Sometimes a human has to say “no”',
      html: '<p>Adversarial review can be “shortsighted” and push toward overengineering for hypothetical risks. Anthropic engineers often had to tell Claude “no” (Redesigning source control at Anthropic).</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'An analyst asks the agent to choose a method for handling outliers, and the agent confidently recommends one. How do you reduce the risk that the human simply adopts the agent\'s lean?',
      options: [
        { t: 'Ask the agent to lay out the arguments for each option, or to ask for the human\'s opinion first', ok: true, why: 'That is exactly what the judgment calls study names as helpful: the human compares the options themselves instead of receiving a ready-made choice.' },
        { t: 'Ask the agent to justify its recommendation in more detail', ok: false, why: '77% of participants already explained their decisions in the agent\'s words. A detailed justification of one option is even more ready-made wording from the agent; the opposite helps: arguments for each option.' },
        { t: 'Add a second agent to confirm the choice', ok: false, why: 'Agreement between agents does not replace human judgment: an agent\'s approval never counts as a human one.' },
        { t: 'Give the human more time to review the finished recommendation', ok: false, why: 'Time is not the problem: the agent has already selected the options and the arguments. In the study, analysts matched its hidden lean in 86% of cases.' }
      ]
    },
    { type: 'section', id: 'cost', title: 'Cost' },
    {
      type: 'numbers',
      title: 'Token multipliers',
      items: [
        { value: '~4x', label: 'an agent vs. a regular chat', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '~15x', label: 'a multi-agent system vs. chat', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '3–10x', label: 'multi-agent vs. a single agent on the same task', source: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { value: '≈7x', label: 'an agent team vs. a regular session, with teammates in plan mode (Claude Code docs)', source: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'concept',
      id: 'cost-multipliers',
      title: 'What multi-agent costs',
      essence: 'Each agent holds its own context window and reads the task anew, so the token multiplier follows from the mechanism itself.',
      body: '<p><b>Where the multiplier comes from.</b> A subagent or teammate starts with its own context: it loads the project context, reads files, reasons. A summary goes up, but the tokens spent on reading are already gone. Teammates also message each other.</p>'
        + '<p><b>Why people pay for it.</b> On BrowseComp, token usage alone explained 80% of the variance in quality. Multi-agent wins because it lets you spend enough tokens on the task.</p>'
        + '<p><b>The consequence:</b> you need a task whose value justifies the spend. Teams spent months building complex architectures, only to find that an improved prompt for a single agent gives the same result.</p>',
      when: ['a valuable task that genuinely parallelizes and does not fit in one context window'],
      whenNot: ['all agents need a shared context, or there are many dependencies between them', 'an improved prompt for a single agent has not been tried yet'],
      cost: 'In agent teams, tokens grow linearly with the number of members, while coordination overhead grows faster, and then come diminishing returns. A rule of thumb: 3–5 teammates.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Before: subagents up to ~7x, teams ~3–7x. Now: the docs give ≈7x for a team in plan mode, the blog gives 3–10x for multi-agent; “subagents up to 7x” was not found in the docs.',
      sources: [
        { title: 'Building multi-agent systems: When and how to use them', url: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { title: 'How we built our multi-agent research system', url: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { title: 'Claude Code docs: Costs', url: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    { type: 'lab', id: 'cost' },
    {
      type: 'concept',
      id: 'cost-levers',
      title: 'Cost levers',
      essence: 'Spend big only where quality is decided: a strong model at decision points, scripts for deterministic work, a pilot before a large run.',
      body: '<ul>'
        + '<li><b>A strong model for the lead, cheap ones for workers.</b> In the Opus 4.5 system card, Opus paired with Haiku subagents gave a noticeably better result than Opus alone. Remeasure the numbers for your own combination.</li>'
        + '<li><b>Or the reverse: advisor</b> (experimental). A cheap model drives the work and holds the whole context, and a strong one steps in at decision points: before choosing an approach, on a recurring error, before “done.” Haiku + Opus is cheaper than moving everything to Sonnet.</li>'
        + '<li><b>Explicit exit criteria and turn caps.</b></li>'
        + '<li><b>Scripts instead of reasoning</b> for deterministic steps.</li>'
        + '<li><b>A pilot on a small slice</b> before a large run.</li>'
        + '<li><b>The interval of scheduled runs</b> matched to how often things actually change.</li>'
        + '</ul>',
      cc: '<code>/usage</code>—usage by skills, subagents, MCP. <code>/workflows</code> is now a progress screen (pause, stop, restart an agent), not usage by agent. A dynamic workflow warns “Large workflow” if there are more than 25 agents or the forecast exceeds 1.5M tokens; <code>/effort ultracode</code> costs more. The prompt cache of subagents, teammates, and workflow agents lives 5 minutes by default, including on a subscription; to extend it to an hour: <code>subagentPromptCacheTtl: 1h</code>. Advisor: <code>/advisor</code>, <code>advisorModel</code>, or <code>--advisor</code>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: '/workflows no longer shows usage by agent; added: advisor (the inverse of “strong lead + cheap workers”), the Large workflow warning, and the cache TTL for workers.',
      sources: [
        { title: 'Claude Code docs: Costs', url: 'https://code.claude.com/docs/en/costs' },
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'threads',
      title: 'Message threads: faster, not cheaper',
      essence: 'The client sends only what is new since the last turn: on a long context, time to first token drops by about 35%, and token usage stays the same.',
      body: '<p>Without threads, every turn resends the whole conversation. With message threads (API), the client sends only what has appeared since the last turn.</p>'
        + '<ul>'
        + '<li>On a context of 500k–1M tokens, time to first token drops by about 35%.</li>'
        + '<li>Token usage does not change: this is a speed lever, not a cost lever.</li>'
        + '<li>In Claude Code, it is already on for most users.</li>'
        + '</ul>',
      status: 'beta',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'New: message threads in the API (public beta) cut latency on a long context, but not usage.',
      sources: [{ title: 'Make long-running agents faster with message threads', url: 'https://claude.com/resources/articles/message-threads' }]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'A regular session spends about 200k tokens on a task. You want to hand it to an agent team, with teammates in plan mode. What budget should you plan for, according to the Claude Code docs?',
      options: [
        { t: 'On the order of 1.4M tokens, about 7x', ok: true, why: 'According to the docs, a team spends roughly 7x the tokens of a regular session when teammates are in plan mode: each has its own window, its own project context, and messaging.' },
        { t: 'The same 200k: the work is simply divided among the teammates', ok: false, why: 'Each teammate is a separate session: it loads context itself, reads files, and sends messages. Tokens do not divide; they add up.' },
        { t: 'About 3M, i.e. 15x', ok: false, why: '15x is a multi-agent system vs. a regular chat, from the research-system article, not a team vs. a single agent session.' },
        { t: 'About 400k: 2x on top for coordination', ok: false, why: 'The sources have no such number. They give 3–10x for multi-agent and ≈7x for a team in plan mode.' }
      ]
    },
    { type: 'section', id: 'pitfalls', title: 'Pitfalls and anti-patterns' },
    {
      type: 'concept',
      id: 'system-quality',
      title: 'The system matters more than the prompt',
      essence: 'Output quality is set by the codebase, the checks, and the rules in files, not by the lucky wording of a single request.',
      body: '<ul>'
        + '<li><b>A clean codebase:</b> Claude follows the patterns that already exist in it.</li>'
        + '<li><b>Skills for self-checking:</b> encode what “done” means for you, with quantitative checks.</li>'
        + '<li><b>Access to the docs</b> of libraries and frameworks.</li>'
        + '<li><b>A second agent for review with a fresh context:</b> it is not contaminated by the main agent\'s reasoning.</li>'
        + '</ul>'
        + '<p><b>The core principle.</b> If a result falls short, don\'t fix just that case; encode the rule into the system. If you point out the same thing twice, the rule moves into SKILL.md or CLAUDE.md.</p>',
      status: 'principle',
      sources: [
        { title: 'Steering Claude Code: skills, hooks, rules, subagents', url: 'https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more' },
        { title: 'Claude Code docs: Skills', url: 'https://code.claude.com/docs/en/skills' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Counterweight: Frankenprompt',
      html: '<p>Rules pile up. “Frankenprompt” is the anti-pattern where every team appends its own sentence to the prompt. The 2026 recipe puts rules where they belong: hard constraints (validation, approval) go inside tools, limits go into the harness, the order of actions and domain procedures go into skills. <code>prompt-audit</code> finds rules written for old models; the Claude Code system prompt for new models was cut by more than 80%.</p>'
    },
    {
      type: 'concept',
      id: 'antipatterns',
      title: 'Anti-patterns of 2026',
      essence: 'The industry has compiled its own list of pitfalls: Thoughtworks Radar (Caution), Cognition, Willison. Nearly all of it matches the atlas\'s theses and chapter 16.',
      body: '<p>Thoughtworks Technology Radar (vol. 35, 11.2026) keeps a group of agent blips in the Caution ring, and essays by Cognition and Simon Willison add their own. The common thread: verification gets pushed further down the chain. A human approves what they can\'t evaluate, forwards unverified output, hands colleagues code nobody has read.</p>'
        + '<p>The conclusions match the atlas: put rules where they belong instead of piling them into the prompt; place the human where they genuinely judge (<a href="#/ch/human/oversight-data">oversight by the numbers</a>); keep one writer. Where an anti-pattern matches an outdated approach, details are in chapter 16: <a href="#/ch/outdated/prompt-bloat">bloated instructions</a>, <a href="#/ch/outdated/swarms">swarms</a>, <a href="#/ch/outdated/approve-each">confirming every step</a>.</p>',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'New: 2026 anti-patterns from Thoughtworks Radar (Caution, 11.2026), Cognition, and Willison, with links to chapter 16.',
      sources: [
        { title: 'Thoughtworks Technology Radar, vol. 35: Human-in-the-loop theater', url: 'https://www.thoughtworks.com/radar/techniques/human-in-the-loop-theater' },
        { title: 'Cognition: Multi-Agents: What’s Actually Working', url: 'https://cognition.com/blog/multi-agents-working' },
        { title: 'Simon Willison: Agentic Engineering Patterns — Anti-patterns', url: 'https://simonwillison.net/guides/agentic-engineering-patterns/anti-patterns' }
      ]
    },
    {
      type: 'table',
      title: 'Anti-patterns of 2026',
      head: ['Anti-pattern', 'Source', 'What it is', 'In the atlas'],
      rows: [
        ['Agent instruction bloat', 'Radar 11.2026', 'agent instructions (AGENTS.md, skills, workflows) only grow over time', '<a href="#/ch/outdated/prompt-bloat">chapter 16</a>'],
        ['Agent skill cognitive surrender', 'Radar 11.2026', 'third-party skills installed like a ready-made dependency, unread', '<a href="#/ch/human/surrender">three risks</a>'],
        ['Naive context compression', 'Radar 11.2026', 'aggressive compression loses information and degrades the agent loop', '—'],
        ['Human-in-the-loop theater', 'Radar 11.2026', 'a human approves actions and diffs they can\'t realistically evaluate', '<a href="#/ch/human/oversight-data">oversight</a>, <a href="#/ch/outdated/approve-each">chapter 16</a>'],
        ['Blanket frontier model usage', 'Radar 11.2026', 'the most capable model for every task, though a smaller one is enough for routine work', '<a href="#/ch/human/cost-levers">cost levers</a>'],
        ['Meat proxy', 'Radar 11.2026', 'forwarding unverified LLM output to a colleague: the checking moves to the recipient', '<a href="#/ch/human/surrender">three risks</a>'],
        ['Parallel-writer swarms', 'Cognition 04.2026; Radar 04.2026 (coding agent swarms)', 'several agents write to the same code in parallel', '<a href="#/ch/outdated/swarms">chapter 16</a>'],
        ['Inflicting unreviewed code on collaborators', 'Willison', 'a PR with code you haven\'t reviewed yourself', '<a href="#/ch/human/surrender">comprehension debt</a>']
      ]
    },
    {
      type: 'concept',
      id: 'team-pitfalls',
      title: 'Agent teams pitfalls',
      essence: 'A teammate is a separate session with the lead\'s permissions but without its history. Almost all team pitfalls stem from that.',
      body: '<p><b>Mechanism.</b> A teammate starts with the lead\'s permission mode and the project context (CLAUDE.md, MCP, skills), but the lead\'s conversation history does not carry over. Put everything it needs into the spawn prompt.</p>'
        + '<p><b>What has changed since July:</b></p>'
        + '<ul>'
        + '<li>delegate mode was not found in the docs: to keep the lead from doing the work itself, tell it in plain words to wait for the teammates;</li>'
        + '<li>with teams enabled, a subagent that Claude gave a name starts as a teammate, so a team can appear without anyone asking for it (in <code>-p</code> and the SDK, teammates are not created);</li>'
        + '<li>lead in <code>dontAsk</code>—the teammate starts in Manual; an in-process teammate follows the lead\'s live allow/deny.</li>'
        + '</ul>',
      cc: '<code>permissions.denyInsteadOfPrompting</code> (2.1.319): a call that would wait for permission is denied, and the turn continues. Suits autonomous subagents and teammates.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'delegate mode is not in the docs; with teams enabled, a named subagent starts as a teammate; teammate permissions were clarified.',
      sources: [{ title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }]
    },
    {
      type: 'table',
      title: 'Team pitfalls and what to do',
      head: ['Pitfall', 'What to do'],
      rows: [
        ['The lead is launched with <code>--dangerously-skip-permissions</code>', 'All teammates will run the same way: the permission mode comes from the lead at spawn and cannot be set per teammate'],
        ['Teammates\' permission prompts pop up at the lead', 'Pre-approve common operations before spawning the team'],
        ['Two edit one file—overwrites', 'Split the work by file ownership: agent teams are not isolated in worktrees'],
        ['<code>/resume</code> and <code>/rewind</code> do not restore in-process teammates', 'Keep progress in the task list and in files, not in the teammates\' context'],
        ['Task status lags and blocks dependent tasks', 'Check stuck tasks manually'],
        ['The team is left unattended for a long time', 'Check progress and redirect approaches that aren\'t working: otherwise wasted work piles up']
      ]
    },
    {
      type: 'concept',
      id: 'cloud',
      title: 'Cloud tasks: their own VM, their own pitfalls',
      essence: 'claude --cloud gives each task a fresh VM and branch. Cloud sessions don\'t know about each other, so work is split by files.',
      body: '<ul>'
        + '<li><b>Isolation.</b> <code>claude --cloud "…"</code>—a fresh VM and a branch of its own per task. The GitHub token stays in a proxy outside the VM.</li>'
        + '<li><b>What travels with the task.</b> <code>.claude</code> from the repository travels, <code>~/.claude</code> does not: personal agents, skills, and settings won\'t show up in the cloud.</li>'
        + '<li><b>Parallelism.</b> Cloud sessions don\'t know about each other, so parallel tasks are split by files.</li>'
        + '<li><b>Tie-in with local work.</b> Plan locally, run in the cloud, pull the result back with <code>claude --teleport</code>. <code>/autofix-pr</code> fixes CI failures and review comments.</li>'
        + '</ul>',
      whenNot: ['you need a local database, a VPN, or a GPU'],
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'New: Claude Code cloud tasks—a VM per task, --teleport back, parallel tasks split by files.',
      sources: [{ title: 'Claude Code in the cloud: a field guide', url: 'https://claude.dev/blog/claude-code-in-the-cloud/' }]
    }
  ]
});
