/* Lab: one agent or a team. Five architectures on three task types; every number is from Kim et al., arXiv 2512.08296 v3. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;
  const V = A.viz;

  const T = {
    ru: {
      title: 'Один агент или команда: что говорят данные',
      blurb: 'Пять архитектур на трёх типах задач по данным Kim et al.: где команда агентов помогает, где вредит и куда уходит ошибка одного исполнителя.',
      desc: 'Выбери задачу и архитектуру. Схема показывает, что происходит с ошибкой одного исполнителя. Числа — из статьи Kim et al.: 260 конфигураций, 6 бенчмарков, модели OpenAI, Google и Anthropic. Какой исполнитель ошибся и как идут сообщения на схеме — условно.',
      'k.task': 'Задача', 'k.arch': 'Архитектура',
      'task.finance': 'Разложимая', 'task.plan': 'Последовательная', 'task.swe': 'Кодинг',
      'tn.finance': 'Финансовый анализ: выручку, издержки и рынок можно разбирать независимо.',
      'tn.plan': 'Планирование крафта в Minecraft: каждый шаг зависит от предыдущего.',
      'tn.swe': 'Исправление GitHub issue. По 20 задач на конфигурацию, 95 % CI — около ±20 п.п.',
      'ad.single': 'один агент, один контекст',
      'ad.independent': 'параллельно, ответы склеиваются без проверки',
      'ad.decentralized': 'без лидера, агенты спорят напрямую',
      'ad.centralized': 'оркестратор раздаёт части и сверяет ответы',
      'ad.hybrid': 'оркестратор плюс общение исполнителей',
      'n.task': 'задача', 'n.res': 'ответ', 'n.agent': 'агент', 'n.orch': 'оркестратор', 'n.agg': 'склейка', 'n.aggSub': 'без проверки',
      'p.err': 'ошибка', 'p.redo': 'переделать', 'p.debate': 'спор',
      'b.step': 'шаг {n}',
      's.single.1': 'Один агент берёт задачу целиком: один контекст, передавать нечего.',
      's.single.2': 'Агент идёт шаг за шагом и видит всё, что сделал сам. Это база для сравнения: усиление ошибок 1,0.',
      's.independent.1': 'Задача делится на три части. Исполнители работают параллельно и друг друга не видят.',
      's.independent.2': 'Исполнитель 3 ошибся.',
      's.independent.3': 'Агрегатор просто склеивает ответы, без сверки и голосования. Ошибка уходит дальше.',
      's.independent.4': 'Ответ собран вместе с ошибкой. Independent усиливает ошибки сильнее всех: 17,2× против одного агента.',
      's.decentralized.1': 'Лидера нет. Агенты работают и обмениваются ответами напрямую, в несколько раундов спора.',
      's.decentralized.2': 'Агент 3 ошибся.',
      's.decentralized.3': 'Пиры оспаривают его ответ, и ошибку исправляют. Но каждый раунд спора стоит ходов и токенов.',
      's.decentralized.4': 'Агенты сходятся на общем ответе. Усиление ошибок — 7,8×.',
      's.centralized.1': 'Оркестратор делит задачу и раздаёт части исполнителям.',
      's.centralized.2': 'Исполнитель 3 ошибся.',
      's.centralized.3': 'Перед сборкой оркестратор сверяет ответы, ловит ошибку и возвращает часть на переделку.',
      's.centralized.4': 'Оркестратор собирает ответ. Усиление ошибок самое низкое среди команд: 4,4×.',
      's.hybrid.1': 'Оркестратор раздаёт части, а исполнители ещё и общаются между собой.',
      's.hybrid.2': 'Исполнитель 3 ошибся.',
      's.hybrid.3': 'Ошибку ловят сосед и оркестратор. Но протокол сложный: сбоев координации у Hybrid 12,4 % против 1,8 % у Centralized.',
      's.hybrid.4': 'Оркестратор собирает ответ. Усиление ошибок — 5,1×, а ходов больше всех: 44,3 против 7,2 у одного агента.',
      'done.finance': 'Разложимая задача: части независимы, и все команды лучше одного агента — от +57 % до +80,8 %. Лучше всех Centralized.',
      'done.plan': 'Последовательная задача: каждый шаг зависит от предыдущего. Все команды хуже одного агента, от −39,1 % до −70,0 %: координация съедает бюджет токенов.',
      'done.swe': 'Один агент уже решает 52,2 %, это выше порога ~45 %. Все команды немного хуже: от −2,1 % до −14,9 %.',
      'c.title': 'Все архитектуры на этой задаче, против single',
      'c.base': 'база', 'c.nodata': 'точной цифры нет',
      'c.rangeNote': '* Для Independent на Finance-Agent в тексте статьи нет отдельной цифры, только общий диапазон всех команд из подписи к рис. 2.',
      'g.title': 'Один агент на этой задаче', 'g.thr': 'порог ~45 %',
      'g.below': 'Ниже порога: команде есть что добавить.', 'g.above': 'Выше порога: добавочные агенты чаще вредят.',
      'r.delta': 'Качество против single', 'r.deltaBase': 'это база для сравнения', 'r.deltaRange': 'только диапазон, см. *',
      'r.deltaAbs': 'успех {v} против {b}',
      'r.amp': 'Усиление ошибок', 'r.ampSub': 'по трассам выполнения; по доле проваленных задач разница скромнее — 1,1–1,3×',
      'r.eff': 'Успех на 1000 токенов', 'r.effSub': 'у single — 67,7',
      'r.turns': 'Ходов на задачу', 'r.turnsSub': 'у single — 7,2; бюджет токенов у всех одинаковый',
      'r.arch': 'общее для архитектуры, не зависит от задачи',
      'rule.h': 'Правило по данным',
      'rule.1': '<b>Разложимая задача</b> и централизованная проверка — команда может помочь.',
      'rule.2': '<b>Последовательная задача</b> — один агент.',
      'rule.3': 'Порог из статьи: если один агент уже решает больше <b>~45 %</b>, добавочные агенты дают отрицательную отдачу.',
      'rule.4': 'В среднем по шести бенчмаркам команда дала <b>−0,3 %</b> против одного агента, при разбросе от −70,0 % до +80,8 %.',
      src: 'Kim et al., Towards a Science of Scaling Agent Systems, arXiv 2512.08296 v3, 2026-04-08',
    },
    en: {
      title: 'One agent or a team: what the data says',
      blurb: 'Five architectures on three task types, from Kim et al.: where a team of agents helps, where it hurts, and where one worker’s error ends up.',
      desc: 'Pick a task and an architecture. The diagram shows what happens to one worker’s error. The numbers come from Kim et al.: 260 configurations, 6 benchmarks, models from OpenAI, Google and Anthropic. Which worker fails and how the messages flow in the diagram are illustrative.',
      'k.task': 'Task', 'k.arch': 'Architecture',
      'task.finance': 'Decomposable', 'task.plan': 'Sequential', 'task.swe': 'Coding',
      'tn.finance': 'Financial analysis: revenue, costs and the market can be worked out independently.',
      'tn.plan': 'Crafting plans in Minecraft: every step depends on the one before.',
      'tn.swe': 'Fixing GitHub issues. 20 tasks per configuration, 95% CI of about ±20 pp.',
      'ad.single': 'one agent, one context',
      'ad.independent': 'in parallel, answers stitched together unchecked',
      'ad.decentralized': 'no lead, agents argue directly',
      'ad.centralized': 'the orchestrator hands out parts and cross-checks answers',
      'ad.hybrid': 'an orchestrator plus workers talking to each other',
      'n.task': 'task', 'n.res': 'answer', 'n.agent': 'agent', 'n.orch': 'orchestrator', 'n.agg': 'stitching', 'n.aggSub': 'no checks',
      'p.err': 'error', 'p.redo': 'redo', 'p.debate': 'debate',
      'b.step': 'step {n}',
      's.single.1': 'One agent takes the whole task: one context, nothing to hand off.',
      's.single.2': 'The agent goes step by step and sees everything it has done. This is the baseline: error amplification 1.0.',
      's.independent.1': 'The task is split into three parts. The workers run in parallel and can’t see each other.',
      's.independent.2': 'Worker 3 made an error.',
      's.independent.3': 'The aggregator just stitches the answers together, with no cross-check or vote. The error moves on.',
      's.independent.4': 'The answer is assembled, error included. Independent amplifies errors the most: 17.2× compared with one agent.',
      's.decentralized.1': 'There’s no lead. The agents work and exchange answers directly, over several debate rounds.',
      's.decentralized.2': 'Agent 3 made an error.',
      's.decentralized.3': 'The peers challenge its answer and the error gets fixed. But every debate round costs turns and tokens.',
      's.decentralized.4': 'The agents converge on a shared answer. Error amplification: 7.8×.',
      's.centralized.1': 'The orchestrator splits the task and hands the parts to workers.',
      's.centralized.2': 'Worker 3 made an error.',
      's.centralized.3': 'Before assembling, the orchestrator cross-checks the answers, catches the error and sends the part back for a redo.',
      's.centralized.4': 'The orchestrator assembles the answer. The lowest error amplification of any team: 4.4×.',
      's.hybrid.1': 'The orchestrator hands out parts, and the workers also talk to each other.',
      's.hybrid.2': 'Worker 3 made an error.',
      's.hybrid.3': 'A neighbor and the orchestrator catch it. But the protocol is complex: Hybrid has 12.4% coordination failures versus 1.8% for Centralized.',
      's.hybrid.4': 'The orchestrator assembles the answer. Error amplification: 5.1×, and the most turns of all: 44.3 versus 7.2 for one agent.',
      'done.finance': 'A decomposable task: the parts are independent, and every team beats one agent—from +57% to +80.8%. Centralized does best.',
      'done.plan': 'A sequential task: every step depends on the one before. Every team does worse than one agent, from −39.1% to −70.0%: coordination eats the token budget.',
      'done.swe': 'One agent already solves 52.2%, above the ~45% threshold. Every team does a little worse: from −2.1% to −14.9%.',
      'c.title': 'All architectures on this task, versus single',
      'c.base': 'baseline', 'c.nodata': 'no exact figure',
      'c.rangeNote': '* The paper’s text gives no separate figure for Independent on Finance-Agent, only the overall range of all teams from the Figure 2 caption.',
      'g.title': 'One agent on this task', 'g.thr': '~45% threshold',
      'g.below': 'Below the threshold: a team has something to add.', 'g.above': 'Above the threshold: extra agents more often hurt.',
      'r.delta': 'Quality versus single', 'r.deltaBase': 'this is the baseline', 'r.deltaRange': 'range only, see *',
      'r.deltaAbs': 'success {v} versus {b}',
      'r.amp': 'Error amplification', 'r.ampSub': 'from execution traces; by share of failed tasks the gap is smaller—1.1–1.3×',
      'r.eff': 'Success per 1000 tokens', 'r.effSub': 'single: 67.7',
      'r.turns': 'Turns per task', 'r.turnsSub': 'single: 7.2; everyone gets the same token budget',
      'r.arch': 'per architecture, the same for every task',
      'rule.h': 'The rule from the data',
      'rule.1': '<b>A decomposable task</b> plus centralized checking—a team can help.',
      'rule.2': '<b>A sequential task</b>—one agent.',
      'rule.3': 'The paper’s threshold: once one agent already solves more than <b>~45%</b>, extra agents bring negative returns.',
      'rule.4': 'Averaged over the six benchmarks, a team gave <b>−0.3%</b> versus one agent, with a spread from −70.0% to +80.8%.',
      src: 'Kim et al., Towards a Science of Scaling Agent Systems, arXiv 2512.08296 v3, 2026-04-08',
    },
    cs: {
      title: 'Jeden agent, nebo tým: co říkají data',
      blurb: 'Pět architektur na třech typech úkolů podle Kim et al.: kde tým agentů pomáhá, kde škodí a kam se dostane chyba jednoho workera.',
      desc: 'Vyber úkol a architekturu. Schéma ukazuje, co se stane s chybou jednoho workera. Čísla pocházejí z článku Kim et al.: 260 konfigurací, 6 benchmarků, modely OpenAI, Google a Anthropic. Který worker se splete a jak jdou zprávy, je ve schématu orientační.',
      'k.task': 'Úkol', 'k.arch': 'Architektura',
      'task.finance': 'Rozložitelný', 'task.plan': 'Sekvenční', 'task.swe': 'Kódování',
      'tn.finance': 'Finanční analýza: tržby, náklady a trh se dají rozebrat nezávisle.',
      'tn.plan': 'Plánování craftingu v Minecraftu: každý krok závisí na předchozím.',
      'tn.swe': 'Oprava GitHub issue. 20 úloh na konfiguraci, 95% CI zhruba ±20 p. b.',
      'ad.single': 'jeden agent, jeden kontext',
      'ad.independent': 'paralelně, odpovědi se slepí bez kontroly',
      'ad.decentralized': 'bez leadera, agenti se přou přímo',
      'ad.centralized': 'orchestrator rozdá části a porovná odpovědi',
      'ad.hybrid': 'orchestrator plus komunikace mezi workery',
      'n.task': 'úkol', 'n.res': 'odpověď', 'n.agent': 'agent', 'n.orch': 'orchestrator', 'n.agg': 'slepení', 'n.aggSub': 'bez kontroly',
      'p.err': 'chyba', 'p.redo': 'přepracovat', 'p.debate': 'spor',
      'b.step': 'krok {n}',
      's.single.1': 'Jeden agent vezme celý úkol: jeden kontext, není co předávat.',
      's.single.2': 'Agent jde krok za krokem a vidí všechno, co sám udělal. To je základ pro srovnání: zesílení chyb 1,0.',
      's.independent.1': 'Úkol se rozdělí na tři části. Workeři pracují paralelně a navzájem se nevidí.',
      's.independent.2': 'Worker 3 udělal chybu.',
      's.independent.3': 'Agregátor odpovědi jen slepí, bez porovnání a hlasování. Chyba jde dál.',
      's.independent.4': 'Odpověď je složená i s chybou. Independent zesiluje chyby nejvíc: 17,2× oproti jednomu agentovi.',
      's.decentralized.1': 'Leader tu není. Agenti pracují a vyměňují si odpovědi přímo, v několika kolech sporu.',
      's.decentralized.2': 'Agent 3 udělal chybu.',
      's.decentralized.3': 'Ostatní jeho odpověď zpochybní a chyba se opraví. Každé kolo sporu ale stojí turny a tokeny.',
      's.decentralized.4': 'Agenti se shodnou na společné odpovědi. Zesílení chyb: 7,8×.',
      's.centralized.1': 'Orchestrator rozdělí úkol a rozdá části workerům.',
      's.centralized.2': 'Worker 3 udělal chybu.',
      's.centralized.3': 'Před složením orchestrator odpovědi porovná, chybu zachytí a vrátí část k přepracování.',
      's.centralized.4': 'Orchestrator složí odpověď. Nejnižší zesílení chyb ze všech týmů: 4,4×.',
      's.hybrid.1': 'Orchestrator rozdá části a workeři spolu navíc komunikují.',
      's.hybrid.2': 'Worker 3 udělal chybu.',
      's.hybrid.3': 'Chybu zachytí soused a orchestrator. Protokol je ale složitý: selhání koordinace má Hybrid 12,4 % oproti 1,8 % u Centralized.',
      's.hybrid.4': 'Orchestrator složí odpověď. Zesílení chyb 5,1× a nejvíc turnů ze všech: 44,3 oproti 7,2 u jednoho agenta.',
      'done.finance': 'Rozložitelný úkol: části jsou nezávislé a všechny týmy jsou lepší než jeden agent — od +57 % do +80,8 %. Nejlépe Centralized.',
      'done.plan': 'Sekvenční úkol: každý krok závisí na předchozím. Všechny týmy jsou horší než jeden agent, od −39,1 % do −70,0 %: koordinace sní rozpočet tokenů.',
      'done.swe': 'Jeden agent už řeší 52,2 %, což je nad prahem ~45 %. Všechny týmy jsou o něco horší: od −2,1 % do −14,9 %.',
      'c.title': 'Všechny architektury na tomto úkolu, oproti single',
      'c.base': 'základ', 'c.nodata': 'přesné číslo chybí',
      'c.rangeNote': '* Pro Independent na Finance-Agent text článku samostatné číslo neuvádí, jen celkový rozsah všech týmů z popisku obr. 2.',
      'g.title': 'Jeden agent na tomto úkolu', 'g.thr': 'práh ~45 %',
      'g.below': 'Pod prahem: tým má co přidat.', 'g.above': 'Nad prahem: další agenti spíš škodí.',
      'r.delta': 'Kvalita oproti single', 'r.deltaBase': 'tohle je základ pro srovnání', 'r.deltaRange': 'jen rozsah, viz *',
      'r.deltaAbs': 'úspěšnost {v} oproti {b}',
      'r.amp': 'Zesílení chyb', 'r.ampSub': 'podle trasování běhu; podle podílu nevyřešených úloh je rozdíl menší — 1,1–1,3×',
      'r.eff': 'Úspěch na 1000 tokenů', 'r.effSub': 'single: 67,7',
      'r.turns': 'Turnů na úlohu', 'r.turnsSub': 'single: 7,2; rozpočet tokenů mají všichni stejný',
      'r.arch': 'platí pro architekturu, na úkolu nezávisí',
      'rule.h': 'Pravidlo podle dat',
      'rule.1': '<b>Rozložitelný úkol</b> a centralizovaná kontrola — tým může pomoct.',
      'rule.2': '<b>Sekvenční úkol</b> — jeden agent.',
      'rule.3': 'Práh z článku: když jeden agent už řeší víc než <b>~45 %</b>, další agenti přinášejí záporný výnos.',
      'rule.4': 'V průměru přes šest benchmarků dal tým <b>−0,3 %</b> oproti jednomu agentovi, s rozptylem od −70,0 % do +80,8 %.',
      src: 'Kim et al., Towards a Science of Scaling Agent Systems, arXiv 2512.08296 v3, 2026-04-08',
    },
  };
  const t = A.makeT(T);

  const SRC = 'https://arxiv.org/abs/2512.08296';
  const TASKS = ['finance', 'plan', 'swe'];
  const BENCH = { finance: 'Finance-Agent', plan: 'PlanCraft', swe: 'SWE-bench Verified' };
  const ARCHS = ['single', 'independent', 'decentralized', 'centralized', 'hybrid'];
  const NAME = { single: 'Single', independent: 'Independent', decentralized: 'Decentralized', centralized: 'Centralized', hybrid: 'Hybrid' };
  // Table 5: architecture-level constants, applied to every benchmark. amp = A_e^trace.
  const ARCH = {
    single: { amp: 1.0, eff: 67.7, turns: 7.2 },
    independent: { amp: 17.2, eff: 42.4, turns: 11.4 },
    decentralized: { amp: 7.8, eff: 23.9, turns: 26.1 },
    centralized: { amp: 4.4, eff: 21.5, turns: 27.7 },
    hybrid: { amp: 5.1, eff: 13.6, turns: 44.3 },
  };
  // §4.2: mean success (%) and change vs SAS (%). Finance/Independent: only the Figure 2 caption range of all MAS.
  const DATA = {
    finance: { sas: 34.9, d: { independent: { range: [57, 80.8] }, decentralized: { v: 74.5, abs: 60.9 }, centralized: { v: 80.8, abs: 63.1 }, hybrid: { v: 73.1, abs: 60.4 } } },
    plan: { sas: 56.8, d: { independent: { v: -70.0, abs: 17.0 }, decentralized: { v: -41.5, abs: 33.2 }, centralized: { v: -50.3, abs: 28.2 }, hybrid: { v: -39.1, abs: 34.6 } } },
    swe: { sas: 52.2, d: { independent: { v: -14.9, abs: 44.4 }, decentralized: { v: -5.4, abs: 49.4 }, centralized: { v: -3.1, abs: 50.6 }, hybrid: { v: -2.1, abs: 51.1 } } },
  };
  const THR = 45;
  const LO = -80, HI = 90; // chart scale, %

  const nf = (x, d) => new Intl.NumberFormat(A.lang, { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
  const PS = () => (A.lang === 'en' ? '%' : ' %');
  const pct = (x, d) => `${x < 0 ? '−' : ''}${nf(Math.abs(x), d == null ? 1 : d)}${PS()}`;
  const spct = (x, d) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${nf(Math.abs(x), d == null ? 1 : d)}${PS()}`;
  const mult = (x) => `${nf(x, 1)}×`;
  const rangeTxt = (r) => `${spct(r[0], 0).replace(/\s?%$/, '')}…${spct(r[1])}`;

  /** 16px topology glyph for the architecture buttons, same role colours as the diagram. */
  function archIcon(id) {
    const svg = s('svg', { viewBox: '0 0 18 18', width: 16, height: 16, class: 'sc-ico', 'aria-hidden': 'true' });
    const N = (x, y, role, r) => s('circle', { cx: x, cy: y, r: r || 2.4, class: `role-${role}` });
    const L = (x1, y1, x2, y2, dash) => s('line', { x1, y1, x2, y2, class: dash ? 'dash' : '' });
    const k = {
      single: () => [N(9, 9, 'orch', 4.2)],
      independent: () => [L(5, 3, 13, 9), L(5, 9, 13, 9), L(5, 15, 13, 9), N(5, 3, 'work'), N(5, 9, 'work'), N(5, 15, 'work'), s('rect', { x: 12, y: 6, width: 4, height: 6, rx: 1, class: 'role-code' })],
      decentralized: () => [L(4, 4, 4, 14, true), L(4, 4, 14, 9, true), L(4, 14, 14, 9, true), N(4, 4, 'work'), N(4, 14, 'work'), N(14, 9, 'work')],
      centralized: () => [L(9, 4, 3, 14), L(9, 4, 9, 14), L(9, 4, 15, 14), N(9, 4, 'orch', 3), N(3, 14, 'work'), N(9, 14, 'work'), N(15, 14, 'work')],
      hybrid: () => [L(9, 4, 3, 14), L(9, 4, 9, 14), L(9, 4, 15, 14), L(3, 14, 15, 14, true), N(9, 4, 'orch', 3), N(3, 14, 'work'), N(9, 14, 'work'), N(15, 14, 'work')],
    };
    k[id]().forEach((x) => svg.appendChild(x));
    return svg;
  }

  /* ---------- diagram per architecture ---------- */
  const W = 600;
  function spec(arch) {
    const nodes = [
      { id: 'task', shape: 'doc', x: 56, y: 120, w: 36, h: 46, role: 'state', label: t('n.task') },
      { id: 'res', shape: 'doc', x: 548, y: 120, w: 36, h: 46, role: 'state', label: t('n.res') },
    ];
    const edges = [];
    const workers = (pts) => pts.forEach(([x, y], i) => nodes.push({ id: `w${i + 1}`, x, y, r: 19, role: 'work', glyph: String(i + 1) }));
    const W3 = ['w1', 'w2', 'w3'];
    if (arch === 'single') {
      nodes.push({ id: 'ag', x: 300, y: 120, r: 30, role: 'orch', glyph: 'A', label: t('n.agent') });
      edges.push({ from: 'task', to: 'ag' }, { from: 'ag', to: 'res' });
    } else if (arch === 'independent') {
      workers([[230, 45], [230, 120], [230, 195]]);
      nodes.push({ id: 'agg', shape: 'rect', x: 400, y: 120, w: 70, h: 34, role: 'code', glyph: '∪', glyphSize: 16, label: t('n.agg'), sub: t('n.aggSub') });
      W3.forEach((w) => edges.push({ from: 'task', to: w }, { from: w, to: 'agg' }));
      edges.push({ from: 'agg', to: 'res' });
    } else if (arch === 'decentralized') {
      workers([[220, 50], [220, 190], [330, 120]]);
      W3.forEach((w) => edges.push({ from: 'task', to: w }, { from: w, to: 'res' }));
      edges.push({ from: 'w1', to: 'w2', dashed: true }, { from: 'w1', to: 'w3', dashed: true }, { from: 'w2', to: 'w3', dashed: true });
    } else {
      nodes.push({ id: 'or', x: 300, y: 44, r: 24, role: 'orch' });
      workers([[190, 196], [300, 196], [410, 196]]);
      edges.push({ from: 'task', to: 'or' }, { from: 'or', to: 'res' });
      W3.forEach((w) => edges.push({ from: 'or', to: w }));
      if (arch === 'hybrid') edges.push({ from: 'w1', to: 'w2', dashed: true }, { from: 'w2', to: 'w3', dashed: true });
    }
    return { nodes, edges };
  }

  /* ---------- scenarios ---------- */
  const SPLIT = 650, BACK = 650;
  async function finish(r, g, ok, from) {
    await g.send(from, 'res', { role: ok ? 'orch' : 'bad', label: ok ? null : t('p.err'), dur: 750 });
    g.role('res', ok ? 'ok' : 'bad');
    g.badge('res', ok ? '✓' : '✕', ok ? 'ok' : 'bad');
    g.state('res', 'active');
  }
  const RUN = {
    async single(r, g) {
      await r.step(t('s.single.1'));
      await g.send('task', 'ag', { role: 'state', dur: 700 });
      g.state('ag', 'busy');
      await r.wait(300);
      await r.step(t('s.single.2'));
      for (let i = 1; i <= 3; i++) { g.badge('ag', t('b.step', { n: i }), 'orch'); await g.ping('ag', 'orch'); }
      g.badge('ag', null); g.state('ag', 'done');
      await finish(r, g, true, 'ag');
    },
    async independent(r, g) {
      await r.step(t('s.independent.1'));
      await r.all(['w1', 'w2', 'w3'].map((w) => g.send('task', w, { role: 'state', dur: SPLIT })));
      ['w1', 'w2', 'w3'].forEach((w) => g.state(w, 'busy'));
      await r.wait(500);
      await r.step(t('s.independent.2'));
      g.state('w1', 'done'); g.state('w2', 'done');
      g.state('w3', 'fail'); g.badge('w3', '!', 'bad');
      await g.ping('w3', 'bad');
      await r.step(t('s.independent.3'));
      await r.all([g.send('w1', 'agg', { role: 'work', dur: BACK }), g.send('w2', 'agg', { role: 'work', dur: BACK }), g.send('w3', 'agg', { role: 'bad', dur: BACK })]);
      g.state('agg', 'active');
      await r.wait(300);
      await r.step(t('s.independent.4'));
      await finish(r, g, false, 'agg');
    },
    async decentralized(r, g) {
      await r.step(t('s.decentralized.1'));
      await r.all(['w1', 'w2', 'w3'].map((w) => g.send('task', w, { role: 'state', dur: SPLIT })));
      ['w1', 'w2', 'w3'].forEach((w) => g.state(w, 'busy'));
      await r.wait(500);
      await r.step(t('s.decentralized.2'));
      g.state('w1', 'done'); g.state('w2', 'done');
      g.state('w3', 'fail'); g.badge('w3', '!', 'bad');
      await g.ping('w3', 'bad');
      await r.step(t('s.decentralized.3'));
      await g.send('w3', 'w1', { role: 'bad', dur: 600 });
      await r.all([g.send('w1', 'w3', { role: 'work', label: t('p.debate'), dur: 600 }), g.send('w2', 'w3', { role: 'work', dur: 600 })]);
      g.badge('w3', null); g.state('w3', 'busy');
      await r.all([g.send('w1', 'w2', { role: 'work', dur: 500 }), g.send('w2', 'w1', { role: 'work', dur: 500 })]);
      g.state('w3', 'done');
      await r.step(t('s.decentralized.4'));
      await r.all(['w1', 'w2', 'w3'].map((w) => g.send(w, 'res', { role: 'work', dur: 750 })));
      g.role('res', 'ok'); g.badge('res', '✓', 'ok'); g.state('res', 'active');
    },
    async centralized(r, g, hybrid) {
      const k = hybrid ? 'hybrid' : 'centralized';
      await r.step(t(`s.${k}.1`));
      await g.send('task', 'or', { role: 'state', dur: 600 });
      g.state('or', 'busy');
      await r.all(['w1', 'w2', 'w3'].map((w) => g.send('or', w, { role: 'orch', dur: SPLIT })));
      g.state('or', null);
      ['w1', 'w2', 'w3'].forEach((w) => g.state(w, 'busy'));
      if (hybrid) await r.all([g.send('w1', 'w2', { role: 'work', dur: 450 }), g.send('w3', 'w2', { role: 'work', dur: 450 })]);
      else await r.wait(500);
      await r.step(t(`s.${k}.2`));
      g.state('w1', 'done'); g.state('w2', 'done');
      g.state('w3', 'fail'); g.badge('w3', '!', 'bad');
      await g.ping('w3', 'bad');
      await r.step(t(`s.${k}.3`));
      if (hybrid) {
        await g.send('w2', 'w3', { role: 'work', label: t('p.debate'), dur: 550 });
      }
      await r.all([g.send('w1', 'or', { role: 'work', dur: BACK }), g.send('w2', 'or', { role: 'work', dur: BACK }), g.send('w3', 'or', { role: 'bad', label: t('p.err'), dur: BACK })]);
      g.state('or', 'active');
      await g.ping('or', 'bad');
      await g.send('or', 'w3', { role: 'orch', label: t('p.redo'), dur: 600 });
      g.badge('w3', null); g.state('w3', 'busy');
      await r.wait(450);
      g.state('w3', 'done');
      await g.send('w3', 'or', { role: 'work', dur: BACK });
      await r.step(t(`s.${k}.4`));
      g.state('or', 'busy');
      await r.wait(250);
      g.state('or', 'done');
      await finish(r, g, true, 'or');
    },
    async hybrid(r, g) { await RUN.centralized(r, g, true); },
  };

  function mount(root, opts) {
    opts = opts || {};
    const sub = String(opts.sub || '').split('-');
    let task = TASKS.includes(sub[0]) ? sub[0] : 'finance';
    let arch = ARCHS.includes(sub[1]) ? sub[1] : 'centralized';
    let player = null, g = null;

    const segTask = h('div', { class: 'seg seg-sm' });
    const segArch = h('div', { class: 'seg seg-sm' });
    TASKS.forEach((id) => {
      const b = h('button', { type: 'button', dataset: { id } }, t(`task.${id}`), h('small', { class: 'sc-bench' }, BENCH[id]));
      b.onclick = () => { task = id; sync(true); };
      segTask.appendChild(b);
    });
    ARCHS.forEach((id) => {
      const b = h('button', { type: 'button', dataset: { id }, title: t(`ad.${id}`) }, archIcon(id), NAME[id]);
      b.onclick = () => { arch = id; sync(true); };
      segArch.appendChild(b);
    });

    const taskNote = h('div', { class: 'sc-tnote' });
    const archNote = h('div', { class: 'sc-anote' });
    const svg = V.svg(W, 250);
    const legendBox = h('div');
    const chart = h('div', { class: 'sc-chart' });
    const gauge = h('div', { class: 'sc-gauge' });
    const rangeNote = h('div', { class: 'sc-fn' });

    const tile = (key) => {
      const val = h('span', { class: 'num-val' }, '—');
      const sub2 = h('div', { class: 'num-note' });
      const el = h('div', { class: `num-tile sc-tile sc-${key}` }, val, h('div', { class: 'num-label' }, h('span', null, t(`r.${key}`))), sub2);
      return { el, val, sub: sub2 };
    };
    const tiles = { delta: tile('delta'), amp: tile('amp'), eff: tile('eff'), turns: tile('turns') };
    const tileRow = h('div', { class: 'numbers sc-tiles' }, Object.values(tiles).map((x) => x.el));

    const playerHost = h('div');
    const stage = h('div', { class: 'lab-stage sc-stage' }, archNote, svg);
    root.append(
      h('div', { class: 'sc' },
        h('div', { class: 'pat-knobs sc-knobs' },
          h('label', { class: 'pat-knob' }, h('span', null, t('k.task')), segTask),
          h('label', { class: 'pat-knob' }, h('span', null, t('k.arch')), segArch)),
        taskNote,
        h('div', { class: 'sc-grid' },
          h('div', { class: 'sc-left' }, stage, legendBox),
          h('div', { class: 'sc-right' }, h('div', { class: 'block-title' }, t('c.title')), chart, gauge)),
        playerHost,
        tileRow,
        rangeNote,
        h('div', { class: 'callout tip sc-rule' }, h('h4', null, t('rule.h')),
          h('div', { class: 'c-body' },
            h('ul', null, [1, 2, 3, 4].map((i) => h('li', { html: t(`rule.${i}`) }))),
            h('a', { class: 'sc-src', href: SRC, target: '_blank', rel: 'noopener' }, `${t('src')} ↗`)))));

    function drawChart() {
      const d = DATA[task];
      chart.innerHTML = '';
      const zero = (-LO / (HI - LO)) * 100;
      const at = (v) => ((v - LO) / (HI - LO)) * 100;
      ARCHS.forEach((a) => {
        const c = d.d[a];
        const track = h('div', { class: 'sc-track' }, h('i', { class: 'sc-zero', style: { left: `${zero}%` } }));
        let val;
        if (a === 'single') {
          track.appendChild(h('b', { class: 'sc-dot', style: { left: `${zero}%` } }));
          val = h('span', { class: 'sc-val base' }, `${t('c.base')} ${pct(d.sas)}`);
        } else if (c.range) {
          track.appendChild(h('b', { class: 'sc-bar up range', style: { left: `${at(c.range[0])}%`, width: `${at(c.range[1]) - at(c.range[0])}%` } }));
          val = h('span', { class: 'sc-val' }, h('b', null, `${rangeTxt(c.range)}*`), h('small', null, t('c.nodata')));
        } else {
          const v = c.v;
          track.appendChild(h('b', { class: `sc-bar ${v >= 0 ? 'up' : 'down'}`, style: { left: `${v >= 0 ? zero : at(v)}%`, width: `${Math.abs(at(v) - zero)}%` } }));
          val = h('span', { class: 'sc-val' }, h('b', { class: v >= 0 ? 'up' : 'down' }, spct(v)), h('small', null, pct(c.abs)));
        }
        const row = h('button', { type: 'button', class: `sc-row${a === arch ? ' on' : ''}`, title: t(`ad.${a}`) }, h('span', { class: 'sc-name' }, NAME[a]), track, val);
        row.onclick = () => { arch = a; sync(true); };
        chart.appendChild(row);
      });
      rangeNote.textContent = task === 'finance' ? t('c.rangeNote') : '';

      const above = d.sas > THR;
      gauge.innerHTML = '';
      gauge.append(
        h('div', { class: 'sc-g-head' }, h('span', null, t('g.title'), ' · ', BENCH[task]), h('b', null, pct(d.sas))),
        h('div', { class: 'sc-g-track' },
          h('i', { class: `sc-g-fill${above ? ' above' : ''}`, style: { width: `${d.sas}%` } }),
          h('span', { class: 'sc-g-thr', style: { left: `${THR}%` } }, h('em', null, t('g.thr')))),
        h('div', { class: `sc-g-note ${above ? 'down' : 'up'}` }, t(above ? 'g.above' : 'g.below')));
    }

    function tileFinal() {
      const c = DATA[task].d[arch], a = ARCH[arch];
      return {
        delta: arch === 'single' ? { v: 0, txt: () => pct(DATA[task].sas), sub: t('r.deltaBase'), cls: '' }
          : c.range ? { v: c.range[1], txt: () => `${rangeTxt(c.range)}*`, sub: t('r.deltaRange'), cls: 'up' }
            : { v: c.v, txt: (x) => spct(x), sub: t('r.deltaAbs', { v: pct(c.abs), b: pct(DATA[task].sas) }), cls: c.v >= 0 ? 'up' : 'down' },
        amp: { v: a.amp, txt: (x) => mult(x), sub: t('r.ampSub') },
        eff: { v: a.eff, txt: (x) => nf(x, 1), sub: `${t('r.effSub')} · ${t('r.arch')}` },
        turns: { v: a.turns, txt: (x) => nf(x, 1), sub: t('r.turnsSub') },
      };
    }
    function drawTiles(p) {
      const f = tileFinal();
      Object.keys(tiles).forEach((k) => {
        const x = tiles[k], y = f[k];
        x.el.classList.toggle('dim', p < 1);
        x.el.classList.remove('up', 'down');
        if (y.cls && p >= 1) x.el.classList.add(y.cls);
        x.val.textContent = p >= 1 || k === 'delta' && (arch === 'single' || DATA[task].d[arch].range) ? y.txt(y.v) : y.txt(y.v * p);
        x.sub.textContent = y.sub;
      });
    }

    function scenario() {
      const a = arch;
      return {
        steps: a === 'single' ? 2 : 4,
        done: t(`done.${task}`),
        reset() {
          svg.innerHTML = '';
          const sp = spec(a);
          V.fitY(svg, sp, W, { pad: 22 });
          g = new V.Graph(svg, player ? player.clock : null, sp);
          if (g.nodes.get('or')) g.gNodes.appendChild(s('text', { class: 'sc-olbl', x: 332, y: 48 }, t('n.orch')));
          drawTiles(0);
        },
        async run(r) {
          g.clock = player.clock;
          await RUN[a](r, g);
          await r.tween(900, (e) => drawTiles(e));
          drawTiles(1);
        },
      };
    }

    function sync(restart) {
      segTask.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.id === task));
      segArch.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.id === arch));
      taskNote.innerHTML = '';
      taskNote.append(h('b', null, BENCH[task]), ' — ', t(`tn.${task}`));
      archNote.innerHTML = '';
      archNote.append(h('b', null, NAME[arch]), ' · ', t(`ad.${arch}`));
      legendBox.innerHTML = '';
      const sp = spec(arch);
      legendBox.appendChild(V.legend(V.specRoles(sp).concat('bad'), { lines: sp.edges.some((e) => e.dashed) }));
      drawChart();
      if (opts.setSub) opts.setSub(`${task}-${arch}`);
      if (restart) player.setScenario(scenario());
    }

    player = V.player(playerHost, Object.assign(scenario(), { observe: stage }));
    sync(false);
    return { destroy: () => player.destroy() };
  }

  A.addLab({ id: 'scaling', T, icon: '⚖', chapter: 'split', mount });
})();
