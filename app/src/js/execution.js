/* Home page: the Execution visualization — one request followed through an AI agent, step by step. Route #/. */
(function () {
  'use strict';
  const A = window.ATLAS;
  const { h, s } = A;

  /* ------------------------------------------------------------------ */
  /* Strings                                                             */
  /* ------------------------------------------------------------------ */
  const T = {
    en: {
      close: 'Close',
      chLink: 'Chapter {num}: {title} →',
      labLink: '◈ {title} →',

      n_user: 'User', i_user: 'Gives the task, answers questions and receives the result.',
      n_llm: 'LLM', i_llm: 'The model. Text in, text out. It cannot run anything itself: a tool call is only a request written as text.',
      n_loop: 'Agent loop', i_loop: 'The core of the runtime: call the model, run the requested tool, append the result, repeat until no tool call is left.',
      n_tools: 'Tools', i_tools: 'Functions with a name, a description and parameters. The LLM asks for them, the runtime runs them.',
      n_env: 'Environment', i_env: 'Files, shell, network, external services: the place where actions actually take effect.',
    },
    ru: {
      close: 'Закрыть',
      chLink: 'Глава {num}: {title} →',
      labLink: '◈ {title} →',

      n_user: 'Пользователь', i_user: 'Ставит задачу, отвечает на вопросы и получает результат.',
      n_llm: 'LLM', i_llm: 'Модель. На входе текст, на выходе текст. Сама ничего не запускает: tool call — это только просьба, записанная текстом.',
      n_loop: 'Цикл агента', i_loop: 'Сердце runtime: вызвать модель, запустить запрошенный инструмент, добавить результат, повторять, пока tool calls не кончатся.',
      n_tools: 'Инструменты', i_tools: 'Функции с именем, описанием и параметрами. LLM их запрашивает, runtime запускает.',
      n_env: 'Окружение', i_env: 'Файлы, shell, сеть, внешние сервисы: место, где действия по-настоящему что-то меняют.',
    },
    cs: {
      close: 'Zavřít',
      chLink: 'Kapitola {num}: {title} →',
      labLink: '◈ {title} →',

      n_user: 'Uživatel', i_user: 'Zadává úkol, odpovídá na otázky a dostává výsledek.',
      n_llm: 'LLM', i_llm: 'Model. Dovnitř text, ven text. Sám nic nespouští: tool call je jen žádost zapsaná textem.',
      n_loop: 'Smyčka agenta', i_loop: 'Jádro runtime: zavolat model, spustit požadovaný nástroj, přidat výsledek, opakovat, dokud nezbude žádný tool call.',
      n_tools: 'Nástroje', i_tools: 'Funkce s názvem, popisem a parametry. LLM o ně žádá, runtime je spouští.',
      n_env: 'Prostředí', i_env: 'Soubory, shell, síť, externí služby: místo, kde akce opravdu něco mění.',
    },
  };
  A.executionT = T; // read by tools/validate.mjs

  /* English-only strings of the Execution diagram (not translated yet: RU and CS fall back to them). */
  const NEW = {
    en: {
      i_llm: 'The model. Input in, output out: it predicts text, nothing else. It runs no tools, reads no files and keeps no memory between calls. A tool call is only structured text that asks the runtime to act.',
      i_loop: 'The control flow inside the runtime: build the input, call the model, and if the reply contains a tool call, run it, record the result and go round again. No tool call means the answer is ready.',
      i_tools: 'Functions the runtime can call, each with a name, a description and parameters. Their definitions go to the model so it can ask for them; only the runtime executes them.',
      i_env: 'What the tools act on: files, the shell, external APIs. Here a workspace with report.txt.',
      i_user: 'Types the request into a terminal and receives the answer.',

      btn_more: 'details', btn_less: 'collapse', tip_expand: 'Expand message details', tip_collapse: 'Collapse message details',
      tag_llm_in: 'Input · this call',
      tag_llm_out: 'Output',
      tag_tools: 'Tools · functions',
      tag_env: 'Environment',

      yes: 'yes', no: 'no',
      fn_read: 'returns the text of a file', fn_write: 'writes text to a file', fn_run: 'runs a shell command',
      s_running: '▶ running', s_done: '✓ done', s_reading: 'reading…',
      env_src: 'src/ · 12 files', env_api: 'api.example.com', env_shell: 'shell',

      r_user: 'user', r_assistant: 'assistant', r_tool: 'tool',
      t_proposed: 'proposed', t_executed: 'executed',
      q_text: 'How many lines are in report.txt?',
      a_text: 'report.txt has 3 lines.',
      in_user: 'user: How many lines are in report.txt?',
      in_call: 'assistant: tool_use read_file',
      in_res: 'tool: Sales 120 · Costs 80 · Profit 40',

      l_ask: 'Asking a question', l_recv: 'Receiving the request', l_build: 'Building model input', l_call: 'Calling the model',
      l_req: 'Requesting read_file()', l_decide_yes: 'Tool call? Yes', l_exec: 'Executing read_file()', l_read: 'Reading report.txt',
      l_append: 'Appending tool result', l_build2: 'Building model input again', l_call2: 'Calling the model again',
      l_answer: 'Answering in text', l_decide_no: 'Tool call? No', l_return: 'Returning the answer',
      fs_open: 'Fullscreen', fs_close: 'Exit fullscreen',
      p_prev: 'Previous event (←)', p_next: 'Next event (→)', p_controls: 'Playback', p_timeline: 'Execution events',
      p_event: 'Event {n} of {total}: {title}',
      p_hint: 'Press Play or select an event to explore the agent loop.',
      ev_1: 'Receive request', ev_2: 'Assemble context', ev_3: 'Call model', ev_4: 'Receive tool call', ev_5: 'Execute tool',
      ev_6: 'Read file', ev_7: 'Record tool result', ev_8: 'Rebuild context', ev_9: 'Call model again', ev_10: 'Receive final answer',
      ev_11: 'Deliver answer',
      req_h: 'Request', res_h: 'Response',
      'execution.1': 'The user submits a question. The runtime receives it and appends it to the message history.',
      'execution.2': 'For call 1, the runtime combines the base context with the user’s question.',
      'execution.3': 'The runtime sends the assembled context to the model input. The model sees nothing else.',
      'execution.4': 'The LLM returns a tool call to the runtime. The runtime processes it and appends it to the history. Nothing has run yet.',
      'execution.5': 'Nothing is retained by the model. The runtime, not the model, executes <code>read_file</code>.',
      'execution.6': 'The function reads the actual file: three lines.',
      'execution.7': 'The runtime receives the tool result and appends it to the message history.',
      'execution.8': 'Call 2 uses the same base context. The conversation now includes the tool call and its result.',
      'execution.9': 'Second invocation: the model receives the whole new context. It remembers nothing from call 1.',
      'execution.10': 'The model answers in plain text. The answer returns to the runtime, which appends it to the history.',
      'execution.11': 'The runtime delivers the answer. Two model calls, each with its own freshly assembled context.',
      rx_label: 'Model response',
      n_rx: 'Model response · back to the loop', i_rx: 'The path of the model’s output back into the runtime: to the agent loop’s “tool call?” decision, not to the history. The runtime examines the response, appends it to the message history and takes the next branch.',
      l_resp_ret: 'Returning model response', l_processing: 'Processing response', l_append_asst: 'Appending assistant message',
      llm_empty: 'No call in progress. Nothing is retained between calls.',
      tag_hist2: 'Message history', tag_ctxa: 'Context · model input', 
      sp_text: 'You are an agent. When you need data, call a tool; the runtime runs it and returns the result.',
      md_text: 'Read files with read_file; never guess their contents. Answer in one sentence.',
      ca_sys: 'System prompt', ca_sys_src: 'built-in · runtime', ca_md: 'Project instructions', ca_md_src: 'CLAUDE.md',
      ca_tools: 'Tool definitions', ca_tools_src: 'from Tools', ca_msgs: 'Conversation history', ca_msgs_src: 'from history',
      ca_new: 'new since call 1', ca_empty: 'Ready to assemble',
      ca_st_building: 'Call {n} · assembling…', ca_st_done: 'Call {n} · complete', ca_st_sent: 'Call {n} · sent to the model',
      in_sp: 'system prompt (built-in)', in_md: 'CLAUDE.md: project instructions', in_tl: 'tools: read_file, write_file, run_command',
      llm_none: 'Nothing retained between calls',
      n_ctxa: 'Context · model input', i_ctxa: 'Everything the model receives in one call, assembled by the runtime: the system prompt, project instructions, tool definitions and the conversation messages. It is rebuilt before every call; the model keeps none of it.',
      n_hist2: 'Message history', i_hist2: 'The conversation the runtime stores: user messages, the model’s replies including tool calls, and tool results. The runtime appends to it; the model never writes to it. It is one source of each context.',
      ctx_req_h: 'Assembled context (simulated request)',
      req_note2: 'Illustrative request, simplified. Runtimes differ in where they place project instructions: in the system prompt or in a message.',
      l_copy_sys: 'Including base context', l_copy_msgs: 'Copying the messages',
      l_ctx_done: 'Context assembled', l_ctx_done2: 'New context assembled', l_rt_append_q: 'Runtime appends the request',
      l_cleared: 'Nothing retained',
    },
  };
  const t = A.makeT(T);
  /** Lookup order: new strings in the current language, older translated strings, then English fallbacks. */
  const tx = (k, p) => {
    for (const d of [NEW[A.lang], T[A.lang], NEW.en, T.en]) if (d && d[k] !== undefined) return String(d[k]).replace(/\{(\w+)\}/g, (m, x) => (p && p[x] != null ? p[x] : m));
    return t(k, p);
  };

  /* ------------------------------------------------------------------ */
  /* Small SVG helpers                                                   */
  /* ------------------------------------------------------------------ */
  const MONO = 0.6; // average glyph width of the mono font, in em
  /** Clock units per real millisecond at 1×. Manual navigation does not animate, so only playback uses it. */
  const SP = () => A.viz.BASE_SPEED;
  /** Playback icons: 16×16 strokes and fills in currentColor. */
  const ICON = {
    restart: '<path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M2.6 2.2v3.6h3.6z" fill="currentColor"/>',
    prev: '<path d="M3 3h1.8v10H3zM13 3v10L5.6 8z" fill="currentColor"/>',
    next: '<path d="M11.2 3H13v10h-1.8zM3 3v10l7.4-5z" fill="currentColor"/>',
    play: '<path d="M4.5 2.5v11L13 8z" fill="currentColor"/>',
    pause: '<path d="M4 2.8h2.8v10.4H4zM9.2 2.8H12v10.4H9.2z" fill="currentColor"/>',
    fsOn: '<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    fsOff: '<path d="M6 2.5V6H2.5M13.5 6H10V2.5M10 13.5V10h3.5M2.5 10H6v3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const icon = (name) => { const g = s('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true', focusable: 'false' }); g.innerHTML = ICON[name]; return g; };
  const tw = (str, fs) => String(str).length * fs * MONO;
  const T_ = (x, y, str, cls, extra) => s('text', Object.assign({ x, y, class: cls }, extra || {}), str);
  /** Greedy word wrap to at most `max` characters per line. */
  function wrap(str, max) {
    const out = []; let line = '';
    String(str).split(/\s+/).forEach((w) => {
      if (!line) line = w;
      else if ((line + ' ' + w).length <= max) line += ' ' + w;
      else { out.push(line); line = w; }
    });
    if (line) out.push(line);
    return out;
  }

  const clip = (str, max) => (String(str).length > max ? `${String(str).slice(0, max - 1)}…` : String(str));
  const ROLES = ['orch', 'human', 'state', 'code', 'tool']; // the colours of payloads and hot wires

  /* ------------------------------------------------------------------ */
  /* Scene: components, wires, payloads                                  */
  /* ------------------------------------------------------------------ */
  class Scene {
    constructor(svg, clock) {
      this.svg = svg; this.clock = clock;
      const defs = s('defs');
      defs.appendChild(s('marker', { id: 'ex-ar-mute', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,1 L9,5 L0,9 z', style: 'fill:var(--muted)' })));
      ROLES.forEach((r) => defs.appendChild(s('marker', { id: `ex-ar-${r}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,1 L9,5 L0,9 z', style: `fill:var(--c-${r})` }))));
      // Layers, bottom to top: the side heading, the components, the wires (drawn over the components), moving payloads.
      this.lFrames = s('g'); this.lComps = s('g'); this.lFx = s('g', { class: 'ex-fx' });
      svg.append(defs, this.lFrames, this.lComps, this.lFx);
      this.c = new Map(); this.w = new Map();
    }
    add(def) {
      const el = s('g', { class: `ex-c role-${def.role || 'state'}` });
      this.lComps.appendChild(el);
      const [w, h] = def.size;
      const c = Object.assign({ ports: {} }, def, { el, lay: null });
      c.api = def.render(el, w, h, c) || {};
      this.c.set(def.id, c);
      return c;
    }
    /** A layout entry is either fitted (resizable components redraw at w×h) or scaled by k. */
    norm(c, L) {
      if (c.resizable && !L.k) return { x: L.x, y: L.y, w: L.w == null ? c.size[0] : L.w, h: L.h == null ? c.size[1] : L.h, fit: true };
      return { x: L.x, y: L.y, k: L.k || (L.w ? L.w / c.size[0] : 1), fit: false };
    }
    place(c, L) {
      c.lay = Object.assign({}, L);
      const draw = (w, h) => { if (c.api.resize && (c.drawnW !== w || c.drawnH !== h)) { c.drawnW = w; c.drawnH = h; c.api.resize(w, h); } };
      if (L.fit) {
        c.el.setAttribute('transform', `translate(${L.x},${L.y})`);
        draw(L.w, L.h);
        return;
      }
      if (c.resizable) draw(c.size[0], c.size[1]); // a scaled resizable component is drawn at its natural size
      c.el.setAttribute('transform', `translate(${L.x},${L.y}) scale(${L.k})`);
    }
    port(ref) {
      const [id, p] = ref.split('.');
      const c = this.c.get(id), L = c.lay;
      let d = c.ports[p];
      if (typeof d === 'function') d = L.fit ? d(L.w, L.h, c) : d(c.size[0], c.size[1], c);
      const k = L.fit ? 1 : (L.k || 1);
      return { x: L.x + d[0] * k, y: L.y + d[1] * k, d: d[2] };
    }
    /** A wire is drawn over the components and never takes the pointer. The model response (out3) has no resting arrowhead. */
    wire(id, from, to, kind, via) {
      const el = s('path', { class: `ex-w ex-w-${kind || 'data'}` });
      el.dataset.wire = id; this.svg.insertBefore(el, this.lFx); el.style.pointerEvents = 'none';
      const mark = id === 'out3' ? null : 'url(#ex-ar-mute)';
      if (mark) el.setAttribute('marker-end', mark);
      this.w.set(id, { id, from, to, kind, via, el, mark, a: from.split('.')[0], b: to.split('.')[0] });
    }
    /** Straight segments through fixed points; a string piece (a rounded corner) is drawn as is. */
    route(w) {
      const a = this.port(w.from), b = this.port(w.to);
      w.el.setAttribute('d', `M${a.x},${a.y} ${w.via(a, b).map((q) => (typeof q === 'string' ? q : `L${q[0]},${q[1]}`)).join(' ')} L${b.x},${b.y}`);
    }
    routeAll() { this.w.forEach((w) => this.route(w)); }
    /** Place every component. All layouts are set first, then drawn: a redraw that re-routes a wire finds both of its ends placed. */
    layout(LAY) {
      const targets = [...this.c.values()].map((c) => [c, this.norm(c, LAY[c.id])]);
      targets.forEach(([c, L]) => { c.lay = Object.assign({}, L); });
      targets.forEach(([c, L]) => this.place(c, L));
      this.routeAll();
    }
    findWire(a, b) {
      for (const w of this.w.values()) if (w.a === a && w.b === b) return { w, rev: false };
      for (const w of this.w.values()) if (w.a === b && w.b === a) return { w, rev: true };
      return null;
    }
    /** Send a dot along the wire between a and b; it fades out as it arrives. Resolves on arrival. */
    send(a, b, o) {
      const { w, rev } = this.findWire(a, b);
      this.heat(w, o.role || 'state', rev);
      const path = w.el, len = path.getTotalLength();
      const g = s('g', { class: `role-${o.role || 'state'}` }, s('circle', { class: 'ex-dot', r: 5 }));
      this.lFx.appendChild(g);
      const at = (q) => path.getPointAtLength((rev ? 1 - q : q) * len);
      return this.clock.tween((o.dur || 900) * SP(), (e) => { const pt = at(e); g.style.opacity = Math.min(1, (1 - e) * len / 16); g.setAttribute('transform', `translate(${pt.x},${pt.y})`); })
        .then(() => { g.remove(); }, (err) => { g.remove(); throw err; });
    }
    heat(w, role, rev) {
      w.el.classList.remove(...[...w.el.classList].filter((c) => c.startsWith('role-')));
      w.el.classList.add('hot', `role-${role}`);
      w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
      w.el.setAttribute(rev ? 'marker-start' : 'marker-end', `url(#ex-ar-${role})`);
    }
    /** Start of a step: hot wires cool down. */
    cool() {
      this.w.forEach((w) => {
        w.el.classList.remove('hot', ...[...w.el.classList].filter((c) => c.startsWith('role-'))); w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
        if (w.mark) w.el.setAttribute('marker-end', w.mark);
      });
    }
    clearFx() { this.lFx.innerHTML = ''; this.cool(); this.focus(null); this.label(null); }
    /** Three levels of emphasis: primary (doing the work, the one lit component), secondary (source, destination), background. */
    focus(primary, secondary) {
      this.c.forEach((v, k) => v.el.classList.toggle('illuminated', primary === k));
      this.svg.querySelectorAll('.ex-f1,.ex-f2,.ex-wf').forEach((x) => x.classList.remove('ex-f1', 'ex-f2', 'ex-wf'));
      this.svg.classList.toggle('ex-focus', !!primary);
      if (!primary) return;
      const set = new Set([primary, ...(secondary || [])]);
      set.forEach((id) => { const c = this.c.get(id); if (c) c.el.classList.add(id === primary ? 'ex-f1' : 'ex-f2'); });
      this.w.forEach((w) => { if (set.has(w.a) && set.has(w.b)) w.el.classList.add('ex-wf'); });
    }
    /** A short label next to the active operation. align: l (starts at x), r (ends at x), c. */
    label(text, at, role) {
      if (this.lbl) { this.lbl.remove(); this.lbl = null; }
      if (!text) return;
      const [x, y, align] = at, fs = 13, w = tw(text, fs) * 0.92 + 30, x0 = align === 'l' ? x : align === 'r' ? x - w : x - w / 2;
      this.lbl = s('g', { class: `ex-lbl role-${role || 'state'}`, transform: `translate(${x0},${y - 13})` },
        s('rect', { x: 0, y: 0, width: w, height: 26, rx: 13 }),
        s('circle', { cx: 14, cy: 13, r: 4 }),
        T_(24, 13.5, text, 'ex-lbl-t'));
      this.svg.appendChild(this.lbl);
    }
    badge(id, text, role) {
      const c = this.c.get(id); if (!c) return;
      if (c.badgeEl) { c.badgeEl.remove(); c.badgeEl = null; }
      if (text == null) return;
      const w = Math.max(20, tw(text, 11) + 12), x = c.size[0] - 4;
      c.badgeEl = s('g', { class: `role-${role || c.role}`, transform: `translate(${x},4)` },
        s('rect', { class: 'ex-badge-bg', x: -w / 2, y: -10, width: w, height: 20, rx: 10 }),
        T_(0, 0.5, text, 'ex-badge'));
      c.el.appendChild(c.badgeEl);
    }
  }


  /* ------------------------------------------------------------------ */
  /* Components                                                          */
  /* ------------------------------------------------------------------ */
  const box = (w, h, cls, rx) => s('rect', { class: cls || 'ex-box', x: 0, y: 0, width: w, height: h, rx: rx == null ? 12 : rx });
  const tag = (x, y, str) => T_(x, y, str, 'ex-tag');

  const ROW_ROLE = { user: 'human', assistant: 'orch', tool: 'tool' };

  /** A visible expand/collapse button: icon + word, a tooltip, keyboard access. Width BTN_W, anchored at its top-left. */
  const BTN_W = 86;
  function expandBtn(onToggle) {
    const tip = s('title');
    const word = T_(BTN_W / 2 + 8, 11.5, '', 'ex-tog-w');
    const icon = T_(15, 11.5, '', 'ex-tog-t');
    const g = s('g', { class: 'ex-tog', role: 'button', tabindex: '0' }, tip, s('rect', { x: 0, y: 0, width: BTN_W, height: 23, rx: 11.5 }), icon, word);
    g.addEventListener('click', (e) => { e.stopPropagation(); onToggle(); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onToggle(); } });
    return {
      g,
      set(open) {
        icon.textContent = open ? '⤡' : '⤢';
        word.textContent = tx(open ? 'btn_less' : 'btn_more');
        tip.textContent = tx(open ? 'tip_collapse' : 'tip_expand');
        g.setAttribute('aria-label', tip.textContent);
        g.setAttribute('aria-expanded', open ? 'true' : 'false');
      },
    };
  }

  /** Message history kept by the runtime: one tall row per message; the call and the result show their essence, details in a dialog. */
  const HIST = {
    id: 'hist', role: 'state', size: [466, 232], resizable: true,
    // Appended to from the loop (top); copied into the context (left), level with the row being copied.
    ports: { tRec5: () => [220, 0, 't'], lMsg: () => [0, MSGY.hist[MSGY.i] ?? 51, 'l'] },
    render(g, w0, h0) {
      let W = w0, H = h0, data = [];
      const title = tx('tag_hist2');
      const bg = box(W, H, 'ex-hist', 12);
      const ttl = tag(12, 21, title);
      const btn = expandBtn(() => inspectPanel('Message history', data.map(message)));
      const rowsG = s('g');
      g.append(bg, ttl, btn.g, rowsG);
      const RH = 54;
      function draw() {
        rowsG.innerHTML = '';
        let y = 39;
        const cy = [];
        data.forEach((r) => {
          // Tags and raw JSON stay in the details: the row shows the call or the result itself.
          const brief = r.tag ? { ...r, text: r.role === 'tool' ? 'Sales: 120 · Costs: 80 · Profit: 40' : 'read_file("report.txt")', tag: '', lines: null } : r;
          r.el = waRow(rowsG, brief, W - 20);
          r.el.querySelector('.ex-row-bg').setAttribute('height', RH);
          for (const elem of r.el.querySelectorAll('.ex-pill,.ex-pill-t,.ex-row-t')) elem.setAttribute('transform', 'translate(0,14)');
          r.el.setAttribute('transform', `translate(10,${y})`);
          r.el.classList.toggle('flash', !!r.flash);
          cy.push(y + RH / 2);
          y += RH + 8;
        });
        bg.setAttribute('width', W);
        bg.setAttribute('height', H);
        ttl.textContent = clip(title, Math.floor((W - BTN_W - 30) / (11 * 0.68)));
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 8},5)`);
        btn.set(false);
        MSGY.hist = cy; if (MSGY.onChange) MSGY.onChange();
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        reset(list) { data = (list || []).map((x) => Object.assign({}, x)); draw(); },
        async add(r, row) {
          data.push(Object.assign({}, row)); draw();
          const el = data[data.length - 1].el;
          el.style.opacity = 0;
          await r.tween(320 * SP(), (e) => { el.style.opacity = e; });
          el.style.opacity = '';
        },
        flash(on, fn) { data.forEach((x, i) => { x.flash = !!on && (!fn || fn(x, i)); }); draw(); },
      };
      draw();
      return api;
    },
  };

  /* Message rows: a role pill, then the text on one line, clipped to the width; the full text is in the details. */
  const CXR = { pillW: 78, cw: 7.55 }, ROW_H = 25;
  function waRow(parent, r, W) {
    const role = ROW_ROLE[r.role] || 'state', right = r.tag || '', c0 = ROW_H / 2 + 0.5;
    const max = Math.max(8, Math.floor((W - (8 + CXR.pillW + 10) - 12 - (right ? tw(right, 10.5) + 12 : 0)) / CXR.cw));
    const el = s('g', { class: `ex-row ex-cxrow role-${role}${r.tagKind ? ` t-${r.tagKind}` : ''}${r.pending ? ' ex-pending' : ''}` });
    el.append(s('rect', { class: 'ex-row-bg', x: 0, y: 0, width: W, height: ROW_H, rx: 7 }),
      s('rect', { class: 'ex-pill', x: 7, y: c0 - 9, width: CXR.pillW, height: 18, rx: 5 }),
      T_(7 + CXR.pillW / 2, c0, clip(tx(`r_${r.role}`), 12), 'ex-pill-t'),
      T_(8 + CXR.pillW + 10, c0, clip(r.text, max + 1), 'ex-row-t'));
    if (right) el.appendChild(T_(W - 10, c0, right, `ex-row-tag${r.tagKind ? ` ${r.tagKind}` : ''}`));
    parent.appendChild(el);
    return el;
  }
  // Components report state changes here; a pinned inspector re-reads its data.
  const BUS = { fn: null };
  const notify = () => { if (BUS.fn) BUS.fn(); };
  // The details of the history and the context open in a dialog; set by the page.
  let inspectPanel = null;
  /** A message as a dialog entry: [role label, text, colour role, raw JSON lines]. */
  const message = (r) => [r.role + (r.body ? (r.role === 'assistant' ? ' · Tool call' : ' · Result') : r.role === 'assistant' ? ' · Answer' : ''), r.lines ? r.lines.join('\n') : r.text, ROW_ROLE[r.role], r.body];
  // Where each message row sits right now (local y of its centre), so the copy wire links the actual rows.
  const MSGY = { hist: [], ctx: [], i: 0, onChange: null };

  /* ---------- The context assembled for one model call ---------- */
  // Three tool definitions: name and parameters, a description, the parameter schema (shown in details).
  const CA_TOOLS = [
    ['read_file(path)', 'fn_read', '{ "path": "string" }'],
    ['write_file(path, text)', 'fn_write', '{ "path": "string", "text": "string" }'],
    ['run_command(cmd)', 'fn_run', '{ "cmd": "string" }'],
  ];
  const BASE_PARTS = () => ['sys', 'md', 'tools'].map((kind) => ({ kind, rows: [] }));
  const CA_SEC = { sys: ['code', 'ca_sys', 'ca_sys_src'], md: ['state', 'ca_md', 'ca_md_src'], tools: ['tool', 'ca_tools', 'ca_tools_src'], msgs: ['human', 'ca_msgs', 'ca_msgs_src'] };

  /** Label of the model response path (output → bus under the runtime → the loop's decision), right where it leaves the model. */
  const RXPT = {
    id: 'rx', role: 'code', size: [160, 16],
    ports: {},
    render(g) {
      g.append(s('rect', { x: 0, y: 0, width: 160, height: 16, fill: 'transparent' }), T_(160, 12, tx('rx_label'), 'ex-rx-t', { 'text-anchor': 'end' }));
      return {};
    },
  };

  /**
   * Context · model input. The base context (system prompt, CLAUDE.md, tool definitions) is always there, the same for
   * both calls; the conversation is copied in message by message. Details open in a dialog.
   */
  const CTXA = {
    id: 'ctxa', role: 'orch', size: [338, 560], resizable: true,
    ports: { rMsg: (W) => [W, MSGY.ctx[MSGY.i] ?? 205, 'r'], bIn: (W, H) => [254, H, 'b'] },
    render(g, w0, h0) {
      let W = w0, H = h0, parts = [], call = 0, status = '', req = null;
      const bg = box(W, H, 'ex-minput', 12);
      const ttl = tag(14, 22, tx('tag_ctxa'));
      const st = T_(14, 44, '', 'ex-ca-st');
      const btn = expandBtn(() => inspectPanel('Context · Model input', parts.flatMap((p) => (p.kind === 'msgs' ? p.rows.filter((m) => !m.pending).map(message)
        : [p.kind === 'sys' ? ['System prompt', tx('sp_text'), 'code'] : p.kind === 'md' ? ['Project instructions · CLAUDE.md', tx('md_text'), 'state']
          : ['Tool definitions', CA_TOOLS.map(([fn, d]) => fn + ' — ' + tx(d)).join('\n'), 'tool']]))));
      const body = s('g');
      g.append(bg, ttl, st, btn.g, body);
      let cy = [];
      /** One part: its name (and source), then its content; the conversation lists one row per message. */
      function section(p, y) {
        const [role, lab, src] = CA_SEC[p.kind], iw = W - 20;
        const sg = s('g', { class: `ex-ca-sec role-${role}`, transform: `translate(10,${y})` });
        const bgR = s('rect', { class: 'ex-ca-bg', x: 0, y: 0, width: iw, rx: 8 });
        const stripe = s('rect', { class: 'ex-ca-stripe', x: 0, y: 0, width: 4, rx: 2 });
        sg.append(bgR, stripe, T_(14, 17, tx(lab), 'ex-ca-h'));
        let yy;
        if (p.kind === 'tools') {
          sg.append(T_(166, 18, 'read_file · write_file · run_command', 'ex-ca-sig'));
          yy = 28;
        } else if (p.kind !== 'msgs') {
          const lines = p.kind === 'sys' ? ['You are an agent. When you need data, call a tool;', 'the runtime runs it and returns the result.'] : ['Read files with read_file; never guess their contents.', 'Answer in one sentence.'];
          sg.append(T_(166, 17, lines[0], 'ex-ca-t'), T_(166, 33, lines[1], 'ex-ca-t'), T_(14, 33, p.kind === 'md' ? 'CLAUDE.md' : 'Runtime', 'source-note'));
          yy = 41;
        } else {
          sg.appendChild(T_(iw - 10, 17, tx(src), 'ex-ca-src'));
          yy = 24;
          (p.rows || []).forEach((r, i) => {
            if (p.newFrom != null && i === p.newFrom) {
              sg.append(s('path', { class: 'ex-ca-newl', d: `M8,${yy + 9} H${iw - 8}` }),
                s('rect', { class: 'ex-ca-newb', x: iw / 2 - 62, y: yy + 1, width: 124, height: 16, rx: 8 }), T_(iw / 2, yy + 9.5, tx('ca_new'), 'ex-ca-new'));
              yy += 18;
            }
            const el = waRow(sg, r, iw - 16);
            el.setAttribute('transform', `translate(8,${yy})`);
            if (p.newFrom != null && i >= p.newFrom) el.classList.add('ex-ca-isnew');
            el.classList.toggle('flash', !!r.flash);
            r.el = el;
            cy.push(y + yy + ROW_H / 2);
            yy += ROW_H + 2;
          });
          yy += 2;
        }
        bgR.setAttribute('height', yy); stripe.setAttribute('height', yy);
        p.el = sg;
        body.appendChild(sg);
        return yy;
      }
      function draw() {
        bg.setAttribute('width', W);
        st.textContent = call ? tx(`ca_st_${status || 'done'}`, { n: call }) : tx('ca_empty');
        st.setAttribute('class', `ex-ca-st ${status || ''}`);
        body.innerHTML = '';
        st.setAttribute('x', 14 + tw(tx('tag_ctxa'), 10.5) * 1.12 + 16); st.setAttribute('y', 22);
        let y = 34;
        body.append(T_(14, y + 11, 'BASE CONTEXT', 'baseTitle'), T_(W - 16, y + 11, 'Same for both calls', 'ex-ca-src'));
        y += 18;
        cy = [];
        parts.forEach((p) => { y += section(p, y) + 4; });
        if (!parts.some((p) => p.kind === 'msgs')) {
          section({ kind: 'msgs', rows: [] }, y);
          body.append(T_(24, y + 49, 'Waiting for messages from the runtime', 'ex-ca-t'));
        }
        bg.setAttribute('height', Math.max(H, y + 4));
        MSGY.ctx = cy; if (MSGY.onChange) MSGY.onChange();
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 10},8)`);
        btn.set(false);
      }
      const fade = async (r, el) => {
        if (!el) return;
        el.style.opacity = 0;
        await r.tween(300 * SP(), (e) => { el.style.opacity = e; });
        el.style.opacity = '';
      };
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        /** o: { call, status, parts: [{ kind, rows, newFrom }], req }. Without parts: the base context alone. */
        reset(o) {
          o = o || {};
          parts = (o.parts || BASE_PARTS()).map((p) => Object.assign({}, p, { rows: (p.rows || []).map((x) => Object.assign({}, x)) }));
          call = o.call || 0; status = o.status || ''; req = o.req || null; draw(); notify();
        },
        /** One part arrives (a copy: the source keeps its original). */
        async add(r, kind, newFrom) {
          parts.push({ kind, rows: [], newFrom }); draw();
          await fade(r, parts[parts.length - 1].el);
        },
        /** The destination of a copy: an outlined, highlighted slot where the message will appear. */
        slot(row) {
          const p = parts.find((x) => x.kind === 'msgs');
          p.rows.forEach((x) => { x.flash = false; });
          p.rows.push(Object.assign({}, row, { pending: true, flash: true })); draw();
        },
        /** The copy has arrived: the slot fills in. */
        async fill(r) {
          const p = parts.find((x) => x.kind === 'msgs'), row = p.rows[p.rows.length - 1];
          row.pending = false; draw();
          await fade(r, row.el);
        },
        /** The base context lights up once: it is included as a whole, not copied part by part. */
        async pulse(r) {
          const rows = parts.slice(0, 3).map((p) => p.el.querySelector('.ex-ca-bg'));
          await r.tween(1150 * SP(), (v) => rows.forEach((x) => {
            x.style.strokeWidth = 1 + 1.6 * Math.sin(Math.PI * v);
            x.style.fill = 'color-mix(in srgb,var(--rc) ' + (8 + 23 * Math.sin(Math.PI * v)) + '%, var(--bg2))';
          }));
          rows.forEach((x) => x.removeAttribute('style'));
        },
        unflash() { parts.forEach((p) => (p.rows || []).forEach((x) => { x.flash = false; })); draw(); },
        status(x, n) { status = x; if (n) call = n; draw(); },
        setReq(q) { req = q; notify(); },
        get req() { return req; },
      };
      draw();
      return api;
    },
  };

  /** Function cards: one short row per signature; read_file last, right above the environment it reads. */
  const TOOLS = {
    id: 'tools', role: 'tool', size: [250, 164], resizable: true,
    ports: { exA: () => [8, 180, 'l'], resA: () => [8, 180, 'l'], readR2: (W) => [W / 2, 206, 'b'] },
    render(g, w0, h0) {
      let W = w0, H = h0;
      const FN = [['write', 'write_file(path, text)'], ['run', 'run_command(cmd)'], ['read', 'read_file(path)']];
      const STEP = 62, CH = 52;
      const st8 = { read: null, write: null, run: null }, pr = { read: 0, write: 0, run: 0 };
      const cards = {};
      function draw() {
        g.innerHTML = '';
        g.append(box(W, H, 'ex-box', 12), tag(12, 20, tx('tag_tools')));
        FN.forEach(([k, sig], i) => {
          const cg = s('g', { class: 'ex-fn', transform: `translate(8,${30 + i * STEP})` });
          const st = T_(W - 24, CH / 2 + 4, '', 'ex-fn-st');
          const prog = s('rect', { class: 'ex-fn-prog', x: 0, y: CH - 3, height: 3, width: 0, rx: 1.5 });
          cg.append(s('rect', { class: 'ex-fn-r', x: 0, y: 0, width: W - 16, height: CH, rx: 8 }), T_(12, CH / 2 + 4.5, sig, 'ex-fn-sig'), st, prog);
          g.appendChild(cg);
          cards[k] = { cg, st, prog };
        });
        paint();
      }
      function paint() {
        Object.keys(cards).forEach((k) => {
          const c = cards[k], state = st8[k];
          ['running', 'done', 'reading'].forEach((x) => c.cg.classList.toggle(x, x === state));
          c.st.textContent = state ? tx(`s_${state}`) : '';
          c.prog.setAttribute('width', state === 'done' ? W - 16 : (W - 16) * pr[k]);
        });
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        set(k, state) { st8[k] = state; pr[k] = 0; paint(); },
        prog(k, p) { pr[k] = p; paint(); },
        reset() { Object.keys(st8).forEach((k) => { st8[k] = null; pr[k] = 0; }); paint(); },
      };
      draw();
      return api;
    },
  };

  const FILE = ['Sales: 120', 'Costs: 80', 'Profit: 40'];
  const ENV = {
    id: 'env', role: 'tool', size: [274, 280], resizable: true,
    ports: { fileA: (W) => [W / 2, 0, 't'] },
    render(g, w, h0) {
      let lines = [];
      const state = { hl: -1, all: false };
      const api = {
        resize(w2, h2) { w = w2; h0 = h2; draw(); },
        hl(i) { state.hl = i; lines.forEach((l, j) => l.classList.toggle('on', j === i)); },
        all(on) { state.all = !!on; lines.forEach((l) => l.classList.toggle('read', !!on)); },
        reset() { api.hl(-1); api.all(false); },
      };
      function draw() {
      g.innerHTML = '';
      g.append(box(w, h0, 'ex-box', 12), tag(12, 20, tx('tag_env')));
      const f = s('g', { class: 'ex-file', transform: 'translate(12,34)' });
      f.append(s('rect', { class: 'ex-file-r', x: 0, y: 0, width: w - 24, height: 118, rx: 8 }),
        s('path', { class: 'ex-file-bar', d: `M0,8 Q0,0 8,0 H${w - 32} Q${w - 24},0 ${w - 24},8 V24 H0 Z` }),
        T_(10, 16.5, '▤ workspace/report.txt', 'ex-file-n'));
      lines = FILE.map((l, i) => {
        const lg = s('g', { class: 'ex-line', transform: `translate(0,${36 + i * 26})` },
          s('rect', { class: 'ex-line-hl', x: 4, y: 0, width: w - 32, height: 22, rx: 4 }),
          T_(16, 15, String(i + 1), 'ex-ln'), T_(38, 15, l, 'ex-line-t'));
        f.appendChild(lg);
        return lg;
      });
      // Other resources, one per row.
      g.append(f, T_(16, 184, `▤ ${tx('env_src')}`, 'ex-res'), T_(16, 212, `$ ${tx('env_shell')}`, 'ex-res'), T_(16, 240, `◍ ${tx('env_api')}`, 'ex-res'));
      api.hl(state.hl); api.all(state.all);
      }
      draw();
      return api;
    },
  };

  // Where each element is explained in depth: [kind, id, focus].
  const LINKS = {
    user: [['ch', 'human', 'oversight']],
    llm: [['ch', 'basics']],
    loop: [['ch', 'patterns', 'agents'], ['lab', 'patterns']],
    tools: [['ch', 'tools']],
    env: [['ch', 'sandbox']],
    ctxa: [['ch', 'ctxcost'], ['lab', 'context']], hist2: [['ch', 'ctxcost'], ['lab', 'context']], rx: [['ch', 'longrun', 'harnesses']],
  };
  // The explanation of these components is told under another name: the message history, the CLAUDE.md file.
  const INFO = { hist: 'hist2' };
  /** The model's neural network glyph; it relays while the model infers. */
  function network(x, active) {
    const net = s('g', { class: 'network' + (active ? ' live' : ''), transform: 'translate(' + (x - 95) + ',203)' });
    const columns = [[-8, 8], [-13, 0, 13], [-9, 9], [0]];
    columns.forEach((ys, i) => ys.forEach((y) => {
      if (!i) return;
      columns[i - 1].forEach((prev) => net.append(s('line', { x1: (i - 1) * 15, y1: prev, x2: i * 15, y2: y, class: 'synapse' })));
    }));
    columns.forEach((ys, i) => ys.forEach((y) => net.append(s('circle', { cx: i * 15, cy: y, r: 3.1, class: 'neuron col' + i, style: 'animation-delay:' + i * 0.14 + 's' }))));
    return net;
  }
  /** AI CHAT: a terminal; the question is typed at a block cursor, the agent's answer is typed below it. */
  const CHAT_C = {
    id: 'user', role: 'human', size: [1060, 99], resizable: true,
    ports: { bCx: () => [135, 101, 'b'], bAns2: () => [171, 100, 'b'] },
    render(g, w, h) {
      const question = T_(121, 56, '', 'terminalText question');
      const answer = T_(121, 83, '', 'terminalText answer');
      const cursor = s('rect', { x: 121, y: 43, width: 8, height: 16, class: 'cursorBlock' });
      const response = s('g', { class: 'answerLine' }, T_(20, 83, 'agent', 'terminalRole'), T_(94, 83, '>', 'terminalMark'), answer);
      const frame = box(w, h, 'chatbox', 10);
      g.append(frame, T_(19, 21, 'AI CHAT', 'terminalTitle'), s('path', { d: 'M0 30H1060', class: 'terminalDivider' }),
        T_(20, 56, 'user', 'terminalRole'), T_(94, 56, '>', 'terminalMark'), question, response, cursor);
      function reset() {
        question.textContent = ''; answer.textContent = ''; response.style.visibility = 'hidden';
        cursor.setAttribute('x', 121); cursor.setAttribute('y', 43); cursor.style.visibility = 'visible';
      }
      reset();
      return {
        resize(a, b) { frame.setAttribute('width', a); frame.setAttribute('height', b); },
        reset,
        async type(r, prefix, text, cls) {
          const agent = cls === 'ans', line = agent ? answer : question;
          if (agent) response.style.visibility = 'visible';
          cursor.setAttribute('y', agent ? 70 : 43); cursor.setAttribute('x', 121); cursor.style.visibility = 'visible';
          let length = -1;
          await r.tween((agent ? 1050 : 2120) * SP(), (e, t) => {
            const index = Math.min(text.length, Math.floor(t * (text.length + 1)));
            if (length === index) return;
            length = index; line.textContent = text.slice(0, index);
            cursor.setAttribute('x', 122 + line.getComputedTextLength());
          });
          cursor.style.visibility = 'hidden';
        },
      };
    },
  };
  /** The agent loop as a horizontal flowchart; the control token travels along the lit link. */
  const LOOP_C = {
    id: 'loop', role: 'code', size: [1060, 226], resizable: true,
    ports: { recv: () => [24, 74, 'l'], deliver: () => [946, 48, 't'], exec: () => [1033, 174, 'r'], recR: () => [303, 200, 'b'], decL: () => [722, 48, 't'] },
    render(g) {
      const nodes = { recv: [24, 48, 152, 'Receive'], build: [216, 48, 174, 'Build input'], call: [435, 48, 154, 'Call LLM'], decide: [638, 48, 168, 'Tool call?'], deliver: [859, 48, 174, 'Deliver answer'], run: [859, 148, 174, 'Run tool'], record: [216, 148, 174, 'Record result'] };
      const links = { first: 'M176 74H213', call: 'M390 74H432', decide: 'M589 74H635', deliver: 'M806 74H856', run: 'M722 100V114Q722 124 732 124H936Q946 124 946 134V145', record: 'M859 174H393', again: 'M303 148V103' };
      const buttons = {}, tracks = {};
      g.append(box(1060, 226, 'ex-box primaryBox', 16), T_(23, 28, 'AGENT LOOP', 'flowTitle'), T_(165, 28, 'CONTROL FLOW', 'flowSub'));
      for (const [key, d] of Object.entries(links)) {
        const path = s('path', { d, class: 'flowLink ' + key, 'marker-end': 'url(#ex-ar-code)' });
        g.append(path); tracks[key] = path;
      }
      const label = (x, y, v) => T_(x, y, v, 'routeNote');
      g.append(label(819, 63, 'No'), label(780, 115, 'Yes'), label(315, 128, 'Next call'), label(601, 164, 'Result'));
      for (const [key, [x, y, width, title]] of Object.entries(nodes)) {
        const node = s('g', { class: 'flowNode ' + key }, s('rect', { x, y, width, height: 52, rx: key === 'decide' ? 9 : 16 }), T_(x + width / 2, y + 32, title, 'flowText', { 'text-anchor': 'middle' }));
        buttons[key] = node; g.append(node);
      }
      let at = null;
      function put(k) {
        const edge = k === 'build' ? (at === 'record' ? 'again' : 'first') : k;
        for (const [name, node] of Object.entries(buttons)) node.classList.toggle('current', name === k);
        for (const [name, path] of Object.entries(tracks)) path.classList.toggle('lit', name === edge);
        at = k;
      }
      return {
        set: put,
        reset() { put(null); },
        inlet(on) { buttons.decide.classList.toggle('response', on); },
        async go(r, k) {
          const edge = k === 'build' ? (at === 'record' ? 'again' : 'first') : k;
          if (at === k || !tracks[edge]) { put(k); return; }
          const route = tracks[edge], distance = route.getTotalLength(), dot = s('circle', { r: 5, class: 'ex-tok' });
          route.classList.add('lit'); g.append(dot);
          try { await r.tween((k === 'record' ? 950 : 410) * SP(), (t) => { const p = route.getPointAtLength(distance * t); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); }); } finally { dot.remove(); }
          put(k);
        },
      };
    },
  };
  /** Model inference: input tray → the LLM chip with its network → output tray. */
  const LLM_C = {
    id: 'llm', role: 'orch', size: [1060, 159], resizable: true, ports: { iT4: () => [254, 30, 't'], oT4: () => [1046, 94, 'r'] },
    render(g) {
      let input = [], output = [], req = null, res = null, num = 0, note = '', busy = false, flow = '';
      function draw() {
        const tray = (x, w, active) => s('rect', { x, y: 30, width: w, height: 117, rx: 10, class: 'ex-tray-r ' + (active ? 'lit' : '') });
        g.replaceChildren(box(1060, 159, 'ex-llm', 14), tag(16, 21, 'Model · Inference'), T_(1044, 21, num ? 'CALL ' + num : '', 'callnum'), tray(14, 490, flow === 'in'), tray(735, 311, flow === 'out'),
          T_(28, 49, 'INPUT · THIS CALL', 'micro'), T_(750, 49, 'OUTPUT', 'micro'));
        if (input.length) input.forEach((v, i) => g.append(T_(28, 65 + 15 * i, v.text || v, 'ex-tray-t ' + v.cls)));
        else g.append(T_(28, 98, note ? 'Nothing retained between calls' : 'Waiting for model input', 'modelnote'));
        const net = network(689, busy);
        net.setAttribute('transform', 'translate(597,66)');
        g.append(s('path', { d: 'M504 91H548 M691 91H732', stroke: 'var(--c-orch)', 'stroke-width': 2, 'marker-end': 'url(#ex-ar-orch)' }),
          s('rect', { x: 550, y: 36, width: 140, height: 106, rx: 16, class: 'chip ' + (busy ? 'busy' : '') }), net,
          T_(620, 106, 'LLM', 'neuralTitle', { 'text-anchor': 'middle' }), T_(620, 128, busy ? 'Inferring…' : 'Stateless', 'neuralState', { 'text-anchor': 'middle' }));
        if (output.length) g.append(T_(750, 82, num === 1 ? 'TOOL CALL' : 'TEXT', 'micro'), T_(750, 107, num === 1 ? 'read_file("report.txt")' : tx('a_text'), 'outValue'));
        else g.append(T_(750, 97, busy ? 'Generating…' : '—', 'modelnote'));
      }
      draw();
      return {
        setIn(v, n) { input = v; num = n; draw(); notify(); }, setOut(v) { output = v; draw(); notify(); }, setRequest(q, a) { req = q; res = a; notify(); },
        flow(f) { flow = f; draw(); }, busy(v) { busy = v; draw(); }, note(v) { note = v; draw(); },
        get full() { return { in: input.map((i) => i.text), out: output.map((i) => i.text), req, res }; },
      };
    },
  };
  /* ---------- Layout ---------- */
  // The chat on top, the agent loop, context and history side by side, the model at the bottom;
  // tools and environment in the right column, which also holds the event number and the operation label.
  const VW = 1410, VH = 938;
  const LAY = {
    user: { x: 36, y: 8, w: 1060, h: 99 }, loop: { x: 36, y: 145, w: 1060, h: 226 },
    hist: { x: 642, y: 431, w: 454, h: 310 }, ctxa: { x: 36, y: 431, w: 546, h: 310 },
    llm: { x: 36, y: 768, w: 1060, h: 159 }, tools: { x: 1140, y: 139, w: 250, h: 232 },
    env: { x: 1140, y: 431, w: 250, h: 310 }, rx: { x: 923, y: 746 },
  };
  // Every operation label sits in the right column, under the event number.
  const LBL = Object.fromEntries(['user', 'loop', 'hist', 'ctxa', 'llm', 'tools', 'env', 'rx'].map((k) => [k, [1265, 67, 'c']]));
  const COMPS = [CHAT_C, LOOP_C, LLM_C, RXPT, HIST, TOOLS, ENV, CTXA];
  // Wires: [id, from port, to port, kind, the points in between].
  const WIRES = [
    ['req2', 'user.bCx', 'loop.recv', 'data', () => [[171, 117], 'Q171,125 163,125', [27, 126], 'Q17,126 17,136', [17, 209], 'Q17,219 27,219']],
    ['ans2', 'loop.deliver', 'user.bAns2', 'data', () => [[982, 135], 'Q982,127 974,127', [212, 127], 'Q207,127 207,122']],
    ['exec2', 'loop.exec', 'tools.exA', 'exec', () => []],
    ['res2', 'tools.resA', 'loop.exec', 'data', () => []],
    ['rec3', 'loop.recR', 'hist.tRec5', 'data', () => [[339, 389], 'Q339,401 351,401', [850, 401], 'Q862,401 862,413']],
    ['read2', 'tools.readR2', 'env.fileA', 'exec', () => []],
    ['msg3', 'hist.lMsg', 'ctxa.rMsg', 'data', (a, b) => (Math.abs(a.y - b.y) < 18 ? [] : [[620, a.y], `Q612,${a.y} 612,${a.y + Math.sign(b.y - a.y) * 8}`, [612, b.y - Math.sign(b.y - a.y) * 8], `Q612,${b.y} 604,${b.y}`])],
    ['in3', 'ctxa.bIn', 'llm.iT4', 'data', () => []],
    ['out3', 'llm.oT4', 'loop.decL', 'data', () => [[1109, 862], 'Q1119,862 1119,852', [1119, 170], 'Q1119,160 1109,160', [768, 160], 'Q758,160 758,170']]
  ];

  /* ------------------------------------------------------------------ */
  /* Page                                                                */
  /* ------------------------------------------------------------------ */
  A.renderHome = function () {
    const V = A.viz;
    const D = (ms) => ms * SP();

    const svg = s('svg', { class: 'ex-svg', viewBox: `0 0 ${VW} ${VH}`, role: 'img', 'aria-label': A.t('home.title') });
    svg.style.aspectRatio = `${VW} / ${VH}`;
    svg.classList.add('tiered');
    const info = h('div', { class: 'ex-info', hidden: true });
    const stage = h('div', { class: 'ex-stage' }, svg, info);
    // The playback panel sits above the diagram and stays pinned while the tall diagram scrolls under it.
    const ctrl = h('div', { class: 'ex-ctrl' });
    const page = h('div', { class: 'page ex ex-fit layers ex-home' },
      h('header', { class: 'ex-head' }, h('h1', { class: 'ex-q' }, A.t('home.title'))), ctrl, stage);

    const clock = new V.Clock();
    const S = new Scene(svg, clock);
    S.lFrames.append(T_(1265, 32, 'EXECUTION', 'sidePhase', { 'text-anchor': 'middle' }));
    COMPS.forEach((d) => S.add(d));
    WIRES.forEach(([id, a, b, k, via]) => S.wire(id, a, b, k, via));
    S.layout(LAY);
    const C = (id) => S.c.get(id).api;
    const user = C('user'), llm = C('llm'), hist = C('hist'), loop = C('loop'), tools = C('tools'), env = C('env'), ctxa = C('ctxa');
    // The copy wire follows the rows it links: re-route it whenever a row moves.
    MSGY.onChange = () => S.route(S.w.get('msg3'));

    /* ---- hover: the component and its immediate relationships; click: explanation ---- */
    const infoKey = (id) => INFO[id] || id;
    let pinned = null;
    function linkEl([kind, id, focus]) {
      if (kind === 'lab') { const l = A.labs[id]; return l ? h('a', { href: `#/lab/${id}` }, t('labLink', { title: l.title })) : null; }
      const c = A.chapterById(id);
      return c ? h('a', { href: `#/ch/${id}${focus ? `/${focus}` : ''}` }, t('chLink', { num: A.pad2(c.num), title: c.title })) : null;
    }
    function highlight(id) {
      svg.querySelectorAll('.ex-hl,.ex-nb,.ex-whl').forEach((x) => x.classList.remove('ex-hl', 'ex-nb', 'ex-whl'));
      svg.classList.toggle('ex-hov', !!id);
      if (!id) return;
      S.c.get(id).el.classList.add('ex-hl');
      const nb = new Set();
      S.w.forEach((w) => {
        if (w.a === id || w.b === id) { w.el.classList.add('ex-whl'); nb.add(w.a === id ? w.b : w.a); }
      });
      nb.forEach((n) => { const c = S.c.get(n); if (c) c.el.classList.add('ex-nb'); });
    }
    /** Everything below the header: it depends on the simulation state and is re-read when that changes. */
    function infoBody(id) {
      const key = infoKey(id);
      const empty = id === 'llm' && !llm.full.req && !llm.full.in.length && !llm.full.out.length;
      return [
        h('p', { class: 'ex-info-text' }, tx(`i_${key}`)),
        id === 'llm' && llm.full.req
          ? h('div', null, h('div', { class: 'ex-info-sub' }, tx('req_h')), h('pre', { class: 'ex-info-pre' }, JSON.stringify(llm.full.req, null, 2)),
            llm.full.res ? h('div', { class: 'ex-info-sub' }, tx('res_h')) : null,
            llm.full.res ? h('pre', { class: 'ex-info-pre' }, JSON.stringify(llm.full.res, null, 2)) : null,
            h('p', { class: 'ex-info-note' }, tx('req_note2')))
          : id === 'llm' && (llm.full.in.length || llm.full.out.length)
            ? h('pre', { class: 'ex-info-pre' }, [tx('tag_llm_in').toUpperCase(), ...llm.full.in.map((l) => `  ${l}`), '', tx('tag_llm_out').toUpperCase(), ...llm.full.out.map((l) => `  ${l}`)].join('\n'))
            : null,
        empty ? h('p', { class: 'ex-info-note' }, tx('llm_empty')) : null,
        id === 'ctxa' && ctxa.req
          ? h('div', null, h('div', { class: 'ex-info-sub' }, tx('ctx_req_h')), h('pre', { class: 'ex-info-pre' }, JSON.stringify(ctxa.req, null, 2)),
            h('p', { class: 'ex-info-note' }, tx('req_note2')))
          : null,
        h('div', { class: 'ex-info-links' }, (LINKS[key] || []).map(linkEl))].filter(Boolean);
    }
    /** What a state-dependent inspector shows: when this is unchanged, the open card is left alone. */
    const infoSig = (id) => (id === 'llm' ? JSON.stringify(llm.full) : id === 'ctxa' ? JSON.stringify(ctxa.req) : '');
    const wideCard = (id) => info.classList.toggle('wide', (id === 'llm' && !!llm.full.req) || (id === 'ctxa' && !!ctxa.req));
    let shownSig = null;
    function showInfo(id) {
      pinned = id;
      info.innerHTML = '';
      info.hidden = !id;
      wideCard(id);
      if (!id) return;
      const key = infoKey(id), c = S.c.get(id);
      info.append(h('div', { class: 'ex-info-top' },
        h('b', { class: `ex-info-name role-${c.role}` }, h('i'), tx(`n_${key}`)),
        h('button', { type: 'button', class: 'ex-info-x', 'aria-label': t('close'), title: t('close'), onclick: () => showInfo(null) }, '✕')),
      ...infoBody(id));
      shownSig = infoSig(id);
      placeInfo();
    }
    /** A pinned inspector follows playback (forward, back, autoplay, restart): it never shows a later step. */
    function refreshInfo() {
      if (!pinned) return;
      const sig = infoSig(pinned);
      if (sig === shownSig) return;
      shownSig = sig;
      const keep = info.scrollTop;
      [...info.children].slice(1).forEach((n) => n.remove());
      wideCard(pinned);
      info.append(...infoBody(pinned));
      info.scrollTop = keep;
      placeInfo();
    }
    let infoRaf = 0;
    BUS.fn = () => { if (pinned && !infoRaf) infoRaf = requestAnimationFrame(() => { infoRaf = 0; refreshInfo(); }); };
    /**
     * The diagram is taller than the screen: the inspector opens inside the visible part of the diagram
     * (page or fullscreen stage scrolled). It prefers free space beside the selected component and takes that
     * width; only when there is none does it overlay the side and half away from the component.
     */
    function placeInfo() {
      ['top', 'bottom', 'left', 'right', 'maxHeight', 'width'].forEach((k) => { info.style[k] = ''; });
      if (!pinned || info.hidden || getComputedStyle(info).position === 'fixed') return;
      const sr = stage.getBoundingClientRect();
      // The visible part of the diagram starts under the pinned playback panel.
      const vt = Math.max(sr.top, ctrl.getBoundingClientRect().bottom, 0), vb = Math.min(sr.bottom, window.innerHeight);
      if (vb - vt < 120) return;
      const off = isFull ? stage.scrollTop : 0; // the fullscreen stage scrolls itself
      const PAD = 12, MIN_W = 280, MIN_H = 220, maxW = info.classList.contains('wide') ? 620 : 400;
      const c = S.c.get(pinned).el.getBoundingClientRect();
      const spaceR = sr.right - c.right - 2 * PAD, spaceL = c.left - sr.left - 2 * PAD;
      const spaceT = Math.min(c.top, vb) - vt - 2 * PAD, spaceB = vb - Math.max(c.bottom, vt) - 2 * PAD;
      const away = (c.left + c.right) / 2 < (sr.left + sr.right) / 2; // true: the component is on the left
      let x, w, y, maxH = vb - vt - 2 * PAD, mode;
      // 1. beside the component, as wide as the free space allows
      if (spaceR >= MIN_W || spaceL >= MIN_W) {
        mode = 'side';
        const right = spaceR >= spaceL;
        w = Math.min(maxW, right ? spaceR : spaceL);
        x = right ? c.right - sr.left + PAD : c.left - sr.left - PAD - w;
      } else {
        // 2. above or below it, over the inactive part of the diagram; 3. otherwise overlay away from it
        w = Math.min(maxW, sr.width - 2 * PAD);
        x = away ? sr.width - PAD - w : PAD;
        mode = Math.max(spaceT, spaceB) >= MIN_H ? (spaceT >= spaceB ? 'above' : 'below') : 'over';
        if (mode === 'above') maxH = spaceT; else if (mode === 'below') maxH = spaceB;
      }
      info.style.width = `${w}px`; info.style.left = `${x}px`; info.style.right = 'auto';
      info.style.maxHeight = `${maxH}px`;
      const ih = info.offsetHeight;
      if (mode === 'side') y = Math.min(Math.max(vt + PAD, c.top), vb - PAD - ih); // level with the component
      else if (mode === 'above') y = Math.min(c.top, vb) - PAD - ih;
      else if (mode === 'below') y = Math.max(c.bottom, vt) + PAD;
      else y = (c.top + c.bottom) / 2 > (vt + vb) / 2 ? vt + PAD : vb - PAD - ih;
      info.style.bottom = 'auto';
      info.style.top = `${Math.max(vt + PAD, y) - sr.top + off}px`;
    }
    const onView = () => { if (pinned) placeInfo(); };
    window.addEventListener('scroll', onView, { passive: true });
    window.addEventListener('resize', onView);
    stage.addEventListener('scroll', onView, { passive: true });
    S.c.forEach((c, id) => {
      const el = c.el;
      el.addEventListener('pointerenter', () => highlight(id));
      el.addEventListener('pointerleave', () => highlight(null));
      el.addEventListener('focus', () => highlight(id));
      el.addEventListener('blur', () => highlight(null));
      A.clickable(el, (e) => { e.stopPropagation(); showInfo(pinned === id ? null : id); });
      el.setAttribute('aria-label', tx(`n_${infoKey(id)}`));
    });
    // Frames sit behind everything: only their border and label take the pointer.
    svg.addEventListener('click', (e) => { if (e.target === svg) showInfo(null); });

    // The details of the history and the context, in a modal dialog; playback pauses while it is open.
    const dialog = h('dialog', { class: 'inspect', 'aria-labelledby': 'panel-title' });
    page.append(dialog);
    dialog.onclick = (e) => { if (e.target === dialog) dialog.close(); };
    inspectPanel = (name, rows) => {
      showInfo(null); clock.pause(); sync();
      const close = h('button', { class: 'icon-btn', 'aria-label': 'Close details', onclick: () => dialog.close() }, '✕');
      const content = h('div', { class: 'inside' }, h('header', null, close, h('small', null, 'EVENT ' + cur + ' / ' + N), h('h2', { id: 'panel-title' }, name)));
      if (!rows.length) content.append(h('p', null, name === 'Message history' ? 'No messages yet.' : 'No input assembled yet.'));
      for (const [role, txt, color, raw] of rows) {
        content.append(h('section', { class: 'item role-' + color }, h('small', null, role.toUpperCase()), h('pre', null, txt), raw ? h('details', null, h('summary', null, 'JSON'), h('pre', null, raw.join('\n'))) : null));
      }
      dialog.replaceChildren(content); dialog.showModal(); dialog.scrollTop = 0; close.focus();
    };
    /** Space plays or pauses, ←/→ move one event (the same functions as the buttons), Esc closes the inspector, then fullscreen. */
    const onKey = (e) => {
      if (dialog.open) return;
      const tg = e.target || {};
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName || '') || tg.isContentEditable || document.querySelector('.palette-back')) return;
      if (e.key === 'Escape' && pinned) showInfo(null);
      else if (e.key === 'Escape' && isFull) { setFull(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
      else if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        // A focused control elsewhere (sidebar, inspector) keeps its own keys; inside the panel Space means play/pause.
        if (info.contains(tg) || (/^(BUTTON|A)$/.test(tg.tagName || '') && !ctrl.contains(tg))) return;
        e.preventDefault();
        if (e.key === ' ') act.play();
        else act.goTo(cur + (e.key === 'ArrowRight' ? 1 : -1));
      }
    };
    document.addEventListener('keydown', onKey);

    /* ---- fullscreen: the page itself fills the screen; controls and state stay ---- */
    let isFull = false;
    const fsBtn = h('button', { type: 'button', class: 'ex-pb' });
    function setFull(on) {
      isFull = on;
      page.classList.toggle('ex-full', on);
      document.body.classList.toggle('ex-fullscreen', on);
      fsBtn.replaceChildren(icon(on ? 'fsOff' : 'fsOn'));
      const lbl = tx(on ? 'fs_close' : 'fs_open');
      fsBtn.title = `${lbl}${on ? ' (Esc)' : ''}`; fsBtn.setAttribute('aria-label', lbl);
      fsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      requestAnimationFrame(fit);
    }
    fsBtn.onclick = () => {
      if (!isFull) { setFull(true); if (page.requestFullscreen) page.requestFullscreen().catch(() => {}); }
      else { setFull(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    };
    /**
     * The diagram takes the largest size at which it fits the free part of the screen (or the fullscreen stage),
     * but never shrinks below MIN_K: below that, legibility wins and the page scrolls.
     */
    const MIN_K = 0.638, MIN_K_FULL = 0.61, MAX_K = 1.1;
    function fit() {
      const avW = stage.clientWidth - 3;
      const avH = isFull ? stage.clientHeight - 2 : window.innerHeight - (stage.getBoundingClientRect().top + window.scrollY) - 14;
      const k = Math.max(isFull ? MIN_K_FULL : MIN_K, Math.min(MAX_K, avW / VW, avH / VH));
      svg.style.width = `${Math.round(VW * k)}px`; svg.style.height = `${Math.round(VH * k)}px`;
      if (pinned) placeInfo();
    }
    window.addEventListener('resize', fit); A._mounts.push(fit);
    const onFs = () => { if (!document.fullscreenElement && isFull) setFull(false); requestAnimationFrame(fit); };
    // Re-fit when the panel above the diagram changes height (a longer description, a narrower window).
    const sizing = new ResizeObserver(fit);
    sizing.observe(ctrl); sizing.observe(page.querySelector('.ex-head'));
    A._cleanups.push(() => sizing.disconnect());
    document.addEventListener('fullscreenchange', onFs);
    setFull(false);

    /* ------------------------------------------------------------------ */
    /* The run: still() draws the paused picture, run() animates it         */
    /* ------------------------------------------------------------------ */
    const ROWS = {
      user: { role: 'user', text: tx('q_text') },
      call: { role: 'assistant', text: 'tool_use read_file(path="report.txt")', tag: tx('t_proposed'), tagKind: 'proposed', body: ['{ "type": "tool_use", "name": "read_file",', '  "input": { "path": "report.txt" } }'] },
      result: { role: 'tool', text: 'Sales: 120 ⏎ Costs: 80 ⏎ Profit: 40', lines: FILE, tag: tx('t_executed'), tagKind: 'executed', body: ['{ "type": "tool_result", "content":', '  "Sales: 120\\nCosts: 80\\nProfit: 40" }'] },
      answer: { role: 'assistant', text: tx('a_text') },
    };
    const OUT1 = [{ text: 'tool_use', cls: 'call' }, { text: 'read_file', cls: 'call' }, { text: '{ "path": "report.txt" }', cls: 'call' }];
    const OUT2 = [{ text: 'text', cls: 'ans' }, ...wrap(`"${tx('a_text')}"`, 28).map((x) => ({ text: x, cls: 'ans' }))];
    /* What the context holds for each call, and the matching simulated request. */
    const CU = { role: 'user', text: tx('q_text') };
    const CC = { role: 'assistant', text: 'tool_use read_file(path="report.txt")', body: ROWS.call.body };
    const CR = { role: 'tool', text: 'Sales: 120 ⏎ Costs: 80 ⏎ Profit: 40', lines: FILE, body: ROWS.result.body };
    const msgsOf = (n) => (n === 1 ? [CU] : [CU, CC, CR]);
    // The model's input tray lists exactly the parts of the context, in the same order.
    const INA = [{ text: tx('in_sp'), cls: 'sp' }, { text: tx('in_md'), cls: 'sys' }, { text: tx('in_tl'), cls: 'tools' }, { text: tx('in_user'), cls: 'user' }];
    const INB = [...INA, { text: tx('in_call'), cls: 'call' }, { text: tx('in_res'), cls: 'res' }];
    const inOf = (n) => (n === 1 ? INA : INB);
    const DEFS = CA_TOOLS.map(([sig, d, sch]) => {
      const props = JSON.parse(sch);
      Object.keys(props).forEach((k) => { props[k] = { type: props[k] }; });
      return { name: sig.split('(')[0], description: tx(d), input_schema: { type: 'object', properties: props, required: Object.keys(props) } };
    });
    const W_CALL = { type: 'tool_use', id: 'toolu_01', name: 'read_file', input: { path: 'report.txt' } };
    const wideReq = (n) => ({
      model: 'illustrative-model',
      system: tx('sp_text'),
      project_instructions: { source: 'CLAUDE.md', text: tx('md_text') },
      tools: DEFS,
      messages: [{ role: 'user', content: tx('q_text') },
        ...(n === 2 ? [{ role: 'assistant', content: [W_CALL] }, { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'toolu_01', content: FILE.join('\n') }] }] : [])],
    });
    const wideRes = (n) => (n === 1 ? { role: 'assistant', content: [W_CALL], stop_reason: 'tool_use' }
      : { role: 'assistant', content: [{ type: 'text', text: tx('a_text') }], stop_reason: 'end_turn' });

    function clean() {
      S.clearFx();
      S.c.forEach((c, id) => S.badge(id, null));
      loop.reset(); loop.inlet(false); tools.reset(); env.reset(); user.reset();
      llm.busy(false); llm.setIn([], null); llm.setOut([]); llm.setRequest(null, null); llm.note(null); llm.flow(null);
      hist.flash(false); hist.reset([]); MSGY.i = 0; ctxa.reset();
    }
    /** A payload travels along its wire; the sender, then the receiver, is the one lit component. */
    const send = (a, b, o) => {
      if (a === 'tools' && b === 'loop') o.dur = 400;
      S.cool();
      S.focus(a, [b]);
      return S.send(a, b, o).then(() => { S.focus(b, [a]); });
    };
    /** An event boundary: the player may stop here; then the previous event's hot wires cool down. The run paces itself with look() and hold(). */
    const beat = async (r) => { await r.step(); S.cool(); loop.inlet(false); };
    /** Anticipation: show where to look and name the operation, a moment before it happens. */
    const look = async (r, primary, secondary, lbl) => {
      // While an operation starts, the component that initiates it is the lit one.
      const origin = ({ l_recv: 'user', l_rt_append_q: 'loop', l_call: 'ctxa', l_call2: 'ctxa', l_resp_ret: 'llm', l_append_asst: 'loop', l_return: 'loop', l_exec: 'loop', l_append: 'loop' }[lbl]);
      if (origin) S.focus(origin, [primary, ...secondary]); else S.focus(primary, secondary);
      S.label(lbl ? tx(lbl) : null, LBL[primary], S.c.get(primary).role);
      await r.wait(D(500));
    };
    /** Observation: hold the result. */
    const hold = (r, ms) => r.wait(D(ms || 1200));

    const EXEC = {
        steps: 11,
        still() { user.reset(); hist.reset([]); ctxa.reset(); llm.setIn([], null); llm.setOut([]); loop.reset(); },
        async run(r) {
          /** The runtime assembles the context; the originals stay where they are. */
          const assemble = async (n) => {
            env.all(false);
            await look(r, 'loop', ['ctxa'], n === 1 ? 'l_build' : 'l_build2'); await loop.go(r, 'build');
            // The base context is included as a whole; only the conversation is copied message by message.
            ctxa.reset({ call: n, status: 'building' });
            await look(r, 'ctxa', [], 'l_copy_sys');
            await ctxa.pulse(r);
            await look(r, 'hist', ['ctxa'], 'l_copy_msgs');
            await ctxa.add(r, 'msgs', n === 2 ? 1 : null);
            const ms = msgsOf(n);
            for (let i = 0; i < ms.length; i++) {
              MSGY.i = i;
              hist.flash(true, (x, j) => j === i); ctxa.slot(ms[i]);
              await hold(r, 400);
              await send('hist', 'ctxa', { role: ROW_ROLE[ms[i].role], dur: 1100 });
              await ctxa.fill(r);
              await hold(r, 500);
            }
            hist.flash(false); ctxa.unflash();
            ctxa.status('done'); ctxa.setReq(wideReq(n));
            await look(r, 'ctxa', [], n === 1 ? 'l_ctx_done' : 'l_ctx_done2');
            await hold(r, 2000);
          };
          /** The assembled context travels into the model's input tray. */
          const invoke = async (n) => {
            await look(r, 'llm', ['ctxa', 'loop'], n === 1 ? 'l_call' : 'l_call2'); await loop.go(r, 'call');
            llm.note(null); ctxa.status('sent'); llm.flow('in');
            await send('ctxa', 'llm', { role: 'orch', dur: 1500 });
            llm.setIn(inOf(n), n); llm.setRequest(wideReq(n), null);
            llm.busy(true); await r.wait(D(1400)); llm.busy(false);
            await hold(r, 1000);
          };
          /**
           * The response returns to the runtime, never straight into the history: A the model generates,
           * B the response travels the whole return path to the loop's "tool call?" decision, C the loop processes it,
           * D the loop appends it (once).
           * Both trays stay full until then.
           */
          const respond = async (n) => {
            await look(r, 'llm', [], n === 1 ? 'l_req' : 'l_answer');
            llm.busy(true); llm.setOut(n === 1 ? OUT1 : OUT2, n === 1 ? 'call' : 'text'); llm.setRequest(wideReq(n), wideRes(n));
            await r.wait(D(900)); llm.busy(false);
            await hold(r, 600);
            await look(r, 'loop', ['llm', 'rx'], 'l_resp_ret'); llm.flow('out');
            await send('llm', 'loop', { role: 'orch', dur: 2200 }); loop.inlet(true);
            loop.set('decide');
            await hold(r, 700);
            S.cool(); llm.flow(null); loop.inlet(false);
            await look(r, 'loop', ['llm'], 'l_processing');
            await hold(r, 1100);
            await look(r, 'hist', ['loop'], 'l_append_asst');
            await send('loop', 'hist', { role: 'orch', dur: 1400 });
            await hist.add(r, n === 1 ? ROWS.call : ROWS.answer);
            await hold(r, 1600);
          };
          /** Only after the response is recorded: the model's trays empty, nothing is kept. */
          const forget = async () => {
            await look(r, 'llm', [], 'l_cleared');
            llm.setIn([], null); llm.setOut([]); llm.setRequest(null, null); llm.note(tx('llm_none'));
            await hold(r, 1500);
          };
          // 1. The question, appended to the history by the runtime.
          await beat(r);
          await look(r, 'user', [], 'l_ask');
          await user.type(r, '', tx('q_text'), 'question'); await hold(r, 550);
          await look(r, 'loop', ['user'], 'l_recv'); await loop.go(r, 'recv');
          await send('user', 'loop', { role: 'human', dur: 1300 });
          await look(r, 'hist', ['loop'], 'l_rt_append_q');
          await send('loop', 'hist', { role: 'human', dur: 1500 });
          await hist.add(r, ROWS.user);
          await hold(r, 1000);
          // 2–4. First call: assemble, invoke, record the response.
          await beat(r); await assemble(1);
          await beat(r); await invoke(1);
          await beat(r); await respond(1);
          // 5. The model forgets; the runtime executes the tool call.
          await beat(r); await forget();
          await look(r, 'loop', ['hist'], 'l_decide_yes'); await loop.go(r, 'decide'); S.badge('loop', tx('yes'), 'orch');
          await hold(r, 900); S.badge('loop', null);
          await look(r, 'tools', ['loop'], 'l_exec'); await loop.go(r, 'run'); tools.set('read', 'running');
          await send('loop', 'tools', { role: 'code', dur: 1200 });
          await hold(r, 1000);
          // 6. The function reads the file.
          await beat(r);
          await look(r, 'env', ['tools'], 'l_read'); tools.set('read', 'reading');
          await send('tools', 'env', { role: 'code', dur: 1200 });
          for (let i = 0; i < 3; i++) { env.hl(i); tools.prog('read', (i + 1) / 3); await r.wait(D(500)); }
          env.hl(-1); env.all(true);
          await hold(r, 1200);
          // 7. The result goes back to the runtime, which appends it to the history.
          await beat(r);
          await look(r, 'tools', ['env'], 'l_read');
          await send('env', 'tools', { role: 'tool', dur: 1300 });
          tools.set('read', 'done');
          await look(r, 'tools', ['loop'], null); S.label('Returning tool result', LBL.tools, 'tool');
          await send('tools', 'loop', { role: 'tool', dur: 600 }); await loop.go(r, 'record');
          await hold(r, 450); await look(r, 'hist', ['loop'], 'l_append');
          await send('loop', 'hist', { role: 'tool', dur: 1400 });
          await hist.add(r, ROWS.result);
          await hold(r, 1500);
          // 8–10. Second call: a new, larger context.
          await beat(r); await assemble(2);
          await beat(r); await invoke(2);
          await beat(r); await respond(2);
          // 11. Delivered.
          await beat(r); await forget();
          await look(r, 'loop', ['hist'], 'l_decide_no'); await loop.go(r, 'decide'); S.badge('loop', tx('no'), 'orch');
          await hold(r, 900); S.badge('loop', null);
          await look(r, 'user', ['loop'], 'l_return'); await loop.go(r, 'deliver');
          await send('loop', 'user', { role: 'orch', dur: 1300 });
          await user.type(r, '', tx('a_text'), 'ans'); S.cool();
          await hold(r, 1500); S.focus(null); S.label(null);
        },
    };

    /* ------------------------------------------------------------------ */
    /* Player: one run script. Play animates it; every jump replays it      */
    /* instantly up to the chosen event boundary, so a state never depends  */
    /* on how it was reached and nothing can queue.                        */
    /* ------------------------------------------------------------------ */
    const N = EXEC.steps;
    const SPEEDS = [1, 1.5, 2, 0.5];
    const saved = A.store.get('speed', 1);
    clock.speed = SPEEDS.includes(saved) ? saved : 1;
    let cur = 0; // the event shown: being animated, or completed while paused at its end
    let running = false, done = false;
    const CANCEL = V.CANCEL;

    /** One api per run: once a newer run starts, the old one stops at its next wait or boundary. */
    const makeApi = (gen, target) => {
      let n = 0;
      const live = () => { if (gen !== clock.gen) throw CANCEL; };
      return {
        wait: (ms) => (gen !== clock.gen ? Promise.reject(CANCEL) : clock.wait(ms)),
        tween: (ms, fn, e) => (gen !== clock.gen ? Promise.reject(CANCEL) : clock.tween(ms, fn, e)),
        async step() {
          live();
          // The jump target is reached: the picture is event `target`, completed. Stop here until Play.
          if (clock.instant && n === target) { clock.instant = false; settle(); await clock.whenPlaying(); live(); }
          n++;
          if (!clock.instant) { cur = n; sync(); } // a jump shows its target from the start, not the events it replays
        },
      };
    };
    /** Draws event `target` completed (0: the initial state). Pauses; with play, animates from event 1. */
    function render(target, play) {
      clock.cancel(); clock.pause(); clock.instant = false;
      clean(); EXEC.still(); cur = target; done = false; running = false;
      if (!target && !play) { svg.classList.add('ex-snap'); settle(); return; }
      running = true;
      clock.instant = target > 0;
      if (!play) svg.classList.add('ex-snap');
      if (play) clock.play();
      const gen = clock.gen;
      EXEC.run(makeApi(gen, target)).then(() => {
        if (gen !== clock.gen) return;
        const jumped = clock.instant;
        clock.instant = false; clock.pause();
        running = false; done = true; cur = N;
        if (jumped) settle(); else sync();
      }, (e) => { if (e !== CANCEL) console.error(e); });
    }
    /** A jump has drawn its state: update the panel, bring the active part into view, let transitions run again. */
    function settle() {
      sync();
      settleCompleted();
      reveal();
      requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove('ex-snap')));
    }
    /** A jump to an event that ends in motion shows that motion's result path lit (the approved completed states). */
    function settleCompleted() {
      if (cur === 11) { S.focus('user', ['loop']); S.heat(S.w.get('ans2'), 'orch', false); S.label(tx('l_return'), LBL.user, 'orch'); }
      if (cur === 4 || cur === 10) {
        S.cool(); S.focus('loop', ['llm', 'rx', 'hist']); S.heat(S.w.get('out3'), 'orch', false); loop.inlet(true); S.label('Model response', LBL.loop, 'orch');
      }
      if (cur === 7) {
        S.cool(); S.focus('tools', ['loop']); S.heat(S.w.get('res2'), 'tool', false);
        S.label('Returning tool result', LBL.tools, 'tool'); S.focus('loop', ['tools', 'hist']);
      }
    }
    /** Manual navigation: if the focused component is off screen (or under the panel), scroll to it at once. */
    function reveal() {
      const f = svg.querySelector('.ex-f1');
      if (!f) return;
      const r = f.getBoundingClientRect(), PAD = 16;
      const vt = Math.max(ctrl.getBoundingClientRect().bottom, isFull ? stage.getBoundingClientRect().top : 0);
      const vb = isFull ? stage.getBoundingClientRect().bottom : window.innerHeight;
      let d = 0;
      if (r.top < vt + PAD) d = r.top - vt - PAD;
      else if (r.bottom > vb - PAD) d = Math.min(r.bottom - vb + PAD, r.top - vt - PAD);
      if (!d) return;
      if (isFull) stage.scrollTop += d; else window.scrollBy(0, d);
    }
    const act = {
      play() {
        if (clock.playing) clock.pause();
        else if (done || !running) render(0, true);
        else { if (cur === 7) S.cool(); clock.play(); } // resumes a paused animation, or starts the next event from a completed one
        sync();
      },
      goTo(n) {
        n = Math.max(0, Math.min(N, n));
        const seg = ctrl.contains(document.activeElement) && document.activeElement.classList.contains('ex-seg');
        render(n, false);
        if (seg) segs[Math.max(0, cur - 1)].focus();
      },
      speed() {
        clock.speed = SPEEDS[(SPEEDS.indexOf(clock.speed) + 1) % SPEEDS.length];
        A.store.set('speed', clock.speed);
        sync();
      },
    };

    /* ---- the panel: toolbar, segmented timeline, event description ---- */
    const pb = (name, label, onclick, cls) => h('button', { type: 'button', class: `ex-pb${cls ? ` ${cls}` : ''}`, title: label, 'aria-label': label, onclick }, icon(name));
    const bRestart = pb('restart', A.t('player.restart'), () => act.goTo(0));
    const bPrev = pb('prev', tx('p_prev'), () => act.goTo(cur - 1));
    const bPlay = pb('play', A.t('player.playTitle'), () => act.play(), 'main');
    const bNext = pb('next', tx('p_next'), () => act.goTo(cur + 1));
    const bSpeed = h('button', { type: 'button', class: 'ex-pb ex-speed', title: A.t('player.speed'), 'aria-label': A.t('player.speed'), onclick: () => act.speed() });
    const count = h('span', { class: 'ex-count', 'aria-live': 'polite' });
    fsBtn.classList.add('ex-end');
    const segs = Array.from({ length: N }, (_, i) => {
      const title = `${String(i + 1).padStart(2, '0')} · ${tx(`ev_${i + 1}`)}`;
      return h('button', { type: 'button', class: 'ex-seg', 'aria-label': tx('p_event', { n: i + 1, total: N, title: tx(`ev_${i + 1}`) }), onclick: () => act.goTo(i + 1) },
        h('i'), h('span', { class: 'ex-tip', 'aria-hidden': 'true' }, title));
    });
    const desc = h('p', { class: 'ex-desc' });
    ctrl.append(
      h('div', { class: 'ex-bar', role: 'toolbar', 'aria-label': tx('p_controls') }, bRestart, bPrev, bPlay, bNext, bSpeed, count, fsBtn),
      h('div', { class: 'ex-tl', role: 'group', 'aria-label': tx('p_timeline') }, segs),
      desc);
    function sync() {
      svg.dataset.event = cur;
      svg.querySelector('.sidePhase').textContent = cur ? 'EVENT ' + String(cur).padStart(2, '0') + ' / 11' : 'EXECUTION';
      if (!cur) S.label('Ready to play', [1265, 67, 'c'], 'orch');
      svg.classList.toggle('playing', clock.playing);
      const playing = clock.playing;
      bPlay.replaceChildren(icon(playing ? 'pause' : 'play'));
      bPrev.disabled = cur === 0;
      bNext.disabled = cur === N && !running;
      bSpeed.textContent = `${clock.speed}×`;
      count.textContent = `${cur} / ${N}`;
      segs.forEach((b, i) => {
        const k = i + 1;
        b.classList.toggle('done', k < cur);
        b.classList.toggle('cur', k === cur);
        if (k === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      const html = cur ? tx(`execution.${cur}`) : tx('p_hint');
      if (desc.dataset.k !== String(cur)) { desc.dataset.k = String(cur); desc.innerHTML = html; }
    }
    // The pinned panel sits under the mobile top bar, when there is one.
    const pinTop = () => {
      const bar = document.querySelector('.topbar');
      ctrl.style.top = `${bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight : 0}px`;
    };
    window.addEventListener('resize', pinTop);
    pinTop();
    render(0, false);

    A._mounts.push(() => { S.routeAll(); pinTop(); });
    A._cleanups.push(() => {
      clock.destroy(); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', pinTop); window.removeEventListener('resize', fit);
      window.removeEventListener('scroll', onView); window.removeEventListener('resize', onView); MSGY.onChange = null; BUS.fn = null;
      document.removeEventListener('fullscreenchange', onFs); document.body.classList.remove('ex-fullscreen');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    });
    return page;
  };
})();
