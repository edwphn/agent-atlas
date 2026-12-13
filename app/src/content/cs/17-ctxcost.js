ATLAS.addChapter({
  lang: 'cs',
  id: 'ctxcost',
  num: 17,
  part: 'other',
  title: 'Cena dlouhého kontextu',
  subtitle: 'Jak velikost kontextu ovlivňuje cenu relace',
  lead: 'Kapitola rozebírá mechanismy, kterými velikost kontextu ovlivňuje cenu: opakované posílání kontextu v každém požadavku, prompt cache a její missy, auto-compact a volbu jeho okna, ceny za dlouhý kontext.',
  checked: '2026-12-07',
  related: ['human', 'split'],
  blocks: [
    {
      type: 'concept',
      id: 'resend',
      title: 'Každý požadavek nese celý kontext',
      essence: 'Model si mezi požadavky nic nepamatuje, a tak Claude Code pokaždé posílá celý kontext. Dlouhá relace stojí „plochu pod křivkou“ kontextu.',
      body: '<p>V každém požadavku odchází system prompt, CLAUDE.md, celá historie a výsledky tools. Každé volání toolu je další takový požadavek. Nové se připisuje na konec, takže skoro celý požadavek se shoduje s předchozím.</p>'
        + '<p>Cena požadavku ≈ kontext × čtení z cache + nové × zápis do cache + odpověď × výstup. První člen roste s kontextem. Sazba za token na délce nezávisí: na Opus 5.5 se požadavek na 900K účtuje stejně jako na 9K. Drahé není samotné dlouhé okno, ale to, že se čte znovu v každém požadavku.</p>',
      cc: 'Proto i jednořádková otázka v relaci otevřené celý den čerpá limity za celý rozhovor. Mezi nesouvisejícími úkoly použij <code>/clear</code>: nic nestojí.',
      status: 'principle',
      delta: 'new',
      deltaNote: 'Nové téma: cenu kontextu a auto-compactu konspekty nepokrývaly.',
      sources: [
        { title: 'Claude Code docs: How Claude Code uses prompt caching', url: 'https://code.claude.com/docs/en/prompt-caching' },
        { title: 'Claude Code docs: Manage costs effectively', url: 'https://code.claude.com/docs/en/costs' },
        { title: 'Claude API: Pricing', url: 'https://platform.claude.com/docs/en/about-claude/pricing' }
      ]
    },
    {
      type: 'concept',
      id: 'cache',
      title: 'Prompt cache: čtení je levné, zápis dražší než vstup',
      essence: 'Shodný začátek požadavku se čte z cache skoro zadarmo. Nové se do cache zapisuje dráž než běžný vstup.',
      body: '<p>Cache funguje na přesnou shodu začátku požadavku. Změna kdekoli v prefixu přepočítá všechno za ní.</p>'
        + '<ul><li><b>Čtení</b> (cache hit): 0,05× vstupu u Opus 5.5 a Sonnet 5.5, 0,1× u většiny ostatních modelů.</li>'
        + '<li><b>Zápis</b>: 1,25× vstupu pro 5minutovou cache, 2× pro hodinovou.</li>'
        + '<li><b>Životnost</b> se počítá od posledního požadavku: dokud pracuješ, cache zůstává teplá.</li></ul>'
        + '<p>U předplatného v rámci limitů dostává hlavní rozhovor hodinovou cache, subagenti, workflow a compaction 5minutovou. S API klíčem, na usage credits a u cloudových poskytovatelů je všechno 5 minut.</p>',
      cc: 'Hodinová cache hlavního rozhovoru s API klíčem: <code>promptCacheTtl: "1h"</code>. Pro subagenty: <code>subagentPromptCacheTtl</code>. Řádek <code>Prompt cache (main)</code> v <code>/usage</code> ukazuje podíl zásahů, missy a jestli je cache právě teplá.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'Nové: ceny a TTL cache pro modely 5.5 a pravidla volby TTL v Claude Code.',
      sources: [
        { title: 'Claude API: Pricing', url: 'https://platform.claude.com/docs/en/about-claude/pricing' },
        { title: 'Claude Code docs: How Claude Code uses prompt caching', url: 'https://code.claude.com/docs/en/prompt-caching' }
      ]
    },
    {
      type: 'concept',
      id: 'miss',
      title: 'Miss cache roste s kontextem',
      essence: 'Po pauze delší než TTL zapíše první požadavek celý kontext znovu za cenu zápisu. Čím větší kontext, tím dražší návrat.',
      body: '<p>Miss je nejostřejší efekt velkého okna. Na Opus 5.5 s hodinovou cache stojí zápis $8 za 1M tokenů. Miss na 900K vyjde zhruba na $7,20, na 367K zhruba na $2,94.</p>'
        + '<p>Missy nedělají jen pauzy. Přepnutí modelu (každý model má vlastní cache), zapnutí fast mode, připojení MCP serveru, jehož tools se načítají hned, i compaction cache také přestaví. Model a effort je proto lepší zvolit na začátku relace.</p>',
      cc: 'V Claude Code chce <code>/model</code> při teplé cache potvrzení přepnutí. Aktualizace Claude Code mění system prompt, takže první relace po aktualizaci staví cache od nuly.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'Nové: co v Claude Code resetuje cache a kolik stojí miss na dlouhém kontextu.',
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
      essence: 'Když kontext dosáhne prahu, Claude Code zkomprimuje historii do shrnutí. Práh určuje okno auto-compactu: ve výchozím stavu ho Anthropic volí podle modelu a dá se změnit.',
      body: '<p>Menší okno znamená kratší a levnější požadavky, ale častější compaction a každá ztrácí detaily. Větší okno znamená méně compaction, ale každý požadavek a každý miss cache stojí víc. Výchozí hodnota se časem mění, proto ji ověř ve své verzi.</p>',
      cc: '<code>/autocompact</code> ukáže okno, <code>/autocompact 600k</code> ho nastaví pro aktuální model, <code>/autocompact auto</code> vrátí výchozí hodnotu. Pro všechny modely slouží <code>autoCompactWindow</code> v settings. Hodnota v <code>modelSettings.&lt;model&gt;</code> má přednost před obecnou a proměnná <code>CLAUDE_CODE_AUTO_COMPACT_WINDOW</code> před všemi ostatními způsoby.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'Nové: výchozí práh auto-compactu ~400K na modelech s oknem 1M.',
      sources: [
        { title: 'Claude Code docs: Model configuration — auto-compact window', url: 'https://code.claude.com/docs/en/model-config#set-the-auto-compact-window' },
        { title: 'Claude Code docs: Changelog', url: 'https://code.claude.com/docs/en/changelog' }
      ]
    },
    {
      type: 'concept',
      id: 'compaction-cost',
      title: 'Compaction má vlastní cenu',
      essence: 'Shrnutí dělá samostatný požadavek: přečte celou historii a vygeneruje summary za cenu výstupu. S teplou cache je to levné, se studenou drahé.',
      body: '<p>Požadavek na compaction opakuje system prompt, tools a celou komprimovanou historii. S teplou cache se historie čte se slevou a hlavní práce je generování shrnutí. Po pauze cache není a historie se čte za plnou cenu vstupu. Proto je <code>/compact</code> nejdražší na staré obnovené relaci.</p>'
        + '<p>Po compaction se cache rozhovoru a CLAUDE.md staví znovu, ale už na krátké historii. Je tu i nepřímá cena: shrnutí ztrácí detaily a agent znovu čte soubory a opakuje hledání. Dokumentace tyto tokeny neměří.</p>',
      cc: 'Komprimuj raději v přirozené pauze mezi úkoly, než čekat na auto-compact uprostřed práce. Ke zahození celé větve slouží <code>/rewind</code>: vrátí se k už nacachovanému prefixu. Dlouhý rozhovor na hodinové cache může Claude Code zkomprimovat, zatímco jsi pryč; vypíná se to přes <code>idleCompaction: false</code>.',
      status: 'stable',
      delta: 'new',
      deltaNote: 'Nové: jak compaction spolupracuje s prompt cache a idle compaction.',
      sources: [
        { title: 'Claude Code docs: How Claude Code uses prompt caching', url: 'https://code.claude.com/docs/en/prompt-caching' },
        { title: 'Claude Code docs: Manage costs effectively', url: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'table',
      title: 'Ceny, $ za 1M tokenů',
      head: ['Model', 'Zápis 5 min / 1 h', 'Čtení cache', 'Výstup'],
      rows: [
        ['Opus 5.5 (vstup 4)', '5 / 8', '0,20', '20'],
        ['Sonnet 5.5 (vstup 2)', '2,50 / 4', '0,10', '10'],
        ['Haiku 5.5 do 100K (vstup 0,10)', '0,125 / 0,20', '0,01', '0,50'],
        ['Haiku 5.5 nad 100K (vstup 0,50)', '0,625 / 1', '0,05', '2,50']
      ]
    },
    {
      type: 'versus',
      title: 'Jaké okno zvolit',
      left: { title: 'Velké okno', items: ['pracuješ bez dlouhých pauz a cache nevychladne', 'dlouhý souvislý úkol, kde je ztráta detailů drahá', 'Opus nebo Sonnet 5.5: čtení z cache stojí 0,05× vstupu'] },
      right: { title: 'Malé okno', items: ['často odcházíš a požadavek po pauze znovu čte celý kontext', 'Haiku 5.5: požadavky delší než 100K jsou 5krát dražší', 'docházejí limity předplatného a <code>/usage</code> ukazuje dlouhý kontext a missy'] }
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Relace na Opus 5.5 s kontextem kolem 800K. Odešel jsi na oběd na hodinu a půl, vrátil ses a položil krátkou otázku. Proč je ta otázka drahá?',
      options: [
        { t: 'Cache vypršela a celý kontext se zapisuje znovu za cenu zápisu', ok: true, why: 'I hodinová cache za hodinu a půl vyprší. První požadavek po pauze přečte a zapíše celý kontext: na 800K je to podle cen API několik dolarů.' },
        { t: 'Opus 5.5 účtuje požadavky delší než 200K zvýšenou sazbou', ok: false, why: 'Opus 5.5 účtuje celý kontext 1M standardní sazbou. Příplatek za délku má jen Haiku 5.5, nad 100K.' },
        { t: 'Krátká otázka je levná: platíš jen za nové tokeny', ok: false, why: 'Každý požadavek posílá celý kontext. I s teplou cache platíš za jeho čtení a po pauze za plný zápis.' },
        { t: 'Claude Code po každé pauze automaticky komprimuje kontext', ok: false, why: 'Idle compaction může zkomprimovat dlouhý rozhovor na hodinové cache, ale je to nastavení, ne pravidlo pro každou pauzu. Drahou otázku dělá právě miss cache.' }
      ]
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Kolega nastavil okno auto-compactu na 200K, aby ušetřil: „menší kontext, levnější požadavky“. Co v tom výpočtu chybí?',
      options: [
        { t: 'Compaction je víc, každá je samostatný požadavek a ztrácí detaily', ok: true, why: 'Každá compaction je požadavek, který generuje shrnutí za cenu výstupu, a potom agent znovu čte, co zapomněl. Na dlouhé relaci to sežere většinu úspory z krátkého kontextu.' },
        { t: 'Okno pod 400K je na modelech s oknem 1M zakázané', ok: false, why: 'Okno jde nastavit od 100K. Žádný zákaz neexistuje.' },
        { t: 'Při okně 200K se vypne prompt cache', ok: false, why: 'Cache funguje s jakýmkoli oknem. Compaction ji přestaví, ale nevypne.' },
        { t: 'Nic: menší okno je vždycky levnější', ok: false, why: 'Čtení z cache stojí na Opus 5.5 jen 0,05× vstupu, takže zisk z krátkého kontextu je malý, zatímco compaction stojí peníze i kvalitu.' }
      ]
    }
  ]
});
