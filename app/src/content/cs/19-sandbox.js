ATLAS.addChapter({
  lang: 'cs',
  id: 'sandbox',
  num: 19,
  part: 'other',
  title: 'Sandbox',
  subtitle: 'Izolované prostředí, ve kterém agent spouští příkazy',
  lead: 'Sandbox je izolované prostředí pro AI agenta. Chrání hlavní systém: agent volně pracuje s projektem, ale přístup k ostatním souborům, klíčům a síti je omezený.',
  checked: '2026-12-12',
  related: ['security', 'longrun'],
  blocks: [
    {
      type: 'table',
      title: 'Přístupy k izolaci',
      head: ['Přístup', 'Co je uvnitř izolace', 'Nastavení'],
      rows: [
        ['Příkaz <code>/sandbox</code> v Claude Code', 'jen příkazy Bash, PowerShell, Monitor a vše, co spustí; Docker a localhost přes výjimky', 'minimální na macOS, nízké na Linuxu'],
        ['Anthropic sandbox-runtime', 'celý proces Claude Code: file tools, MCP, hooks; Docker a localhost přes výjimky', 'nízké, beta'],
        ['Kontejner', 'celé vývojové prostředí; tvoje DB a Docker zůstávají venku, je potřeba přesměrování', 'střední'],
        ['Virtuální stroj', 'celý OS s vlastním jádrem; tvůj počítač zůstává venku', 'vysoké'],
        ['Cloud Anthropic', 'jednorázová VM Anthropic na relaci; notebook není vidět', 'žádné, potřeba předplatné'],
        ['Vlastní VM v cloudu (Azure)', 'tvá VM, síť a přístupy nastavuješ sám; notebook není vidět, dev databáze blízko v cloudu', 'vysoké: platíš a spravuješ']
      ]
    },
    {
      type: 'concept',
      id: 'bash-only',
      title: 'Sandbox izoluje jen příkazy',
      essence: 'Izolované jsou příkazy, které agent spouští: Bash a vše, co z něj startuje. Čtení a úpravy souborů, MCP servery a hooks běží mimo sandbox.',
      body: '<p>Sandbox proto není úplná ochrana. Soubor zavřený pro příkaz může agent pořád otevřít nástrojem Read, pokud to pravidla dovolí. Aby byl izolovaný celý agent, spouští se v kontejneru, ve VM nebo v cloudu.</p>',
      status: 'stable',
      sources: [
        { title: 'Claude Code docs: Bash sandboxing overview', url: 'https://code.claude.com/docs/en/sandboxing' },
        { title: 'Claude Code docs: Sandbox environments', url: 'https://code.claude.com/docs/en/sandbox-environments' }
      ]
    },
    { type: 'lab', id: 'sandbox' },
    {
      type: 'versus',
      title: 'Sandbox, nebo kontejner',
      left: { title: 'Příkaz /sandbox', items: ['vlastní projekt, každý den', 'potřebuješ po ruce lokální databázi, Docker a IDE', 'chceš méně dotazů na oprávnění díky auto-allow'] },
      right: { title: 'Kontejner, VM nebo cloud', items: ['agent pracuje hodiny bez dohledu, s <code>--dangerously-skip-permissions</code>', 'cizí neprověřený kód', 'je potřeba zavřít i file tools, MCP a hooks', 'vlastní VM v cloudu, když potřebuješ vlastní sítě, Azure DevOps nebo dev databázi poblíž'] }
    },
    {
      type: 'quiz',
      id: 'q1',
      q: 'Sandbox je zapnutý. Claude čte ~/.ssh/id_ed25519 nástrojem Read, ne příkazem cat. Co rozhodne, jestli soubor dostane?',
      options: [
        { t: 'Pravidla oprávnění: Read běží mimo sandbox', ok: true, why: 'Sandbox pokrývá jen Bash, PowerShell a Monitor. Read se řídí pravidly oprávnění a režimem. Natrvalo ho zavře pravidlo deny Read(~/.ssh/**).' },
        { t: 'Sandbox: ~/.ssh je skrytý, soubor se nepřečte', ok: false, why: '~/.ssh je skrytý jen před příkazy v sandboxu. Read ho vidí, pokud ho pravidla oprávnění pustí.' },
        { t: 'Nic: s auto-allow projde čtení potichu', ok: false, why: 'Auto-allow schvaluje příkazy Bash v sandboxu. S Read nesouvisí.' },
        { t: 'Read je při zapnutém sandboxu vždy zablokovaný', ok: false, why: 'Sandbox Read vůbec neblokuje: běží uvnitř procesu Claude Code.' }
      ]
    }
  ]
});
