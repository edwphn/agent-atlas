/* Lab: what a long context costs. One request split into tokens vs money, and a session sawtooth per auto-compact window.
   Prices: platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-07). The session model is illustrative. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h } = A;

  const T = {
    ru: {
      title: 'Цена длинного контекста',
      blurb: 'Один запрос в токенах и в деньгах, и сессия на 400 запросов при окне автокомпакта 200K, 400K, 600K и 1M.',
      desc: 'Сверху — один запрос: из каких токенов он состоит и за что из них платишь. Снизу — сессия: контекст растёт пилой до порога сжатия, счётчик считает цену для каждого окна. Цены — список API; модель сессии упрощённая.',
      one: 'Один запрос', model: 'Модель', cache: 'Кэш', ctx: 'Контекст',
      warm: 'тёплый', cold5: 'промах, 5 мин', cold1: 'промах, 1 ч',
      tokens: 'токены', money: 'деньги',
      kRead: 'чтение из кэша', kWrite: 'запись в кэш', kOut: 'ответ',
      perReq: 'за запрос', at1m: 'тот же запрос на 1M',
      noteWarm: 'Чтение из кэша — {t}% токенов запроса, но {u}% его цены. Размер контекста влияет именно на эту долю.',
      noteCold: 'Кэш остыл: весь контекст записывается заново по цене записи ({k}). Цена растёт прямо пропорционально контексту.',
      k5: '5-минутный кэш, 1,25× ввода', k1: 'часовой кэш, 2× ввода',
      haiku: 'Промпт длиннее 100K: у Haiku 5.5 все ставки этого запроса в 5 раз выше.',
      session: 'Сессия целиком', bill: 'Оплата', sub: 'подписка, кэш 1 ч', api: 'API, кэш 5 мин',
      win: 'Окно', pauses: 'Долгих пауз', play: '▶ Прогнать', pause: 'пауза', req: 'запрос {n}',
      tier: '100K: выше — тариф ×5',
      hWin: 'окно', hAvg: 'средний контекст', hN: 'сжатий', hCmp: 'на сжатия', hMiss: 'на промахи', hTot: 'итого', hRel: 'к 400K',
      verdict: 'Здесь 600K обходится в {a} к 400K, 1M — в {b}, 200K — в {c}: частые сжатия съедают выигрыш короткого контекста.',
      verdictShort: 'Здесь 600K обходится в {a} к 400K, 1M — в {b}, 200K — в {c}: короткий контекст дешевле, но каждое сжатие теряет детали.',
      assume: 'Допущения: каждый запрос добавляет 6K ввода и 1,5K ответа, база (system prompt, tools, CLAUDE.md) 25K, сводка после сжатия 20K, сжатие выдаёт 20K вывода. На подписке это не доллары, а расход лимитов.',
    },
    en: {
      title: 'What a long context costs',
      blurb: 'One request in tokens and in money, and a 400-request session with an auto-compact window of 200K, 400K, 600K and 1M.',
      desc: 'Top: one request, which tokens it is made of and which of them you pay for. Bottom: a session, where context grows as a sawtooth up to the compaction threshold and a meter counts the cost for each window. Prices are API list prices; the session model is simplified.',
      one: 'One request', model: 'Model', cache: 'Cache', ctx: 'Context',
      warm: 'warm', cold5: 'miss, 5 min', cold1: 'miss, 1 h',
      tokens: 'tokens', money: 'money',
      kRead: 'cache read', kWrite: 'cache write', kOut: 'output',
      perReq: 'per request', at1m: 'same request at 1M',
      noteWarm: 'Cache reads are {t}% of the request’s tokens but {u}% of its price. Context size drives exactly that share.',
      noteCold: 'The cache went cold: the whole context is written again at the write price ({k}). The price grows in direct proportion to the context.',
      k5: '5-minute cache, 1.25× input', k1: '1-hour cache, 2× input',
      haiku: 'The prompt is over 100K: on Haiku 5.5 every rate of this request is 5 times higher.',
      session: 'The whole session', bill: 'Billing', sub: 'subscription, 1 h cache', api: 'API, 5 min cache',
      win: 'Window', pauses: 'Long breaks', play: '▶ Run', pause: 'break', req: 'request {n}',
      tier: '100K: above it, ×5 rates',
      hWin: 'window', hAvg: 'average context', hN: 'compactions', hCmp: 'on compaction', hMiss: 'on misses', hTot: 'total', hRel: 'vs 400K',
      verdict: 'Here 600K costs {a} vs 400K, 1M costs {b}, and 200K costs {c}: frequent compactions eat the savings of a short context.',
      verdictShort: 'Here 600K costs {a} vs 400K, 1M costs {b}, and 200K costs {c}: the short context is cheaper, but every compaction loses details.',
      assume: 'Assumptions: each request adds 6K of input and 1.5K of output, the base (system prompt, tools, CLAUDE.md) is 25K, the summary after compaction is 20K, and compaction outputs 20K. On a subscription this is not dollars but usage limits.',
    },
    cs: {
      title: 'Cena dlouhého kontextu',
      blurb: 'Jeden požadavek v tokenech a v penězích a relace na 400 požadavků s oknem auto-compactu 200K, 400K, 600K a 1M.',
      desc: 'Nahoře je jeden požadavek: z jakých tokenů se skládá a za které z nich platíš. Dole je relace: kontext roste jako pila až k prahu komprimace a počitadlo počítá cenu pro každé okno. Ceny jsou ceníkové ceny API; model relace je zjednodušený.',
      one: 'Jeden požadavek', model: 'Model', cache: 'Cache', ctx: 'Kontext',
      warm: 'teplá', cold5: 'miss, 5 min', cold1: 'miss, 1 h',
      tokens: 'tokeny', money: 'peníze',
      kRead: 'čtení z cache', kWrite: 'zápis do cache', kOut: 'odpověď',
      perReq: 'za požadavek', at1m: 'stejný požadavek na 1M',
      noteWarm: 'Čtení z cache tvoří {t} % tokenů požadavku, ale {u} % jeho ceny. Velikost kontextu ovlivňuje právě tento podíl.',
      noteCold: 'Cache vychladla: celý kontext se zapisuje znovu za cenu zápisu ({k}). Cena roste přímo úměrně kontextu.',
      k5: '5minutová cache, 1,25× vstupu', k1: 'hodinová cache, 2× vstupu',
      haiku: 'Prompt je delší než 100K: u Haiku 5.5 jsou všechny sazby tohoto požadavku 5krát vyšší.',
      session: 'Celá relace', bill: 'Platba', sub: 'předplatné, cache 1 h', api: 'API, cache 5 min',
      win: 'Okno', pauses: 'Dlouhých pauz', play: '▶ Spustit', pause: 'pauza', req: 'požadavek {n}',
      tier: '100K: nad ním sazby ×5',
      hWin: 'okno', hAvg: 'průměrný kontext', hN: 'komprimací', hCmp: 'na komprimace', hMiss: 'na missy', hTot: 'celkem', hRel: 'vůči 400K',
      verdict: 'Tady 600K vyjde na {a} vůči 400K, 1M na {b} a 200K na {c}: časté komprimace sežerou úsporu krátkého kontextu.',
      verdictShort: 'Tady 600K vyjde na {a} vůči 400K, 1M na {b} a 200K na {c}: krátký kontext je levnější, ale každá komprimace ztrácí detaily.',
      assume: 'Předpoklady: každý požadavek přidá 6K vstupu a 1,5K odpovědi, základ (system prompt, tools, CLAUDE.md) má 25K, shrnutí po komprimaci 20K a komprimace vygeneruje 20K výstupu. U předplatného to nejsou dolary, ale čerpání limitů.',
    },
  };
  const t = A.makeT(T);

  // $ per 1M tokens: input, 5m write, 1h write, cache read, output
  const P = {
    opus: { n: 'Opus 5.5', t: [{ w5: 5, w1: 8, r: 0.2, o: 20 }] },
    sonnet: { n: 'Sonnet 5.5', t: [{ w5: 2.5, w1: 4, r: 0.1, o: 10 }] },
    haiku: { n: 'Haiku 5.5', t: [{ w5: 0.125, w1: 0.2, r: 0.01, o: 0.5 }, { w5: 0.625, w1: 1, r: 0.05, o: 2.5 }], cut: 100000 },
  };
  const rate = (m, len) => (P[m].cut && len > P[m].cut ? P[m].t[1] : P[m].t[0]);
  const NEW = 6000, OUT = 1500, BASE = 25000, SUM = 20000, PCT = 0.92, N = 400, WINS = [200000, 400000, 600000, 1000000];
  const kfmt = (v) => (v >= 1e6 ? '1M' : `${Math.round(v / 1000)}K`);
  const usd = (x) => new Intl.NumberFormat(A.lang, { style: 'currency', currency: 'USD', maximumFractionDigits: x < 0.1 ? 3 : x >= 100 ? 0 : 2, minimumFractionDigits: x < 0.1 ? 3 : x >= 100 ? 0 : 2 }).format(x);
  const pct = (d) => `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}%`;
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  function seg(m, ctx, cold, ttl) {
    const r = rate(m, ctx + NEW), w = ttl === '1h' ? r.w1 : r.w5;
    return cold
      ? { tok: [0, ctx + NEW, OUT], usd: [0, ((ctx + NEW) * w) / 1e6, (OUT * r.o) / 1e6] }
      : { tok: [ctx, NEW, OUT], usd: [(ctx * r.r) / 1e6, (NEW * w) / 1e6, (OUT * r.o) / 1e6] };
  }
  function sim(m, win, bill, pz) {
    const ttl = bill === 'sub' ? '1h' : '5m', trig = win * PCT, pauses = new Set();
    for (let k = 1; k <= pz; k++) pauses.add(Math.round((N * k) / (pz + 1)));
    let c = BASE, cum = 0, n = 0, miss = 0, cmp = 0, rebuild = false;
    const pts = [], cost = [];
    for (let i = 0; i < N; i++) {
      if (c + NEW >= trig) { const r = rate(m, c); const x = (c * r.r) / 1e6 + (SUM * r.o) / 1e6; cum += x; cmp += x; n++; c = BASE + SUM; rebuild = true; }
      const isPause = pauses.has(i);
      const x = sum(seg(m, c, isPause || rebuild, ttl).usd);
      // The cold rebuild after a compaction belongs to the compaction; a pause on that request costs nothing extra.
      const extra = x - sum(seg(m, c, false, ttl).usd);
      if (rebuild) cmp += extra; else if (isPause) miss += extra;
      cum += x; rebuild = false; c += NEW; pts.push(c); cost.push(cum);
    }
    return { pts, cost, n, miss, cmp, total: cum, avg: sum(pts) / N };
  }

  function segBtns(opts, get, set) {
    const el = h('div', { class: 'seg seg-sm' });
    const sync = () => el.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(get())));
    opts.forEach(([v, l]) => { const b = h('button', { type: 'button', dataset: { v: String(v) } }, l); b.onclick = () => { set(v); sync(); }; el.appendChild(b); });
    sync();
    return el;
  }
  const knob = (label, ctl) => h('label', { class: 'pat-knob' }, h('span', null, label), ctl);
  const legend = () => h('div', { class: 'cc-legend' }, ['r', 'w', 'o'].map((k) => h('span', null, h('i', { class: `cc-k-${k}` }), t(k === 'r' ? 'kRead' : k === 'w' ? 'kWrite' : 'kOut'))));

  function mount(root) {
    const models = Object.keys(P).map((k) => [k, P[k].n]);

    /* ---- one request ---- */
    const S = { m: 'opus', c: 'warm', ctx: 367000 };
    const barT = h('div', { class: 'cc-bar' }, h('i', { class: 'cc-k-r' }), h('i', { class: 'cc-k-w' }), h('i', { class: 'cc-k-o' }));
    const barM = h('div', { class: 'cc-bar' }, h('i', { class: 'cc-k-r' }), h('i', { class: 'cc-k-w' }), h('i', { class: 'cc-k-o' }));
    const ctxVal = h('b', { class: 'cc-ctxv' });
    const ctxIn = h('input', { type: 'range', min: '20000', max: '1000000', step: '10000', value: String(S.ctx), class: 'cost-range', 'aria-label': t('ctx') });
    const pA = h('div', { class: 'cc-big' }), pB = h('div', { class: 'cc-big muted' }), noteA = h('p', { class: 'cc-note' });
    function drawOne() {
      const cold = S.c !== 'warm', ttl = S.c === 'cold1' ? '1h' : '5m';
      const s = seg(S.m, S.ctx, cold, ttl), big = sum(seg(S.m, 1e6, true, '1h').usd), maxTok = 1e6 + NEW + OUT;
      barT.querySelectorAll('i').forEach((el, i) => { el.style.width = `${(s.tok[i] / maxTok) * 100}%`; });
      barM.querySelectorAll('i').forEach((el, i) => { el.style.width = `${(s.usd[i] / big) * 100}%`; });
      ctxVal.textContent = kfmt(S.ctx);
      const tu = sum(s.usd);
      pA.textContent = usd(tu);
      pB.textContent = usd(sum(seg(S.m, 1e6, cold, ttl).usd));
      let n = cold ? t('noteCold', { k: t(ttl === '1h' ? 'k1' : 'k5') }) : t('noteWarm', { t: Math.round((s.tok[0] / sum(s.tok)) * 100), u: Math.round((s.usd[0] / tu) * 100) });
      if (S.m === 'haiku' && S.ctx + NEW > 100000) n += ` ${t('haiku')}`;
      noteA.textContent = n;
    }
    ctxIn.addEventListener('input', () => { S.ctx = +ctxIn.value; drawOne(); });

    /* ---- session ---- */
    const B = { m: 'opus', bill: 'sub', w: 400000, pz: 3, t: N };
    let R = {};
    const compute = () => { R = {}; WINS.forEach((w) => { R[w] = sim(B.m, w, B.bill, B.pz); }); };
    const svgBox = h('div', { class: 'cc-fig' });
    const meter = h('div', { class: 'cc-meter' }), verdict = h('p', { class: 'cc-note' }), table = h('div', { class: 'cc-table' });
    const css = (v) => `var(${v})`;
    function drawSession() {
      const W = svgBox.clientWidth, H = svgBox.clientHeight;
      if (!W) return;
      const narrow = W < 520, L = narrow ? 36 : 48, Rr = 10, Tp = 14, Bt = 26, max = 1e6, tt = Math.max(1, Math.round(B.t));
      const x = (i) => L + ((W - L - Rr) * i) / (N - 1), y = (v) => Tp + (H - Tp - Bt) * (1 - v / max);
      let g = '';
      [0, 200000, 400000, 600000, 800000, 1e6].forEach((v) => {
        g += `<line x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" style="fill:var(--muted)">${v ? kfmt(v) : '0'}</text>`;
      });
      if (B.m === 'haiku') g += `<line x1="${L}" x2="${W - Rr}" y1="${y(1e5)}" y2="${y(1e5)}" stroke-dasharray="2 3" style="stroke:var(--c-bad)"/><text x="${L + 4}" y="${y(1e5) - 5}" font-size="11" style="fill:var(--c-bad)">${t('tier')}</text>`;
      (narrow ? [0, 399] : [0, 100, 200, 300, 399]).forEach((k) => { g += `<text x="${x(k)}" y="${H - 8}" text-anchor="${k === 0 ? 'start' : k === 399 ? 'end' : 'middle'}" font-size="11" style="fill:var(--muted)">${t('req', { n: k + 1 })}</text>`; });
      for (let k = 1; k <= B.pz; k++) { const p = Math.round((N * k) / (B.pz + 1)); g += `<line x1="${x(p)}" x2="${x(p)}" y1="${Tp}" y2="${H - Bt}" stroke-dasharray="3 4" style="stroke:var(--line2)"/><text x="${x(p) + 4}" y="${Tp + 11}" font-size="11" style="fill:var(--muted)">${t('pause')}</text>`; }
      const path = (pts, n) => pts.slice(0, n).map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
      WINS.forEach((w) => { if (w !== B.w) g += `<path d="${path(R[w].pts, N)}" fill="none" stroke-width="1" opacity=".45" style="stroke:var(--c-state)"/>`; });
      const p = path(R[B.w].pts, tt);
      g += `<path d="${p}L${x(tt - 1)} ${y(0)}L${x(0)} ${y(0)}Z" opacity=".14" style="fill:var(--c-work)"/><path d="${p}" fill="none" stroke-width="2.4" style="stroke:var(--c-work)"/>`;
      if (tt < N) g += `<line x1="${x(tt - 1)}" x2="${x(tt - 1)}" y1="${Tp}" y2="${H - Bt}" style="stroke:var(--text)"/>`;
      svgBox.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${t('session')}">${g}</svg>`;
      const mx = Math.max(...WINS.map((w) => R[w].total));
      meter.innerHTML = '';
      WINS.forEach((w) => {
        const v = R[w].cost[tt - 1];
        meter.appendChild(h('div', { class: `cc-row${w === B.w ? ' on' : ''}` }, h('b', null, kfmt(w)),
          h('div', { class: 'cc-track' }, h('i', { style: { width: `${((v / mx) * 100).toFixed(1)}%` } })), h('span', { class: 'cc-v' }, usd(v))));
      });
      table.innerHTML = ''; verdict.textContent = '';
      if (tt >= N) {
        const b = R[400000].total, rel = (w) => pct(Math.round((R[w].total / b - 1) * 100));
        table.appendChild(h('table', { class: 'cc-tbl' },
          h('thead', null, h('tr', null, ['hWin', 'hAvg', 'hN', 'hCmp', 'hMiss', 'hTot', 'hRel'].map((k) => h('th', null, t(k))))),
          h('tbody', null, WINS.map((w) => { const r = R[w]; return h('tr', { class: w === B.w ? 'on' : '' },
            h('td', null, kfmt(w)), h('td', null, kfmt(r.avg)), h('td', null, String(r.n)), h('td', null, usd(r.cmp)), h('td', null, usd(r.miss)), h('td', null, usd(r.total)), h('td', null, rel(w))); }))));
        verdict.textContent = t(R[200000].total < b ? 'verdictShort' : 'verdict', { a: rel(600000), b: rel(1e6), c: rel(200000) });
      }
    }
    let raf = 0;
    const stop = () => cancelAnimationFrame(raf);
    function play() {
      stop();
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { B.t = N; drawSession(); return; }
      const t0 = performance.now(), dur = 5000;
      const step = (now) => { B.t = Math.min(N, 1 + ((N - 1) * (now - t0)) / dur); drawSession(); if (B.t < N) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    const redo = () => { stop(); compute(); B.t = N; drawSession(); };

    root.append(
      h('div', { class: 'block-title' }, t('one')),
      h('div', { class: 'pat-knobs' },
        knob(t('model'), segBtns(models, () => S.m, (v) => { S.m = v; drawOne(); })),
        knob(t('cache'), segBtns([['warm', t('warm')], ['cold5', t('cold5')], ['cold1', t('cold1')]], () => S.c, (v) => { S.c = v; drawOne(); }))),
      h('div', { class: 'pat-knobs' }, knob(t('ctx'), ctxIn), ctxVal),
      h('div', { class: 'lab-stage cc-stage' },
        h('div', { class: 'cc-bars' }, h('span', null, t('tokens')), barT, h('span', null, t('money')), barM), legend(),
        h('div', { class: 'cc-prices' }, h('div', null, pA, h('small', null, t('perReq'))), h('div', null, pB, h('small', null, t('at1m'))))),
      noteA,
      h('div', { class: 'block-title' }, t('session')),
      h('div', { class: 'pat-knobs' },
        knob(t('model'), segBtns(models, () => B.m, (v) => { B.m = v; redo(); })),
        knob(t('bill'), segBtns([['sub', t('sub')], ['api', t('api')]], () => B.bill, (v) => { B.bill = v; redo(); }))),
      h('div', { class: 'pat-knobs' },
        knob(t('win'), segBtns(WINS.map((w) => [w, kfmt(w)]), () => B.w, (v) => { B.w = v; stop(); B.t = N; drawSession(); })),
        knob(t('pauses'), segBtns([[0, '0'], [3, '3'], [6, '6']], () => B.pz, (v) => { B.pz = v; redo(); })),
        h('button', { type: 'button', class: 'btn primary', onclick: play }, t('play'))),
      h('div', { class: 'lab-stage cc-stage cc-split' }, svgBox, h('div', null, meter, verdict)),
      table,
      h('p', { class: 'cc-note muted' }, t('assume')));

    drawOne(); compute();
    const ro = new ResizeObserver(() => drawSession());
    ro.observe(svgBox);
    return { destroy() { stop(); ro.disconnect(); } };
  }

  A.addLab({ id: 'ctxcost', T, icon: '$', chapter: 'ctxcost', mount });
})();
