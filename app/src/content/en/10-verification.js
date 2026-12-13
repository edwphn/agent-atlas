ATLAS.addChapter({
  lang: 'en',
  id: 'verification',
  num: 10,
  part: 'practice',
  title: 'Verification and review',
  subtitle: 'Delegate only as much as you can verify',
  lead: 'Without verification loops, you can run one or two Claudes; with them, dozens and hundreds. This chapter covers the checks that delegation rests on: which tests are hard to game, why a change must not touch its own checks, how to introduce gates, and how to make review loops converge.',
  checked: '2026-11-26',
  related: ['split', 'longrun'],
  blocks: [
    { type: 'section', id: 'checks', title: 'Which checks you need' },
    {
      type: 'concept',
      id: 'foundation',
      title: 'Verification as the foundation of delegation',
      essence: 'Verification loops decide how many agents you can run: without them, 1–2 Claudes; with them, dozens and hundreds.',
      body: '<p>You can delegate exactly what you can verify without reading every line. A verification loop shifts the burden of proof onto the agent: instead of declaring “done,” it shows a verifiable result—tests, a run, output. The human checks the checks, not every change.</p><ul><li>A separate grader working from a rubric raised task success by up to +10 percentage points.</li><li>If a check fails for three rounds, the agent stops and calls a human.</li></ul><p>The flip side, from the July pitfalls: with weak verification, the agent declares it is done without evidence.</p><p><b>The harness engineering frame</b> (Böckeler): guides steer the agent before it acts; sensors catch errors afterward and let it self-correct. Both can be computational (tests, linters: fast and deterministic) or inferential (AI review, LLM-judge: more expensive and non-deterministic). Hashimoto: for every agent mistake, improve the harness so the mistake never happens again.</p>',
      cc: 'A <code>TaskCompleted</code> hook with exit code 2 keeps the task from being closed until the verification script is green.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'In the notes, verification was one of the pitfalls (file 1 §10). Now it is the central topic: the scale of delegation depends on verification loops. Plus the harness engineering frame: guides and sensors, computational and inferential.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' },
        { title: 'Birgitta Böckeler: Harness engineering for coding agent users (02.04.2026)', url: 'https://martinfowler.com/articles/harness-engineering.html' },
        { title: 'Mitchell Hashimoto: My AI Adoption Journey (05.02.2026)', url: 'https://mitchellh.com/writing/my-ai-adoption-journey' }
      ]
    },
    {
      type: 'table', title: 'Guides and sensors',
      head: ['What', 'Computational', 'Inferential'],
      rows: [
        ['<b>Guide</b>: before acting', 'codemod, project bootstrap script', '<code>AGENTS.md</code>, skills with conventions'],
        ['<b>Sensor</b>: after acting', 'tests, linters, type checker, structural tests; the linter message tells the agent how to fix the problem', 'AI review, LLM-judge, a skill with instructions on how to review']
      ]
    },
    {
      type: 'concept',
      id: 'test-kinds',
      title: 'E2E, property-based, differential',
      essence: 'Three kinds of tests that give an agent a reliable signal: the running app, properties instead of examples, and the old system as an oracle.',
      body: '<ul><li><b>E2E</b> drives the running app and checks the end state. These are the hardest to game.</li><li><b>Property-based</b> (Hypothesis in Python) checks properties on generated inputs: round-trip, invariants, idempotence, equivalence.</li><li><b>Differential</b> feeds the same inputs to the old and the new system and compares the output. The old system serves as the oracle, so this kind suits migrations.</li></ul><p>What all three share: the answer comes from the environment, not from the model\'s opinion. This is ground truth, without which the agent cannot judge its own progress.</p>',
      when: ['E2E—before “done” and as a smoke test at the start of a session', 'property-based—where there is a round-trip, invariants, or idempotence', 'differential—migrations and rewrites'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'The notes had only “tests and linters as the criterion.” Now there are three kinds of tests, with a breakdown of what each one protects against.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'llm-tests',
      title: 'Tests written for Claude',
      essence: 'The verifier must be nearly perfect, and its output short. Otherwise Claude solves the wrong problem or drowns in logs.',
      body: '<p>The lesson from building a C compiler in parallel: if the tests are imprecise, Claude diligently solves the wrong problem. So the test harness is designed for an LLM:</p><ul><li><b>against context pollution:</b> short output, the rest goes to a log, <code>ERROR</code> and the reason on one grep-able line;</li><li><b>against “time blindness”:</b> a <code>--fast</code> mode with a deterministic sample of 1% or 10% of the tests per agent;</li><li><b>for independent failures:</b> when all 16 agents hit the same kernel build bug, GCC as a known-correct oracle on random subsets of files gave each agent its own bug.</li></ul>',
      status: 'principle',
      since: '2026-02',
      delta: 'new',
      deltaNote: 'Not in the notes (February 2026 article): test output designed for an LLM.',
      sources: [
        { title: 'Building a C compiler with parallel Claudes (05.02.2026)', url: 'https://www.anthropic.com/research/building-c-compiler' }
      ]
    },
    {
      type: 'concept',
      id: 'verify-skill',
      title: 'The verify skill',
      essence: 'A skill next to the code describes how to bring up and run the app. Claude calls it before committing.',
      body: '<p>“Done” means something different in every repository: which command brings up the service, what to run, which output counts as success. The <code>verify</code> skill records this once, and the agent stops guessing.</p><p>Next to it lives a 39-item reliability checklist. Each item has a trigger that can be read from the diff. Claude checks only the items that fired, usually 3–10, so a long checklist does not bloat the context.</p>',
      cc: 'It lives in <code>.claude/skills/</code>, as close to the code as possible. It builds on the advice in file 1 §9: encode what “done” means for you, with quantitative checks.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'File 1 §9 had the general advice “skills for self-checking.” Now it is a concrete verify skill plus a checklist with triggers read from the diff.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'checks-isolation',
      title: 'A change does not edit its own checks',
      essence: 'Gate rules are read from the base branch, not from the PR. A change cannot weaken what judges it.',
      body: '<p>An agent graded by a green check looks for the shortest path to green. If the rules live in the same PR, that path is to edit a rule. So the checks are taken from the base branch: a rule edit takes effect only after the merge, and the PR itself is judged by the old rules.</p><p>The same goes for flaky tests: no skipping, no adding sleep, no retrying. If the cause is not found, the test is deleted and the reason is written down. The rules themselves are pruned periodically.</p><p>Long-running harnesses use the same idea: in the feature list, the agent may change only the <code>passes</code> field.</p>',
      others: '<a href="https://cursor.com/docs/bugbot">Cursor Bugbot</a> reads its config <code>.cursor/config/bugbot.yaml</code> from the base branch the PR merges into, not from the PR itself. So a PR cannot change how Bugbot reviews it.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Not in the notes: isolating the checks from the change they check.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'table', title: 'Where a check plugs into the loop',
      head: ['Level', 'Who decides', 'Guarantee'],
      rows: [
        ['Prompt criteria', 'the model, by its own judgment', 'flexible, but no guarantee'],
        ['<code>/goal</code>', 'an evaluator model after every turn; verdicts not met, met, impossible', 'the condition must be provable from what is already in the transcript'],
        ['Hook with exit code 2', 'a script, e.g. pytest + ruff + mypy in <code>TaskCompleted</code>', 'deterministic: you can\'t close it until it is green'],
        ['<code>type: agent</code> hook', 'a verifier subagent with Read/Grep/Glob', 'experimental']
      ]
    },
    {
      type: 'callout', tone: 'warn', title: 'LLM-judge as a checker',
      html: '<p>An inferential sensor complements a computational one but does not replace it. An LLM-judge is blind to state errors: on tau2-bench it passed 10–11 of 11 forbidden database writes, while a rule-based check with no model call caught them all. It also inflates scores: according to METR, AI judges overrate work by a model as strong as themselves or stronger.</p><p>Details: <a href="#/ch/longrun/evaluator-validity">evaluator validity</a>. A single judge as the only evaluator is an <a href="#/ch/outdated/single-judge">outdated approach</a>.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'An agent fixes a flaky test and, in the same PR, edits the CI config that checks this PR: it adds a retry. CI is green, and the PR passes the gate. What do you fix in the system?',
      options: [
        { t: 'Read gate rules from the base branch and ban retry, sleep, and skip for flaky tests: find the cause or delete the test and write down why', ok: true, why: 'A change must not edit its own checks. A flaky test is cured at the cause, not masked.' },
        { t: 'A TaskCompleted hook with exit code 2: don\'t close the task until CI is green', ok: false, why: 'CI is green precisely because the PR weakened it. The hook trusts the same weakened check.' },
        { t: 'Add a second AI reviewer that watches for CI edits', ok: false, why: 'A reviewer is one more opinion, not a structural guarantee: the change still edits its own judge.' },
        { t: 'Switch this gate to observe mode', ok: false, why: 'Observe is for rolling out a new gate while seeing its cost. Here it would only legitimize the workaround.' }
      ]
    },
    { type: 'section', id: 'review', title: 'Gates and review loops' },
    {
      type: 'concept',
      id: 'observe-enforce',
      title: 'Gates: observe → enforce',
      essence: 'A new gate first only logs what it would have blocked, and only later starts blocking. Misses become rules, but through a filter.',
      body: '<ul><li><b>Observe.</b> The gate logs what would have been blocked. The gate\'s cost is visible before it starts getting in the way.</li><li><b>Enforce.</b> The gate blocks. Every commit is stamped with how it was verified, including “none.”</li><li><b>Way out of a dead end.</b> After two blocks in a session, the third attempt is let through so that Claude does not get stuck.</li></ul><p><b>Misses turn into rules</b>, but with a filter: the pattern has appeared in at least two PRs and can be read from the diff, three agents try to refute it, and a human approves.</p>',
      cc: 'Hooks can be <code>command</code> (exit code 2 blocks), and now also <code>agent</code>, <code>prompt</code>, <code>http</code>, and <code>mcp_tool</code>.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Rolling out gates through observe is not in the notes. The rule “pointed it out twice—encode it” from file 1 §9 got a filter: two PRs, three refuting agents, a human.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' }
      ]
    },
    {
      type: 'concept',
      id: 'review-convergence',
      title: 'Review loops that converge',
      essence: 'A cap of 3 rounds, re-review of only the new diff, one comment for the whole bug class at once, no repeats, the rounds-to-pass metric.',
      body: '<p>An author agent / reviewer agent pair ran more than 50 rounds overnight. About 59% of the repeat comments concerned code that had not changed since the first pass: the reviewer kept coming back to old code. A loop like that has no stopping condition.</p><p>What they introduced:</p><ul><li>a cap of 3 rounds, after which the reviewer asks the author to step back and rethink the approach;</li><li>re-review of only the new diff;</li><li>a comment covers the whole bug class at once;</li><li>a ban on repeating a finding;</li><li>the rounds-to-pass metric.</li></ul><p>One reviewer over several rounds works better than a stack of reviewers. What to look for is written in REVIEW.md.</p>',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'Not in the notes: rules for review-loop convergence (October and November 2026 articles).',
      sources: [
        { title: 'How the Claude Code team does code review (15.10.2026)', url: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    { type: 'lab', id: 'reviewloop' },
    {
      type: 'concept',
      id: 'pr-loop',
      title: 'The PR loop: /ship, /steward and Claude Ship',
      essence: 'A ready-made agent loop around a pull request: review, fixes, CI, conflicts and comments until merge. The merge stays with the human.',
      body: '<p><code>/ship</code> opens a GitHub PR if there isn’t one yet, reviews it with <code>/code-review</code> and starts a <b>watch</b>: Claude keeps checking the PR from your session, works on failing checks, conflicts, reviewers’ comments and its own findings, and pushes fixes. <code>/steward</code> does the same without the review: for a PR that is already open, or to restart a watch.</p><p>This is an agent loop with external stop conditions: on GitHub the watch ends when the PR is merged or closed, or after seven days. During a watch, Claude Code blocks commands that merge or approve the PR, turn on auto-merge or force-push without a message from you. You merge yourself.</p><p>For teams there is <b>Claude Ship</b>: three agents on a repository’s PRs. Code Review looks for problems, PR Steward works on feedback and failing checks (it doesn’t approve or merge), and Claude Approvals shows who still has to approve, based on <code>.claude/approvals.yml</code>.</p>',
      when: ['the change is ready, and the PR has to get to merge without you chasing CI and comments by hand'],
      whenNot: ['bypassPermissions, native Windows or a background session: no watch starts', 'you want a merge without a human: the tool isn’t built for that'],
      cc: '<code>/ship</code>, <code>/ship high 41 +my-lint-bot</code>, <code>/ship stop</code>, <code>/steward</code>. Needs Claude Code 2.1.330+, and <code>gh</code> 2.63+ for GitHub. Unattended: auto mode. Turn off: <code>CLAUDE_CODE_DISABLE_SHIP=1</code>.',
      cost: 'The watch runs in your session and counts against your usage. Claude Ship is for Team and Enterprise, billed in tokens; PR Steward has no spend limit of its own until you set one.',
      status: 'beta',
      since: '2.1.330',
      delta: 'new',
      deltaNote: 'Not in the notes or in the 2026-11-20 review: Claude Ship was announced on 2026-11-23. Code Review is GA, PR Steward and Approvals are in public beta.',
      sources: [
        { title: 'Claude Code docs: /ship and /steward', url: 'https://code.claude.com/docs/en/ship-command' },
        { title: 'Claude Code docs: Claude Ship', url: 'https://code.claude.com/docs/en/claude-ship' },
        { title: 'Introducing Claude Ship (23.11.2026)', url: 'https://claude.com/resources/articles/introducing-claude-ship' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'An author agent and a reviewer agent ran all night: 30 rounds, new comments every time, mostly on code that had not changed in a long while. What do you change?',
      options: [
        { t: 'A cap of 3 rounds with a return to the approach, re-review of only the new diff, a ban on repeating a finding, the rounds-to-pass metric', ok: true, why: 'The loop did not converge because it had no stopping condition and the reviewer kept coming back to old code. These rules address both.' },
        { t: 'Add two more reviewers with different lenses to find everything in one round', ok: false, why: 'A stack of reviewers works worse than one reviewer over several rounds: there will be more comments, and still no stopping condition.' },
        { t: 'Raise the limit to 100 rounds: the loop will converge on its own over time', ok: false, why: 'More than half of the repeat comments concerned unchanged code. Without rules, new rounds bring new nitpicks, not convergence.' },
        { t: 'Put a human reviewer after every round', ok: false, why: 'Expensive, and it does not fix how the loop is built. Human approval is needed by risk level, not at every step.' }
      ]
    },
    { type: 'section', id: 'trust', title: 'Layered checks and trust' },
    {
      type: 'concept',
      id: 'layers',
      title: 'Layered checks and consensus findings',
      essence: 'Checks before the PR, AI and security review on the PR, a human by risk level, flags and rollback. Bug hunters vote; only the consensus gets published.',
      body: '<ol><li>Before the PR: verifiable evidence and a review by a subagent with a fresh context.</li><li>On every PR: AI review plus a security review that can block.</li><li>CI and human approval depending on risk. The risk level is set by a classifier based on the change itself.</li><li>Feature flags and rollback.</li></ol><p><b>Voting as a filter:</b> several bug-hunter agents work in parallel, then a separate group votes. Only the findings they agree on get published.</p><p>An agent\'s approval never counts as a human one. Past incidents are run as a daily eval.</p>',
      cc: '<code>/code-review ultra</code>: multi-agent review in the cloud with verification of every finding.',
      others: '<a href="https://cognition.com/blog/multi-agents-working">Cognition</a> (2026): the Devin Review reviewer finds more when it shares no context with the author and looks only at the diff; on average 2 bugs per PR, about 58% of them severe. <a href="https://github.blog/changelog/2026-10-28-copilot-code-review-merge-with-confidence-with-max-and-approvals">Copilot code review</a> at the Max level (public preview) runs several independent review agents on different models, and an aggregation agent reconciles their findings.',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'The notes had “a second agent for review with a fresh context.” Now there are four layers of checks and bug-hunter voting.',
      sources: [
        { title: 'How the Claude Code team does code review (15.10.2026)', url: 'https://claude.dev/blog/solving-code-review-at-anthropic/' }
      ]
    },
    {
      type: 'numbers', title: 'Numbers from code review in Claude Code',
      items: [
        { value: '50+', label: 'rounds overnight for an author / reviewer pair without convergence rules', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '≈59%', label: 'of repeat comments were about code unchanged since the first pass', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '>2x', label: 'growth in merged PRs from June to September', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '>40%', label: 'drop in the share of rollbacks over the same period', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' }
      ]
    },
    {
      type: 'concept',
      id: 'certificate',
      title: 'Certificate and promotion policy',
      essence: 'A certificate is the set of conditions a change meets without a human. A promotion policy is a level of human review agreed on in advance.',
      body: '<p>An approach from an article on code modernization projects.</p><ul><li><b>Certificate:</b> tests, performance bounds, adversarial reviews in fresh contexts, and a comparison of the old and new system\'s output. The loop runs until the change passes, or flags it.</li><li><b>Promotion policy:</b> levels of human review, agreed on in advance, by blast radius and the agent\'s confidence.</li></ul><p>Recurring problems are fixed by changing the process, not by editing each change. The engine is a dynamic workflow with parallel streams of subagents, and cheap checks run before expensive ones.</p>',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'Not in the notes (September 2026 article).',
      sources: [
        { title: 'How to prepare for AI-driven code modernization projects (23.09.2026)', url: 'https://claude.com/resources/articles/how-to-prepare-for-ai-driven-code-modernization-projects' }
      ]
    },
    {
      type: 'concept',
      id: 'adversarial',
      title: 'Careful with adversarial review',
      essence: 'Review in the role of an adversary can be shortsighted and pushes toward overengineering for hypothetical risks.',
      body: '<p>An adversarial reviewer is set up to look for risks, and it finds them, hypothetical ones included. During the redesign of source control at Anthropic, engineers often had to tell Claude “no.”</p><p>Counterweights from related articles:</p><ul><li>publish only the findings that several agents agreed on;</li><li>a new rule requires a pattern in at least two PRs and approval by a human;</li><li>an agent\'s approval does not count as a human one; the decision stays with the human.</li></ul>',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'In file 1, adversarial review appeared only as a plus. The October 2026 article shows the flip side.',
      sources: [
        { title: 'Redesigning source control at Anthropic (13.10.2026)', url: 'https://www.anthropic.com/research/redesigning-source-control' }
      ]
    }
  ]
});
