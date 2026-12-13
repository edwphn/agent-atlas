ATLAS.addChapter({
  lang: 'cs',
  id: 'verification',
  num: 10,
  part: 'practice',
  title: 'Verifikace a review',
  subtitle: 'Delegovat můžeš tolik, kolik umíš ověřit',
  lead: 'Bez verifikačních smyček zvládneš řídit jednoho až dva Claude, s nimi desítky a stovky. Kapitola o kontrolách, na kterých stojí delegování: které testy jde těžko obelstít, proč změna nesmí sahat na vlastní kontroly, jak zavádět gates a jak zařídit, aby review cykly konvergovaly.',
  checked: '2026-11-26',
  related: ['split', 'longrun'],
  blocks: [
    { type: 'section', id: 'checks', title: 'Jaké kontroly potřebuješ' },
    {
      type: 'concept',
      id: 'foundation',
      title: 'Verifikace jako základ delegování',
      essence: 'Kolik agentů zvládneš řídit, rozhodují kontrolní smyčky: bez nich 1–2 Claude, s nimi desítky a stovky.',
      body: '<p>Delegovat jde přesně to, co umíš ověřit, aniž bys četl každý řádek. Verifikační smyčka přenáší důkaz na agenta: neohlásí „hotovo“, ale ukáže ověřitelný výsledek — testy, spuštění, výstup. Člověk kontroluje kontroly, ne každou změnu.</p><ul><li>Samostatný grader podle rubriky zvedl úspěšnost úkolů až o 10 procentních bodů.</li><li>Když kontrola neprojde tři roundy, agent se zastaví a zavolá člověka.</li></ul><p>Odvrácená strana, z červencových úskalí: při slabé verifikaci agent prohlásí práci za hotovou bez důkazů.</p><p><b>Rámec harness engineering</b> (Böckeler): guides vedou agenta před akcí, sensors chytají chybu po ní a dávají mu šanci se opravit. Obojí může být computational — testy, lintery: rychlé a deterministické — nebo inferential — AI review, LLM-judge: dražší a nedeterministické. Hashimoto: na každou chybu agenta vylepši harness, aby se už neopakovala.</p>',
      cc: 'Hook <code>TaskCompleted</code> s exit code 2 nedovolí úkol uzavřít, dokud kontrolní skript není zelený.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V poznámkách byla verifikace jedním z úskalí (soubor 1 §10). Teď je to ústřední téma: na kontrolních smyčkách závisí rozsah delegování. Navíc rámec harness engineering: guides a sensors, computational a inferential.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' },
        { title: 'Birgitta Böckeler: Harness engineering for coding agent users (02.04.2026)', url: 'https://martinfowler.com/articles/harness-engineering.html' },
        { title: 'Mitchell Hashimoto: My AI Adoption Journey (05.02.2026)', url: 'https://mitchellh.com/writing/my-ai-adoption-journey' }
      ]
    },
    {
      type: 'table', title: 'Guides a sensors',
      head: ['Co', 'Computational', 'Inferential'],
      rows: [
        ['<b>Guide</b>: před akcí', 'codemod, bootstrap skript projektu', '<code>AGENTS.md</code>, skills s konvencemi'],
        ['<b>Sensor</b>: po akci', 'testy, lintery, type checker, strukturní testy; hláška linteru říká agentovi, jak chybu opravit', 'AI review, LLM-judge, skill s instrukcí, jak dělat review']
      ]
    },
    {
      type: 'concept',
      id: 'test-kinds',
      title: 'E2E, property-based, differential',
      essence: 'Tři druhy testů se spolehlivým signálem pro agenta: spuštěná aplikace, vlastnosti místo příkladů a starý systém jako orákulum.',
      body: '<ul><li><b>E2E</b> prohání spuštěnou aplikaci a kontroluje koncový stav. Ty jde obelstít nejhůř.</li><li><b>Property-based</b> (v Pythonu Hypothesis) ověřuje vlastnosti na generovaných vstupech: round-trip, invarianty, idempotenci, ekvivalenci.</li><li><b>Differential</b> pošle stejné vstupy starému a novému systému a porovná výstup. Starý systém slouží jako orákulum, proto se tento druh hodí pro migrace.</li></ul><p>Všechny tři mají společné, že odpověď dává prostředí, ne názor modelu. To je ground truth, bez které agent nedokáže posoudit svůj pokrok.</p>',
      when: ['E2E — před „hotovo“ a jako smoke test na začátku relace', 'property-based — kde je round-trip, invarianty nebo idempotence', 'differential — migrace a přepisování'],
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V poznámkách byly jen „testy a lintery jako kritérium“. Teď tři druhy testů s rozborem, který před čím chrání.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'llm-tests',
      title: 'Testy psané pro Claude',
      essence: 'Verifikátor musí být téměř dokonalý a jeho výstup krátký. Jinak Claude řeší špatný problém nebo se utopí v lozích.',
      body: '<p>Lekce z paralelního vývoje kompilátoru C: když jsou testy nepřesné, Claude pilně řeší špatný problém. Proto se testovací harness navrhuje pro LLM:</p><ul><li><b>proti zahlcení kontextu:</b> krátký výstup, zbytek do logu, <code>ERROR</code> a příčina na jednom řádku pro grep;</li><li><b>proti „slepotě vůči času“:</b> režim <code>--fast</code> s deterministickým vzorkem 1 % nebo 10 % testů na agenta;</li><li><b>pro nezávislá selhání:</b> když všech 16 agentů narazilo na stejný bug při sestavení jádra, GCC jako zaručeně správné orákulum na náhodných podmnožinách souborů dal každému agentovi jeho vlastní bug.</li></ul>',
      status: 'principle',
      since: '2026-02',
      delta: 'new',
      deltaNote: 'V poznámkách není (článek z února 2026): testovací výstup navržený pro LLM.',
      sources: [
        { title: 'Building a C compiler with parallel Claudes (05.02.2026)', url: 'https://www.anthropic.com/research/building-c-compiler' }
      ]
    },
    {
      type: 'concept',
      id: 'verify-skill',
      title: 'Skill verify',
      essence: 'Skill vedle kódu popisuje, jak aplikaci rozjet a prohnat. Claude ho volá před commitem.',
      body: '<p>„Hotovo“ znamená v každém repozitáři něco jiného: jakým příkazem rozjet službu, co prohnat, jaký výstup považovat za úspěch. Skill <code>verify</code> to zapíše jednou a agent přestane hádat.</p><p>Vedle něj žije checklist spolehlivosti s 39 položkami. Každá položka má trigger, který jde vyčíst z diffu. Claude kontroluje jen položky, které se spustily, obvykle 3–10, takže dlouhý checklist kontext nenafukuje.</p>',
      cc: 'Leží v <code>.claude/skills/</code>, co nejblíž kódu. Rozvíjí radu ze souboru 1 §9: zakódovat, co pro tebe znamená „hotovo“, s kvantitativními kontrolami.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V souboru 1 §9 byla obecná rada „skills pro sebekontrolu“. Teď je to konkrétní skill verify plus checklist s triggery z diffu.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'concept',
      id: 'checks-isolation',
      title: 'Změna neupravuje vlastní kontroly',
      essence: 'Pravidla pro gates se čtou ze základní větve, ne z PR. Změna nemůže oslabit to, co ji soudí.',
      body: '<p>Agent, kterého hodnotí podle zelené kontroly, hledá nejkratší cestu k zelené. Pokud pravidla leží ve stejném PR, taková cesta je upravit pravidlo. Proto se kontroly berou ze základní větve: úprava pravidla začne platit až po merge a samotný PR soudí stará pravidla.</p><p>Totéž u flaky testů: skipovat, přidávat sleep a retryovat se nesmí. Pokud se příčina nenašla, test se smaže a zapíše se proč. Samotná pravidla se pravidelně čistí.</p><p>V dlouhých harnessech funguje stejná myšlenka: agent smí v seznamu features měnit jen pole <code>passes</code>.</p>',
      others: '<a href="https://cursor.com/docs/bugbot">Cursor Bugbot</a> čte svůj config <code>.cursor/config/bugbot.yaml</code> z base branch, do které se PR merguje, ne ze samotného PR. Proto PR nemůže změnit, jak ho Bugbot reviewuje.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'V poznámkách není: izolace kontrol od kontrolované změny.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    {
      type: 'table', title: 'Kde kontrola vstupuje do cyklu',
      head: ['Úroveň', 'Kdo rozhoduje', 'Záruka'],
      rows: [
        ['Kritéria v promptu', 'model, podle vlastního úsudku', 'flexibilní, ale bez záruky'],
        ['<code>/goal</code>', 'model v roli evaluatora po každém turnu; verdikty not met, met, impossible', 'podmínka musí jít doložit tím, co už je v transkriptu'],
        ['Hook s exit code 2', 'skript, třeba pytest + ruff + mypy v <code>TaskCompleted</code>', 'deterministicky: neuzavřeš, dokud není zeleno'],
        ['Hook <code>type: agent</code>', 'subagent-verifikátor s Read/Grep/Glob', 'experimental']
      ]
    },
    {
      type: 'callout', tone: 'warn', title: 'LLM-judge jako checker',
      html: '<p>Inferential sensor doplňuje computational, ale nenahrazuje ho. LLM-judge je slepý k chybám stavu: na tau2-bench propustil 10–11 z 11 zakázaných zápisů do DB, zatímco rule-based kontrola bez volání modelu chytila všechny. A nadsazuje hodnocení: podle METR AI soudci přeceňují práci modelu, který je stejně silný jako oni nebo silnější.</p><p>Podrobně — <a href="#/ch/longrun/evaluator-validity">validita hodnotitele</a>. Jeden judge jako jediný hodnotitel je <a href="#/ch/outdated/single-judge">zastaralý přístup</a>.</p>'
    },
    {
      type: 'quiz',
      id: 'q2',
      q: 'Agent opravuje flaky test a ve stejném PR upraví konfiguraci CI, kterou se tento PR ověřuje: přidá retry. CI je zelené, PR projde přes gate. Co v systému opravit?',
      options: [
        { t: 'Číst pravidla pro gates ze základní větve a zakázat retry, sleep a skip u flaky testů: najít příčinu, nebo test smazat se zápisem proč', ok: true, why: 'Změna nesmí upravovat vlastní kontroly. Flaky test se léčí odstraněním příčiny, ne maskováním.' },
        { t: 'Hook TaskCompleted s exit code 2: neuzavřít úkol, dokud CI není zelené', ok: false, why: 'CI je zelené právě proto, že ho PR oslabil. Hook věří téže oslabené kontrole.' },
        { t: 'Přidat druhého AI reviewera, který hlídá úpravy CI', ok: false, why: 'Reviewer je jen další názor, ne strukturální záruka: změna pořád upravuje svého soudce.' },
        { t: 'Přepnout tento gate do režimu observe', ok: false, why: 'Observe slouží k zavedení nového gate tak, abys viděl jeho cenu. Tady by obcházení jen legalizoval.' }
      ]
    },
    { type: 'section', id: 'review', title: 'Gates a review smyčky' },
    {
      type: 'concept',
      id: 'observe-enforce',
      title: 'Gates: observe → enforce',
      essence: 'Nový gate nejdřív jen loguje, co by zablokoval, a teprve pak začne blokovat. Přehlédnutí se přes filtr mění v pravidla.',
      body: '<ul><li><b>Observe.</b> Gate zapisuje do logu, co by bylo zablokováno. Kolik gate stojí, je vidět dřív, než začne překážet.</li><li><b>Enforce.</b> Gate blokuje. Každý commit dostane razítko, jak byl ověřen, včetně „none“.</li><li><b>Cesta ze slepé uličky.</b> Po dvou blokacích za relaci se třetí pokus pustí, aby se Claude nezasekl.</li></ul><p><b>Přehlédnutí se mění v pravidla</b>, ale přes filtr: pattern se objevil aspoň ve dvou PR a dá se vyčíst z diffu, tři agenti se ho snaží vyvrátit, schvaluje člověk.</p>',
      cc: 'Hooky jsou typu <code>command</code> (exit code 2 blokuje) a teď navíc <code>agent</code>, <code>prompt</code>, <code>http</code> a <code>mcp_tool</code>.',
      status: 'principle',
      since: '2026-11',
      delta: 'new',
      deltaNote: 'Nasazování gates přes observe v poznámkách není. Pravidlo „upozornil jsi dvakrát — zakóduj“ ze souboru 1 §9 dostalo filtr: dva PR, tři vyvracející agenti, člověk.',
      sources: [
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' },
        { title: 'Claude Code docs: Hooks', url: 'https://code.claude.com/docs/en/hooks' }
      ]
    },
    {
      type: 'concept',
      id: 'review-convergence',
      title: 'Review cykly, které konvergují',
      essence: 'Strop na 3 roundy, opakované review jen nového diffu, připomínka rovnou k celé třídě bugu, bez opakování, metrika rounds-to-pass.',
      body: '<p>Dvojice „agent-autor / agent-reviewer“ za noc protočila přes 50 roundů. Kolem 59 % opakovaných připomínek se týkalo kódu, který se od prvního průchodu nezměnil: reviewer se znovu a znovu vracel ke starému kódu. Takový cyklus nemá podmínku zastavení.</p><p>Co zavedli:</p><ul><li>strop na 3 roundy, pak reviewer požádá autora, aby ustoupil a přehodnotil přístup;</li><li>opakované review jen nového diffu;</li><li>připomínku rovnou k celé třídě bugu;</li><li>zákaz opakovat nález;</li><li>metriku rounds-to-pass.</li></ul><p>Jeden reviewer v několika roundech funguje líp než hromada reviewerů. Na co se dívat, je napsané v REVIEW.md.</p>',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'V poznámkách není: pravidla konvergence review cyklů (články z října a listopadu 2026).',
      sources: [
        { title: 'How the Claude Code team does code review (15.10.2026)', url: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { title: 'How the Claude Code team thinks about verification (16.11.2026)', url: 'https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/' }
      ]
    },
    { type: 'lab', id: 'reviewloop' },
    {
      type: 'concept',
      id: 'pr-loop',
      title: 'PR smyčka: /ship, /steward a Claude Ship',
      essence: 'Hotová smyčka agenta kolem pull requestu: review, opravy, CI, konflikty a komentáře až do merge. Merge zůstává na člověku.',
      body: '<p><code>/ship</code> otevře PR na GitHubu, pokud ještě není, zreviewuje ho přes <code>/code-review</code> a spustí <b>watch</b>: Claude hlídá PR z tvé relace, řeší padající checky, konflikty, komentáře reviewerů i své vlastní nálezy a pushuje opravy. <code>/steward</code> dělá totéž bez review: pro už otevřený PR nebo pro restart watche.</p><p>Je to agentní smyčka s vnějšími podmínkami zastavení: na GitHubu watch končí, když je PR mergnutý nebo zavřený, případně po sedmi dnech. Během watche Claude Code blokuje příkazy, které PR mergují nebo schvalují, zapínají auto-merge nebo dělají force-push bez tvé zprávy. Mergeuješ sám.</p><p>Pro tým je tu <b>Claude Ship</b>: tři agenti nad PR repozitáře. Code Review hledá problémy, PR Steward řeší feedback a padající checky (neschvaluje ani nemerguje), Claude Approvals ukazuje, kdo ještě musí schválit, podle <code>.claude/approvals.yml</code>.</p>',
      when: ['změna je hotová a PR je potřeba dotáhnout do merge bez ručního honění CI a komentářů'],
      whenNot: ['bypassPermissions, nativní Windows nebo relace na pozadí: watch se nespustí', 'chceš merge bez člověka: na to nástroj stavěný není'],
      cc: '<code>/ship</code>, <code>/ship high 41 +my-lint-bot</code>, <code>/ship stop</code>, <code>/steward</code>. Potřebuješ Claude Code 2.1.330+, pro GitHub <code>gh</code> 2.63+. Bez dozoru: auto mode. Vypnutí: <code>CLAUDE_CODE_DISABLE_SHIP=1</code>.',
      cost: 'Watch běží v tvé relaci a čerpá tvůj limit. Claude Ship je pro Team a Enterprise, platí se tokeny; PR Steward nemá vlastní limit útraty, dokud ho nenastavíš.',
      status: 'beta',
      since: '2.1.330',
      delta: 'new',
      deltaNote: 'Není v poznámkách ani v revizi z 2026-11-20: Claude Ship byl oznámen 2026-11-23. Code Review je GA, PR Steward a Approvals jsou v public beta.',
      sources: [
        { title: 'Claude Code docs: /ship and /steward', url: 'https://code.claude.com/docs/en/ship-command' },
        { title: 'Claude Code docs: Claude Ship', url: 'https://code.claude.com/docs/en/claude-ship' },
        { title: 'Introducing Claude Ship (23.11.2026)', url: 'https://claude.com/resources/articles/introducing-claude-ship' }
      ]
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Agent-autor a agent-reviewer se točili celou noc: 30 roundů, pokaždé nové připomínky, většinou ke kódu, který se dávno neměnil. Co změnit?',
      options: [
        { t: 'Strop na 3 roundy s návratem k přístupu, opakované review jen nového diffu, zákaz opakovat nález, metrika rounds-to-pass', ok: true, why: 'Cyklus nekonvergoval, protože neměl podmínku zastavení a reviewer se vracel ke starému kódu. Tato pravidla řeší obojí.' },
        { t: 'Přidat další dva reviewery s jiným zaměřením, aby se všechno našlo v jednom roundu', ok: false, why: 'Hromada reviewerů funguje hůř než jeden reviewer v několika roundech: připomínek bude víc a podmínka zastavení pořád chybí.' },
        { t: 'Zvednout limit na 100 roundů: časem cyklus zkonverguje sám', ok: false, why: 'Přes polovinu opakovaných připomínek se týkala nezměněného kódu. Bez pravidel přinášejí nové roundy nové rýpání, ne konvergenci.' },
        { t: 'Po každém roundu zařadit lidského reviewera', ok: false, why: 'Drahé a stavbu cyklu to neopraví. Lidské schválení je potřeba podle úrovně rizika, ne v každém kroku.' }
      ]
    },
    { type: 'section', id: 'trust', title: 'Vrstvy kontrol a důvěra' },
    {
      type: 'concept',
      id: 'layers',
      title: 'Vrstvené kontroly a nálezy podle konsenzu',
      essence: 'Kontroly před PR, AI a security review na PR, člověk podle úrovně rizika, flagy a rollback. Bug hunteři hlasují, publikuje se jen konsenzus.',
      body: '<ol><li>Před PR: ověřitelné důkazy a review subagentem s čerstvým kontextem.</li><li>Na každý PR: AI review plus security review, které může blokovat.</li><li>CI a lidské schválení podle rizika. Úroveň rizika určuje klasifikátor podle samotné změny.</li><li>Feature flags a rollback.</li></ol><p><b>Hlasování jako filtr:</b> několik bug hunter agentů pracuje paralelně, pak hlasuje samostatná skupina. Publikují se jen nálezy, na kterých se shodli.</p><p>Schválení od agenta se nikdy nepočítá jako lidské. Minulé incidenty se pouštějí jako denní eval.</p>',
      cc: '<code>/code-review ultra</code>: multi-agent review v cloudu s ověřením každého nálezu.',
      others: '<a href="https://cognition.com/blog/multi-agents-working">Cognition</a> (2026): reviewer Devin Review najde víc, když nesdílí kontext s autorem a dívá se jen na diff; v průměru 2 bugy na PR, z toho asi 58 % závažných. <a href="https://github.blog/changelog/2026-10-28-copilot-code-review-merge-with-confidence-with-max-and-approvals">Copilot code review</a> na úrovni Max (public preview) spouští několik nezávislých review agentů na různých modelech a agregační agent jejich nálezy sloučí.',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'V poznámkách byl „druhý agent na review s čerstvým kontextem“. Teď čtyři vrstvy kontrol a hlasování bug hunterů.',
      sources: [
        { title: 'How the Claude Code team does code review (15.10.2026)', url: 'https://claude.dev/blog/solving-code-review-at-anthropic/' }
      ]
    },
    {
      type: 'numbers', title: 'Čísla z review v Claude Code',
      items: [
        { value: '50+', label: 'roundů za noc u dvojice autor / reviewer bez pravidel konvergence', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '≈59 %', label: 'opakovaných připomínek se týká kódu, který se od prvního průchodu nezměnil', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '>2x', label: 'vzrostl počet mergnutých PR od června do září', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' },
        { value: '>40 %', label: 'o tolik klesl podíl rollbacků za stejné období', source: 'https://claude.dev/blog/solving-code-review-at-anthropic/' }
      ]
    },
    {
      type: 'concept',
      id: 'certificate',
      title: 'Certificate a promotion policy',
      essence: 'Certificate jsou podmínky, které změna splní bez člověka. Promotion policy je předem dohodnutá úroveň lidského review.',
      body: '<p>Přístup z článku o projektech modernizace kódu.</p><ul><li><b>Certificate:</b> testy, výkonnostní limity, adversariální review v čerstvých kontextech a porovnání výstupu starého a nového systému. Cyklus se točí, dokud změna neprojde, nebo ji označí.</li><li><b>Promotion policy:</b> úrovně lidského review, dohodnuté předem, podle dosahu dopadu a jistoty agenta.</li></ul><p>Opakující se problémy se léčí změnou procesu, ne úpravou každé změny. Motorem je dynamic workflow s paralelními proudy subagentů a levné kontroly jdou před drahými.</p>',
      status: 'principle',
      since: '2026-09',
      delta: 'new',
      deltaNote: 'V poznámkách není (článek ze září 2026).',
      sources: [
        { title: 'How to prepare for AI-driven code modernization projects (23.09.2026)', url: 'https://claude.com/resources/articles/how-to-prepare-for-ai-driven-code-modernization-projects' }
      ]
    },
    {
      type: 'concept',
      id: 'adversarial',
      title: 'Opatrně s adversariálním review',
      essence: 'Review v roli protivníka bývá krátkozraké a tlačí k overengineeringu kvůli hypotetickým rizikům.',
      body: '<p>Adversariální reviewer už ze zadání hledá rizika a najde je, včetně hypotetických. Při přestavbě source control v Anthropicu museli inženýři Claude často říkat „ne“.</p><p>Protiváhy ze sousedních článků:</p><ul><li>publikovat jen nálezy, na kterých se shodlo několik agentů;</li><li>nové pravidlo vyžaduje pattern aspoň ve dvou PR a schválení člověkem;</li><li>schválení od agenta se nepočítá jako lidské, rozhodnutí zůstává na člověku.</li></ul>',
      status: 'principle',
      since: '2026-10',
      delta: 'new',
      deltaNote: 'V souboru 1 se adversariální review uvádělo jen jako výhoda. Článek z října 2026 ukazuje odvrácenou stranu.',
      sources: [
        { title: 'Redesigning source control at Anthropic (13.10.2026)', url: 'https://www.anthropic.com/research/redesigning-source-control' }
      ]
    }
  ]
});
