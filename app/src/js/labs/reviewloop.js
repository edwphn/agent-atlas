/* Lab: review loop that does / does not converge. The left loop runs on to 50+ rounds, its chart compresses. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;
  const V = A.viz;

  const T = {
    ru: {
      title: 'Ревью-цикл: сходится или нет',
      blurb: 'Почему агентное ревью без правил крутится всю ночь и какие правила его останавливают.',
      desc: 'Два ревью-цикла на одном и том же коде. Столбики — замечания за раунд; бледная часть справа — находки, которые не набрали консенсуса и не опубликованы. Число замечаний по раундам условное, «50+ раундов» — из источника.',
      noRules: 'Без правил', noRulesSub: 'каждый раунд — полный перечит всего кода',
      rules: 'С правилами сходимости', rulesSub: 'cap 3 · только дифф · голосование',
      round: 'раунд', cap: 'cap',
      'rule.0': 'Потолок в 3 раунда, потом ревьюер просит автора отступить и пересмотреть подход',
      'rule.1': 'Повторное ревью смотрит только новый дифф',
      'rule.2': 'Замечание сразу про весь класс бага, одну находку не повторять',
      'rule.3': 'Голосование как фильтр: публикуются только находки, на которых сошлись',
      'rule.4': 'Метрика rounds-to-pass: сколько раундов до прохода',
      's.1': 'Раунд 1. Слева ревьюер находит 7 замечаний. Справа три ревьюера нашли 9, но публикуются только 4 общих.',
      's.2': 'Раунд 2. Слева снова полный перечит: около 59 % повторных замечаний — про код, который не менялся с первого прохода. Справа смотрят только дифф: 1 находка.',
      's.3': 'Раунд 3. Справа консенсусных находок нет: ревью пройдено. Слева конца не видно.',
      's.4': 'Слева цикл крутится дальше: каждое исправление даёт ревьюеру новый повод.',
      's.5': 'Ночь проходит, а цикл всё идёт. Без правил остановить его может только человек.',
      'n.r1': '9 найдено → <b>4</b> опубликовано', 'n.r2': 'дифф: 3 → <b>1</b>', 'n.r3': '<b>0</b> — прошло за 3 раунда ✓',
      'n.left': { one: '{n} новое замечание', few: '{n} новых замечания', many: '{n} новых замечаний', other: '{n} новых замечания' },
      'n.night': 'так одна пара автор / ревьюер прокрутила <b>50+ раундов</b> за ночь',
      done: 'Сходимость — это не настроение ревьюера, а правила цикла: лимит раундов, только дифф, консенсус.',
    },
    en: {
      title: 'Review loop: does it converge?',
      blurb: 'Why agentic review without rules spins all night, and which rules stop it.',
      desc: 'Two review loops on the same code. Bars are comments per round; the pale part on the right shows findings that didn’t reach consensus and weren’t published. Per-round comment counts are illustrative; “50+ rounds” comes from the source.',
      noRules: 'No rules', noRulesSub: 'every round re-reads all the code',
      rules: 'With convergence rules', rulesSub: 'cap 3 · diff only · voting',
      round: 'round', cap: 'cap',
      'rule.0': 'A cap of 3 rounds, then the reviewer asks the author to step back and rethink the approach',
      'rule.1': 'A re-review looks only at the new diff',
      'rule.2': 'One comment covers the whole bug class; never repeat a finding',
      'rule.3': 'Voting as a filter: only findings the reviewers agree on get published',
      'rule.4': 'The rounds-to-pass metric: how many rounds until it passes',
      's.1': 'Round 1. On the left, the reviewer raises 7 comments. On the right, three reviewers found 9, but only the 4 they share are published.',
      's.2': 'Round 2. On the left, another full re-read: about 59% of repeat comments are about code that hasn’t changed since the first pass. On the right, only the diff is reviewed: 1 finding.',
      's.3': 'Round 3. On the right, no consensus findings: the review passes. On the left, no end in sight.',
      's.4': 'On the left, the loop keeps spinning: every fix gives the reviewer a new reason to comment.',
      's.5': 'The night goes by and the loop keeps going. Without rules, only a human can stop it.',
      'n.r1': '9 found → <b>4</b> published', 'n.r2': 'diff: 3 → <b>1</b>', 'n.r3': '<b>0</b>—passed in 3 rounds ✓',
      'n.left': { one: '{n} new comment', other: '{n} new comments' },
      'n.night': 'that is how one author/reviewer pair ran <b>50+ rounds</b> overnight',
      done: 'Convergence isn’t the reviewer’s mood—it’s the loop’s rules: a round limit, diff only, consensus.',
    },
    cs: {
      title: 'Smyčka review: konverguje, nebo ne?',
      blurb: 'Proč se agentní review bez pravidel točí celou noc a která pravidla ho zastaví.',
      desc: 'Dvě smyčky review nad stejným kódem. Sloupce jsou připomínky za round; bledá část vpravo jsou nálezy, které nezískaly konsenzus a nebyly publikovány. Počty připomínek po roundech jsou orientační, „50+ roundů“ pochází ze zdroje.',
      noRules: 'Bez pravidel', noRulesSub: 'každý round znovu čte celý kód',
      rules: 'S pravidly konvergence', rulesSub: 'cap 3 · jen diff · hlasování',
      round: 'round', cap: 'cap',
      'rule.0': 'Strop 3 roundy, pak reviewer požádá autora, ať ustoupí a přehodnotí přístup',
      'rule.1': 'Opakované review se dívá jen na nový diff',
      'rule.2': 'Připomínka rovnou k celé třídě bugu, stejný nález neopakovat',
      'rule.3': 'Hlasování jako filtr: publikují se jen nálezy, na kterých se revieweři shodli',
      'rule.4': 'Metrika rounds-to-pass: kolik roundů do schválení',
      's.1': 'Round 1. Vlevo reviewer najde 7 připomínek. Vpravo tři revieweři našli 9, ale publikují se jen 4 společné.',
      's.2': 'Round 2. Vlevo zase celé čtení nanovo: zhruba 59 % opakovaných připomínek se týká kódu, který se od prvního průchodu nezměnil. Vpravo se dívají jen na diff: 1 nález.',
      's.3': 'Round 3. Vpravo žádné nálezy s konsenzem: review prošlo. Vlevo konec v nedohlednu.',
      's.4': 'Vlevo se smyčka točí dál: každá oprava dá reviewerovi nový podnět.',
      's.5': 'Noc ubíhá a smyčka pořád běží. Bez pravidel ji může zastavit jen člověk.',
      'n.r1': '9 nalezeno → <b>4</b> publikováno', 'n.r2': 'diff: 3 → <b>1</b>', 'n.r3': '<b>0</b> — prošlo za 3 roundy ✓',
      'n.left': { one: '{n} nová připomínka', few: '{n} nové připomínky', many: '{n} nové připomínky', other: '{n} nových připomínek' },
      'n.night': 'takhle jeden pár autor / reviewer protočil <b>50+ roundů</b> za noc',
      done: 'Konvergence není nálada reviewera, ale pravidla smyčky: limit roundů, jen diff, konsenzus.',
    },
  };
  const t = A.makeT(T);

  // Left: illustrative counts per round (the article gives only "50+ rounds overnight").
  const NO_RULES = Array.from({ length: 52 }, (_, i) => [7, 5, 6, 4, 6, 5, 7, 4, 5, 6, 5, 6][i % 12] - (i > 20 && i % 3 === 0 ? 1 : 0));
  const RULES = [{ raw: 9, kept: 4 }, { raw: 3, kept: 1 }, { raw: 1, kept: 0 }];
  const MAXF = 9;

  function panel(title, sub, cls) {
    const counter = h('div', { class: 'rl-count' }, '0');
    const chart = h('div', { class: 'rl-chart' });
    const note = h('div', { class: 'rl-note' });
    const el = h('div', { class: `rl-panel ${cls}` },
      h('div', { class: 'rl-head' }, h('div', null, h('b', null, title), h('small', null, sub)), h('div', { class: 'rl-count-wrap' }, counter, h('small', null, t('round')))),
      chart, note);
    return { el, counter, chart, note };
  }

  function mount(root) {
    let player = null;
    const L = panel(t('noRules'), t('noRulesSub'), 'bad');
    const R = panel(t('rules'), t('rulesSub'), 'good');
    const board = h('div', { class: 'lab-stage rl-board' }, L.el, R.el);
    const rules = h('div', { class: 'rl-rules' }, [0, 1, 2, 3, 4].map((i) => h('div', null, h('span', null, '✓'), t(`rule.${i}`))));
    const playerHost = h('div');
    root.append(board, playerHost, rules);

    function bar(p, raw, kept, label, dur) {
      const col = h('div', { class: 'rl-col' },
        h('div', { class: 'rl-stack' }, h('i', { class: 'raw' }), h('i', { class: 'kept' })),
        label ? h('span', { class: label === 1 || label % 10 === 0 ? 'tick' : '' }, label) : null);
      p.chart.appendChild(col);
      if (p.chart.children.length > 13) p.chart.classList.add('dense');
      const [rawEl, keptEl] = col.firstChild.children;
      return player.clock.tween(dur || 600, (e) => {
        rawEl.style.height = `${(raw / MAXF) * 100 * e}%`;
        keptEl.style.height = `${(kept / MAXF) * 100 * e}%`;
      });
    }

    function reset() {
      [L, R].forEach((p) => { p.chart.innerHTML = ''; p.chart.classList.remove('dense'); p.counter.textContent = '0'; p.note.innerHTML = ''; p.el.classList.remove('done', 'loop'); });
      R.chart.appendChild(h('div', { class: 'rl-cap' }, h('span', null, t('cap'))));
    }

    async function run(r) {
      for (let i = 0; i < 3; i++) {
        await r.step(t(`s.${i + 1}`));
        L.counter.textContent = String(i + 1); R.counter.textContent = String(i + 1);
        await r.all([bar(L, NO_RULES[i], NO_RULES[i], i + 1), bar(R, RULES[i].raw, RULES[i].kept, i + 1)]);
        R.note.innerHTML = t(`n.r${i + 1}`);
        L.note.innerHTML = t.n('n.left', NO_RULES[i]);
        await r.wait(500);
      }
      R.el.classList.add('done');
      await r.step(t('s.4'));
      for (let i = 3; i < 12; i++) {
        L.counter.textContent = String(i + 1);
        L.note.innerHTML = t.n('n.left', NO_RULES[i]);
        await bar(L, NO_RULES[i], NO_RULES[i], i + 1);
        await r.wait(80);
      }
      await r.step(t('s.5'));
      for (let i = 12; i < NO_RULES.length; i++) {
        L.counter.textContent = i + 1 >= 50 ? '50+' : String(i + 1);
        L.note.innerHTML = t.n('n.left', NO_RULES[i]);
        await bar(L, NO_RULES[i], NO_RULES[i], (i + 1) % 10 === 0 ? i + 1 : null, 160);
      }
      L.el.classList.add('loop');
      L.note.innerHTML = `… ${t('n.night')}`;
    }

    player = V.player(playerHost, { steps: 5, reset, run, observe: board, done: t('done') });
    return { destroy: () => player.destroy() };
  }

  A.addLab({ id: 'reviewloop', T, icon: '↻', chapter: 'verification', mount });
})();
