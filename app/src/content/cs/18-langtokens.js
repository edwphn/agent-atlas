ATLAS.addChapter({
  lang: 'cs',
  id: 'langtokens',
  num: 18,
  part: 'other',
  title: 'Tokeny a jazyk',
  subtitle: 'Kolik stojí stejný text v angličtině, ruštině a češtině',
  lead: 'Stejný význam zabírá v různých jazycích různý počet tokenů, a proto jinak čerpá peníze i limity. Tady je vlastní měření na tokenizéru Opus 5.5 a co z něj plyne.',
  checked: '2026-12-07',
  related: ['ctxcost'],
  blocks: [
    {
      type: 'table',
      title: 'Měření: jeden text ve třech jazycích, Opus 5.5, 07.12.2026',
      head: ['Text', 'EN', 'RU', 'CS'],
      rows: [
        ['Běžná próza, ~200 slov', '331', '417 (1,26×)', '470 (1,42×)'],
        ['Kapitoly 5 a 6 atlasu: hodně anglických termínů', '13 983', '16 057 (1,15×)', '18 130 (1,30×)'],
        ['Znaků na token, próza', '3,4', '2,4', '2,1']
      ]
    },
    { type: 'callout', tone: 'tip', html: '<p>Všechna čísla tady závisí na tokenizéru: u jiného modelu mohou být jiná.</p>' },
    {
      type: 'concept',
      id: 'ratio',
      title: 'Ruština je dražší o čtvrtinu, čeština skoro o polovinu',
      essence: 'Na běžné próze zabírá ruský text zhruba 1,3× tokenů angličtiny, český zhruba 1,4×. Na technickém textu s anglickými termíny je rozdíl menší.',
      body: '<p>Tokenizér nejlépe komprimuje angličtinu: na jeden token připadá víc znaků. Cyrilice a česká diakritika se dělí na menší kousky. Čeština vyšla dráž než ruština, i když má stejně znaků.</p>'
        + '<p>Čím víc anglických termínů, kódu a jmen text obsahuje, tím menší je rozdíl: na kapitolách atlasu dala ruština 1,15× a čeština 1,30×.</p>'
        + '<p>Jak jsme měřili: stejný text jsme poslali přes <code>claude -p --output-format json</code> a od počtu vstupních tokenů odečetli prázdný požadavek.</p>',
      cc: 'Vlastní text změříš stejně: <code>claude -p</code> s <code>--output-format json</code> ukazuje vstupní tokeny v poli <code>usage</code>. V API na to slouží endpoint pro počítání tokenů.',
      status: 'principle',
      delta: 'new',
      deltaNote: 'Nové: vlastní měření tokenů podle jazyka na Opus 5.5.',
      sources: [
        { title: 'Claude API: Pricing — tokenizer', url: 'https://platform.claude.com/docs/en/about-claude/pricing' }
      ]
    },
    {
      type: 'concept',
      id: 'limits',
      title: 'Co to znamená pro cenu a limity',
      essence: 'Stejný rozhovor v ruštině spotřebuje o 15–25 % víc tokenů, v češtině o 30–40 %. V Claude Code je rozdíl menší: většinu kontextu zabírá kód a výstup tools.',
      body: '<ul><li><b>Cena i limity</b> se počítají v tokenech. Stejné množství obsahu v ruštině nebo češtině je tedy dražší a rychleji čerpá limit.</li>'
        + '<li><b>Odpověď je důležitější než otázka.</b> Výstup na Opus 5.5 stojí $20 za 1M oproti $4 za vstup. Jazyk odpovědi má větší vliv než jazyk promptu.</li>'
        + '<li><b>V agentní práci se rozdíl stírá.</b> System prompt Claude Code je anglicky a kód, logy a výsledky tools na jazyce komunikace nezávisí.</li></ul>'
        + '<p>Kvůli úspoře přecházet na angličtinu není nutné: rozdíl jsou desítky procent, ne násobky. Důležitější je velikost kontextu a <a href="#/ch/ctxcost">cache</a>.</p>',
      status: 'principle',
      delta: 'new',
      deltaNote: 'Nové: jak jazyk ovlivňuje spotřebu tokenů.',
      sources: [
        { title: 'Claude API: Pricing', url: 'https://platform.claude.com/docs/en/about-claude/pricing' },
        { title: 'Claude Code docs: Manage costs effectively', url: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Tým píše prompty rusky a dostává odpovědi rusky. Jak ušetří nejvíc tokenů bez ztráty kvality?',
      options: [
        { t: 'Hlídat velikost kontextu a cache, jazyk nechat', ok: true, why: 'Jazyk dělá rozdíl v desítkách procent, dlouhý kontext a missy cache v násobcích. Začít je potřeba u nich.' },
        { t: 'Přeložit všechny prompty do angličtiny', ok: false, why: 'Ušetří až 20 % na vstupu, ale vstup je levnější než výstup a prompt bývá malá část kontextu.' },
        { t: 'Přejít na češtinu: je blíž latince', ok: false, why: 'Podle měření je čeština dražší než ruština: zhruba 1,4× angličtiny oproti 1,3×.' },
        { t: 'Nic: tokenizér počítá všechny jazyky stejně', ok: false, why: 'Nepočítá: stejný význam v ruštině zabere zhruba o čtvrtinu víc tokenů.' }
      ]
    }
  ]
});
