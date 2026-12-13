ATLAS.addChapter({
  lang: 'en',
  id: 'ctxcost',
  num: 17,
  part: 'other',
  title: 'What a long context costs',
  subtitle: 'How context size affects the cost of a session',
  lead: 'This chapter covers the mechanisms through which context size affects cost: resending the context with every request, prompt cache and its misses, auto-compact and the choice of its window, and long-context pricing.',
  checked: '2026-12-07',
  related: ['human', 'split'],
  blocks: [
    {
      type: 'concept',
      id: 'resend',
      title: 'Every request carries the whole context',
      essence: 'The model remembers nothing between requests, so Claude Code sends the whole context every time. A long session costs the “area under the curve” of the context.',
      body: '<p>Each request carries the system prompt, CLAUDE.md, the whole history and the tool results. Every tool call is another such request. New content is appended at the end, so almost all of a request matches the previous one.</p>'
        + '<p>Request price ≈ context × cache read + new content × cache write + output × output rate. The first term grows with the context. The per-token rate does not depend on length: on Opus 5.5 a 900K request is billed at the same rate as a 9K one. What costs money is not a long window as such, but re-reading it in every request.</p>',
      cc: 'That is why a one-line question in a session that has been open all day still draws usage for the whole conversation. Between unrelated tasks, use <code>/clear</code>: it costs nothing.',
      status: 'principle',
      delta: 'new',
      deltaNote: 'New topic: the notes did not cover the cost of context and auto-compact.',
      sources: [
        { title: 'Claude Code docs: How Claude Code uses prompt caching', url: 'https://code.claude.com/docs/en/prompt-caching' },
        { title: 'Claude Code docs: Manage costs effectively', url: 'https://code.claude.com/docs/en/costs' },
        { title: 'Claude API: Pricing', url: 'https://platform.claude.com/docs/en/about-claude/pricing' }
      ]
    },
    {
      type: 'concept',
      id: 'cache',
      title: 'Prompt cache: reads are cheap, writes cost more than input',
      essence: 'A matching start of the request is read from the cache almost for free. New content is written to the cache at more than the normal input price.',
      body: '<p>The cache works by exact match on the start of the request. A change anywhere in the prefix recomputes everything after it.</p>'
        + '<ul><li><b>Read</b> (cache hit): 0.05× input on Opus 5.5 and Sonnet 5.5, 0.1× on most other models.</li>'
        + '<li><b>Write</b>: 1.25× input for the 5-minute cache, 2× for the one-hour one.</li>'
        + '<li><b>Lifetime</b> counts from the last request: while you keep working, the cache stays warm.</li></ul>'
        + '<p>On a subscription within plan usage, the main conversation gets the one-hour cache, while subagents, workflows and compaction get the 5-minute one. With an API key, on usage credits and on cloud providers, everything gets 5 minutes.</p>',
      cc: 'one-hour cache for the main conversation on an API key: <code>promptCacheTtl: "1h"</code>. For subagents: <code>subagentPromptCacheTtl</code>. The <code>Prompt cache (main)</code> line in <code>/usage</code> shows the hit share, the misses and whether the cache is warm right now.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'New: cache prices and TTL for the 5.5 models and how Claude Code picks the TTL.',
      sources: [
        { title: 'Claude API: Pricing', url: 'https://platform.claude.com/docs/en/about-claude/pricing' },
        { title: 'Claude Code docs: How Claude Code uses prompt caching', url: 'https://code.claude.com/docs/en/prompt-caching' }
      ]
    },
    {
      type: 'concept',
      id: 'miss',
      title: 'A cache miss grows with the context',
      essence: 'After a break longer than the TTL, the first request writes the whole context again at the write price. The bigger the context, the more expensive the return.',
      body: '<p>A miss is the sharpest effect of a large window. On Opus 5.5 with the one-hour cache, writes cost $8 per 1M tokens. A miss at 900K costs about $7.20, at 367K about $2.94.</p>'
        + '<p>Breaks are not the only source of misses. Switching models (each model has its own cache), turning on fast mode, connecting an MCP server whose tools load upfront, and compaction all rebuild the cache too. So pick the model and effort at the start of a session.</p>',
      cc: 'In Claude Code, <code>/model</code> asks you to confirm the switch while the cache is warm. A Claude Code upgrade changes the system prompt, so the first session after an upgrade builds its cache from scratch.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'New: what resets the cache in Claude Code and what a miss costs on a long context.',
      sources: [
        { title: 'Claude Code docs: How Claude Code uses prompt caching', url: 'https://code.claude.com/docs/en/prompt-caching' },
        { title: 'Claude API: Pricing', url: 'https://platform.claude.com/docs/en/about-claude/pricing' }
      ]
    },
    { type: 'lab', id: 'ctxcost' },
    {
      type: 'concept',
      id: 'autocompact',
      title: 'Auto-compact',
      essence: 'When the context reaches a threshold, Claude Code compacts the history into a summary. The auto-compact window sets the threshold: by default Anthropic picks it per model, and you can change it.',
      body: '<p>A smaller window means shorter, cheaper requests, but more frequent compactions, and each one loses details. A larger window means fewer compactions, but every request and every cache miss costs more. The default changes over time, so check it in your version.</p>',
      cc: '<code>/autocompact</code> shows the window, <code>/autocompact 600k</code> sets it for the current model, <code>/autocompact auto</code> restores the default. For every model, use <code>autoCompactWindow</code> in settings. A value in <code>modelSettings.&lt;model&gt;</code> wins over the general one, and the <code>CLAUDE_CODE_AUTO_COMPACT_WINDOW</code> variable wins over every other method.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'New: the default auto-compact threshold is ~400K on models with a 1M window.',
      sources: [
        { title: 'Claude Code docs: Model configuration — auto-compact window', url: 'https://code.claude.com/docs/en/model-config#set-the-auto-compact-window' },
        { title: 'Claude Code docs: Changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'compaction-cost',
      title: 'Compaction has a price of its own',
      essence: 'A separate request makes the summary: it reads the whole history and generates the summary at the output rate. With a warm cache it is cheap, with a cold one expensive.',
      body: '<p>The compaction request repeats the system prompt, tools and the whole history being summarized. With a warm cache the history is read at the discount, and the main work is generating the summary. After a break there is no cache, and the history is read at the full input price. That is why <code>/compact</code> costs the most on an old resumed session.</p>'
        + '<p>After compaction the cache for the conversation and CLAUDE.md is rebuilt, but on a short history. There is also an indirect cost: the summary loses details, and the agent re-reads files and repeats searches. The docs do not measure these tokens.</p>',
      cc: 'Compact at a natural break between tasks rather than waiting for auto-compact mid-task. To drop a branch entirely, use <code>/rewind</code>: it goes back to an already cached prefix. Claude Code can compact a long conversation on the one-hour cache while you are away; turn that off with <code>idleCompaction: false</code>.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'New: how compaction interacts with the prompt cache and idle compaction.',
      sources: [
        { title: 'Claude Code docs: How Claude Code uses prompt caching', url: 'https://code.claude.com/docs/en/prompt-caching' },
        { title: 'Claude Code docs: Manage costs effectively', url: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'table',
      title: 'Prices, $ per 1M tokens',
      head: ['Model', 'Write 5 min / 1 h', 'Cache read', 'Output'],
      rows: [
        ['Opus 5.5 (input 4)', '5 / 8', '0.20', '20'],
        ['Sonnet 5.5 (input 2)', '2.50 / 4', '0.10', '10'],
        ['Haiku 5.5 up to 100K (input 0.10)', '0.125 / 0.20', '0.01', '0.50'],
        ['Haiku 5.5 over 100K (input 0.50)', '0.625 / 1', '0.05', '2.50']
      ]
    },
    {
      type: 'versus',
      title: 'Which window to pick',
      left: { title: 'A large window', items: ['you work without long breaks, so the cache stays warm', 'a long, connected task where losing details is costly', 'Opus or Sonnet 5.5: cache reads are 0.05× input'] },
      right: { title: 'A small window', items: ['you step away often, and the request after a break re-reads the whole context', 'Haiku 5.5: requests over 100K cost 5 times more', 'your subscription limits run out, and <code>/usage</code> points at long context and misses'] }
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'An Opus 5.5 session with about 800K of context. You went to lunch for an hour and a half, came back and asked a short question. Why is that question expensive?',
      options: [
        { t: 'The cache expired, so the whole context is written again at the write price', ok: true, why: 'Even the one-hour cache expires in an hour and a half. The first request after the break re-reads and writes the whole context: at 800K that is several dollars at API prices.' },
        { t: 'Opus 5.5 bills requests over 200K at a higher rate', ok: false, why: 'Opus 5.5 bills the whole 1M context at the standard rate. Only Haiku 5.5 charges more for length, above 100K.' },
        { t: 'A short question is cheap: you only pay for the new tokens', ok: false, why: 'Every request sends the whole context. Even with a warm cache you pay to read it, and after a break you pay for a full write.' },
        { t: 'Claude Code automatically compacts the context after any break', ok: false, why: 'Idle compaction can compact a long conversation on the one-hour cache, but it is a setting, not a rule for every break. What makes the question expensive is the cache miss.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'A colleague set the auto-compact window to 200K to save money: “smaller context, cheaper requests”. What does that reasoning miss?',
      options: [
        { t: 'There are more compactions, each one is a separate request and loses details', ok: true, why: 'Each compaction is a request that generates a summary at the output rate, and afterwards the agent re-reads what it forgot. On a long session this eats most of the savings from a short context.' },
        { t: 'Windows below 400K are not allowed on models with a 1M window', ok: false, why: 'The window can be set from 100K. There is no such ban.' },
        { t: 'A 200K window turns off the prompt cache', ok: false, why: 'The cache works with any window. Compaction rebuilds it but does not turn it off.' },
        { t: 'Nothing: a smaller window is always cheaper', ok: false, why: 'Cache reads on Opus 5.5 cost 0.05× input, so the gain from a short context is small, while compactions cost money and quality.' }
      ]
    }
  ]
});
