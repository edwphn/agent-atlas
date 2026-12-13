ATLAS.addChapter({
  lang: 'en',
  id: 'langtokens',
  num: 18,
  part: 'other',
  title: 'Tokens and language',
  subtitle: 'What the same text costs in English, Russian and Czech',
  lead: 'The same meaning takes a different number of tokens in different languages, so it spends money and limits differently. Here is our own measurement on the Opus 5.5 tokenizer and what follows from it.',
  checked: '2026-12-07',
  related: ['ctxcost'],
  blocks: [
    {
      type: 'table',
      title: 'Measurement: one text in three languages, Opus 5.5, 07.12.2026',
      head: ['Text', 'EN', 'RU', 'CS'],
      rows: [
        ['Plain prose, ~200 words', '331', '417 (1.26×)', '470 (1.42×)'],
        ['Atlas chapters 5 and 6: many English terms', '13,983', '16,057 (1.15×)', '18,130 (1.30×)'],
        ['Characters per token, prose', '3.4', '2.4', '2.1']
      ]
    },
    { type: 'callout', tone: 'tip', html: '<p>All numbers here depend on the tokenizer: another model may give different ones.</p>' },
    {
      type: 'concept',
      id: 'ratio',
      title: 'Russian costs a quarter more, Czech almost half as much again',
      essence: 'On plain prose, Russian text takes about 1.3× the tokens of English, Czech about 1.4×. On technical text with English terms the gap is smaller.',
      body: '<p>The tokenizer compresses English best: each token covers more characters. Cyrillic and Czech diacritics are cut into smaller pieces. Czech came out more expensive than Russian, even though it has as many characters.</p>'
        + '<p>The more English terms, code and names a text has, the smaller the gap: on the atlas chapters Russian gave 1.15×, Czech 1.30×.</p>'
        + '<p>How we measured: the same text was sent through <code>claude -p --output-format json</code>, and an empty request was subtracted from the input token count.</p>',
      cc: 'You can measure your own text the same way: <code>claude -p</code> with <code>--output-format json</code> shows input tokens in the <code>usage</code> field. The API has a token counting endpoint for this.',
      status: 'principle',
      delta: 'new',
      deltaNote: 'New: our own measurement of tokens per language on Opus 5.5.',
      sources: [
        { title: 'Claude API: Pricing — tokenizer', url: 'https://platform.claude.com/docs/en/about-claude/pricing' }
      ]
    },
    {
      type: 'concept',
      id: 'limits',
      title: 'What it means for price and limits',
      essence: 'The same conversation in Russian uses 15–25% more tokens, in Czech 30–40% more. In Claude Code the gap is smaller: code and tool output take up most of the context.',
      body: '<ul><li><b>Price and limits</b> are counted in tokens. So the same amount of meaning in Russian or Czech costs more and eats the limit faster.</li>'
        + '<li><b>The answer matters more than the question.</b> Output on Opus 5.5 costs $20 per 1M versus $4 for input. The language of the answer matters more than the language of the prompt.</li>'
        + '<li><b>In agent work the gap blurs.</b> The Claude Code system prompt is in English, and code, logs and tool results do not depend on the language you talk in.</li></ul>'
        + '<p>There is no need to switch to English to save money: the difference is tens of percent, not multiples. Context size and the <a href="#/ch/ctxcost">cache</a> matter more.</p>',
      status: 'principle',
      delta: 'new',
      deltaNote: 'New: how language affects token use.',
      sources: [
        { title: 'Claude API: Pricing', url: 'https://platform.claude.com/docs/en/about-claude/pricing' },
        { title: 'Claude Code docs: Manage costs effectively', url: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'A team writes prompts in Russian and gets answers in Russian. How do they save the most tokens without losing quality?',
      options: [
        { t: 'Watch context size and the cache, and keep the language', ok: true, why: 'Language makes a difference of tens of percent, while a long context and cache misses make it multiples. Start with those.' },
        { t: 'Translate all prompts into English', ok: false, why: 'It saves up to 20% on input, but input is cheaper than output, and the prompt is usually a small part of the context.' },
        { t: 'Switch to Czech: it is closer to the Latin alphabet', ok: false, why: 'By the measurement, Czech is more expensive than Russian: about 1.4× English versus 1.3×.' },
        { t: 'Nothing: the tokenizer counts all languages the same', ok: false, why: 'It does not: the same meaning in Russian takes about a quarter more tokens.' }
      ]
    }
  ]
});
