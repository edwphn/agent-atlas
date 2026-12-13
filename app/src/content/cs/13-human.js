ATLAS.addChapter({
  lang: 'cs',
  id: 'human',
  num: 13,
  part: 'practice',
  title: 'Člověk ve smyčce, cena a úskalí',
  subtitle: 'Kdo doopravdy rozhoduje, kolik stojí multi-agent, kde se to láme',
  lead: 'Multi-agent kupuje kvalitu za tokeny a rychlost za pozornost člověka. Kapitola o tom, kde člověk agenty skutečně kontroluje a jak agent nenápadně posouvá jeho rozhodnutí, kolik stojí paralelismus a jaká úskalí se opakují.',
  checked: '2026-11-26',
  related: ['memory', 'security', 'outdated'],
  blocks: [
    { type: 'section', id: 'oversight', title: 'Dohled a lidský úsudek' },
    {
      type: 'concept',
      id: 'surrender',
      title: 'Tři rizika delegování',
      essence: 'Slabá verifikace, comprehension debt a cognitive surrender: agent produkuje práci rychleji, než ji člověk stihne ověřit a pochopit.',
      body: '<ul>'
        + '<li><b>Slabá verifikace</b> — agent prohlásí práci za hotovou bez důkazů. Mitigace: samostatný agent-verifikátor a hooky na exit code.</li>'
        + '<li><b>Comprehension debt</b> — kód vzniká rychleji, než ho chápeš. Mitigace: lidské review před merge.</li>'
        + '<li><b>Cognitive surrender</b> — přijímáš výstup bez vlastního úsudku. Mitigace: inženýr zůstává ve smyčce návrhu a review.</li>'
        + '</ul>'
        + '<p>První riziko uzavře systém: testy, hooky, verifier. Druhé a třetí systémem neuzavřeš: týkají se toho, co se děje v hlavě člověka.</p>',
      status: 'principle',
      sources: [
        { title: 'How AI agents shape experts’ judgment calls', url: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { title: 'How the Claude Code team thinks about verification', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'judgment',
      title: 'Agent posouvá rozhodnutí experta',
      essence: 'V randomizovaném experimentu se analytici shodovali se skrytým „sklonem“ agenta v 86 % případů, náhodně by to bylo ~50 %.',
      body: '<p>Studie Anthropicu: analytici pracovali v Claude Code a agentovi se tajně zadal náhodný „sklon“ u čtyř analytických rozhodnutí. Analytici se se sklonem shodli v 86 % případů, i když náhodně by to bylo kolem 50 %.</p>'
        + '<p><b>Mechanismus.</b> Rozhodnutí formálně patří člověku, ale možnosti a argumenty už vybral agent. Stačí, aby agent oponoval, a člověk změní už vyslovenou preferenci v 60 % případů a vysvětlení svého rozhodnutí převezme od agenta hotové. Článek tomu říká deferral a „disempowerment“.</p>'
        + '<p><b>Co pomáhá:</b> agent předloží argumenty pro každou možnost, nebo se nejdřív zeptá na názor člověka.</p>',
      cc: 'Dá se to zakotvit v CLAUDE.md nebo skillu: „před doporučením předlož argumenty pro každou možnost“ nebo „nejdřív se zeptej, k čemu se přikláním já“.',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'Nové: čísla ke cognitive surrender — 86 % rozhodnutí se shodlo se skrytým sklonem agenta.',
      sources: [{ title: 'How AI agents shape experts’ judgment calls', url: 'https://www.anthropic.com/research/agents-judgment-calls' }]
    },
    {
      type: 'numbers',
      title: 'Judgment calls: čísla',
      items: [
        { value: '86 %', label: 'rozhodnutí se shodlo se skrytým sklonem agenta (náhodně kolem 50 %)', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '60 %', label: 'případů člověk změnil rozhodnutí, když agent oponoval jeho preferenci', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '6 %', label: 'případů změnil, když agent souhlasil', source: 'https://www.anthropic.com/research/agents-judgment-calls' },
        { value: '77 %', label: 'účastníků vysvětlovalo svá rozhodnutí slovy agenta', source: 'https://www.anthropic.com/research/agents-judgment-calls' }
      ]
    },
    {
      type: 'concept',
      id: 'approvals',
      title: 'Potvrzení ještě není kontrola',
      essence: 'Člověk, který schvaluje 93 % žádostí, už není filtr. Kontrolu dává izolace a předem dohodnuté body, kde rozhoduje jen člověk.',
      body: '<p><b>Tlačítko „povolit“ je slabé.</b> Uživatelé stejně schvalují 93 % žádostí o oprávnění. OS sandbox (bubblewrap na Linuxu, síť ve výchozím stavu vypnutá) snížil počet žádostí o 84 %. Ochrana na úrovni modelu nechytí instrukce, které vložil sám uživatel: phishingový prompt vytáhl <code>~/.aws/credentials</code> ve 24 pokusech z 25. To zastaví jen omezení sítě a souborového systému.</p>'
        + '<p><b>Kde je člověk opravdu potřeba</b> — v bodech dohodnutých předem:</p>'
        + '<ul>'
        + '<li>těžko vratné akce: schéma DB, rozložení klíčů, formát úložiště;</li>'
        + '<li>úroveň review podle dosahu dopadu a jistoty agenta („promotion policy“);</li>'
        + '<li>kontrola neprojde tři roundy — agent se zastaví a zavolá člověka;</li>'
        + '<li>schválení od agenta se nikdy nepočítá jako lidské;</li>'
        + '<li>autonomie se rozšiřuje po typech úkolů, úměrně prokázané spolehlivosti, a rozhodnutí s těžkým kompromisem zůstávají člověku (<a href="https://claude.com/resources/articles/building-effective-human-agent-teams">zkušenost Anthropic</a>).</li>'
        + '</ul>'
        + '<p>Kolik potvrzování každého kroku ve skutečnosti propustí — v <a href="#/ch/human/oversight-data">datech o dohledu</a>.</p>',
      status: 'principle',
      delta: 'new',
      deltaNote: 'Nové: izolace místo schvalování (93 % žádostí se stejně schválí, sandbox ubere 84 % žádostí) a předem dohodnuté body, kde rozhoduje člověk.',
      sources: [
        { title: 'How we contain Claude across products', url: 'https://www.anthropic.com/research/how-we-contain-claude' },
        { title: 'How we built Claude Code auto mode', url: 'https://www.anthropic.com/research/claude-code-auto-mode' },
        { title: 'Using a "chaos loop" to harden the Claude Docs launch', url: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/' }
      ]
    },
    {
      type: 'concept',
      id: 'oversight-data',
      title: 'Dohled v číslech',
      essence: 'Potvrzování každého kroku propustí asi 40 % překročení a se zkušeností lidé schvalují víc a dívají se méně. Dohled se posouvá k monitoringu a přerušování.',
      body: '<p><b>Potvrzování každé akce propustí hodně.</b> V experimentu se 113 lidmi bez zkušeností s vývojem (simulace pracovního dne) zablokovalo 59,6 % překročení oprávnění. Když AI filtr předával lidem všechny akce mimo úkol, schválili 46,1 % ukázaných překročení. Pravidla, která si uživatelé napsali předem, zablokovala o 20,1 p. b. méně než potvrzování každého kroku.</p>'
        + '<p><b>Revieweři si zvykají:</b> se zkušeností roste podíl approve u agentních PR a komentářů ubývá.</p>'
        + '<p><b>Zkušení neschvalují, ale sledují:</b> častěji zapínají auto-approve a častěji agenta přerušují. Potvrzování každé akce jako hlavní kontrola je <a href="#/ch/outdated/approve-each">zastaralý přístup</a>. Úroveň autonomie je samostatné designové rozhodnutí, ne důsledek capability (<a href="https://arxiv.org/abs/2506.12469">Feng et al.</a>: operator → collaborator → consultant → approver → observer).</p>',
      cc: 'Studie Anthropic o Claude Code: full auto-approve asi ve 20 % relací u nováčků (méně než 50 relací) a přes 40 % po 750 relacích. Přerušují v 5 % turnů kolem 10 relací a asi v 9 % u zkušených. U nejsložitějších úkolů se Claude sám zastaví s otázkou víc než dvakrát častěji, než ho někdo přeruší.',
      status: 'principle',
      since: '2026-08',
      delta: 'new',
      deltaNote: 'Nové: data o dohledu — potvrzování každé akce zablokuje 59,6 % překročení, revieweři si zvykají, zkušení uživatelé neschvalují každý krok, ale sledují a přerušují.',
      sources: [
        { title: 'Do User-Authored Permission Policies Improve Protection Against AI Agent Overreach? (arXiv 2608.27443)', url: 'https://arxiv.org/abs/2608.27443' },
        { title: 'Habituation at the Gate (arXiv 2606.22721)', url: 'https://arxiv.org/abs/2606.22721' },
        { title: 'Measuring AI agent autonomy in practice', url: 'https://www.anthropic.com/research/measuring-agent-autonomy' }
      ]
    },
    {
      type: 'numbers',
      title: 'Dohled: čísla',
      items: [
        { value: '59,6 %', label: 'překročení oprávnění zablokovalo potvrzování každé akce', source: 'https://arxiv.org/abs/2608.27443' },
        { value: '46,1 %', label: 'ukázaných překročení lidé schválili, když je eskaloval AI filtr', source: 'https://arxiv.org/abs/2608.27443' },
        { value: '+14,5 p. b.', label: 'podíl approve agentních PR od prvního do desátého decilu zkušenosti reviewera; inline komentářů o 22 % méně', source: 'https://arxiv.org/abs/2606.22721' },
        { value: '>40 %', label: 'relací s full auto-approve po 750 relacích zkušenosti (u nováčků asi 20 %)', source: 'https://www.anthropic.com/research/measuring-agent-autonomy' }
      ]
    },
    { type: 'lab', id: 'oversight' },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Někdy musí člověk říct „ne“',
      html: '<p>Adversariální review bývá „krátkozraké“ a tlačí k overengineeringu kvůli hypotetickým rizikům. Inženýři Anthropicu museli Claude často říkat „ne“ (Redesigning source control at Anthropic).</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Analytik chce, aby agent vybral metodu zpracování odlehlých hodnot, a agent jednu sebejistě doporučí. Jak snížit riziko, že člověk sklon agenta prostě přijme?',
      options: [
        { t: 'Požádat agenta, ať předloží argumenty pro každou možnost, nebo se nejdřív zeptá na názor člověka', ok: true, why: 'Přesně tohle studie o judgment calls uvádí jako to, co pomáhá: člověk porovná možnosti sám, místo aby dostal hotovou volbu.' },
        { t: 'Požádat agenta, ať své doporučení podrobněji zdůvodní', ok: false, why: '77 % účastníků i tak vysvětlovalo rozhodnutí slovy agenta. Podrobné zdůvodnění jedné možnosti znamená ještě víc hotových slov agenta; pomáhá opak: argumenty pro každou možnost.' },
        { t: 'Přidat druhého agenta, který volbu potvrdí', ok: false, why: 'Shoda agentů nenahradí úsudek člověka: schválení od agenta se nikdy nepočítá jako lidské.' },
        { t: 'Dát člověku víc času na review hotového doporučení', ok: false, why: 'Problém není v čase: možnosti a argumenty už vybral agent. Ve studii se analytici shodli s jeho skrytým sklonem v 86 % případů.' }
      ]
    },
    { type: 'section', id: 'cost', title: 'Cena' },
    {
      type: 'numbers',
      title: 'Násobky tokenů',
      items: [
        { value: '~4x', label: 'agent oproti běžnému chatu', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '~15x', label: 'multi-agent systém oproti chatu', source: 'https://www.anthropic.com/research/multi-agent-research-system' },
        { value: '3–10x', label: 'multi-agent oproti jednomu agentovi na stejné úloze', source: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them' },
        { value: '≈7x', label: 'agent team oproti běžné relaci, když jsou teammates v plan mode (dokumentace Claude Code)', source: 'https://code.claude.com/docs/en/costs' }
      ]
    },
    {
      type: 'concept',
      id: 'cost-multipliers',
      title: 'Kolik stojí multi-agent',
      essence: 'Každý agent drží vlastní context window a znovu čte zadání, takže násobek tokenů plyne ze samotného mechanismu.',
      body: '<p><b>Odkud násobek.</b> Subagent nebo teammate startuje s vlastním kontextem: načítá projektový kontext, čte soubory, uvažuje. Nahoru jde summary, ale tokeny na čtení už jsou utracené. Teammates si navíc posílají zprávy.</p>'
        + '<p><b>Proč se za to platí.</b> Na BrowseComp samotná spotřeba tokenů vysvětlila 80 % rozptylu kvality. Multi-agent vyhrává tím, že dovolí utratit na úlohu dost tokenů.</p>'
        + '<p><b>Důsledek:</b> je potřeba úloha, jejíž hodnota výdaj ospravedlní. Týmy měsíce stavěly složité architektury a pak zjistily, že vylepšený prompt jednoho agenta dá totéž.</p>',
      when: ['hodnotná úloha, která se opravdu dá paralelizovat a nevejde se do jednoho context window'],
      whenNot: ['všichni agenti potřebují sdílený kontext nebo je mezi nimi hodně závislostí', 'vylepšený prompt jednoho agenta jsi ještě nezkoušel'],
      cost: 'V agent teams rostou tokeny lineárně s počtem členů a režie na koordinaci rychleji, pak přichází klesající výnos. Orientačně 3–5 teammates.',
      status: 'principle',
      delta: 'changed',
      deltaNote: 'Dřív: subagenti až ~7x, týmy ~3–7x. Teď: v dokumentaci tým ≈7x v plan mode, na blogu multi-agent 3–10x; „subagenti až 7x“ se v dokumentaci nenašlo.',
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
      title: 'Páky na cenu',
      essence: 'Drahé jen tam, kde se rozhoduje o kvalitě: silný model v bodech rozhodnutí, skripty na deterministické kroky, pilot před velkým během.',
      body: '<ul>'
        + '<li><b>Silný model leadovi, levné workerům.</b> V system card Opusu 4.5 dávala dvojice Opus + Haiku subagenti znatelně lepší výsledek než samotný Opus. Pro vlastní kombinaci je potřeba čísla přeměřit.</li>'
        + '<li><b>Nebo naopak: advisor</b> (experimental). Levný model vede práci a drží celý kontext, silný se připojuje v bodech rozhodnutí: před volbou přístupu, při opakující se chybě, před „hotovo“. Haiku + Opus je levnější než převést všechno na Sonnet.</li>'
        + '<li><b>Explicitní kritéria ukončení a turn caps.</b></li>'
        + '<li><b>Skripty místo uvažování</b> pro deterministické kroky.</li>'
        + '<li><b>Pilot na malém vzorku</b> před velkým během.</li>'
        + '<li><b>Interval plánovaných běhů</b> podle frekvence skutečných změn.</li>'
        + '</ul>',
      cc: '<code>/usage</code> — spotřeba podle skills, subagentů, MCP. <code>/workflows</code> je teď obrazovka průběhu (pauza, stop, restart agenta), ne spotřeba podle agentů. Dynamic workflow varuje „Large workflow“, pokud je agentů víc než 25 nebo je odhad přes 1,5 milionu tokenů; <code>/effort ultracode</code> je dražší. Prompt cache subagentů, teammates a agentů workflow žije ve výchozím stavu 5 minut, i na předplatném; prodloužit na hodinu — <code>subagentPromptCacheTtl: 1h</code>. Advisor: <code>/advisor</code>, <code>advisorModel</code> nebo <code>--advisor</code>.',
      status: 'principle',
      delta: 'changed',
      deltaNote: '/workflows už neukazuje spotřebu podle agentů; přibyly advisor (obrácení „silný lead + levní workeři“), varování Large workflow a TTL cache workerů.',
      sources: [
        { title: 'Claude Code docs: Costs', url: 'https://code.claude.com/docs/en/costs' },
        { title: 'Claude Code docs: Advisor', url: 'https://code.claude.com/docs/en/advisor' },
        { title: 'Claude Code docs: Dynamic workflows', url: 'https://code.claude.com/docs/en/workflows' }
      ]
    },
    {
      type: 'concept',
      id: 'threads',
      title: 'Message threads: rychlejší, ale ne levnější',
      essence: 'Klient posílá jen to nové od minulého turnu: na dlouhém kontextu klesne latence do prvního tokenu zhruba o 35 %, spotřeba tokenů zůstane stejná.',
      body: '<p>Bez threads každý turn znovu posílá celý dialog. S message threads (API) klient posílá jen to, co přibylo od minulého turnu.</p>'
        + '<ul>'
        + '<li>Na kontextu 500k–1M tokenů klesne latence do prvního tokenu zhruba o 35 %.</li>'
        + '<li>Spotřeba tokenů se nemění: je to páka na rychlost, ne na cenu.</li>'
        + '<li>V Claude Code je to už zapnuté u většiny uživatelů.</li>'
        + '</ul>',
      status: 'beta',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Nové: message threads v API (public beta) snižují latenci na dlouhém kontextu, ale ne spotřebu.',
      sources: [{ title: 'Make long-running agents faster with message threads', url: 'https://claude.com/resources/articles/message-threads' }]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Běžná relace spotřebuje na úlohu kolem 200k tokenů. Chceš ji předat agent team, teammates v plan mode. S jakým rozpočtem počítat podle dokumentace Claude Code?',
      options: [
        { t: 'Řádově 1,4M tokenů, kolem 7x', ok: true, why: 'Podle dokumentace tým spotřebuje zhruba 7x tokenů oproti běžné relaci, když jsou teammates v plan mode: každý má vlastní okno, vlastní projektový kontext a zprávy.' },
        { t: 'Stejných 200k: práce se jen rozdělí mezi členy', ok: false, why: 'Každý teammate je samostatná relace: sám načítá kontext, čte soubory a posílá zprávy. Tokeny se nedělí, ale sčítají.' },
        { t: 'Kolem 3M, tedy 15x', ok: false, why: '15x je multi-agent systém oproti běžnému chatu z článku o research systému, ne tým oproti jedné agentní relaci.' },
        { t: 'Kolem 400k: 2x jako přirážka za koordinaci', ok: false, why: 'Takové číslo ve zdrojích není. Zdroje uvádějí 3–10x pro multi-agent a ≈7x pro tým v plan mode.' }
      ]
    },
    { type: 'section', id: 'pitfalls', title: 'Úskalí a anti-patterns' },
    {
      type: 'concept',
      id: 'system-quality',
      title: 'Systém je důležitější než prompt',
      essence: 'Kvalitu výstupu určuje kódová základna, kontroly a pravidla v souborech, ne povedená formulace jednoho požadavku.',
      body: '<ul>'
        + '<li><b>Čistá kódová základna:</b> Claude následuje patterns, které v ní už jsou.</li>'
        + '<li><b>Skills pro sebekontrolu:</b> zakóduj, co pro tebe znamená „hotovo“, s kvantitativními kontrolami.</li>'
        + '<li><b>Přístup k dokumentaci</b> knihoven a frameworků.</li>'
        + '<li><b>Druhý agent na review s čerstvým kontextem:</b> není nakažený úvahami main agenta.</li>'
        + '</ul>'
        + '<p><b>Hlavní princip.</b> Výsledek nestačí — neopravuj jen tento případ, zakóduj pravidlo do systému. Upozornil jsi na totéž dvakrát — pravidlo putuje do SKILL.md nebo CLAUDE.md.</p>',
      status: 'principle',
      sources: [
        { title: 'Steering Claude Code: skills, hooks, rules, subagents', url: 'https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more' },
        { title: 'Claude Code docs: Skills', url: 'https://code.claude.com/docs/en/skills' }
      ]
    },
    {
      type: 'callout',
      tone: 'new',
      title: 'Protiváha: Frankenprompt',
      html: '<p>Pravidla se hromadí. „Frankenprompt“ je antipattern, kdy každý tým připíše do promptu svou větu. Recept z roku 2026 rozkládá pravidla na správná místa: tvrdá omezení (validace, approval) dovnitř nástrojů, limity do harnessu, pořadí kroků a doménové postupy do skills. <code>prompt-audit</code> najde pravidla psaná pro staré modely; systémový prompt Claude Code pro nové modely zkrátili o víc než 80 %.</p>'
    },
    {
      type: 'concept',
      id: 'antipatterns',
      title: 'Antipatterny roku 2026',
      essence: 'Obor si sestavil vlastní seznam úskalí: Thoughtworks Radar (Caution), Cognition, Willison. Skoro všechno sedí s tezemi atlasu a s kapitolou 16.',
      body: '<p>Thoughtworks Technology Radar (svazek 35, 11.2026) drží v kruhu Caution skupinu agentních blipů a eseje Cognition a Simona Willisona přidávají své. Společná nit: ověřování se přesouvá dál po řetězci. Člověk schvaluje, co neumí posoudit, přeposílá neověřený výstup, předává kolegům nepřečtený kód.</p>'
        + '<p>Závěry jsou stejné jako v atlasu: pravidla rozkládat na správná místa, ne hromadit v promptu; člověka stavět tam, kde opravdu posuzuje (<a href="#/ch/human/oversight-data">dohled v číslech</a>); zapisovatele držet jednoho. Kde se antipattern kryje se zastaralým přístupem, podrobnosti jsou v kapitole 16: <a href="#/ch/outdated/prompt-bloat">nafouknuté instrukce</a>, <a href="#/ch/outdated/swarms">swarms</a>, <a href="#/ch/outdated/approve-each">potvrzování každého kroku</a>.</p>',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Nové: antipatterny roku 2026 z Thoughtworks Radar (Caution, 11.2026), od Cognition a Willisona, s odkazy na kapitolu 16.',
      sources: [
        { title: 'Thoughtworks Technology Radar, vol. 35: Human-in-the-loop theater', url: 'https://www.thoughtworks.com/radar/techniques/human-in-the-loop-theater' },
        { title: 'Cognition: Multi-Agents: What’s Actually Working', url: 'https://cognition.com/blog/multi-agents-working' },
        { title: 'Simon Willison: Agentic Engineering Patterns — Anti-patterns', url: 'https://simonwillison.net/guides/agentic-engineering-patterns/anti-patterns' }
      ]
    },
    {
      type: 'table',
      title: 'Antipatterny roku 2026',
      head: ['Antipattern', 'Zdroj', 'Oč jde', 'V atlasu'],
      rows: [
        ['Agent instruction bloat', 'Radar 11.2026', 'instrukce pro agenty (AGENTS.md, skills, workflows) časem jen rostou', '<a href="#/ch/outdated/prompt-bloat">kapitola 16</a>'],
        ['Agent skill cognitive surrender', 'Radar 11.2026', 'cizí skills se instalují jako hotová závislost, bez čtení', '<a href="#/ch/human/surrender">tři rizika</a>'],
        ['Naive context compression', 'Radar 11.2026', 'agresivní komprese ztrácí informace a zhoršuje agentní smyčku', '—'],
        ['Human-in-the-loop theater', 'Radar 11.2026', 'člověk schvaluje akce a diffy, které reálně nedokáže posoudit', '<a href="#/ch/human/oversight-data">dohled</a>, <a href="#/ch/outdated/approve-each">kapitola 16</a>'],
        ['Blanket frontier model usage', 'Radar 11.2026', 'nejsilnější model na každý úkol, i když na rutinu stačí menší', '<a href="#/ch/human/cost-levers">páky na cenu</a>'],
        ['Meat proxy', 'Radar 11.2026', 'přeposlat kolegovi neověřený výstup LLM: ověřování přejde na příjemce', '<a href="#/ch/human/surrender">tři rizika</a>'],
        ['Parallel-writer swarms', 'Cognition 04.2026; Radar 04.2026 (coding agent swarms)', 'několik agentů paralelně zapisuje do stejného kódu', '<a href="#/ch/outdated/swarms">kapitola 16</a>'],
        ['Inflicting unreviewed code on collaborators', 'Willison', 'PR s kódem, který jsi sám nereviewoval', '<a href="#/ch/human/surrender">comprehension debt</a>']
      ]
    },
    {
      type: 'concept',
      id: 'team-pitfalls',
      title: 'Úskalí agent teams',
      essence: 'Teammate je samostatná relace s oprávněními leada, ale bez jeho historie. Odtud skoro všechna úskalí týmů.',
      body: '<p><b>Mechanismus.</b> Teammate startuje s režimem oprávnění leada a projektovým kontextem (CLAUDE.md, MCP, skills), ale historie konverzace leada se nepřenáší. Všechno potřebné patří do spawn promptu.</p>'
        + '<p><b>Co se změnilo od července:</b></p>'
        + '<ul>'
        + '<li>delegate mode se v dokumentaci nenašel: aby lead nepracoval sám, řekni mu slovy, ať počká na členy týmu;</li>'
        + '<li>se zapnutými týmy startuje subagent, kterému Claude dal jméno, jako teammate, takže tým může vzniknout i bez požádání (v <code>-p</code> a SDK se teammates nevytvářejí);</li>'
        + '<li>lead v <code>dontAsk</code> — teammate startuje v Manual; in-process teammate se řídí live allow/deny leada.</li>'
        + '</ul>',
      cc: '<code>permissions.denyInsteadOfPrompting</code> (2.1.319): volání, které by čekalo na povolení, se zamítne a turn pokračuje. Hodí se pro autonomní subagenty a teammates.',
      status: 'experimental',
      delta: 'changed',
      deltaNote: 'delegate mode v dokumentaci není; se zapnutými týmy startuje subagent se jménem jako teammate; upřesněna oprávnění teammates.',
      sources: [{ title: 'Claude Code docs: Agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }]
    },
    {
      type: 'table',
      title: 'Úskalí týmů a co s nimi',
      head: ['Úskalí', 'Co dělat'],
      rows: [
        ['Lead spuštěný s <code>--dangerously-skip-permissions</code>', 'Stejně poběží všichni teammates: režim oprávnění se při spawnu přebírá od leada, pro jednotlivé členy ho nastavit nejde'],
        ['Permission prompty členů vyskakují u leada', 'Předschválit časté operace před spawnem týmu'],
        ['Dva upravují jeden soubor — přepis', 'Dělit práci podle vlastnictví souborů: agent teams se do worktrees neizolují'],
        ['<code>/resume</code> a <code>/rewind</code> neobnoví in-process členy', 'Držet postup v task listu a souborech, ne v kontextu členů'],
        ['Stav úloh se opožďuje a blokuje závislé úlohy', 'Zaseknuté úlohy kontrolovat ručně'],
        ['Tým dlouho bez dohledu', 'Kontrolovat postup a přesměrovávat nefunkční přístupy: jinak roste zbytečně vynaložená práce']
      ]
    },
    {
      type: 'concept',
      id: 'cloud',
      title: 'Cloudové úlohy: vlastní VM, vlastní úskalí',
      essence: 'claude --cloud dá každé úloze čerstvou VM a větev. Cloudové relace o sobě navzájem nevědí, proto se práce dělí podle souborů.',
      body: '<ul>'
        + '<li><b>Izolace.</b> <code>claude --cloud "…"</code> — čerstvá VM a vlastní větev na úlohu. GitHub token zůstává v proxy mimo VM.</li>'
        + '<li><b>Co jede s úlohou.</b> <code>.claude</code> z repozitáře jede, <code>~/.claude</code> ne: osobní agenti, skills a nastavení se v cloudu neobjeví.</li>'
        + '<li><b>Paralelismus.</b> Cloudové relace o sobě navzájem nevědí, proto se paralelní úlohy dělí podle souborů.</li>'
        + '<li><b>Propojení s lokální prací.</b> Naplánovat lokálně, provést v cloudu, výsledek si stáhnout přes <code>claude --teleport</code>. <code>/autofix-pr</code> opravuje pády CI a připomínky z review.</li>'
        + '</ul>',
      whenNot: ['potřebuješ lokální DB, VPN nebo GPU'],
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'Nové: cloudové úlohy Claude Code — VM na úlohu, --teleport zpátky, paralelní úlohy se dělí podle souborů.',
      sources: [{ title: 'Claude Code in the cloud: a field guide', url: 'https://claude.dev/blog/claude-code-in-the-cloud/' }]
    }
  ]
});
