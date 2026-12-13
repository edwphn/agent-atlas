/* Lab: the "telephone game" — retelling along a chain vs passing a file reference. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;
  const V = A.viz;

  const T = {
    ru: {
      title: 'Испорченный телефон',
      blurb: 'Почему пересказ по цепочке агентов теряет детали, а передача через файл — нет.',
      desc: 'Один и тот же факт идёт через четыре агента двумя способами. Следи за деталями и полоской точности.',
      'fact.0': 'токен проверяется', 'fact.1': 'в middleware/auth.ts:42', 'fact.2': 'кроме /health и /metrics', 'fact.3': 'срок жизни 15 минут',
      'blur.1': 'в middleware auth', 'blur.2': 'кроме /health', distort: 'токен проверяется везде',
      'name.0': 'Исследователь', 'name.1': 'Агент 2', 'name.2': 'Агент 3', 'name.3': 'Агент 4',
      chain: 'Пересказ по цепочке', chainSub: 'каждый пересказывает следующему своими словами',
      file: 'Через файл', fileSub: 'исследователь пишет файл, дальше передаётся только ссылка',
      error: 'ошибка', ref: 'ссылка',
      's.1': 'Исследователь нашёл факт с четырьмя деталями.',
      's.2': 'Передача 1. В цепочке детали начинают размываться. Внизу передаётся только ссылка на файл.',
      's.3': 'Передача 2. Пересказ теряет исключения и срок жизни токена, путь к файлу уже размыт.',
      's.4': 'Передача 3. Последний в цепочке получил искажённый факт. Внизу он читает исходный файл.',
      done: 'Каждый пересказ — это сжатие с потерями. Файл передаёт факт без искажений, а посредники держат в окне только ссылку.',
    },
    en: {
      title: 'Telephone game',
      blurb: 'Why retelling along a chain of agents loses details, and passing a file doesn’t.',
      desc: 'The same fact travels through four agents in two ways. Watch the details and the accuracy bar.',
      'fact.0': 'token is checked', 'fact.1': 'in middleware/auth.ts:42', 'fact.2': 'except /health and /metrics', 'fact.3': '15-minute lifetime',
      'blur.1': 'in auth middleware', 'blur.2': 'except /health', distort: 'token checked everywhere',
      'name.0': 'Researcher', 'name.1': 'Agent 2', 'name.2': 'Agent 3', 'name.3': 'Agent 4',
      chain: 'Retelling down the chain', chainSub: 'each one retells it to the next in their own words',
      file: 'Through a file', fileSub: 'the researcher writes a file, only a reference is passed on',
      error: 'error', ref: 'reference',
      's.1': 'The researcher found a fact with four details.',
      's.2': 'Handoff 1. In the chain, details start to blur. Below, only a reference to the file is passed.',
      's.3': 'Handoff 2. The retelling loses the exceptions and the token lifetime; the file path is already blurred.',
      's.4': 'Handoff 3. The last agent in the chain got a distorted fact. Below, it reads the original file.',
      done: 'Every retelling is lossy compression. The file passes the fact on undistorted, and the agents in between keep only a reference in their windows.',
    },
    cs: {
      title: 'Tichá pošta',
      blurb: 'Proč převyprávění po řetězu agentů ztrácí detaily a předání přes soubor ne.',
      desc: 'Stejný fakt prochází čtyřmi agenty dvěma způsoby. Sleduj detaily a pruh přesnosti.',
      'fact.0': 'token se ověřuje', 'fact.1': 'v middleware/auth.ts:42', 'fact.2': 'kromě /health a /metrics', 'fact.3': 'platnost 15 minut',
      'blur.1': 'v auth middleware', 'blur.2': 'kromě /health', distort: 'token se ověřuje všude',
      'name.0': 'Výzkumník', 'name.1': 'Agent 2', 'name.2': 'Agent 3', 'name.3': 'Agent 4',
      chain: 'Převyprávění po řetězu', chainSub: 'každý to dalšímu převypráví vlastními slovy',
      file: 'Přes soubor', fileSub: 'výzkumník zapíše soubor, dál se předává jen odkaz',
      error: 'chyba', ref: 'odkaz',
      's.1': 'Výzkumník našel fakt se čtyřmi detaily.',
      's.2': 'Předání 1. V řetězu se detaily začínají rozmazávat. Dole se předává jen odkaz na soubor.',
      's.3': 'Předání 2. Převyprávění ztratí výjimky a platnost tokenu, cesta k souboru už je rozmazaná.',
      's.4': 'Předání 3. Poslední v řetězu dostal zkreslený fakt. Dole čte původní soubor.',
      done: 'Každé převyprávění je ztrátová komprese. Soubor předá fakt bez zkreslení a prostředníci drží v okně jen odkaz.',
    },
  };
  const t = A.makeT(T);

  // what each hop of the retelling chain keeps: 1 = intact, 0.5 = blurred, 0 = lost, 'x' = distorted
  const CHAIN = [
    [1, 1, 1, 1],
    [1, 0.5, 0.5, 1],
    [1, 0.5, 0, 0],
    ['x', 0, 0, 0],
  ];

  function mount(root) {
    let player = null;
    const lanes = {};
    function lane(id, title, sub, role) {
      const stations = [0, 1, 2, 3].map((i) => {
        const bubble = h('div', { class: 'tel-bubble' });
        const meter = h('div', { class: 'tel-meter' }, h('i'));
        const st = h('div', { class: 'tel-st' },
          h('div', { class: `tel-ag role-${i === 0 ? 'orch' : 'work'}` }, h('span', null, i === 0 ? 'R' : String(i + 1))),
          h('div', { class: 'tel-name' }, t(`name.${i}`)), bubble, meter);
        return { el: st, bubble, meter };
      });
      const arrows = [0, 1, 2].map(() => { const dot = h('i', { class: `role-${role}` }); return { el: h('div', { class: 'tel-arrow' }, dot), dot }; });
      const row = h('div', { class: 'tel-row' });
      stations.forEach((s, i) => { row.appendChild(s.el); if (i < 3) row.appendChild(arrows[i].el); });
      const file = id === 'file' ? h('div', { class: 'tel-file' }, '📄 findings.md') : null;
      const el = h('div', { class: 'tel-lane' }, h('div', { class: 'tel-lane-h' }, h('b', null, title), h('span', { class: 'muted' }, sub)), file, row);
      lanes[id] = { el, stations, arrows, file };
      return el;
    }
    const board = h('div', { class: 'lab-stage tel-board' },
      lane('chain', t('chain'), t('chainSub'), 'work'),
      lane('file', t('file'), t('fileSub'), 'state'));
    const playerHost = h('div');
    root.append(board, playerHost);

    function chips(bubble, states) {
      bubble.innerHTML = '';
      states.forEach((st, i) => {
        if (st === 0) return;
        if (st === 'x') { bubble.appendChild(h('span', { class: 'fact bad' }, t('distort'))); return; }
        bubble.appendChild(h('span', { class: `fact${st === 0.5 ? ' blur' : ''}` }, st === 0.5 && T.ru[`blur.${i}`] ? t(`blur.${i}`) : t(`fact.${i}`)));
      });
    }
    function meter(m, states) {
      const v = states.reduce((a, s) => a + (s === 'x' ? 0 : s), 0) / 4;
      const bad = states.includes('x');
      const i = m.firstChild;
      i.style.width = `${Math.round(v * 100)}%`;
      i.style.background = bad ? 'var(--c-bad)' : v > 0.7 ? 'var(--c-ok)' : 'var(--c-eval)';
      m.dataset.label = bad ? t('error') : `${Math.round(v * 100)}${A.lang === 'en' ? '' : '\u00a0'}%`;
    }
    async function fly(arrow) {
      arrow.el.classList.add('hot');
      await player.clock.tween(900, (e) => { arrow.dot.style.left = `${e * 100}%`; arrow.dot.style.opacity = e < 0.95 ? 1 : 0; });
      arrow.el.classList.remove('hot');
    }

    function reset() {
      Object.values(lanes).forEach((l) => {
        l.stations.forEach((s) => { s.bubble.innerHTML = ''; s.el.classList.remove('on'); s.meter.firstChild.style.width = '0'; s.meter.dataset.label = ''; });
        l.arrows.forEach((a) => { a.dot.style.opacity = 0; });
        if (l.file) l.file.classList.remove('on', 'read');
      });
    }

    async function run(r) {
      const C = lanes.chain, F = lanes.file;
      await r.step(t('s.1'));
      [C, F].forEach((l) => { l.stations[0].el.classList.add('on'); chips(l.stations[0].bubble, CHAIN[0]); meter(l.stations[0].meter, CHAIN[0]); });
      await r.wait(500);
      F.file.classList.add('on');
      await r.wait(500);
      for (let hop = 1; hop < 4; hop++) {
        await r.step(t(`s.${hop + 1}`));
        await r.all([fly(C.arrows[hop - 1]), fly(F.arrows[hop - 1])]);
        C.stations[hop].el.classList.add('on'); F.stations[hop].el.classList.add('on');
        chips(C.stations[hop].bubble, CHAIN[hop]); meter(C.stations[hop].meter, CHAIN[hop]);
        if (hop < 3) {
          F.stations[hop].bubble.innerHTML = '';
          F.stations[hop].bubble.appendChild(h('span', { class: 'fact ref' }, '→ findings.md'));
          F.stations[hop].meter.firstChild.style.width = '100%';
          F.stations[hop].meter.firstChild.style.background = 'var(--c-state)';
          F.stations[hop].meter.dataset.label = t('ref');
        } else {
          F.file.classList.add('read');
          await r.wait(400);
          chips(F.stations[hop].bubble, CHAIN[0]); meter(F.stations[hop].meter, CHAIN[0]);
        }
        await r.wait(500);
      }
    }

    player = V.player(playerHost, { steps: 4, reset, run, observe: board, done: t('done') });
    return { destroy: () => player.destroy() };
  }

  A.addLab({ id: 'telephone', T, icon: '☏', chapter: 'split', mount });
})();
