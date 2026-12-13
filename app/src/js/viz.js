/* Agent Atlas viz kit: pausable clock, scenario player, node/edge graph with travelling particles. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;
  const V = (A.viz = {});

  const CANCEL = { cancelled: true };
  V.CANCEL = CANCEL;
  const ease = {
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    out: (p) => 1 - Math.pow(1 - p, 3),
    linear: (p) => p,
  };
  V.ease = ease;

  /* ------------------------------------------------------------------ */
  /* Clock: time advances only while playing; all tweens hang off it.    */
  /* ------------------------------------------------------------------ */
  /** Global tempo: the user-facing "1×" equals this many real-time units. 0.5 = twice slower than the first version. */
  V.BASE_SPEED = 0.5;

  class Clock {
    constructor() {
      this.t = 0; this.speed = 1; this.playing = false; this.gen = 0; this.instant = false;
      this.tasks = new Set(); this.waiters = []; this.alive = true; this.last = 0;
      this.loop = this.loop.bind(this);
      this.raf = requestAnimationFrame(this.loop);
    }
    loop(now) {
      if (!this.alive) return;
      const dt = this.last ? Math.min(64, now - this.last) : 0;
      this.last = now;
      if (this.playing) this.t += dt * this.speed * V.BASE_SPEED;
      for (const task of Array.from(this.tasks)) task(this.t);
      this.raf = requestAnimationFrame(this.loop);
    }
    tween(ms, fn, easing) {
      const gen = this.gen, start = this.t, e = easing || ease.inOut;
      // Fast-forward (used by "step back"): finish every tween at once.
      if (this.instant) { if (fn) fn(1, 1); return Promise.resolve(); }
      return new Promise((res, rej) => {
        const task = (t) => {
          if (gen !== this.gen) { this.tasks.delete(task); rej(CANCEL); return; }
          const p = ms <= 0 ? 1 : Math.min(1, (t - start) / ms);
          if (fn) fn(e(p), p);
          if (p >= 1) { this.tasks.delete(task); res(); }
        };
        this.tasks.add(task);
      });
    }
    wait(ms) { return this.tween(ms); }
    whenPlaying() {
      if (this.playing) return Promise.resolve();
      const gen = this.gen;
      return new Promise((res, rej) => this.waiters.push({ res, rej, gen }));
    }
    play() {
      this.playing = true;
      const w = this.waiters; this.waiters = [];
      w.forEach((x) => (x.gen === this.gen ? x.res() : x.rej(CANCEL)));
    }
    pause() { this.playing = false; }
    cancel() {
      this.gen++;
      const w = this.waiters; this.waiters = [];
      w.forEach((x) => x.rej(CANCEL));
    }
    destroy() { this.alive = false; cancelAnimationFrame(this.raf); this.cancel(); this.tasks.clear(); }
  }
  V.Clock = Clock;

  /* ------------------------------------------------------------------ */
  /* Player: controls + captions around an async scenario.               */
  /* ------------------------------------------------------------------ */
  const SPEEDS = [1, 1.5, 2, 0.5];
  const live = new Set();

  V.player = function (host, opts) {
    const clock = new Clock();
    const saved = A.store.get('speed', 1);
    clock.speed = SPEEDS.includes(saved) ? saved : 1;
    let scenario = opts;
    let stepping = false, stepN = 0, finished = false, running = false, autoPaused = false, userTouched = false;
    let ff = null; // fast-forward target step (step back)
    let pending = 0; // opts.queueSteps: forward steps pressed while a step was still running
    const counts = {};

    const btnRestart = h('button', { class: 'pbtn', title: A.t('player.restart'), 'aria-label': A.t('player.restart') }, '⟲');
    const btnBack = h('button', { class: 'pbtn', title: A.t('player.backTitle'), 'aria-label': A.t('player.backTitle') }, '⏮', h('span', { class: 'hide-sm' }, A.t('player.back')));
    const btnPlay = h('button', { class: 'pbtn main', title: A.t('player.playTitle'), 'aria-label': A.t('player.playTitle') }, '▶');
    const btnStep = h('button', { class: 'pbtn', title: A.t('player.stepTitle'), 'aria-label': A.t('player.stepTitle') }, '⏭', h('span', { class: 'hide-sm' }, A.t('player.step')));
    const btnSpeed = h('button', { class: 'pbtn speed', title: A.t('player.speed') }, `${clock.speed}×`);
    const stepLbl = h('span', { class: 'stepn' });
    const ctext = h('span', { class: 'ctext' }, scenario.idle || A.t('player.idle'));
    const caption = h('div', { class: 'caption' }, stepLbl, ctext);
    const bar = h('i');
    const countBox = h('div', { class: 'pcounters' });
    const el = h('div', { class: 'player-wrap' },
      h('div', { class: 'player' }, btnRestart, btnBack, btnPlay, btnStep, btnSpeed, caption),
      h('div', { class: 'pbar' }, bar), countBox);
    host.appendChild(el);

    function setCaption(text) {
      const n = h('span', { class: 'ctext', html: text });
      caption.replaceChild(n, caption.lastChild);
    }
    function sync() {
      btnPlay.textContent = clock.playing ? '❚❚' : (finished ? '⟲' : '▶');
      const total = scenario.steps || 0;
      stepLbl.textContent = stepN && total ? `${Math.min(stepN, total)}/${total}` : '';
      bar.style.width = total ? `${Math.min(100, (stepN / total) * 100)}%` : (finished ? '100%' : '0');
      btnBack.disabled = !stepN;
    }
    function drawCounts() {
      const list = scenario.counters || opts.counters || [];
      countBox.innerHTML = '';
      countBox.style.display = list.length ? '' : 'none';
      list.forEach((c) => countBox.appendChild(h('span', { class: `pcount${c.role ? ` role-${c.role}` : ''}`, title: c.hint || '' },
        h('span', null, c.label), h('b', null, String(counts[c.id] || 0)))));
    }
    function resetCounts() { Object.keys(counts).forEach((k) => delete counts[k]); drawCounts(); }

    // One api object per run: once a run is cancelled, its leftover branches stop at the next wait/step.
    const makeApi = (gen) => ({
      clock,
      wait: (ms) => (gen !== clock.gen ? Promise.reject(CANCEL) : clock.wait(ms)),
      tween: (ms, fn, e) => (gen !== clock.gen ? Promise.reject(CANCEL) : clock.tween(ms, fn, e)),
      all: (list) => Promise.all(list),
      async step(text) {
        if (gen !== clock.gen) throw CANCEL;
        if (ff != null && stepN >= ff) { ff = null; clock.instant = false; drawCounts(); }
        if (ff == null && stepping && stepN > 0) {
          if (pending > 0) pending--;
          else { clock.pause(); sync(); await clock.whenPlaying(); }
        }
        if (gen !== clock.gen) throw CANCEL;
        stepN++;
        setCaption(text);
        sync();
      },
      caption: setCaption,
      /** True while the user steps by hand: scenarios may skip their observation pauses. */
      get stepping() { return stepping; },
      /** Bump a counter declared in opts.counters / scenario.counters. */
      count(id, d) { counts[id] = (counts[id] || 0) + (d == null ? 1 : d); if (!clock.instant) drawCounts(); },
      setCount(id, v) { counts[id] = v; if (!clock.instant) drawCounts(); },
    });

    async function start(target) {
      pending = 0;
      clock.cancel(); // first cancel (rejects the old run's waiters), then play
      clock.play();
      stepN = 0; finished = false; running = true;
      ff = target || null; clock.instant = !!ff;
      Object.keys(counts).forEach((k) => delete counts[k]);
      if (scenario.reset) scenario.reset();
      drawCounts();
      sync();
      const gen = clock.gen;
      try {
        await scenario.run(makeApi(gen));
        if (gen !== clock.gen) return;
        ff = null; clock.instant = false;
        finished = true; running = false; clock.pause();
        if (scenario.done) setCaption(scenario.done);
        stepN = scenario.steps || stepN;
        drawCounts();
        sync();
      } catch (e) {
        if (gen === clock.gen) { ff = null; clock.instant = false; }
        if (e !== CANCEL) { console.error(e); }
      }
      drawCounts();
    }
    function toIdle() {
      clock.cancel(); running = false; finished = false; stepN = 0; ff = null; clock.instant = false;
      if (scenario.reset) scenario.reset();
      resetCounts();
      setCaption(scenario.idle || A.t('player.idle'));
      clock.pause(); sync();
    }

    const actions = {
      play() {
        userTouched = true;
        stepping = false; pending = 0;
        if (finished || !running) start();
        else if (clock.playing) clock.pause(); else clock.play();
        sync();
      },
      step() {
        userTouched = true;
        // With queueSteps, a press during a running step is counted instead of lost.
        if (opts.queueSteps && running && !finished && stepping && clock.playing) { pending++; return; }
        stepping = true;
        if (finished || !running) start(); else clock.play();
        sync();
      },
      back() {
        userTouched = true;
        if (!running && !finished) return;
        if (stepN <= 1) { toIdle(); return; }
        stepping = true;
        start(stepN - 1);
      },
    };
    btnPlay.onclick = actions.play;
    btnStep.onclick = actions.step;
    btnBack.onclick = actions.back;
    btnRestart.onclick = () => { userTouched = true; start(); };
    btnSpeed.onclick = () => {
      const i = (SPEEDS.indexOf(clock.speed) + 1) % SPEEDS.length;
      clock.speed = SPEEDS[i];
      btnSpeed.textContent = `${SPEEDS[i]}×`;
      A.store.set('speed', SPEEDS[i]);
    };

    // Autoplay when visible, pause when scrolled away.
    let io = null;
    const target = opts.observe || host;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        const vis = entries.some((e) => e.isIntersecting);
        if (vis) {
          if (!running && !finished && opts.autoplay !== false && !A.reducedMotion && !userTouched) start();
          else if (autoPaused) { autoPaused = false; clock.play(); }
        } else if (clock.playing) { autoPaused = true; clock.pause(); }
        sync();
      }, { threshold: 0.3 });
      io.observe(target);
    }

    if (scenario.reset) scenario.reset();
    drawCounts();
    sync();

    const self = { target, el, actions };
    live.add(self);

    return {
      clock,
      restart() { start(); },
      setScenario(next, autoplay) {
        scenario = next;
        stepping = false;
        if (autoplay === false) toIdle();
        else start();
      },
      destroy() { live.delete(self); if (io) io.disconnect(); clock.destroy(); },
    };
  };

  // Keyboard: Space = play/pause, → = step, ← = step back. Goes to the most visible player.
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !live.size) return;
    if (!/^( |ArrowRight|ArrowLeft)$/.test(e.key)) return;
    const t = e.target || {};
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '') || t.isContentEditable || document.querySelector('.palette-back')) return;
    // A focused control outside a player keeps its native Space behaviour; inside a player Space means play/pause.
    let best = null, bestVis = 80;
    live.forEach((p) => { if (p.el.contains(t)) best = p; });
    if (e.key === ' ' && /^(BUTTON|A)$/.test(t.tagName || '') && !best) return;
    if (!best) live.forEach((p) => {
      const r = p.target.getBoundingClientRect();
      const vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (vis > bestVis) { bestVis = vis; best = p; }
    });
    if (!best) return;
    e.preventDefault();
    if (e.key === ' ') best.actions.play();
    else if (e.key === 'ArrowRight') best.actions.step();
    else best.actions.back();
  });

  /** Colour legend for the roles present in a scene. lines: also explain solid/dashed edges. */
  V.legend = function (roles, o) {
    o = o || {};
    const order = ['orch', 'work', 'eval', 'human', 'code', 'tool', 'state', 'bad'];
    const list = order.filter((r) => roles.includes(r));
    return h('div', { class: 'legend vz-legend' },
      list.map((r) => h('span', { class: `role-${r}` }, h('i'), A.t(`roleShort.${r}`))),
      o.lines ? [h('span', null, h('i', { class: 'line' }), A.t('legend.sync')), h('span', null, h('i', { class: 'line dash' }), A.t('legend.async'))] : null);
  };
  /** Roles used by a graph spec (hidden nodes included). */
  V.specRoles = (spec) => Array.from(new Set((spec.nodes || []).map((n) => n.role || 'work')));

  /* ------------------------------------------------------------------ */
  /* Graph: nodes + edges + particles, all SVG, colours by role classes. */
  /* ------------------------------------------------------------------ */
  class Graph {
    constructor(svg, clock, spec) {
      this.svg = svg; this.clock = clock;
      this.nodes = new Map(); this.edges = new Map();
      this.gGroups = s('g'); this.gEdges = s('g'); this.gNodes = s('g'); this.gFx = s('g');
      svg.append(this.gGroups, this.gEdges, this.gNodes, this.gFx);
      (spec.groups || []).forEach((g) => this.addGroup(g));
      (spec.nodes || []).forEach((n) => this.addNode(n));
      (spec.edges || []).forEach((e) => this.addEdge(e));
    }

    addGroup(g) {
      const el = s('g', { class: `role-${g.role || 'state'}` },
        s('rect', { class: 'vz-group', x: g.x, y: g.y, width: g.w, height: g.h, rx: g.rx || 14 }),
        g.label ? s('text', { class: 'vz-tag', x: g.x + 12, y: g.y + 17 }, g.label) : null);
      this.gGroups.appendChild(el);
      return el;
    }

    addNode(n) {
      const d = Object.assign({ shape: 'circle', r: 22, w: 96, h: 40, role: 'work' }, n);
      const g = s('g', { class: `vz-node role-${d.role}${d.hidden ? ' hid' : ''}`, transform: `translate(${d.x},${d.y})` });
      const inner = s('g', { class: 'vz-inner' });
      g.appendChild(inner);
      if (d.shape === 'circle') {
        inner.append(...[
          s('circle', { class: 'ring', r: d.r + 6 }),
          s('circle', { class: 'shape', r: d.r }),
          d.glyph ? s('text', { class: 'glyph', y: 0.5 }, d.glyph) : null,
          d.label ? s('text', { class: 'lbl', y: d.r + 17 }, d.label) : null,
          d.sub ? s('text', { class: 'sub', y: d.r + 31 }, d.sub) : null].filter(Boolean));
      } else if (d.shape === 'doc') {
        const w = d.w || 40, hh = d.h || 50, f = 11;
        inner.append(...[
          s('path', { class: 'shape', d: `M${-w / 2},${-hh / 2} h${w - f} l${f},${f} v${hh - f} h${-w} z` }),
          s('path', { d: `M${w / 2 - f},${-hh / 2} v${f} h${f}`, fill: 'none', stroke: 'var(--rc)', 'stroke-width': 1.2, style: 'stroke:var(--rc)' }),
          d.glyph ? s('text', { class: 'glyph', y: 2 }, d.glyph) : null,
          d.label ? s('text', { class: 'lbl', y: hh / 2 + 16 }, d.label) : null,
          d.sub ? s('text', { class: 'sub', y: hh / 2 + 30 }, d.sub) : null].filter(Boolean));
      } else {
        const w = d.w, hh = d.h;
        inner.append(...[
          s('rect', { class: 'ring', x: -w / 2 - 5, y: -hh / 2 - 5, width: w + 10, height: hh + 10, rx: 14 }),
          s('rect', { class: 'shape', x: -w / 2, y: -hh / 2, width: w, height: hh, rx: d.rx || 10 }),
          d.glyph ? s('text', { class: 'glyph', y: 0.5, style: d.glyphSize ? `font-size:${d.glyphSize}px` : null }, d.glyph) : null,
          d.label ? s('text', { class: 'lbl', y: hh / 2 + 16 }, d.label) : null,
          d.sub ? s('text', { class: 'sub', y: hh / 2 + 30 }, d.sub) : null].filter(Boolean));
      }
      this.gNodes.appendChild(g);
      d.el = g;
      this.nodes.set(d.id, d);
      return d;
    }

    boundary(n, tx, ty, pad) {
      const dx = tx - n.x, dy = ty - n.y, len = Math.hypot(dx, dy) || 1;
      pad = pad == null ? 4 : pad;
      if (n.shape === 'circle') return [n.x + (dx / len) * (n.r + pad), n.y + (dy / len) * (n.r + pad)];
      const hw = (n.shape === 'doc' ? (n.w || 40) : n.w) / 2 + pad, hh = (n.shape === 'doc' ? (n.h || 50) : n.h) / 2 + pad;
      const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
      return [n.x + dx * t, n.y + dy * t];
    }

    pathBetween(a, b, bend) {
      const A1 = this.nodes.get(a), B1 = this.nodes.get(b);
      let cx = (A1.x + B1.x) / 2, cy = (A1.y + B1.y) / 2;
      if (bend) {
        const dx = B1.x - A1.x, dy = B1.y - A1.y, len = Math.hypot(dx, dy) || 1;
        cx += (-dy / len) * bend; cy += (dx / len) * bend;
      }
      const p1 = this.boundary(A1, bend ? cx : B1.x, bend ? cy : B1.y);
      const p2 = this.boundary(B1, bend ? cx : A1.x, bend ? cy : A1.y);
      return bend ? `M${p1[0]},${p1[1]} Q${cx},${cy} ${p2[0]},${p2[1]}` : `M${p1[0]},${p1[1]} L${p2[0]},${p2[1]}`;
    }

    addEdge(e) {
      const d = Object.assign({ id: `${e.from}>${e.to}` }, e);
      const path = s('path', { class: `vz-edge${d.dashed ? ' dashed' : ''}${d.hidden ? ' hid' : ''}`, d: this.pathBetween(d.from, d.to, d.bend) });
      this.gEdges.appendChild(path);
      d.el = path;
      this.edges.set(d.id, d);
      return d;
    }

    refreshEdges() {
      for (const e of this.edges.values()) e.el.setAttribute('d', this.pathBetween(e.from, e.to, e.bend));
    }

    findEdge(a, b) {
      for (const e of this.edges.values()) if (e.from === a && e.to === b) return { e, rev: false };
      for (const e of this.edges.values()) if (e.from === b && e.to === a) return { e, rev: true };
      return null;
    }

    show(id, on = true) {
      const n = this.nodes.get(id);
      if (n) n.el.classList.toggle('hid', !on);
      const e = this.edges.get(id);
      if (e) e.el.classList.toggle('hid', !on);
    }
    showEdge(a, b, on = true) { const f = this.findEdge(a, b); if (f) f.e.el.classList.toggle('hid', !on); }
    cls(id, c, on = true) { const n = this.nodes.get(id) || this.edges.get(id); if (n) n.el.classList.toggle(c, on); }
    state(id, st) {
      const n = this.nodes.get(id); if (!n) return;
      ['is-active', 'is-done', 'is-fail', 'is-busy'].forEach((c) => n.el.classList.remove(c));
      (Array.isArray(st) ? st : [st]).filter(Boolean).forEach((c) => n.el.classList.add(`is-${c}`));
    }
    role(id, role) {
      const n = this.nodes.get(id); if (!n) return;
      n.el.setAttribute('class', n.el.getAttribute('class').replace(/role-\w+/, `role-${role}`));
      n.role = role;
    }
    move(id, x, y) {
      const n = this.nodes.get(id); if (!n) return;
      n.x = x; n.y = y; n.el.setAttribute('transform', `translate(${x},${y})`);
    }
    label(id, text) {
      const n = this.nodes.get(id); if (!n) return;
      const t = n.el.querySelector('.lbl'); if (t) t.textContent = text;
    }
    glyph(id, text) {
      const n = this.nodes.get(id); if (!n) return;
      const t = n.el.querySelector('.glyph'); if (t) t.textContent = text;
    }
    badge(id, text, role) {
      const n = this.nodes.get(id); if (!n) return;
      if (n.badgeEl) { n.badgeEl.remove(); n.badgeEl = null; }
      if (text == null) return;
      const w = Math.max(18, String(text).length * 6.6 + 10);
      const bx = n.shape === 'circle' ? n.r * 0.75 : n.w / 2 - 4, by = n.shape === 'circle' ? -n.r * 0.85 : -n.h / 2;
      n.badgeEl = s('g', { class: `role-${role || n.role}`, transform: `translate(${bx},${by})` },
        s('rect', { class: 'vz-badge-bg', x: -w / 2, y: -9, width: w, height: 18, rx: 9 }),
        s('text', { class: 'vz-badge', x: 0, y: 0.5 }, text));
      n.el.appendChild(n.badgeEl);
    }

    /** Send a glowing particle from node a to node b. Resolves on arrival. */
    send(a, b, o = {}) {
      if (this.onSend) this.onSend(a, b, o);
      const found = this.findEdge(a, b);
      let path, temp = null, rev = false;
      if (found && !o.straight) { path = found.e.el; rev = found.rev; }
      else {
        temp = s('path', { d: this.pathBetween(a, b, o.bend), fill: 'none', stroke: 'none' });
        this.gFx.appendChild(temp); path = temp;
      }
      const role = o.role || (this.nodes.get(a) || {}).role || 'work';
      const len = path.getTotalLength();
      const r = o.size || 5;
      const g = s('g', { class: `role-${role}` });
      const trail = [0.55, 0.35, 0.18].map((op, i) => s('circle', { class: 'vz-pt', r: r * (0.8 - i * 0.15), opacity: op }));
      const dot = s('circle', { class: 'vz-pt', r });
      let tag = null, plate = null, txt = null;
      if (o.label) {
        txt = s('text', { class: 'vz-pt-label', dy: '0.35em' }, o.label);
        plate = s('rect', { class: 'vz-pt-plate', rx: 6, height: 17, y: -8.5 });
        tag = s('g', { class: 'vz-pt-tag', opacity: 0 }, plate, txt);
      }
      g.append(...trail, dot);
      if (tag) g.appendChild(tag);
      this.gFx.appendChild(g);
      if (tag) {
        let tw = 0;
        try { tw = txt.getComputedTextLength(); } catch (e) { /* not rendered */ }
        if (!tw) tw = String(o.label).length * 6.4;
        plate.setAttribute('width', tw + 12); plate.setAttribute('x', -(tw + 12) / 2);
      }
      const hotEl = found && o.hot !== false ? found.e.el : null;
      if (hotEl) {
        hotEl.classList.add('hot');
        hotEl.setAttribute('class', hotEl.getAttribute('class').replace(/\brole-\w+/g, '').trim() + ` role-${role}`);
      }
      const at = (q) => path.getPointAtLength((rev ? 1 - q : q) * len);
      const place = (el, p) => {
        const pt = at(Math.max(0, Math.min(1, p)));
        el.setAttribute('cx', pt.x); el.setAttribute('cy', pt.y);
        return pt;
      };
      // Labels sit beside the path on a plate and fade out near both ends, so they never cover nodes.
      const clear = len > 140 ? 30 : len * 0.2, ramp = len > 140 ? 24 : len * 0.16;
      const placeTag = (q, pt) => {
        const a = at(Math.max(0, q - 0.02)), b2 = at(Math.min(1, q + 0.02));
        let nx = -(b2.y - a.y), ny = b2.x - a.x;
        const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        if (ny > 0.15 || (Math.abs(ny) <= 0.15 && nx < 0)) { nx = -nx; ny = -ny; }
        const off = Math.abs(ny) > 0.5 ? 15 : 12 + (Number(plate.getAttribute('width')) || 40) / 2;
        tag.setAttribute('transform', `translate(${pt.x + nx * off},${pt.y + ny * off})`);
        const d = q * len, edge = Math.min(d, len - d);
        tag.setAttribute('opacity', Math.max(0, Math.min(1, (edge - clear) / ramp)));
      };
      return this.clock.tween(o.dur || 1000, (e) => {
        const pt = place(dot, e);
        trail.forEach((t, i) => place(t, e - 0.035 * (i + 1)));
        if (tag) placeTag(Math.max(0, Math.min(1, e)), pt);
      }, o.ease).then(() => {
        g.remove(); if (temp) temp.remove();
        if (hotEl) hotEl.classList.remove('hot');
      }, (err) => { g.remove(); if (temp) temp.remove(); if (hotEl) hotEl.classList.remove('hot'); throw err; });
    }

    /** Small one-shot ripple around a node. */
    ping(id, role) {
      const n = this.nodes.get(id); if (!n) return Promise.resolve();
      const R = n.shape === 'circle' ? n.r : Math.max(n.w, n.h) / 2;
      const c = s('circle', { class: `role-${role || n.role}`, cx: n.x, cy: n.y, r: R, fill: 'none', style: 'stroke:var(--rc)', 'stroke-width': 2 });
      this.gFx.appendChild(c);
      return this.clock.tween(700, (e) => {
        c.setAttribute('r', R + e * 22); c.setAttribute('opacity', 1 - e);
      }, ease.out).then(() => c.remove(), (err) => { c.remove(); throw err; });
    }

    clearFx() { this.gFx.innerHTML = ''; }
  }
  V.Graph = Graph;

  /** Fit the viewBox height to what a spec draws (nodes, labels, badges, bent edges). Width stays W. */
  V.fitY = function (svg, spec, W, o) {
    o = o || {};
    const pad = o.pad == null ? 26 : o.pad, minH = o.minH || 170;
    let lo = Infinity, hi = -Infinity;
    const take = (a, b) => { lo = Math.min(lo, a); hi = Math.max(hi, b); };
    const byId = {};
    (spec.nodes || []).forEach((n) => {
      byId[n.id] = n;
      const shape = n.shape || 'circle';
      const half = shape === 'circle' ? (n.r || 22) : (n.h || (shape === 'doc' ? 50 : 40)) / 2;
      take(n.y - half - 12, n.y + half + (n.label ? 21 : 6) + (n.sub ? 14 : 0));
    });
    (spec.edges || []).forEach((e) => {
      const A1 = byId[e.from], B1 = byId[e.to];
      if (!A1 || !B1 || !e.bend) return;
      const dx = B1.x - A1.x, dy = B1.y - A1.y, len = Math.hypot(dx, dy) || 1;
      const my = (A1.y + B1.y) / 2 + (dx / len) * e.bend * 0.5;
      take(my - 4, my + 4);
    });
    (spec.groups || []).forEach((g) => take(g.y, g.y + g.h));
    if (!isFinite(lo)) { lo = 0; hi = minH; }
    let y0 = lo - pad, hgt = hi - lo + pad * 2;
    if (hgt < minH) { y0 -= (minH - hgt) / 2; hgt = minH; }
    svg.setAttribute('viewBox', `0 ${Math.round(y0)} ${W} ${Math.round(hgt)}`);
  };

  /** Convenience: build an <svg> sized by viewBox. */
  V.svg = (w, hgt, attrs) => s('svg', Object.assign({ viewBox: `0 0 ${w} ${hgt}`, role: 'img' }, attrs || {}));

  /** Tiny static topology icon used in tables/cards. kind: single|star|fork|mesh|script|batch|view|msg|advisor|cloud|loop|goal */
  V.icon = function (kind, size) {
    const z = size || 26;
    const svg = s('svg', { viewBox: '0 0 26 26', width: z, height: z, 'aria-hidden': 'true' });
    const N = (x, y, role, r) => s('circle', { cx: x, cy: y, r: r || 3.2, class: `role-${role}`, style: 'fill:color-mix(in srgb,var(--rc) 30%,transparent);stroke:var(--rc)', 'stroke-width': 1.4 });
    const L = (x1, y1, x2, y2, dash) => s('line', { x1, y1, x2, y2, style: 'stroke:var(--muted)', 'stroke-width': 1, 'stroke-dasharray': dash ? '2 2' : null });
    const R = (x, y, w, hh, role) => s('rect', { x, y, width: w, height: hh, rx: 2.5, class: `role-${role}`, style: 'fill:color-mix(in srgb,var(--rc) 25%,transparent);stroke:var(--rc)', 'stroke-width': 1.3 });
    const k = {
      single: () => [N(13, 13, 'orch', 5)],
      star: () => [L(13, 8, 5, 19), L(13, 8, 13, 20), L(13, 8, 21, 19), N(13, 7, 'orch'), N(5, 20, 'work', 2.6), N(13, 21, 'work', 2.6), N(21, 20, 'work', 2.6)],
      fork: () => [L(6, 13, 20, 6), L(6, 13, 20, 13), L(6, 13, 20, 20), N(6, 13, 'orch'), N(20, 6, 'orch', 2.6), N(20, 13, 'orch', 2.6), N(20, 20, 'orch', 2.6)],
      mesh: () => [L(13, 6, 5, 19), L(13, 6, 21, 19), L(5, 19, 21, 19, true), L(13, 6, 13, 13), N(13, 6, 'orch'), N(5, 19, 'work', 2.6), N(21, 19, 'work', 2.6), R(10, 11, 6, 5, 'state')],
      script: () => [L(13, 8, 5, 19), L(13, 8, 13, 19), L(13, 8, 21, 19), R(7, 3, 12, 7, 'code'), N(5, 20, 'work', 2.6), N(13, 20, 'work', 2.6), N(21, 20, 'work', 2.6)],
      batch: () => [R(3, 4, 6, 18, 'work'), R(10, 4, 6, 18, 'work'), R(17, 4, 6, 18, 'work')],
      view: () => [R(3, 4, 20, 18, 'human'), N(9, 10, 'work', 2.2), N(17, 10, 'work', 2.2), N(9, 17, 'work', 2.2), N(17, 17, 'work', 2.2)],
      msg: () => [L(7, 13, 19, 13, true), N(6, 13, 'orch', 4), N(20, 13, 'orch', 4)],
      advisor: () => [L(9, 17, 18, 8, true), N(8, 18, 'work', 4), N(19, 7, 'eval', 4)],
      cloud: () => [s('path', { d: 'M7 18h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1A4.5 4.5 0 0 0 7 18z', style: 'fill:color-mix(in srgb,var(--c-tool) 20%,transparent);stroke:var(--c-tool)', 'stroke-width': 1.3 })],
      loop: () => [s('path', { d: 'M13 5a8 8 0 1 1-7.4 5', fill: 'none', style: 'stroke:var(--c-orch)', 'stroke-width': 1.6 }), s('path', { d: 'M3.5 8l2.2 2.4 2.6-2', fill: 'none', style: 'stroke:var(--c-orch)', 'stroke-width': 1.6 })],
      goal: () => [s('circle', { cx: 13, cy: 13, r: 9, fill: 'none', style: 'stroke:var(--c-eval)', 'stroke-width': 1.4 }), s('circle', { cx: 13, cy: 13, r: 5, fill: 'none', style: 'stroke:var(--c-eval)', 'stroke-width': 1.4 }), N(13, 13, 'eval', 1.8)],
      clock: () => [s('circle', { cx: 13, cy: 13, r: 9, fill: 'none', style: 'stroke:var(--c-code)', 'stroke-width': 1.4 }), L(13, 13, 13, 7), L(13, 13, 17, 15)],
    };
    (k[kind] || k.single)().forEach((x) => svg.appendChild(x));
    return svg;
  };
})();
