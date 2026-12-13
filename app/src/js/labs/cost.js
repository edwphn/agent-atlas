/* Lab G: token cost calculator. Only multipliers from the sources (chapter 13); the base and the price are the user's own. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;

  const T = {
    ru: {
      title: 'Калькулятор цены',
      blurb: 'Сколько токенов съест твоя задача в режиме чата, одного агента, субагентов и agent team. Только множители из источников.',
      desc: 'Задай, сколько тратит одна сессия агента на твоей задаче, и сравни механики. Каждый множитель взят из источника, ссылка рядом. Своих цифр калькулятор не придумывает.',
      base: 'Одна сессия агента на твоей задаче', price: 'Твоя цена за 1M токенов, $', pricePh: 'необязательно',
      tokens: 'токенов', range: '{a}–{b}', perRun: 'за прогон',
      'row.chat': 'Обычный чат', 'row.chatNote': 'агент тратит около 4x токенов чата',
      'row.agent': 'Один агент', 'row.agentNote': 'база: твоя цифра',
      'row.multi': 'Мультиагент: субагенты, workflow', 'row.multiNote': '3–10x токенов против одного агента на той же задаче',
      'row.research': 'Research-система Anthropic', 'row.researchNote': '~15x чата, то есть около 3,75x агента: внутри диапазона выше',
      'row.team': 'Agent team, teammates в plan mode', 'row.teamNote': 'около 7x токенов обычной сессии',
      src: 'источник',
      teamSize: 'Teammates в команде', teamMin: 'Каждый teammate — отдельная сессия со своим контекстом: это не меньше {n} сессий вместе с лидом.',
      teamOk: 'В пределах ориентира 3–5.', teamLow: 'Меньше ориентира 3–5: возможно, хватит субагентов.', teamHigh: 'Больше ориентира 3–5: токены растут линейно, а координация — быстрее. Отдача убывает.',
      why: 'Зачем вообще платить больше', whyText: 'На BrowseComp потребление токенов само по себе объяснило 80 % дисперсии качества. Мультиагент выигрывает тем, что позволяет потратить на задачу достаточно токенов. Значит, нужна задача, чья ценность оправдывает расход.',
      examples: 'Реальные прогоны',
      'ex.solo': 'соло: 20 минут, ключевая фича сломана', 'ex.harness': 'полный харнесс: 6 часов, всё работает', 'ex.chaos': 'инференс за две недели chaos loop: 2 млрд запросов, ни одного отката',
      levers: 'Что снижает цену', levelsNote: 'без цифр: эффект надо мерить на своей задаче',
      'lv.0': 'Сильная модель лиду, дешёвые — воркерам. Для своей связки цифры перемерять.',
      'lv.1': 'Advisor (experimental): дешёвая модель ведёт работу, сильная подключается в точках решения. Haiku + Opus дешевле, чем всё на Sonnet.',
      'lv.2': 'Явные критерии выхода и лимит ходов.',
      'lv.3': 'Скрипты вместо рассуждений для детерминированных шагов.',
      'lv.4': 'Пилот на малом срезе перед большим прогоном.',
      'lv.5': 'Message threads ускоряют ответ на длинном контексте примерно на 35 %, но токенов тратят столько же: это рычаг скорости, а не цены.',
    },
    en: {
      title: 'Cost calculator',
      blurb: 'How many tokens your task will burn in chat, with a single agent, with subagents and with an agent team. Only multipliers from the sources.',
      desc: 'Set how much one agent session spends on your task and compare the mechanisms. Every multiplier comes from a source, linked next to it. The calculator doesn’t make up any numbers of its own.',
      base: 'One agent session on your task', price: 'Your price per 1M tokens, $', pricePh: 'optional',
      tokens: 'tokens', range: '{a}–{b}', perRun: 'per run',
      'row.chat': 'Plain chat', 'row.chatNote': 'an agent spends about 4x the tokens of a chat',
      'row.agent': 'Single agent', 'row.agentNote': 'base: your number',
      'row.multi': 'Multi-agent: subagents, workflow', 'row.multiNote': '3–10x the tokens of a single agent on the same task',
      'row.research': 'Anthropic’s research system', 'row.researchNote': '~15x a chat, i.e. about 3.75x an agent: inside the range above',
      'row.team': 'Agent team, teammates in plan mode', 'row.teamNote': 'about 7x the tokens of a regular session',
      src: 'source',
      teamSize: 'Teammates on the team', teamMin: 'Each teammate is a separate session with its own context: that’s at least {n} sessions, counting the lead.',
      teamOk: 'Within the suggested 3–5.', teamLow: 'Fewer than the suggested 3–5: subagents may be enough.', teamHigh: 'More than the suggested 3–5: tokens grow linearly, coordination grows faster. Diminishing returns.',
      why: 'Why pay more at all', whyText: 'On BrowseComp, token usage alone explained 80% of the variance in quality. Multi-agent wins because it lets you spend enough tokens on the task. So you need a task whose value justifies the spend.',
      examples: 'Real runs',
      'ex.solo': 'solo: 20 minutes, core feature broken', 'ex.harness': 'full harness: 6 hours, everything works', 'ex.chaos': 'inference for two weeks of chaos loop: 2 billion requests, not a single rollback',
      levers: 'What lowers the cost', levelsNote: 'no numbers: measure the effect on your own task',
      'lv.0': 'A strong model for the lead, cheap ones for the workers. Re-measure the numbers for your own combination.',
      'lv.1': 'Advisor (experimental): a cheap model drives the work, and a strong one steps in at decision points. Haiku + Opus is cheaper than running everything on Sonnet.',
      'lv.2': 'Explicit exit criteria and a turn limit.',
      'lv.3': 'Scripts instead of reasoning for deterministic steps.',
      'lv.4': 'A pilot on a small slice before the big run.',
      'lv.5': 'Message threads speed up responses on long context by about 35%, but use just as many tokens: it’s a speed lever, not a cost lever.',
    },
    cs: {
      title: 'Kalkulačka ceny',
      blurb: 'Kolik tokenů spolyká tvůj úkol v režimu chatu, jednoho agenta, subagentů a agent teamu. Jen multiplikátory ze zdrojů.',
      desc: 'Zadej, kolik spotřebuje jedna relace agenta na tvém úkolu, a porovnej mechanismy. Každý multiplikátor pochází ze zdroje, odkaz je hned vedle. Vlastní čísla si kalkulačka nevymýšlí.',
      base: 'Jedna relace agenta na tvém úkolu', price: 'Tvoje cena za 1M tokenů, $', pricePh: 'nepovinné',
      tokens: 'tokenů', range: '{a}–{b}', perRun: 'za běh',
      'row.chat': 'Běžný chat', 'row.chatNote': 'agent spotřebuje zhruba 4x víc tokenů než chat',
      'row.agent': 'Jeden agent', 'row.agentNote': 'základ: tvoje číslo',
      'row.multi': 'Multiagent: subagenti, workflow', 'row.multiNote': '3–10x víc tokenů než jeden agent na stejném úkolu',
      'row.research': 'Research systém Anthropic', 'row.researchNote': '~15x chatu, tedy zhruba 3,75x agenta: uvnitř rozsahu výše',
      'row.team': 'Agent team, teammates v plan mode', 'row.teamNote': 'zhruba 7x víc tokenů než běžná relace',
      src: 'zdroj',
      teamSize: 'Teammates v týmu', teamMin: 'Každý teammate je samostatná relace s vlastním kontextem: i s leadem je relací nejméně {n}.',
      teamOk: 'V rámci doporučených 3–5.', teamLow: 'Méně než doporučených 3–5: možná budou stačit subagenti.', teamHigh: 'Víc než doporučených 3–5: tokeny rostou lineárně, koordinace rychleji. Přínos klesá.',
      why: 'Proč vůbec platit víc', whyText: 'Na BrowseComp samotná spotřeba tokenů vysvětlila 80 % rozptylu kvality. Multiagent vyhrává tím, že umožní utratit na úkol dost tokenů. Je tedy potřeba úkol, jehož hodnota výdaje ospravedlní.',
      examples: 'Skutečné běhy',
      'ex.solo': 'sólo: 20 minut, klíčová funkce rozbitá', 'ex.harness': 'plný harness: 6 hodin, všechno funguje', 'ex.chaos': 'inference za dva týdny chaos loop: 2 mld. požadavků, ani jeden rollback',
      levers: 'Co snižuje cenu', levelsNote: 'bez čísel: efekt je potřeba změřit na vlastním úkolu',
      'lv.0': 'Silný model pro leada, levné pro workery. Pro vlastní kombinaci čísla přeměř.',
      'lv.1': 'Advisor (experimental): levný model vede práci, silný se připojí v bodech rozhodnutí. Haiku + Opus je levnější než všechno na Sonnetu.',
      'lv.2': 'Explicitní kritéria ukončení a limit turnů.',
      'lv.3': 'Skripty místo uvažování pro deterministické kroky.',
      'lv.4': 'Pilot na malém vzorku před velkým během.',
      'lv.5': 'Message threads zrychlí odpověď na dlouhém kontextu zhruba o 35 %, ale tokenů spotřebují stejně: je to páka rychlosti, ne ceny.',
    },
  };
  const t = A.makeT(T);

  const SRC = {
    research: 'https://www.anthropic.com/research/multi-agent-research-system',
    multi: 'https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them',
    teams: 'https://code.claude.com/docs/en/agent-teams',
    costs: 'https://code.claude.com/docs/en/costs',
    harness: 'https://www.anthropic.com/research/harness-design-long-running-apps',
    chaos: 'https://claude.dev/blog/chaos-loop-claude-docs-launch/',
  };
  // factor = multiple of one agent session; [lo, hi] for a range
  const ROWS = [
    { id: 'chat', f: [0.25, 0.25], role: 'state', src: SRC.research },
    { id: 'agent', f: [1, 1], role: 'orch' },
    { id: 'multi', f: [3, 10], role: 'work', src: SRC.multi },
    { id: 'research', f: [3.75, 3.75], role: 'work', src: SRC.research, sub: true },
    { id: 'team', f: [7, 7], role: 'eval', src: SRC.costs },
  ];
  const BASES = [50e3, 100e3, 200e3, 500e3, 1e6, 2e6];
  const MAX = 10;

  function fmtTok(n) {
    const nf = (x, d) => new Intl.NumberFormat(A.lang, { maximumFractionDigits: d }).format(x);
    if (n >= 1e6) return `${nf(n / 1e6, 1)}M`;
    return `${nf(n / 1e3, 0)}k`;
  }
  function fmtUsd(x) {
    return new Intl.NumberFormat(A.lang, { style: 'currency', currency: 'USD', maximumFractionDigits: x < 10 ? 2 : 0 }).format(x);
  }

  function mount(root) {
    let baseIdx = A.store.get('costBase', 2);
    if (!(baseIdx >= 0 && baseIdx < BASES.length)) baseIdx = 2;
    let price = A.store.get('costPrice', '');
    let team = 4;

    const baseSeg = h('div', { class: 'seg seg-sm' });
    BASES.forEach((b, i) => {
      const btn = h('button', { type: 'button', class: i === baseIdx ? 'on' : '', dataset: { i } }, fmtTok(b));
      btn.onclick = () => { baseIdx = i; A.store.set('costBase', i); baseSeg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.i === i)); draw(); };
      baseSeg.appendChild(btn);
    });
    const priceIn = h('input', { type: 'number', min: '0', step: '0.01', class: 'cost-price', placeholder: t('pricePh'), value: price });
    priceIn.addEventListener('input', () => { price = priceIn.value; A.store.set('costPrice', price); draw(); });

    const bars = h('div', { class: 'cost-bars' });
    const teamOut = h('div', { class: 'cost-team-note' });
    const teamVal = h('b', null, String(team));
    const teamIn = h('input', { type: 'range', min: '1', max: '10', value: String(team), class: 'cost-range', 'aria-label': t('teamSize') });
    teamIn.addEventListener('input', () => { team = +teamIn.value; teamVal.textContent = String(team); drawTeam(); });

    function draw() {
      const base = BASES[baseIdx];
      const p = parseFloat(price);
      bars.innerHTML = '';
      ROWS.forEach((r) => {
        const [lo, hi] = r.f;
        const tok = lo === hi ? fmtTok(base * lo) : t('range', { a: fmtTok(base * lo), b: fmtTok(base * hi) });
        const usd = p > 0 ? (lo === hi ? fmtUsd((base * lo / 1e6) * p) : t('range', { a: fmtUsd((base * lo / 1e6) * p), b: fmtUsd((base * hi / 1e6) * p) })) : null;
        const track = h('div', { class: 'cost-track' },
          h('i', { class: `cost-fill role-${r.role}${lo !== hi ? ' range' : ''}`, style: { left: `${lo === hi ? 0 : (lo / MAX) * 100}%`, width: `${Math.max(1.2, ((lo === hi ? hi : hi - lo) / MAX) * 100)}%` } }),
          lo !== hi ? h('i', { class: `cost-base role-${r.role}`, style: { width: `${(lo / MAX) * 100}%` } }) : null);
        bars.appendChild(h('div', { class: `cost-row${r.sub ? ' sub' : ''}${r.id === 'agent' ? ' is-base' : ''}` },
          h('div', { class: 'cost-name' }, h('b', null, t(`row.${r.id}`)), h('small', null, t(`row.${r.id}Note`))),
          track,
          h('div', { class: 'cost-val' }, h('b', null, `${lo === hi ? lo : `${lo}–${hi}`}×`), h('span', null, `${tok} ${t('tokens')}`), usd ? h('em', null, usd) : null,
            r.src ? h('a', { href: r.src, target: '_blank', rel: 'noopener', title: t('src') }, '↗') : null)));
      });
      bars.appendChild(h('div', { class: 'cost-row cost-scale-row' }, h('div'),
        h('div', { class: 'cost-scale' }, [0, 2, 4, 6, 8, 10].map((x) => h('span', { style: { left: `${x * 10}%` } }, `${x}×`))), h('div')));
    }
    function drawTeam() {
      teamOut.innerHTML = '';
      teamOut.append(h('div', null, t('teamMin', { n: team + 1 })),
        h('div', { class: team > 5 ? 'warn' : team < 3 ? 'muted' : 'ok' }, t(team > 5 ? 'teamHigh' : team < 3 ? 'teamLow' : 'teamOk')),
        h('a', { href: SRC.teams, target: '_blank', rel: 'noopener', class: 'muted' }, `${t('src')} ↗`));
    }

    const tile = (value, label, src) => h('div', { class: 'num-tile' }, h('span', { class: 'num-val' }, value),
      h('div', { class: 'num-label' }, h('span', null, label), h('a', { href: src, target: '_blank', rel: 'noopener', title: t('src') }, ' ↗')));

    root.append(
      h('div', { class: 'cost-inputs' },
        h('label', { class: 'pat-knob' }, h('span', null, t('base')), baseSeg),
        h('label', { class: 'pat-knob' }, h('span', null, t('price')), priceIn)),
      h('div', { class: 'lab-stage cost-stage' }, bars),
      h('div', { class: 'cost-team' }, h('label', { class: 'pat-knob' }, h('span', null, t('teamSize')), teamIn, teamVal), teamOut),
      h('div', { class: 'callout tip' }, h('h4', null, t('why')), h('div', { class: 'c-body' }, h('p', null, t('whyText'), ' ', h('a', { href: SRC.research, target: '_blank', rel: 'noopener' }, '↗')))),
      h('div', { class: 'block-title' }, t('examples')),
      h('div', { class: 'numbers' }, tile('$9', t('ex.solo'), SRC.harness), tile('$200', t('ex.harness'), SRC.harness), tile('~$125k', t('ex.chaos'), SRC.chaos)),
      h('div', { class: 'block-title' }, t('levers'), h('small', { class: 'muted', style: { marginLeft: '8px', fontWeight: 400 } }, t('levelsNote'))),
      h('ul', { class: 'cost-levers' }, [0, 1, 2, 3, 4, 5].map((i) => h('li', null, t(`lv.${i}`)))));
    draw(); drawTeam();
    return { destroy() {} };
  }

  A.addLab({ id: 'cost', T, icon: '¤', chapter: 'human', mount });
})();
