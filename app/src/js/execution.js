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
      n_runtime: 'Agent runtime', i_runtime: 'Ordinary code around the model, also called the harness. It builds the context, calls the LLM in a loop, executes tool calls and decides when to stop.',
      n_loop: 'Agent loop', i_loop: 'The core of the runtime: call the model, run the requested tool, append the result, repeat until no tool call is left.',
      n_tools: 'Tools', i_tools: 'Functions with a name, a description and parameters. The LLM asks for them, the runtime runs them.',
      n_env: 'Environment', i_env: 'Files, shell, network, external services: the place where actions actually take effect.',
      n_storage: 'Persistent storage', i_storage: 'Files, git, memory notes, databases. It outlives the session; the context does not.',

      tag_runtime: 'Agent runtime',
    },
    ru: {
      close: 'Закрыть',
      chLink: 'Глава {num}: {title} →',
      labLink: '◈ {title} →',


      n_user: 'Пользователь', i_user: 'Ставит задачу, отвечает на вопросы и получает результат.',
      n_llm: 'LLM', i_llm: 'Модель. На входе текст, на выходе текст. Сама ничего не запускает: tool call — это только просьба, записанная текстом.',
      n_runtime: 'Runtime агента', i_runtime: 'Обычный код вокруг модели, его ещё называют harness. Собирает контекст, вызывает LLM в цикле, выполняет tool calls и решает, когда остановиться.',
      n_loop: 'Цикл агента', i_loop: 'Сердце runtime: вызвать модель, запустить запрошенный инструмент, добавить результат, повторять, пока tool calls не кончатся.',
      n_tools: 'Инструменты', i_tools: 'Функции с именем, описанием и параметрами. LLM их запрашивает, runtime запускает.',
      n_env: 'Окружение', i_env: 'Файлы, shell, сеть, внешние сервисы: место, где действия по-настоящему что-то меняют.',
      n_storage: 'Постоянное хранилище', i_storage: 'Файлы, git, заметки памяти, базы данных. Переживает конец сессии, а контекст — нет.',

      tag_runtime: 'Runtime агента',
    },
    cs: {
      close: 'Zavřít',
      chLink: 'Kapitola {num}: {title} →',
      labLink: '◈ {title} →',


      n_user: 'Uživatel', i_user: 'Zadává úkol, odpovídá na otázky a dostává výsledek.',
      n_llm: 'LLM', i_llm: 'Model. Dovnitř text, ven text. Sám nic nespouští: tool call je jen žádost zapsaná textem.',
      n_runtime: 'Runtime agenta', i_runtime: 'Obyčejný kód kolem modelu, říká se mu také harness. Skládá kontext, volá LLM ve smyčce, provádí tool calls a rozhoduje, kdy skončit.',
      n_loop: 'Smyčka agenta', i_loop: 'Jádro runtime: zavolat model, spustit požadovaný nástroj, přidat výsledek, opakovat, dokud nezbude žádný tool call.',
      n_tools: 'Nástroje', i_tools: 'Funkce s názvem, popisem a parametry. LLM o ně žádá, runtime je spouští.',
      n_env: 'Prostředí', i_env: 'Soubory, shell, síť, externí služby: místo, kde akce opravdu něco mění.',
      n_storage: 'Trvalé úložiště', i_storage: 'Soubory, git, poznámky paměti, databáze. Přežije konec session, kontext ne.',

      tag_runtime: 'Runtime agenta',
    },
  };
  A.executionT = T; // read by tools/validate.mjs

  /* English-only strings of the Execution diagram (not translated yet: RU and CS fall back to them). */
  const NEW = {
    en: {
      n_agent: 'Agent', i_agent: 'The whole system that acts: runtime, model, instructions and tools together. The LLM is one part of it, not the agent itself. The boundary is logical: the parts need not be separate processes.',
      i_llm: 'The model. Input in, output out: it predicts text, nothing else. It runs no tools, reads no files and keeps no memory between calls. A tool call is only structured text that asks the runtime to act.',
      i_runtime: 'Ordinary code, also called the harness. It owns the loop: keeps the message history, builds each model input, calls the LLM, executes the tool calls it proposes and decides when to stop.',
      i_loop: 'The control flow inside the runtime: build the input, call the model, and if the reply contains a tool call, run it, record the result and go round again. No tool call means the answer is ready.',
      i_tools: 'Functions the runtime can call, each with a name, a description and parameters. Their definitions go to the model so it can ask for them; only the runtime executes them.',
      i_env: 'What the tools act on: files, the shell, external APIs. Here a workspace with report.txt.',
      i_storage: 'Files, git, memory notes, databases. It outlives the session; the context does not.',
      i_user: 'Types the request into a terminal and receives the answer.',

      tag_agent: 'Agent · logical boundary',
      tag_runtime: 'Runtime · harness code',
      tag_model: 'Model · inference', lp_result: 'result', lp_next: 'next call',
      btn_more: 'details', btn_less: 'collapse', tip_expand: 'Expand message details', tip_collapse: 'Collapse message details',
      tag_llm_in: 'Input · this call',
      tag_llm_out: 'Output',
      tag_instr: 'Instructions',
      tag_tools: 'Tools · functions',
      tag_env: 'Environment',
      tag_storage: 'Persistent storage',
      tag_loop: 'Agent loop · control flow',
      tag_user: 'User',
      core_note: 'stateless',
      call_n: 'call {n}',

      st_recv: 'receive', st_build: 'build input', st_call: 'call LLM', st_decide: 'tool call?', st_run: 'run tool',
      st_record: 'record result', st_deliver: 'deliver answer', yes: 'yes', no: 'no',
      fn_read: 'returns the text of a file', fn_write: 'writes text to a file', fn_run: 'runs a shell command',
      s_running: '▶ running', s_done: '✓ done', s_reading: 'reading…',
      env_src: 'src/ · 12 files', env_api: 'api.example.com', env_shell: 'shell',
      sto_1: 'memory.md', sto_2: 'sessions/', sto_3: 'git history',

      k_request: 'Request', k_call: 'Tool call · proposed', k_exec: 'Execute', k_result: 'Tool result', k_answer: 'Answer',
      k_msgs: 'messages ×{n}',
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
      tag_pi: 'Project instructions', pi_src: 'Loaded from CLAUDE.md',
      p_prev: 'Previous event (←)', p_next: 'Next event (→)', p_controls: 'Playback', p_timeline: 'Execution events',
      p_event: 'Event {n} of {total}: {title}',
      p_hint: 'Press Play or select an event to explore the agent loop.',
      ev_1: 'Receive request', ev_2: 'Assemble context', ev_3: 'Call model', ev_4: 'Receive tool call', ev_5: 'Execute tool',
      ev_6: 'Read file', ev_7: 'Record tool result', ev_8: 'Rebuild context', ev_9: 'Call model again', ev_10: 'Receive final answer',
      ev_11: 'Deliver answer',
      more_n: '+{n} more · click the LLM to inspect',
      req_h: 'Request', res_h: 'Response',
      'execution.1': 'The user submits a question. The runtime receives it and appends it to the message history.',
      'execution.2': 'The runtime assembles the context for call 1, copying each part from its source: system prompt, CLAUDE.md, tool definitions, messages.',
      'execution.3': 'The runtime sends the assembled context to the model input. The model sees nothing else.',
      'execution.4': 'The LLM returns a tool call to the runtime. The runtime processes it and appends it to the history. Nothing has run yet.',
      'execution.5': 'Nothing is retained by the model. The runtime, not the model, executes <code>read_file</code>.',
      'execution.6': 'The function reads the actual file: three lines.',
      'execution.7': 'The runtime receives the tool result and appends it to the message history.',
      'execution.8': 'The runtime assembles a new, larger context for call 2: the same sources, now with the tool call and its result.',
      'execution.9': 'Second invocation: the model receives the whole new context. It remembers nothing from call 1.',
      'execution.10': 'The model answers in plain text. The answer returns to the runtime, which appends it to the history.',
      'execution.11': 'The runtime delivers the answer. Two model calls, each with its own freshly assembled context.',
      rx_label: 'Model response',
      n_rx: 'Model response · back to the loop', i_rx: 'The path of the model’s output back into the runtime: to the agent loop’s “tool call?” decision, not to the history. The runtime examines the response, appends it to the message history and takes the next branch.',
      l_resp_ret: 'Returning model response', l_processing: 'Processing response', l_append_asst: 'Appending assistant message',
      llm_empty: 'No call in progress. Nothing is retained between calls.',
      tag_hist2: 'Message history', tag_ctxa: 'Context · model input', tag_sysp: 'System prompt', own_rt: 'Runtime',
      sysp_sub: 'built into the runtime',
      sp_text: 'You are an agent. When you need data, call a tool; the runtime runs it and returns the result.',
      md_text: 'Read files with read_file; never guess their contents. Answer in one sentence.',
      ca_sys: 'System prompt', ca_sys_src: 'built-in · runtime', ca_md: 'Project instructions', ca_md_src: 'CLAUDE.md',
      ca_tools: 'Tool definitions', ca_tools_src: 'from Tools', ca_msgs: 'Conversation messages', ca_msgs_src: 'from history',
      ca_new: 'new since call 1', ca_empty: 'Empty · assembled before each call',
      ca_st_building: 'Call {n} · assembling…', ca_st_done: 'Call {n} · complete', ca_st_sent: 'Call {n} · sent to the model',
      ca_schema: 'input_schema',
      in_sp: 'system prompt (built-in)', in_md: 'CLAUDE.md: project instructions', in_tl: 'tools: read_file, write_file, run_command',
      llm_none: 'Nothing retained between calls',
      n_sysp: 'System prompt · built-in', i_sysp: 'Instructions that ship with the runtime itself: how to behave and how to use tools. The runtime adds them to every context it assembles.',
      n_ctxa: 'Context · model input', i_ctxa: 'Everything the model receives in one call, assembled by the runtime: the system prompt, project instructions, tool definitions and the conversation messages. It is rebuilt before every call; the model keeps none of it.',
      n_hist2: 'Message history', i_hist2: 'The conversation the runtime stores: user messages, the model’s replies including tool calls, and tool results. The runtime appends to it; the model never writes to it. It is one source of each context.',
      n_md: 'Instructions · CLAUDE.md', i_md: 'Project instructions in a file. The runtime loads them and copies them into every context it assembles; it need not reread the file for each call.',
      ctx_req_h: 'Assembled context (simulated request)',
      req_note2: 'Illustrative request, simplified. Runtimes differ in where they place project instructions: in the system prompt or in a message.',
      l_copy_sys: 'Copying the system prompt', l_copy_md: 'Copying CLAUDE.md', l_copy_tools: 'Copying tool definitions', l_copy_msgs: 'Copying the messages',
      l_ctx_done: 'Context assembled', l_ctx_done2: 'New context assembled', l_rt_append_q: 'Runtime appends the request',
      l_cleared: 'Nothing retained',
    },
  };
  const t = A.makeT(T);
  /** Lookup order: new strings in the current language, older translated strings, then English fallbacks. */
  const tx = (k, p) => {
    for (const d of [G.strings, NEW[A.lang], T[A.lang], NEW.en, T.en]) if (d && d[k] !== undefined) return String(d[k]).replace(/\{(\w+)\}/g, (m, x) => (p && p[x] != null ? p[x] : m));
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
  /** Like wrap, but a token longer than a line breaks after "(" or "," (or hard), so text never leaves its box. */
  function wrapW(str, max) {
    const toks = [];
    String(str).split(/\s+/).forEach((w) => {
      while (w.length > max) {
        const k0 = Math.max(w.lastIndexOf('(', max - 1), w.lastIndexOf(',', max - 1));
        const k = k0 > 0 ? k0 + 1 : max;
        toks.push(w.slice(0, k)); w = w.slice(k);
      }
      if (w) toks.push(w);
    });
    const out = []; let line = '';
    toks.forEach((w) => {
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
  // Every connection shows its direction, also when paused. These two end in an inlet arrow drawn inside the
  // component instead (model input, loop decision), so they carry no head of their own.
  const NOHEAD = new Set(['in3', 'out3']);
  class Scene {
    /** o.layers (Home v3): wires drawn above the components, smaller arrowheads, payloads fade out on arrival, one lit component. */
    constructor(svg, clock, o) {
      this.svg = svg; this.clock = clock; this.o = o || {};
      const ly = !!this.o.layers;
      const defs = s('defs');
      defs.appendChild(s('marker', { id: 'ex-ar-mute', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,1 L9,5 L0,9 z', style: 'fill:var(--muted)' })));
      ROLES.forEach((r) => defs.appendChild(s('marker', { id: `ex-ar-${r}`, viewBox: '0 0 10 10', refX: ly ? 9 : 8, refY: 5, markerWidth: ly ? 5 : 7, markerHeight: ly ? 5 : 7, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,1 L9,5 L0,9 z', style: `fill:var(--c-${r})` }))));
      this.lFrames = s('g'); this.lWires = s('g'); this.lComps = s('g'); this.lFx = s('g', { class: 'ex-fx' });
      svg.append(defs, this.lFrames, this.lWires, this.lComps, this.lFx);
      this.c = new Map(); this.w = new Map();
    }
    add(def) {
      const el = s('g', { class: `ex-c role-${def.role || 'state'}${def.frame ? ' ex-frame' : ''}` });
      (def.frame ? this.lFrames : this.lComps).appendChild(el);
      const [w, h] = def.size;
      const c = Object.assign({ ports: {}, parent: null }, def, { el, lay: null });
      c.api = def.render(el, w, h, c) || {};
      this.c.set(def.id, c);
      return c;
    }
    /** A layout entry is either fitted (frames and resizable components redraw at w×h) or scaled by k. */
    norm(c, L) {
      if (c.frame || (c.resizable && !L.k)) return { x: L.x, y: L.y, w: L.w == null ? c.size[0] : L.w, h: L.h == null ? c.size[1] : L.h, fit: true };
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
    wire(id, from, to, kind, via) {
      const el = s('path', { class: `ex-w ex-w-${kind || 'data'}` });
      if (this.o.layers) { el.dataset.wire = id; this.svg.insertBefore(el, this.lFx); el.style.pointerEvents = 'none'; }
      else this.lWires.appendChild(el);
      const mark = (this.o.layers ? id === 'out3' : NOHEAD.has(id)) ? null : 'url(#ex-ar-mute)';
      if (mark) el.setAttribute('marker-end', mark);
      this.w.set(id, { id, from, to, kind, via, el, mark, a: from.split('.')[0], b: to.split('.')[0] });
    }
    route(w) {
      const a = this.port(w.from), b = this.port(w.to);
      // A routed wire: straight segments through fixed points (keeps it clear of other components).
      // A string piece is drawn as is: a hop where the wire crosses another one without joining it.
      if (w.via) { w.el.setAttribute('d', `M${a.x},${a.y} ${w.via(a, b).map((q) => (typeof q === 'string' ? q : `L${q[0]},${q[1]}`)).join(' ')} L${b.x},${b.y}`); return; }
      const V = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };
      const len = Math.hypot(b.x - a.x, b.y - a.y), k = Math.max(12, Math.min(90, len * 0.45));
      const va = V[a.d], vb = V[b.d];
      w.el.setAttribute('d', `M${a.x},${a.y} C${a.x + va[0] * k},${a.y + va[1] * k} ${b.x + vb[0] * k},${b.y + vb[1] * k} ${b.x},${b.y}`);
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
    center(id) {
      const c = this.c.get(id), L = c.lay;
      const w = L.fit ? L.w : c.size[0] * (L.k || 1), h = L.fit ? L.h : c.size[1] * (L.k || 1);
      return { x: L.x + w / 2, y: L.y + h / 2 };
    }
    /** A payload card: what travels between components. */
    card(o) {
      const fs = 12, hs = 9.5;
      const lines = o.lines || [];
      const width = Math.max(tw(o.head || '', hs) + 18, ...lines.map((l) => tw(l, fs) + 18), 40);
      const height = (o.head ? 17 : 6) + lines.length * 15 + 5;
      const g = s('g', { class: `ex-card role-${o.role || 'state'}${o.dashed ? ' dashed' : ''}` });
      g.append(s('rect', { class: 'ex-card-bg', x: -width / 2, y: -height / 2, width, height, rx: 7 }));
      let y = -height / 2 + 13;
      if (o.head) { g.appendChild(T_(-width / 2 + 9, y, o.head, 'ex-card-h')); y += 15; } else y += 2;
      lines.forEach((l) => { g.appendChild(T_(-width / 2 + 9, y, l, 'ex-card-t')); y += 15; });
      return g;
    }
    /** Send something along the wire between a and b (or a straight line). Resolves on arrival. */
    send(a, b, o) {
      o = o || {};
      const f = this.findWire(a, b);
      let path, temp = null, rev = false;
      if (f) { path = f.w.el; rev = f.rev; this.heat(f.w, o.role || 'state', rev); }
      else {
        const p = this.center(a), q = this.center(b);
        temp = s('path', { d: `M${p.x},${p.y} L${q.x},${q.y}`, fill: 'none' });
        this.lFx.appendChild(temp); path = temp;
      }
      const len = path.getTotalLength();
      const g = o.card ? this.card(Object.assign({ role: o.role }, o.card))
        : s('g', { class: `role-${o.role || 'state'}` }, s('circle', { class: 'ex-dot', r: 5 }));
      this.lFx.appendChild(g);
      const at = (q) => path.getPointAtLength((rev ? 1 - q : q) * len);
      const ms = (o.dur || 900) * SP(), fade = !!this.o.layers;
      return this.clock.tween(ms, (e) => { const pt = at(e); if (fade) g.style.opacity = Math.min(1, (1 - e) * len / 16); g.setAttribute('transform', `translate(${pt.x},${pt.y})`); })
        .then(() => { if (temp) temp.remove(); g.remove(); },
          (err) => { g.remove(); if (temp) temp.remove(); throw err; });
    }
    heat(w, role, rev) {
      w.el.classList.remove(...[...w.el.classList].filter((c) => c.startsWith('role-')));
      w.el.classList.add('hot', `role-${role}`);
      w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
      if (this.o.layers || !NOHEAD.has(w.id)) w.el.setAttribute(rev ? 'marker-start' : 'marker-end', `url(#ex-ar-${role})`);
    }
    /** Start of a step: hot wires cool down. */
    cool() {
      this.w.forEach((w) => {
        w.el.classList.remove('hot', ...[...w.el.classList].filter((c) => c.startsWith('role-'))); w.el.removeAttribute('marker-end'); w.el.removeAttribute('marker-start');
        if (w.mark) w.el.setAttribute('marker-end', w.mark);
      });
    }
    clearFx() { this.lFx.innerHTML = ''; this.cool(); this.focus(null); this.label(null); }
    /** Layers: only the primary component carries the exterior glow. */
    illuminate(id) {
      if (!this.o.layers) return;
      this.c.forEach((v, k) => v.el.classList.toggle('illuminated', id === k));
    }
    /** Three levels of emphasis: primary (doing the work), secondary (source, destination), background. */
    focus(primary, secondary) {
      this.illuminate(primary);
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
    ping(id, role) {
      const c = this.c.get(id); if (!c) return Promise.resolve();
      const p = this.center(id), R = (c.lay.fit ? Math.max(c.lay.w, c.lay.h) : Math.max(c.size[0], c.size[1]) * (c.lay.k || 1)) * 0.42;
      const ring = s('circle', { class: `role-${role || c.role} ex-ping`, cx: p.x, cy: p.y, r: R });
      this.lFx.appendChild(ring);
      return this.clock.tween(350, (e) => { ring.setAttribute('r', R + e * 24); ring.setAttribute('opacity', 1 - e); })
        .then(() => ring.remove(), (err) => { ring.remove(); throw err; });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Components                                                          */
  /* ------------------------------------------------------------------ */
  const box = (w, h, cls, rx) => s('rect', { class: cls || 'ex-box', x: 0, y: 0, width: w, height: h, rx: rx == null ? 12 : rx });
  const tag = (x, y, str) => T_(x, y, str, 'ex-tag');

  /** A group frame; its heading starts at tagX, clear of the user wires in the left margin. */
  function frameComp(id, role, label, tagX, dashed) {
    return {
      id, role, frame: true, size: [100, 100],
      render(g) {
        const r = s('rect', { class: `ex-frame-r${dashed ? ' dashed' : ''}`, x: 0, y: 0, rx: 18 });
        g.append(r, tag(tagX, 20, label));
        return { resize(w, h) { r.setAttribute('width', Math.max(0, w)); r.setAttribute('height', Math.max(0, h)); } };
      },
    };
  }

  /** The user's terminal above the agent: person on the left, a shallow terminal. */
  const USER = {
    id: 'user', role: 'human', size: [196, 214], resizable: true,
    // The request leaves on the left, the answer comes back left of it (both run down the margin).
    ports: { bCx: (W, H) => [142, H, 'b'], bAns2: (W, H) => [75, H, 'b'] },
    render(g, w0, h0) {
      let W = w0, H = h0, lines = [];
      /** Person and name, a divider, then the session — "$ agent" prompt, the question, the answer below. */
      function draw() {
        g.innerHTML = '';
        const term = box(W, H, 'ex-term', 10);
        const head = s('g', { class: 'ex-person', transform: `translate(30,${H / 2 - 9})` },
          s('circle', { cx: 0, cy: 0, r: 6 }), s('path', { d: 'M-10,17 C-10,7 10,7 10,17 Z' }));
        g.append(term, head, T_(52, H / 2 + 1, tx('tag_user'), 'ex-name ex-term-name', { 'dominant-baseline': 'central' }),
          s('path', { class: 'ex-term-div', d: `M105,12 V${H - 12}` }));
        const x0 = 125, prompt = '$ agent', pw = (prompt.length + 2) * 7.6;
        const body = lines.filter((l) => l.text !== prompt);
        const has = lines.some((l) => l.text === prompt);
        const rows = [];
        body.forEach((l, i) => {
          const off = has && !rows.length ? pw : 0;
          wrap(l.text, Math.max(12, Math.floor((W - x0 - 16 - off) / 7.6))).forEach((t2) => rows.push({ text: t2, cls: l.cls, off: has && !rows.length ? pw : 0 }));
        });
        const fit = Math.max(1, Math.floor((H - 12) / 21));
        const shown = rows.slice(-fit);
        if (has && rows.length <= fit) g.appendChild(T_(x0, H / 2 - 10.5 * (Math.max(1, shown.length) - 1), prompt, 'ex-term-t ex-prompt', { 'dominant-baseline': 'central' }));
        shown.forEach((l, k) => g.appendChild(T_(x0 + l.off, H / 2 - 10.5 * (shown.length - 1) + k * 21, l.text, `ex-term-t ex-term-w${l.cls ? ` ${l.cls}` : ''}`, { 'dominant-baseline': 'central' })));
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        /** Logical lines; wrapping happens at draw time. */
        reset(list) { lines = (list || []).map((x) => (typeof x === 'string' ? { text: x } : Object.assign({}, x))); draw(); },
        /** Typed text: appears character by character on the clock. */
        async type(r, prefix, text, cls) {
          const full = prefix + text, line = { text: '', cls };
          lines.push(line);
          await r.tween(Math.min(1400, 40 * full.length) * SP(), (e) => { line.text = full.slice(0, Math.round(full.length * e)); draw(); });
        },
      };
      draw();
      return api;
    },
  };

  /** The model: input tray, the LLM chip (fixed size), output tray. Extra width goes to the trays. */
  const LLM = {
    id: 'llm', role: 'orch', size: [560, 156], resizable: true,
    // The context arrives exactly at the top of the input tray; the response leaves the output tray.
    ports: { iT4: () => [197, 0, 't'], oT4: () => [612, 0, 't'] },
    render(g, w0, h0, c) {
      let W = w0, H = h0, lastIn = [], lastOut = [], req = null, res = null, outKind = null, callN = null, isBusy = false;
      const cols = (c.opt && c.opt.cols) || 1; // Home v2: entries flow into columns in the wide, low trays
      const portX = (k) => c.ports[k](W, H, c)[0];
      // TOP: room for the "Model · inference" heading; GAP: room between the trays for the chip and its arrows.
      let ti, to, core, call, note = null, inl = null, outl = null, hotFlow = null;
      const TOP = 34, GAP = 168;
      const tray = (x, tw2, label) => {
        const tg = s('g', { class: 'ex-tray', transform: `translate(${x},${TOP})` });
        tg.append(box(tw2, H - TOP - 12, 'ex-tray-r', 10), tag(10, 17, label));
        const lines = s('g');
        tg.appendChild(lines);
        g.appendChild(tg);
        return { tg, lines, w: tw2, chars: Math.max(12, Math.floor(((tw2 - 20) / cols - (cols > 1 ? 12 : 0)) / 7.25)) };
      };
      const fill = (t2, list) => {
        t2.lines.innerHTML = '';
        // Empty trays after a call: the model keeps nothing.
        if (note && !(list && list.length)) { t2.lines.appendChild(T_(t2.w / 2, (H - TOP - 12) / 2 + 4, note, 'ex-tray-none')); return; }
        const all = list || [], max = 6, per = Math.ceil(max / cols);
        const shown = all.length > max ? all.slice(0, max - 1) : all;
        const at = (i) => [10 + Math.floor(i / per) * ((t2.w - 20) / cols), 38 + (i % per) * 16];
        shown.forEach((l, i) => t2.lines.appendChild(T_(...at(i), clip(l.text || l, t2.chars), `ex-tray-t${l.cls ? ` ${l.cls}` : ''}`)));
        if (all.length > max) t2.lines.appendChild(T_(...at(max - 1), tx('more_n', { n: all.length - max + 1 }), 'ex-tray-t more'));
      };
      function draw() {
        g.innerHTML = ''; inl = null; outl = null;
        g.append(box(W, H, 'ex-llm', 16), tag(25, 21, tx('tag_model')));
        const cy = (TOP + H - 12) / 2;
        const trW = (W - GAP) / 2;
        ti = tray(10, trW, tx('tag_llm_in')); to = tray(W - 10 - trW, trW, tx('tag_llm_out'));
        core = s('g', { class: 'ex-core', transform: `translate(${W / 2},${cy})` });
        const pins = s('g', { class: 'ex-pins' });
        for (let i = -3; i <= 3; i++) pins.append(s('line', { x1: i * 9, y1: -52, x2: i * 9, y2: -44 }), s('line', { x1: i * 9, y1: 44, x2: i * 9, y2: 52 }));
        core.append(pins, s('rect', { class: 'ex-core-r', x: -50, y: -44, width: 100, height: 88, rx: 10 }),
          T_(0, -6, 'LLM', 'ex-core-t'), T_(0, 18, tx('core_note'), 'ex-core-n'));
        // Columns (Home v2): the call number sits in the input tray's title row, clear of the chip.
        call = cols > 1 ? T_(10 + trW - 10, TOP + 17, '', 'ex-callno', { style: 'text-anchor:end' }) : T_(W / 2, H - 2, '', 'ex-callno');
        // Direction arrows: input → core → output.
        const arrL = (x, len) => s('path', { class: 'ex-flow', d: `M${x},${cy} l${len},0 m-5,-5 l5,5 l-5,5` });
        const len = (GAP - 100) / 2 - 16;
        g.append(core, arrL(10 + trW + 7, len), arrL(W / 2 + 50 + 7, len), call);
        // Inlets through the group border: the context ends at the input tray, the response leaves the output tray.
        inl = s('path', { class: 'ex-inlet', d: `M${portX('iT4')},0 V${TOP - 2}`, 'marker-end': 'url(#ex-ar-mute)' });
        outl = s('path', { class: 'ex-inlet', d: `M${portX('oT4')},${TOP} V2` });
        g.append(inl, outl);
        api.flow(hotFlow);
        api.setIn(lastIn, callN); api.setOut(lastOut, outKind); api.busy(isBusy);
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        setIn(list, n) { notify(); lastIn = list || []; callN = n; fill(ti, list); ti.tg.classList.toggle('full', !!(list && list.length)); call.textContent = n ? tx('call_n', { n }) : ''; },
        /** Colour the inlet ('in') or outlet ('out') stub while data passes through it; null: both plain. */
        flow(which) {
          hotFlow = which;
          inl.classList.toggle('hot', which === 'in'); outl.classList.toggle('hot', which === 'out');
          inl.setAttribute('marker-end', which === 'in' ? 'url(#ex-ar-orch)' : 'url(#ex-ar-mute)');
        },
        /** Text shown in empty trays: nothing is retained between calls. */
        note(text) { note = text || null; fill(ti, lastIn); fill(to, lastOut); },
        setOut(list, kind) { notify(); lastOut = list || []; outKind = kind; fill(to, list); to.tg.classList.toggle('full', !!(list && list.length)); to.tg.classList.toggle('dashed', kind === 'call'); },
        /** Everything in both trays, untruncated (shown in the explanation card). */
        get full() { return { in: lastIn.map((l) => l.text || l), out: lastOut.map((l) => l.text || l), req, res }; },
        /** The complete simulated request and response (shown in the explanation card). */
        setRequest(q, a) { req = q; res = a; notify(); },
        busy(on) { isBusy = !!on; core.classList.toggle('busy', isBusy); },
      };
      draw();
      return api;
    },
  };

  /** Instructions document; text wraps to the width. */
  const INSTR = {
    id: 'instr', role: 'state', size: [170, 232], resizable: true,
    ports: { lMd: () => [0, G.AL.md - G.LAY.instr.y, 'l'] }, // meets the CLAUDE.md lane
    render(g, w0, h0) {
      let W = w0, H = h0;
      const text = tx('md_text');
      function draw() {
        g.innerHTML = '';
        const f = 16;
        g.append(s('path', { class: 'ex-doc', d: `M0,10 Q0,0 10,0 H${W - f} L${W},${f} V${H - 10} Q${W},${H} ${W - 10},${H} H10 Q0,${H} 0,${H - 10} Z` }),
          s('path', { class: 'ex-doc-fold', d: `M${W - f},0 V${f} H${W}` }),
          tag(12, 22, tx('tag_instr')), T_(12, 42, 'CLAUDE.md', 'ex-file'));
        const fit = Math.floor((H - 66) / 17) + 1;
        wrap(text, Math.max(14, Math.floor((W - 24) / 7.1))).slice(0, fit).forEach((l, i) => g.appendChild(T_(12, 66 + i * 17, l, 'ex-doc-t')));
      }
      draw();
      return { resize(w, h) { W = w; H = h; draw(); } };
    },
  };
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

  /** Message history kept by the runtime: rows wrap so the whole text stays readable. */
  const HIST = {
    id: 'hist', role: 'state', size: [466, 232], resizable: true,
    // Appended to from the loop (top), copied into the context (left), backed up to storage (right).
    ports: { tRec5: () => [190, 0, 't'], lMsg: () => [0, MSGY.hist[MSGY.i] != null ? MSGY.hist[MSGY.i] : CA_MSG_Y, 'l'], rS3: (W) => [W, 202, 'r'] },
    render(g, w0, h0, c) {
      let W = w0, H = h0, data = [], open = false;
      const cp = !!(c.opt && c.opt.compact), v3 = !!(c.opt && c.opt.v3), CP = cpOf(c);
      const title = tx('tag_hist2');
      const bg = box(W, H, 'ex-hist', 12);
      const ttl = tag(12, 21, title);
      const btn = expandBtn(() => (v3 ? inspectPanel('Message history', data.map(message)) : toggle()));
      const rowsG = s('g');
      g.append(bg, ttl, btn.g, rowsG);
      const HPAD = 14;
      function draw() {
        rowsG.innerHTML = '';
        let y = cp && !open ? (v3 ? 39 : 38) : 44;
        const cy = [], k = cp && !open;
        data.forEach((r) => {
          const rh = v3 ? 54 : waRowH(r, W - 20, open, HPAD, k && CP);
          // Home v3: the call and the result show their essence; tags and raw JSON are in the details.
          const brief = v3 && k && r.tag ? { ...r, text: r.role === 'tool' ? 'Sales: 120 · Costs: 80 · Profit: 40' : 'read_file("report.txt")', tag: '', lines: null } : r;
          r.el = waRow(rowsG, brief, W - 20, open, HPAD, k && CP);
          if (v3) {
            r.el.querySelector('.ex-row-bg').setAttribute('height', rh);
            for (const elem of r.el.querySelectorAll('.ex-pill,.ex-pill-t,.ex-row-t')) elem.setAttribute('transform', 'translate(0,14)');
          }
          r.el.setAttribute('transform', `translate(10,${y})`);
          r.el.classList.toggle('flash', !!r.flash);
          cy.push(y + rh / 2);
          y += rh + (k ? 8 : 16);
        });
        bg.setAttribute('width', W);
        bg.setAttribute('height', open ? Math.max(H, y + 6) : H);
        ttl.textContent = clip(title, Math.floor((W - BTN_W - 30) / (11 * 0.68)));
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 8},5)`);
        btn.set(open);
        g.classList.toggle('open', open);
        MSGY.hist = cy; if (MSGY.onChange) MSGY.onChange();
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        reset(list) { data = (list || []).map((x) => Object.assign({}, x)); draw(); },
        relayout() { draw(); if (open) g.parentNode.appendChild(g); },
        /** Back to one line per message. */
        collapse() { if (open) { open = false; draw(); } },
        async add(r, row) {
          data.push(Object.assign({}, row)); draw();
          const el = data[data.length - 1].el;
          el.style.opacity = 0;
          await r.tween(320 * SP(), (e) => { el.style.opacity = e; });
          el.style.opacity = '';
        },
        flash(on, fn) { data.forEach((x, i) => { x.flash = !!on && (!fn || fn(x, i)); }); draw(); },
      };
      const toggle = () => { open = !open; api.relayout(); };
      draw();
      return api;
    },
  };

  // Wrapped rows: role pill width, line height, average glyph width of the row text.
  const CXR = { pillW: 78, lh: 17, cw: 7.55 };
  /* Message rows: padding is a parameter; explicit lines (a tool result) stay one value per line. */
  // cp (compact): one line per message, the text clipped; the full text is in the details. Row height and clip slack per page.
  const CP2 = { h: 26, slack: 0 }, CP3 = { h: 25, slack: 1 };
  const cpOf = (c) => (c.opt && c.opt.v3 ? CP3 : CP2);
  function waLines(r, W, right, cp) {
    const avail = W - (8 + CXR.pillW + 10) - 12 - (right ? tw(right, 10.5) + 12 : 0);
    const max = Math.max(8, Math.floor(avail / CXR.cw));
    if (cp) return [clip(r.text, max + cp.slack)];
    return (r.lines || [r.text]).flatMap((l) => wrapW(l, max));
  }
  const waRight = (r) => r.tag || '';
  const waRowH = (r, W, open, pad, cp) => (cp ? cp.h : Math.max(36, 2 * pad + waLines(r, W, waRight(r)).length * CXR.lh)) + (open && r.body ? r.body.length * 15 + 8 : 0);
  function waRow(parent, r, W, open, pad, cp) {
    const role = ROW_ROLE[r.role] || 'state', right = waRight(r), lines = waLines(r, W, right, cp);
    const H = waRowH(r, W, open, pad, cp), top = cp ? cp.h : Math.max(36, 2 * pad + lines.length * CXR.lh), c0 = cp ? cp.h / 2 + 0.5 : pad + 8.5;
    const el = s('g', { class: `ex-row ex-cxrow role-${role}${r.tagKind ? ` t-${r.tagKind}` : ''}${r.pending ? ' ex-pending' : ''}` });
    el.append(s('rect', { class: 'ex-row-bg', x: 0, y: 0, width: W, height: H, rx: 7 }),
      s('rect', { class: 'ex-pill', x: 7, y: c0 - 9, width: CXR.pillW, height: 18, rx: 5 }),
      T_(7 + CXR.pillW / 2, c0, clip(tx(`r_${r.role}`), 12), 'ex-pill-t'));
    const x = 8 + CXR.pillW + 10;
    lines.forEach((l, i) => el.appendChild(T_(x, c0 + i * CXR.lh, l, 'ex-row-t')));
    if (right) el.appendChild(T_(W - 10, c0, right, `ex-row-tag${r.tagKind ? ` ${r.tagKind}` : ''}`));
    if (open && r.body) r.body.forEach((l, i) => el.appendChild(T_(x, top + 6 + i * 15, clip(l, Math.floor((W - CXR.pillW - 30) / 6.3)), 'ex-row-b')));
    parent.appendChild(el);
    return el;
  }
  // Components report state changes here; a pinned inspector re-reads its data.
  const BUS = { fn: null };
  const notify = () => { if (BUS.fn) BUS.fn(); };
  // Home v3: the details of the history and the context open in a dialog; set by the page that has one.
  let inspectPanel = null;
  /** A message as a dialog entry: [role label, text, colour role, raw JSON lines]. */
  const message = (r) => [r.role + (r.body ? (r.role === 'assistant' ? ' · Tool call' : ' · Result') : r.role === 'assistant' ? ' · Answer' : ''), r.lines ? r.lines.join('\n') : r.text, ROW_ROLE[r.role], r.body];
  // Where each message row sits right now (local y of its centre), so the copy wire links the actual rows.
  const MSGY = { hist: [], ctx: [], i: 0, onChange: null };

  /* ---------- The context assembled for one model call ---------- */
  // The y (local) where copied messages enter the context; the history sends them level with it.
  const CA_MSG_Y = 422;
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
   * System prompt: built into the runtime, drawn on the right as a callout of the Runtime container. No folded corner
   * (CLAUDE.md is the external document), a RUNTIME marker, and a thin leader to the runtime border (no arrowhead,
   * not a flow). It is the source of the first context part.
   */
  const SYSP = {
    id: 'sysp', role: 'code', size: [196, 50], resizable: true,
    ports: { l: (W, H) => [0, H / 2, 'l'] },
    render(g, w0, h0) {
      const draw = (w, h) => {
        g.innerHTML = '';
        const rt = G.LAY.runtime, me = G.LAY.sysp, bx = rt.x + rt.w - me.x, by = me.y - 24 - me.y;
        const own = tx('own_rt'), ow = tw(own, 9.5) + 16;
        g.append(s('path', { class: 'ex-leader', d: `M${bx},${by} L24,0` }), s('circle', { class: 'ex-leader-d', cx: bx, cy: by, r: 3 }),
          s('rect', { class: 'ex-doc', x: 0, y: 0, width: w, height: h, rx: 8 }),
          tag(12, h / 2 - 4, tx('tag_sysp')), T_(12, h / 2 + 14, tx('sysp_sub'), 'ex-doc-t'),
          s('rect', { class: 'ex-own', x: w - 12 - ow, y: h / 2 - 9, width: ow, height: 18, rx: 9 }), T_(w - 12 - ow / 2, h / 2 + 3.5, own, 'ex-own-t'));
      };
      draw(w0, h0);
      return { resize: draw };
    },
  };

  /**
   * Context · model input: four visibly different parts, filled one by one.
   * Parts: sys (built-in system prompt), md (CLAUDE.md), tools (definitions), msgs (conversation messages).
   */
  const CTXA = {
    id: 'ctxa', role: 'orch', size: [338, 560], resizable: true,
    ports: {
      tSys: () => [98, 0, 't'], tDefs: () => [252, 0, 't'], tMd: () => [317, 0, 't'],
      rMsg: (W) => [W, MSGY.ctx[MSGY.i] != null ? MSGY.ctx[MSGY.i] : CA_MSG_Y, 'r'], bIn: (W, H) => [169, H, 'b'],
    },
    render(g, w0, h0, c) {
      let W = w0, H = h0, parts = [], call = 0, status = '', open = false, req = null;
      const cp = !!(c.opt && c.opt.compact); // Home v2: one row per part, the status on the title line
      // Home v3: the base context (system prompt, CLAUDE.md, tool definitions) is always there; details open in a dialog.
      const v3 = !!(c.opt && c.opt.v3), CP = cpOf(c);
      const bg = box(W, H, 'ex-minput', 12);
      const ttl = tag(14, 22, tx('tag_ctxa'));
      const st = T_(14, 44, '', 'ex-ca-st');
      const btn = expandBtn(v3
        ? () => inspectPanel('Context · Model input', parts.flatMap((p) => (p.kind === 'msgs' ? p.rows.filter((m) => !m.pending).map(message)
          : [p.kind === 'sys' ? ['System prompt', tx('sp_text'), 'code'] : p.kind === 'md' ? ['Project instructions · CLAUDE.md', tx('md_text'), 'state']
            : ['Tool definitions', CA_TOOLS.map(([fn, d]) => fn + ' — ' + tx(d)).join('\n'), 'tool']])))
        : () => { open = !open; draw(); });
      const body = s('g');
      g.append(bg, ttl, st, btn.g, body);
      const IW = () => W - 20;
      const chars = (px, cw) => Math.max(10, Math.floor(px / cw));
      let cy = [];
      function section(p, y) {
        const [role, lab, src] = CA_SEC[p.kind], iw = IW(), k = cp && !open;
        const sg = s('g', { class: `ex-ca-sec role-${role}`, transform: `translate(10,${y})` });
        const bgR = s('rect', { class: 'ex-ca-bg', x: 0, y: 0, width: iw, rx: 8 });
        const stripe = s('rect', { class: 'ex-ca-stripe', x: 0, y: 0, width: 4, rx: 2 });
        sg.append(bgR, stripe, T_(14, k ? 17 : 18, tx(lab), 'ex-ca-h'));
        if (!k || p.kind === 'msgs') sg.appendChild(T_(iw - 10, k ? 17 : 18, tx(src), 'ex-ca-src'));
        let yy = 30;
        if (k && p.kind !== 'msgs' && v3) {
          // Home v3: the part's name and source, then its content on two lines; tools by name.
          const x0 = 166;
          if (p.kind === 'tools') {
            sg.append(T_(x0, 18, 'read_file · write_file · run_command', 'ex-ca-sig'));
            yy = 28;
          } else {
            const lines = p.kind === 'sys' ? ['You are an agent. When you need data, call a tool;', 'the runtime runs it and returns the result.'] : ['Read files with read_file; never guess their contents.', 'Answer in one sentence.'];
            sg.append(T_(x0, 17, lines[0], 'ex-ca-t'), T_(x0, 33, lines[1], 'ex-ca-t'), T_(14, 33, p.kind === 'md' ? 'CLAUDE.md' : 'Runtime', 'source-note'));
            yy = 41;
          }
        } else if (k && p.kind !== 'msgs') {
          // One row: the part's name, then its content clipped to the width.
          const x0 = 170, text = p.kind === 'tools' ? CA_TOOLS.map((x) => x[0]).join(' · ') : tx(p.kind === 'sys' ? 'sp_text' : 'md_text');
          sg.appendChild(T_(x0, 17, clip(text, chars(iw - x0 - 10, p.kind === 'tools' ? 7.3 : 6.9)), p.kind === 'tools' ? 'ex-ca-sig' : 'ex-ca-t'));
          yy = 26;
        } else if (p.kind === 'sys' || p.kind === 'md') {
          wrap(tx(p.kind === 'sys' ? 'sp_text' : 'md_text'), chars(iw - 26, 6.9)).forEach((l, i) => sg.appendChild(T_(14, yy + 12 + i * 16, l, 'ex-ca-t')));
          yy += wrap(tx(p.kind === 'sys' ? 'sp_text' : 'md_text'), chars(iw - 26, 6.9)).length * 16 + 8;
        } else if (p.kind === 'tools') {
          CA_TOOLS.forEach(([sig, d, sch]) => {
            sg.append(T_(14, yy + 12, sig, 'ex-ca-sig'), T_(14, yy + 27, tx(d), 'ex-ca-d'));
            yy += 32;
            if (open) wrap(`${tx('ca_schema')}: ${sch}`, chars(iw - 26, 6.4)).forEach((l) => { sg.appendChild(T_(14, yy + 8, l, 'ex-ca-b')); yy += 14; });
            if (open) yy += 2;
          });
          yy += 2;
        } else {
          if (k) yy = v3 ? 24 : 26;
          (p.rows || []).forEach((r, i) => {
            if (p.newFrom != null && i === p.newFrom) {
              sg.append(s('path', { class: 'ex-ca-newl', d: `M8,${yy + 9} H${iw - 8}` }),
                s('rect', { class: 'ex-ca-newb', x: iw / 2 - 62, y: yy + 1, width: 124, height: 16, rx: 8 }), T_(iw / 2, yy + 9.5, tx('ca_new'), 'ex-ca-new'));
              yy += k ? (v3 ? 18 : 20) : 22;
            }
            const rh = waRowH(r, iw - 16, open, 9, k && CP);
            const el = waRow(sg, r, iw - 16, open, 9, k && CP);
            el.setAttribute('transform', `translate(8,${yy})`);
            if (p.newFrom != null && i >= p.newFrom) el.classList.add('ex-ca-isnew');
            el.classList.toggle('flash', !!r.flash);
            r.el = el;
            cy.push(y + yy + rh / 2);
            yy += rh + (k ? (v3 ? 2 : 4) : 6);
          });
          if (k) yy += 2;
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
        const k = cp && !open;
        if (cp) { st.setAttribute('x', k ? 14 + tw(tx('tag_ctxa'), 10.5) * 1.12 + 16 : 14); st.setAttribute('y', k ? 22 : 44); }
        let y = k ? 34 : 56;
        if (v3) {
          body.append(T_(14, y + 11, 'BASE CONTEXT', 'baseTitle'), T_(W - 16, y + 11, 'Same for both calls', 'ex-ca-src'));
          y += 18;
        }
        cy = [];
        parts.forEach((p) => { y += section(p, y) + (k ? 4 : 6); });
        if (v3 && !parts.some((p) => p.kind === 'msgs')) {
          section({ kind: 'msgs', rows: [] }, y);
          body.append(T_(24, y + 49, 'Waiting for messages from the runtime', 'ex-ca-t'));
        }
        bg.setAttribute('height', Math.max(H, y + 4));
        MSGY.ctx = cy; if (MSGY.onChange) MSGY.onChange();
        btn.g.setAttribute('transform', `translate(${W - BTN_W - 10},8)`);
        btn.set(open);
        g.classList.toggle('open', open);
        if (open && g.parentNode) g.parentNode.appendChild(g);
      }
      const fade = async (r, el) => {
        if (!el) return;
        el.style.opacity = 0;
        await r.tween(300 * SP(), (e) => { el.style.opacity = e; });
        el.style.opacity = '';
      };
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        /** o: { call, status, parts: [{ kind, rows, newFrom }], req }. Without o: empty. */
        reset(o) {
          o = o || {}; open = false;
          parts = (o.parts || (v3 ? BASE_PARTS() : [])).map((p) => Object.assign({}, p, { rows: (p.rows || []).map((x) => Object.assign({}, x)) }));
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
        /** Home v3: the base context lights up once — it is included as a whole, not copied part by part. */
        async pulse(r) {
          const rows = parts.slice(0, 3).map((p) => p.el.querySelector('.ex-ca-bg'));
          await r.tween(1150 * SP(), (v) => rows.forEach((x) => {
            x.style.strokeWidth = 1 + 1.6 * Math.sin(Math.PI * v);
            x.style.fill = 'color-mix(in srgb,var(--rc) ' + (8 + 23 * Math.sin(Math.PI * v)) + '%, var(--bg2))';
          }));
          rows.forEach((x) => x.removeAttribute('style'));
        },
        unflash() { parts.forEach((p) => (p.rows || []).forEach((x) => { x.flash = false; })); draw(); },
        async clear(r) {
          const els = parts.map((p) => p.el).filter(Boolean);
          await r.tween(400 * SP(), (e) => els.forEach((el) => { el.style.opacity = 1 - e; }));
          parts = []; draw();
        },
        status(x, n) { status = x; if (n) call = n; draw(); },
        setReq(q) { req = q; notify(); },
        get req() { return req; },
      };
      draw();
      return api;
    },
  };

  /** Function cards; they stretch to the width and spread over the height. */
  const TOOLS_V3 = { step: 62, ch: 52 }; // Home v3: short rows
  const TOOLS_CP = { step: 31, ch: 27 }; // compact rows (Home v2): the first row's centre is 30 + 13.5
  const toolsGeo = (H) => { const step = (H - 32) / 3, ch = H >= 300 ? Math.min(66, step - 18) : Math.min(39, step - 5); return { step, ch }; };
  const TOOLS = {
    id: 'tools', role: 'tool', size: [250, 164], resizable: true,
    ports: { exA: () => [0, 62, 'l'], resA: () => [0, 84, 'l'], readR2: (W) => [W, 75, 'r'], bDef: (W, H) => [267, H, 'b'] },
    render(g, w0, h0, c) {
      let W = w0, H = h0, offered = false;
      const cp = !!(c.opt && c.opt.compact); // Home v2: signatures only, one low row each
      const v3 = !!(c.opt && c.opt.v3); // Home v3: read_file last, right above the environment it reads
      const FN = v3 ? [['write', 'write_file(path, text)', 'fn_write'], ['run', 'run_command(cmd)', 'fn_run'], ['read', 'read_file(path)', 'fn_read']]
        : [['read', 'read_file(path)', 'fn_read'], ['write', 'write_file(path, text)', 'fn_write'], ['run', 'run_command(cmd)', 'fn_run']];
      const st8 = { read: null, write: null, run: null }, pr = { read: 0, write: 0, run: 0 };
      const cards = {};
      function draw() {
        g.innerHTML = '';
        g.append(box(W, H, 'ex-box', 12), tag(12, 20, tx('tag_tools')));
        const { step, ch } = cp ? (v3 ? TOOLS_V3 : TOOLS_CP) : toolsGeo(H);
        FN.forEach(([k, sig, d], i) => {
          const cg = s('g', { class: 'ex-fn', transform: `translate(8,${30 + i * step})` });
          const st = T_(W - 24, cp ? ch / 2 + 4 : 15, '', 'ex-fn-st');
          const prog = s('rect', { class: 'ex-fn-prog', x: 0, y: ch - 3, height: 3, width: 0, rx: 1.5 });
          const ty = cp ? ch / 2 + 4.5 : ch > 50 ? ch / 2 - 6 : 16;
          cg.append(s('rect', { class: 'ex-fn-r', x: 0, y: 0, width: W - 16, height: ch, rx: 8 }), T_(12, ty, sig, 'ex-fn-sig'));
          if (!cp) cg.appendChild(T_(12, ty + 17, tx(d), 'ex-fn-d'));
          cg.append(st, prog);
          g.appendChild(cg);
          cards[k] = { cg, st, prog };
        });
        paint();
      }
      function paint() {
        Object.keys(cards).forEach((k) => {
          const c = cards[k], state = st8[k];
          ['offered', 'running', 'done', 'reading'].forEach((x) => c.cg.classList.toggle(x, x === state || (x === 'offered' && offered && !state)));
          c.st.textContent = state ? tx(`s_${state}`) : '';
          c.prog.setAttribute('width', state === 'done' ? W - 16 : (W - 16) * pr[k]);
        });
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        set(k, state) { st8[k] = state; pr[k] = 0; paint(); },
        prog(k, p) { pr[k] = p; paint(); },
        offer(on) { offered = !!on; paint(); },
        reset() { Object.keys(st8).forEach((k) => { st8[k] = null; pr[k] = 0; }); offered = false; paint(); },
      };
      draw();
      return api;
    },
  };

  const FILE = ['Sales: 120', 'Costs: 80', 'Profit: 40'];
  const ENV = {
    id: 'env', role: 'tool', size: [274, 280], resizable: true,
    ports: { fileA: () => [0, 75, 'l'] },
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

  const STORAGE = {
    id: 'storage', role: 'state', size: [274, 164],
    ports: { lC: [0, 82, 'l'] },
    render(g, w, h) {
      g.append(box(w, h, 'ex-box', 12), tag(12, 20, tx('tag_storage')));
      const cx = 46, top = 44, ch = 90, rx = 28, ry = 9;
      g.append(s('path', { class: 'ex-cyl', d: `M${cx - rx},${top} V${top + ch} A${rx},${ry} 0 0 0 ${cx + rx},${top + ch} V${top} A${rx},${ry} 0 0 0 ${cx - rx},${top}` }),
        s('ellipse', { class: 'ex-cyl-top', cx, cy: top, rx, ry }),
        s('path', { class: 'ex-cyl-ln', d: `M${cx - rx},${top + 30} A${rx},${ry} 0 0 0 ${cx + rx},${top + 30} M${cx - rx},${top + 60} A${rx},${ry} 0 0 0 ${cx + rx},${top + 60}` }));
      [tx('sto_1'), tx('sto_2'), tx('sto_3')].forEach((text, i) => g.appendChild(s('g', { class: 'ex-sto', transform: `translate(90,${62 + i * 26})` }, T_(0, 0, clip(text, 22), 'ex-res'))));
      return {};
    },
  };

  /** Station boxes [x, y, w] and their height: the main path down the left, record and run on the right. */
  function loopGeo(W, H) {
    const top = 50, sh = 28, step = (H - top - 18 - sh) / 4, mw = 124, rw = 118, rx = W - 18 - rw;
    const row = (i) => top + i * step;
    return { sh, P: { recv: [18, row(0), mw], build: [18, row(1), mw], call: [18, row(2), mw], decide: [18, row(3), mw], deliver: [18, row(4), mw], record: [rx, row(1), rw], run: [rx, row(3), rw] } };
  }
  const loopMid = (G, k) => G.P[k][1] + G.sh / 2;
  const LOOP = {
    id: 'loop', role: 'code', size: [240, 172], resizable: true,
    ports: {
      recv: (W, H) => [0, loopMid(loopGeo(W, H), 'recv'), 'l'], deliver: (W, H) => [0, loopMid(loopGeo(W, H), 'deliver'), 'l'],
      exec: (W, H) => [W, loopMid(loopGeo(W, H), 'run'), 'r'], recR: (W, H) => [W, loopMid(loopGeo(W, H), 'record'), 'r'],
      bRec3: (W, H) => { const P = loopGeo(W, H).P.record; return [P[0] + P[2] / 2, H, 'b']; },
      // the model response comes back into the left side of the "tool call?" decision
      decL: (W, H) => [0, loopMid(loopGeo(W, H), 'decide'), 'l'],
    },
    render(g, w0, h0) {
      let W = w0, H = h0, at = null, els = {}, tok, shown = false, P = {}, SH = 28, inlet = null, inHot = false;
      const mid = (k) => { const [x, y, ww] = P[k]; return [x + ww / 2, y + SH / 2]; };
      const pos = (k) => { const [, y] = mid(k); return [P[k][0] - 6, y]; };
      function draw() {
        g.innerHTML = '';
        const G = loopGeo(W, H);
        P = G.P; SH = G.sh;
        g.append(box(W, H, 'ex-box', 12), tag(12, 20, tx('tag_loop')));
        const [bx, by] = mid('build'), [cx2, cy2] = mid('call'), [dx, dy] = mid('decide'), [rx, ry] = mid('run'), [qx, qy] = mid('record'), ey = mid('deliver')[1], [ax, ay] = mid('recv');
        const h2 = SH / 2;
        // Spacious flowchart: every arrow has room for its head, every branch label its own space.
        const A2 = (d) => s('path', { class: 'ex-ctl2', d });
        const L2 = (x, y, t2, anchor) => T_(x, y, t2, 'ex-yn2', { 'text-anchor': anchor || 'middle' });
        const decR = P.decide[0] + P.decide[2], recL = P.record[0], runL = P.run[0];
        g.append(
          A2(`M${ax},${ay + h2} V${by - h2 - 3}`), A2(`M${bx},${by + h2} V${cy2 - h2 - 3}`), A2(`M${cx2},${cy2 + h2} V${dy - h2 - 3}`),
          A2(`M${dx},${dy + h2} V${ey - h2 - 3}`),
          (inlet = s('path', { class: `ex-inlet${inHot ? ' hot' : ''}`, d: `M0,${dy} H${P.decide[0] - 3}`, 'marker-end': 'url(#ex-ar-mute)' })), L2(dx + 10, (dy + ey) / 2 + 4, tx('no'), 'start'),
          A2(`M${decR},${dy} H${runL - 3}`), L2((decR + runL) / 2, dy - 8, tx('yes')),
          A2(`M${rx},${ry - h2} V${qy + h2 + 3}`), L2(rx + 8, (ry + qy) / 2 + 4, tx('lp_result'), 'start'),
          A2(`M${recL},${qy} H${P.build[0] + P.build[2] + 3}`), L2((recL + P.build[0] + P.build[2]) / 2, qy - 8, tx('lp_next')));
        els = {};
        Object.keys(P).forEach((k) => {
          const [x, y, ww] = P[k];
          const e = s('g', { class: `ex-st ex-st-l${k === 'decide' ? ' dec' : ''}` },
            s('rect', { x, y, width: ww, height: SH, rx: k === 'decide' ? 4 : SH / 2 }), T_(x + ww / 2, y + SH / 2 + 0.5, tx(`st_${k}`), 'ex-st-t'));
          els[k] = e; g.appendChild(e);
        });
        tok = s('circle', { class: 'ex-tok', r: 4.5 });
        g.appendChild(tok);
        put(at);
        if (at) { const [x, y] = pos(at); tok.setAttribute('cx', x); tok.setAttribute('cy', y); }
        tok.style.opacity = shown && at ? 1 : 0;
      }
      const put = (k) => { Object.keys(els).forEach((x) => els[x].classList.toggle('on', x === k)); at = k; };
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        reset() { put(null); shown = false; tok.style.opacity = 0; tok.removeAttribute('cx'); tok.removeAttribute('cy'); },
        /** The model response arriving at the decision (the end of the return wire, inside the loop). */
        inlet(on) { inHot = !!on; if (inlet) inlet.classList.toggle('hot', inHot); },
        set(k) { put(k); shown = !!k; if (k) { const [x, y] = pos(k); tok.setAttribute('cx', x); tok.setAttribute('cy', y); } tok.style.opacity = k ? 1 : 0; },
        /** Control token moves to a station. */
        async go(r, k) {
          const from = at ? pos(at) : pos(k), to = pos(k);
          shown = true; tok.style.opacity = 1;
          await r.tween(260 * SP(), (e) => { tok.setAttribute('cx', from[0] + (to[0] - from[0]) * e); tok.setAttribute('cy', from[1] + (to[1] - from[1]) * e); });
          put(k);
        },
      };
      draw();
      return api;
    },
  };

  /* ------------------------------------------------------------------ */
  /* Layouts                                                             */
  /* ------------------------------------------------------------------ */
  /* Layout of the approved reference drawing (file Anatomy-wide.svg), our components at natural size: user on top; inside the agent,
     Runtime (two rows) above the Model group; resources on the right.
     Agent x 24–733; groups x 40–718; content x 56–706; headings start at x 65, leaving the left margin for the user wires.
     Runtime top row: the agent loop and the tools. Bottom row: Context · model input (left, above the input tray) and
     Message history (right, above the output tray); a band between the rows carries the copies into the context. */
  const AW = (() => {
    const LH = 340, R1 = 253, BAND = 124, PT = R1 + LH + BAND, PH = 610, PB = PT + PH, RB = PB + 44, MT = RB + 45, MB = MT + 210, AB = MB + 25;
    return { LH, R1, BAND, PT, PH, PB, RB, MT, MB, AB };
  })();
  // The canvas, and the room above the diagram where the fullscreen button sits.
  const VW = 1280, VH = AW.AB + 30, VY = 46;
  const TOOLS_H = Math.round(AW.LH * 0.95);
  // Lanes in the band between the rows: the system prompt, the record wire, tool definitions, CLAUDE.md.
  // The record wire leaves the loop downwards, runs right at y rec and drops into the top of the history,
  // bridging the two lanes it crosses. Copies of messages cross the gap between the panels at x gap.
  // The model response runs along the bus under the runtime and up the left margin at x lx.
  const AL = { bus: AW.RB + 22, lx: 64, sys: AW.R1 + AW.LH + 15, defs: AW.R1 + AW.LH + 62, md: AW.R1 + AW.LH + 90, rec: AW.R1 + AW.LH + 31, gap: 455 };
  const LAY = {
    user: { x: 25, y: 19, w: 858, h: 79 },
    agent: { x: 25, y: 144, w: 858, h: AW.AB - 144 },
    runtime: { x: 50, y: 193, w: 808, h: AW.RB - 193 },
    // Tools are 5% shorter than the loop; their bottom edge stays level with it.
    loop: { x: 78, y: AW.R1, w: 338, h: AW.LH }, tools: { x: 493, y: AW.R1 + AW.LH - TOOLS_H, w: 338, h: TOOLS_H },
    rx: { x: 50 + 612 - 10 - 160, y: AW.RB + 22 - 17 },
    ctxa: { x: 78, y: AW.PT, w: 338, h: AW.PH }, hist: { x: 493, y: AW.PT, w: 338, h: AW.PH },
    llm: { x: 50, y: AW.MT, w: 808, h: 210 },
    env: { x: 968, y: AW.R1, w: 288, h: 280 },
    sysp: { x: 968, y: AL.sys - 28, w: 288, h: 56 },
    instr: { x: 968, y: AL.sys + 48, w: 288, h: 136 },
    storage: { x: 968, y: AW.PT + 202 - 82, w: 288, h: 164 },
  };
  // Which components sit inside which (hover shows the whole family). CLAUDE.md sits outside the agent.
  const PARENT1 = { llm: 'agent', runtime: 'agent', hist: 'runtime', loop: 'runtime', tools: 'runtime', sysp: 'runtime', ctxa: 'runtime', rx: 'runtime' };

  // Where each element is explained in depth: [kind, id, focus].
  const LINKS = {
    agent: [['ch', 'basics'], ['ch', 'patterns', 'agents']],
    user: [['ch', 'human', 'oversight']],
    llm: [['ch', 'basics']],
    runtime: [['ch', 'longrun', 'harnesses'], ['lab', 'harness']],
    loop: [['ch', 'patterns', 'agents'], ['lab', 'patterns']],
    tools: [['ch', 'tools']],
    env: [['ch', 'sandbox']],
    storage: [['ch', 'memory', 'memory']],
    ctxa: [['ch', 'ctxcost'], ['lab', 'context']], hist2: [['ch', 'ctxcost'], ['lab', 'context']], md: [['ch', 'subagents', 'config']], sysp: [['ch', 'longrun', 'harnesses']], rx: [['ch', 'longrun', 'harnesses']],
  };
  // The explanation of these components is told under another name: the message history, the CLAUDE.md file.
  const INFO = { hist: 'hist2', instr: 'md' };
  // Where the local label sits for each component: free space on one of its edges, never over its data.
  const LBL = {
    user: [883, 121, 'r'], loop: [300, AW.R1 - 20, 'l'], tools: [662, AW.R1 - 20, 'c'],
    sysp: [1256, AL.sys - 50, 'r'], ctxa: [262, AW.RB + 22, 'l'], hist: [700, AW.PT - 14, 'l'], rx: [530, AW.RB + 22, 'r'],
    llm: [450, AW.MB + 12, 'c'], env: [1256, AW.R1, 'r'], instr: [1256, AL.sys + 207, 'r'], storage: [1256, AW.PT + 120, 'r'], agent: [883, 144, 'r'], runtime: [858, 193, 'r'],
  };
  /** Home: the tall layout. A layout names its canvas, positions, lanes, label spots, components and routed wires. */
  const HOME1 = {
    cls: 'ex-tall', VW, VH, VY, LAY, AL, LBL, PARENT: PARENT1,
    comps: () => [frameComp('agent', 'orch', tx('tag_agent'), 69, true), frameComp('runtime', 'code', tx('tag_runtime'), 44),
      USER, LLM, INSTR, HIST, LOOP, TOOLS, ENV, STORAGE, SYSP, CTXA, RXPT],
    wires: (S) => [ // The user wires run down the left margin; tools return results to "record result".
      ['req2', 'user.bCx', 'loop.recv', 'data', (a, b) => [[a.x, 121], [62, 121], [62, b.y]]],
      ['ans2', 'loop.deliver', 'user.bAns2', 'data', (a, b) => [[37, a.y], [37, 112], [b.x, 112]]],
      ['exec2', 'loop.exec', 'tools.exA', 'exec', (a, b) => [[454, a.y], [454, b.y]]],
      ['res2', 'tools.resA', 'loop.recR', 'data', (a, b) => [[440, a.y], [440, b.y]]],
      ['read2', 'tools.readR2', 'env.fileA', 'exec'],
      // The loop appends to the history over the tools; four sources are copied into the context.
      ['rec3', 'loop.bRec3', 'hist.tRec5', 'data', (a, b) => [[a.x, AL.rec], [b.x, AL.rec],
        [b.x, AL.defs - 7], `A7,7 0 0 1 ${b.x},${AL.defs + 7}`, [b.x, AL.md - 7], `A7,7 0 0 1 ${b.x},${AL.md + 7}`]],
      // The system prompt comes in from the right column along the top lane, bridging the record and definitions wires.
      ['sysA', 'sysp.l', 'ctxa.tSys', 'data', (a, b) => [S.port('tools.bDef').x, S.port('loop.bRec3').x]
        .flatMap((x) => [[x + 7, a.y], `A7,7 0 0 1 ${x - 7},${a.y}`]).concat([[b.x, a.y]])],
      ['defs3', 'tools.bDef', 'ctxa.tDefs', 'data', (a, b) => [[a.x, AL.defs], [b.x, AL.defs]]],
      ['md3', 'instr.lMd', 'ctxa.tMd', 'data', (a, b) => [[b.x, a.y]]],
      ['msg3', 'hist.lMsg', 'ctxa.rMsg', 'data', (a, b) => [[AL.gap, a.y], [AL.gap, b.y]]],
      ['in3', 'ctxa.bIn', 'llm.iT4'],
      // The model response returns to the loop's decision: up out of the model, left along the bus under the runtime,
      // up the runtime's left margin, into "tool call?". It bridges the context → model wire and the answer wire.
      ['out3', 'llm.oT4', 'loop.decL', 'data', (a, b) => {
        const xi = S.port('llm.iT4').x, yd = S.port('loop.deliver').y;
        return [[a.x, AL.bus], [xi + 7, AL.bus], `A7,7 0 0 1 ${xi - 7},${AL.bus}`, [AL.lx, AL.bus], [AL.lx, yd + 7], `A7,7 0 0 1 ${AL.lx},${yd - 7}`, [AL.lx, b.y]];
      }],
      ['mem3', 'hist.rS3', 'storage.lC', 'store']],
  };

  /* ---------- Home v2: a landscape layout that fits one desktop screen (experimental, #/home-v2) ---------- */
  /** The user as a strip: identity, then the session on one line — prompt and request, then the answer. */
  const USER_STRIP = {
    id: 'user', role: 'human', size: [1200, 48], resizable: true,
    ports: USER.ports,
    render(g, w0, h0) {
      let W = w0, H = h0, lines = [];
      function draw() {
        g.innerHTML = '';
        const cy = H / 2, xa = Math.round(W * 0.56);
        g.append(box(W, H, 'ex-term', 10),
          s('g', { class: 'ex-person', transform: `translate(26,${cy - 9})` }, s('circle', { cx: 0, cy: 0, r: 6 }), s('path', { d: 'M-10,17 C-10,7 10,7 10,17 Z' })),
          T_(46, cy + 1, tx('tag_user'), 'ex-name ex-term-name', { 'dominant-baseline': 'central' }),
          s('path', { class: 'ex-term-div', d: `M100,10 V${H - 10}` }), s('path', { class: 'ex-term-div', d: `M${xa},10 V${H - 10}` }));
        const prompt = '$ agent', pw = (prompt.length + 2) * 7.6, x0 = 118;
        const ask = lines.find((l) => l.text !== prompt && l.cls !== 'ans'), ans = lines.find((l) => l.cls === 'ans');
        if (lines.some((l) => l.text === prompt)) g.appendChild(T_(x0, cy, prompt, 'ex-term-t ex-prompt', { 'dominant-baseline': 'central' }));
        if (ask) g.appendChild(T_(x0 + pw, cy, clip(ask.text, Math.floor((xa - x0 - pw - 16) / 7.6)), 'ex-term-t ex-term-w', { 'dominant-baseline': 'central' }));
        if (ans) g.appendChild(T_(xa + 18, cy, clip(ans.text, Math.floor((W - xa - 34) / 7.6)), 'ex-term-t ex-term-w ans', { 'dominant-baseline': 'central' }));
      }
      const api = {
        resize(w, h) { W = w; H = h; draw(); },
        reset(list) { lines = (list || []).map((x) => (typeof x === 'string' ? { text: x } : Object.assign({}, x))); draw(); },
        async type(r, prefix, text, cls) {
          const full = prefix + text, line = { text: '', cls };
          lines.push(line);
          await r.tween(Math.min(1400, 40 * full.length) * SP(), (e) => { line.text = full.slice(0, Math.round(full.length * e)); draw(); });
        },
      };
      draw();
      return api;
    },
  };
  /** System prompt inside the runtime: no ownership leader or badge, the frame already says who owns it. */
  const SYSP_IN = {
    id: 'sysp', role: 'code', size: [600, 48], resizable: true,
    ports: SYSP.ports,
    render(g, w0, h0) {
      const draw = (w, h) => {
        g.innerHTML = '';
        g.append(s('rect', { class: 'ex-doc', x: 0, y: 0, width: w, height: h, rx: 8 }), tag(12, h / 2 - 4, tx('tag_sysp')), T_(12, h / 2 + 13, tx('sysp_sub'), 'ex-doc-t'));
      };
      draw(w0, h0);
      return { resize: draw };
    },
  };
  /** Project instructions: the name and the source on one line, the instructions below. */
  const INSTR_ROW = {
    id: 'instr', role: 'state', size: [600, 100], resizable: true,
    ports: { lMd: (W, H) => [0, 30, 'l'] },
    render(g, w0, h0) {
      let W = w0, H = h0;
      function draw() {
        g.innerHTML = '';
        const f = 14;
        g.append(s('path', { class: 'ex-doc', d: `M0,8 Q0,0 8,0 H${W - f} L${W},${f} V${H - 8} Q${W},${H} ${W - 8},${H} H8 Q0,${H} 0,${H - 8} Z` }),
          s('path', { class: 'ex-doc-fold', d: `M${W - f},0 V${f} H${W}` }),
          tag(12, 21, tx('tag_pi')), T_(W - f - 10, 21, tx('pi_src'), 'ex-file', { 'text-anchor': 'end' }));
        const fit = Math.max(1, Math.floor((H - 40) / 17));
        wrap(tx('md_text'), Math.max(14, Math.floor((W - 24) / 7.1))).slice(0, fit).forEach((l, i) => g.appendChild(T_(12, 44 + i * 17, l, 'ex-doc-t')));
      }
      draw();
      return { resize(w, h) { W = w; H = h; draw(); } };
    },
  };

  const HOME2 = (() => {
    // Rows of the runtime: R1 the loop and the right-hand stack, PT the context and the history; RB the runtime's bottom.
    const R1 = 146, LH = 296, BAND = 50, PT = R1 + LH + BAND, PH = 272, RB = PT + PH + 14, BUS = RB + 20, MT = BUS + 16, MH = 140, AB = MT + MH + 14;
    const VW = 1500, VH = AB + 10;
    // The loop's stations (same geometry as Home): centres of "record result", "run tool", "deliver", "tool call?".
    const G2 = loopGeo(380, LH), mid = (k) => R1 + loopMid(G2, k);
    const yRun = mid('run');
    // Vertical lanes in the gap between the loop and the stack: the system prompt and CLAUDE.md drop into the context.
    // The tool results return at x xr, left of both lanes; the loop → history record wire crosses the band at y rec.
    const AL = { sys: 476, md: 496, defs: 612, xr: 466, rec: PT - 26, bus: BUS, lx: 60, gap: 634 };
    const TOOLS_Y = yRun - (30 + TOOLS_CP.ch / 2); // the read_file row is level with "run tool"
    const LAY = {
      user: { x: 20, y: 8, w: 1200, h: 48 },
      agent: { x: 20, y: 86, w: 1200, h: AB - 86 },
      runtime: { x: 44, y: 114, w: 1152, h: RB - 114 },
      loop: { x: 76, y: R1, w: 380, h: LH },
      sysp: { x: 556, y: R1, w: 616, h: 48 },
      instr: { x: 556, y: R1 + 56, w: 616, h: TOOLS_Y - 8 - (R1 + 56) },
      tools: { x: 556, y: TOOLS_Y, w: 616, h: R1 + LH - TOOLS_Y },
      ctxa: { x: 76, y: PT, w: 546, h: PH }, hist: { x: 646, y: PT, w: 526, h: PH },
      rx: { x: 900 - 170, y: RB + 3 },
      llm: { x: 44, y: MT, w: 1152, h: MH },
      env: { x: 1250, y: yRun - 75, w: 230, h: 262 },
    };
    const hopR = (x, y) => [[x - 7, y], `A7,7 0 0 1 ${x + 7},${y}`]; // rightwards over a vertical lane
    const hopL = (x, y) => [[x + 7, y], `A7,7 0 0 1 ${x - 7},${y}`]; // leftwards over a vertical lane
    return {
      cls: 'ex-v2', fit: true, VW, VH, VY: 0, LAY, AL,
      PARENT: Object.assign({}, PARENT1, { instr: 'runtime' }),
      LBL: {
        user: [1220, 71, 'r'], loop: [456, 130, 'r'], sysp: [1172, 130, 'r'], instr: [1172, 130, 'r'], tools: [1172, AL.rec, 'r'],
        hist: [1172, AL.rec, 'r'], ctxa: [84, AL.rec, 'l'], rx: [890, BUS, 'r'], llm: [620, MT + 17, 'c'], env: [1480, LAY.env.y - 16, 'r'],
        agent: [1220, 100, 'r'], runtime: [1196, 130, 'r'],
      },
      comps: () => [frameComp('agent', 'orch', tx('tag_agent'), 69, true), frameComp('runtime', 'code', tx('tag_runtime'), 44),
        USER_STRIP, SYSP_IN, INSTR_ROW,
        Object.assign({}, LLM, { opt: { cols: 2 }, ports: { iT4: () => [256, 0, 't'], oT4: () => [856, 0, 't'] } }),
        Object.assign({}, HIST, { opt: { compact: true }, ports: Object.assign({}, HIST.ports, { tRec5: () => [60, 0, 't'] }) }),
        LOOP,
        Object.assign({}, TOOLS, { opt: { compact: true }, ports: { exA: () => [0, 30 + TOOLS_CP.ch / 2, 'l'], resA: () => [0, 12, 'l'], readR2: (W) => [W, 30 + TOOLS_CP.ch / 2, 'r'], bDef: (W, H) => [AL.defs - 556, H, 'b'] } }),
        ENV,
        Object.assign({}, CTXA, { opt: { compact: true }, ports: Object.assign({}, CTXA.ports, { tSys: () => [AL.sys - 76, 0, 't'], tMd: () => [AL.md - 76, 0, 't'], tDefs: () => [AL.defs - 76, 0, 't'], bIn: (W, H) => [224, H, 'b'] }) }),
        RXPT],
      wires: (S) => [
        // The request leaves the strip and runs down the left margin into "receive"; the answer returns outside it (nested, no crossing).
        ['req2', 'user.bCx', 'loop.recv', 'data', (a, b) => [[a.x, 74], [58, 74], [58, b.y]]],
        ['ans2', 'loop.deliver', 'user.bAns2', 'data', (a, b) => [[32, a.y], [32, 66], [b.x, 66]]],
        // Loop ↔ tools across the gap, bridging the two source lanes; tools → environment is one short line.
        ['exec2', 'loop.exec', 'tools.exA', 'exec', (a) => [...hopR(AL.sys, a.y), ...hopR(AL.md, a.y)]],
        ['res2', 'tools.resA', 'loop.recR', 'data', (a, b) => [...hopL(AL.md, a.y), ...hopL(AL.sys, a.y), [AL.xr, a.y], [AL.xr, b.y]]],
        ['read2', 'tools.readR2', 'env.fileA', 'exec', () => []],
        // The loop appends to the history: down into the band, right over the three source lanes, down into the history.
        ['rec3', 'loop.bRec3', 'hist.tRec5', 'data', (a, b) => [[a.x, AL.rec], ...hopR(AL.sys, AL.rec), ...hopR(AL.md, AL.rec), ...hopR(AL.defs, AL.rec), [b.x, AL.rec]]],
        // The sources: the system prompt and CLAUDE.md drop down their lanes; tool definitions straight down from the tools.
        ['sysA', 'sysp.l', 'ctxa.tSys', 'data', (a, b) => [[b.x, a.y]]],
        ['md3', 'instr.lMd', 'ctxa.tMd', 'data', (a, b) => [[b.x, a.y]]],
        ['defs3', 'tools.bDef', 'ctxa.tDefs', 'data', () => []],
        ['msg3', 'hist.lMsg', 'ctxa.rMsg', 'data', (a, b) => [[AL.gap, a.y], [AL.gap, b.y]]],
        ['in3', 'ctxa.bIn', 'llm.iT4'],
        // The model response: up out of the output tray, left along the bus over the context → model wire,
        // up the runtime's left margin over the answer wire, into "tool call?".
        ['out3', 'llm.oT4', 'loop.decL', 'data', (a, b) => {
          const xi = S.port('llm.iT4').x, yd = S.port('loop.deliver').y;
          return [[a.x, AL.bus], ...hopL(xi, AL.bus), [AL.lx, AL.bus], [AL.lx, yd + 7], `A7,7 0 0 1 ${AL.lx},${yd - 7}`, [AL.lx, b.y]];
        }]],
    };
  })();

  /* ---------- Home v3 (#/home-v3): the approved layout C · Layers ---------- */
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
  const HOME3 = {
    cls: 'ex-v2 layers ex-v3', fit: true, layers: true, minK: [0.638, 0.61], VW: 1410, VH: 938, VY: 0, PARENT: {}, AL: {},
    strings: {
      'execution.2': 'For call 1, the runtime combines the base context with the user’s question.',
      'execution.8': 'Call 2 uses the same base context. The conversation now includes the tool call and its result.',
      ca_msgs: 'Conversation history', ca_empty: 'Ready to assemble', l_copy_sys: 'Including base context',
    },
    LAY: {
      user: { x: 36, y: 8, w: 1060, h: 99 }, loop: { x: 36, y: 145, w: 1060, h: 226 },
      hist: { x: 642, y: 431, w: 454, h: 310 }, ctxa: { x: 36, y: 431, w: 546, h: 310 },
      llm: { x: 36, y: 768, w: 1060, h: 159 }, tools: { x: 1140, y: 139, w: 250, h: 232 },
      env: { x: 1140, y: 431, w: 250, h: 310 }, rx: { x: 923, y: 746 },
    },
    // Every operation label sits in the right column, under the event number.
    LBL: Object.fromEntries(['user', 'loop', 'hist', 'ctxa', 'llm', 'tools', 'env', 'rx'].map((k) => [k, [1265, 67, 'c']])),
    comps: () => [CHAT_C, LOOP_C, LLM_C, RXPT,
      { ...HIST, opt: { compact: true, v3: true }, ports: { tRec5: () => [220, 0, 't'], lMsg: () => [0, MSGY.hist[MSGY.i] ?? 51, 'l'] } },
      { ...TOOLS, opt: { compact: true, v3: true }, ports: { exA: () => [8, 180, 'l'], resA: () => [8, 180, 'l'], readR2: (w) => [w / 2, 206, 'b'] } },
      { ...ENV, ports: { fileA: (w) => [w / 2, 0, 't'] } },
      { ...CTXA, opt: { compact: true, v3: true }, ports: { rMsg: (w) => [w, MSGY.ctx[MSGY.i] ?? 205, 'r'], bIn: (w, h) => [254, h, 'b'] } }],
    wires: () => [
      ['req2', 'user.bCx', 'loop.recv', 'data', () => [[171, 117], 'Q171,125 163,125', [27, 126], 'Q17,126 17,136', [17, 209], 'Q17,219 27,219']],
      ['ans2', 'loop.deliver', 'user.bAns2', 'data', () => [[982, 135], 'Q982,127 974,127', [212, 127], 'Q207,127 207,122']],
      ['exec2', 'loop.exec', 'tools.exA', 'exec', () => []],
      ['res2', 'tools.resA', 'loop.exec', 'data', () => []],
      ['rec3', 'loop.recR', 'hist.tRec5', 'data', () => [[339, 389], 'Q339,401 351,401', [850, 401], 'Q862,401 862,413']],
      ['read2', 'tools.readR2', 'env.fileA', 'exec', () => []],
      ['msg3', 'hist.lMsg', 'ctxa.rMsg', 'data', (a, b) => (Math.abs(a.y - b.y) < 18 ? [] : [[620, a.y], `Q612,${a.y} 612,${a.y + Math.sign(b.y - a.y) * 8}`, [612, b.y - Math.sign(b.y - a.y) * 8], `Q612,${b.y} 604,${b.y}`])],
      ['in3', 'ctxa.bIn', 'llm.iT4', 'data', () => []],
      ['out3', 'llm.oT4', 'loop.decL', 'data', () => [[1109, 862], 'Q1119,862 1119,852', [1119, 170], 'Q1119,160 1109,160', [768, 160], 'Q758,160 758,170']],
    ],
  };

  /** The layout being shown; components that reach outside themselves (lanes, the runtime frame) read it. */
  let G = HOME1;

  /* ------------------------------------------------------------------ */
  /* Page                                                                */
  /* ------------------------------------------------------------------ */
  function renderExecution(L) {
    G = L;
    const { VW, VH, VY, LAY, LBL, PARENT } = L;
    const layered = !!L.layers; // Home v3 · Layers
    const V = A.viz;
    const D = (ms) => ms * SP();

    const svg = s('svg', { class: 'ex-svg', viewBox: `0 ${-VY} ${VW} ${VH + VY}`, role: 'img', 'aria-label': A.t('home.title') });
    svg.style.aspectRatio = `${VW} / ${VH + VY}`;
    if (layered) svg.classList.add('tiered');
    const info = h('div', { class: 'ex-info', hidden: true });
    const stage = h('div', { class: 'ex-stage' }, svg, info);
    // The playback panel sits above the diagram and stays pinned while the tall diagram scrolls under it.
    const ctrl = h('div', { class: 'ex-ctrl' });
    const page = h('div', { class: `page ex ${L.cls}` },
      h('header', { class: 'ex-head' }, h('h1', { class: 'ex-q' }, A.t('home.title'))), ctrl, stage);

    const clock = new V.Clock();
    const S = new Scene(svg, clock, { layers: layered });
    if (layered) S.lFrames.append(T_(1265, 32, 'EXECUTION', 'sidePhase', { 'text-anchor': 'middle' }));
    L.comps().forEach((d) => S.add(d));
    L.wires(S).forEach(([id, a, b, k, via]) => S.wire(id, a, b, k, via));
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
      Object.keys(PARENT).forEach((k) => {
        if (PARENT[k] === id) nb.add(k); if (k === id) nb.add(PARENT[k]);
      });
      if (PARENT[PARENT[id]]) nb.add(PARENT[PARENT[id]]);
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

    // Home v3: the details of the history and the context, in a modal dialog; playback pauses while it is open.
    let dialog = null;
    inspectPanel = null;
    if (layered) {
      dialog = h('dialog', { class: 'inspect', 'aria-labelledby': 'panel-title' });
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
    }
    /** Space plays or pauses, ←/→ move one event (the same functions as the buttons), Esc closes the inspector, then fullscreen. */
    const onKey = (e) => {
      if (dialog && dialog.open) return;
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
      if (L.fit) requestAnimationFrame(fit);
    }
    fsBtn.onclick = () => {
      if (!isFull) { setFull(true); if (page.requestFullscreen) page.requestFullscreen().catch(() => {}); }
      else { setFull(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    };
    /**
     * A fitted layout (Home v2) takes the largest size at which the whole diagram fits the free part of the screen
     * (or the fullscreen stage), but never shrinks below MIN_K: below that, legibility wins and the page scrolls.
     */
    const MIN_K = 0.76, MAX_K = 1.1;
    function fit() {
      if (!L.fit) return;
      const avW = stage.clientWidth - (layered ? 3 : 2);
      const avH = isFull ? stage.clientHeight - 2 : window.innerHeight - (stage.getBoundingClientRect().top + window.scrollY) - 14;
      const minK = L.minK ? L.minK[isFull ? 1 : 0] : MIN_K;
      const k = Math.max(minK, Math.min(MAX_K, avW / VW, avH / (VH + VY)));
      svg.style.width = `${Math.round(VW * k)}px`; svg.style.height = `${Math.round((VH + VY) * k)}px`;
      if (pinned) placeInfo();
    }
    if (L.fit) { window.addEventListener('resize', fit); A._mounts.push(fit); }
    const onFs = () => { if (!document.fullscreenElement && isFull) setFull(false); if (layered) requestAnimationFrame(fit); };
    if (layered) {
      // Re-fit when the panel above the diagram changes height (a longer description, a narrower window).
      const sizing = new ResizeObserver(fit);
      sizing.observe(ctrl); sizing.observe(page.querySelector('.ex-head'));
      A._cleanups.push(() => sizing.disconnect());
    }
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
    const TERM0 = ['$ agent'];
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
      loop.reset(); loop.inlet(false); tools.reset(); env.reset(); user.reset([]);
      llm.busy(false); llm.setIn([], null); llm.setOut([]); llm.setRequest(null, null); llm.note(null); llm.flow(null);
      hist.flash(false); hist.collapse(); hist.reset([]); MSGY.i = 0; ctxa.reset();
    }
    /** Layers: payloads travel without cards; the sender, then the receiver, is the one lit component. */
    const send = (a, b, o) => {
      if (!layered) return S.send(a, b, o);
      o.card = null; if (a === 'tools' && b === 'loop') o.dur = 400;
      S.cool();
      S.focus(a, [b]);
      return S.send(a, b, o).then(() => { S.focus(b, [a]); });
    };
    /** An event boundary: the player may stop here; then the previous event's hot wires cool down. The run paces itself with look() and hold(). */
    const beat = async (r) => { await r.step(); S.cool(); if (layered) loop.inlet(false); };
    /** Anticipation: show where to look and name the operation, a moment before it happens. */
    const look = async (r, primary, secondary, lbl) => {
      // Layers: while an operation starts, the component that initiates it is the lit one.
      const origin = layered && ({ l_recv: 'user', l_rt_append_q: 'loop', l_call: 'ctxa', l_call2: 'ctxa', l_resp_ret: 'llm', l_append_asst: 'loop', l_return: 'loop', l_exec: 'loop', l_append: 'loop' }[lbl]);
      if (origin) S.focus(origin, [primary, ...secondary]); else S.focus(primary, secondary);
      S.label(lbl ? tx(lbl) : null, LBL[primary], S.c.get(primary).role);
      await r.wait(D(500));
    };
    /** Observation: hold the result. */
    const hold = (r, ms) => r.wait(D(ms || 1200));

    const EXEC = {
        steps: 11,
        still() { user.reset(TERM0); hist.reset([]); ctxa.reset(); llm.setIn([], null); llm.setOut([]); loop.reset(); },
        async run(r) {
          /** Home and Home v2: the system prompt, CLAUDE.md and the tool definitions are copied one by one. */
          const copySources = async (n) => {
            if (n === 2) await ctxa.clear(r);
            ctxa.reset({ call: n, status: 'building' });
            await hold(r, 500);
            await look(r, 'sysp', ['ctxa'], 'l_copy_sys');
            await send('sysp', 'ctxa', { role: 'code', card: { head: tx('ca_sys'), lines: [tx('sysp_sub')] }, dur: 1000 });
            await ctxa.add(r, 'sys'); await hold(r, 500);
            await look(r, 'instr', ['ctxa'], 'l_copy_md');
            await send('instr', 'ctxa', { role: 'state', card: { head: 'CLAUDE.md', lines: [tx('ca_md')] }, dur: 1600 });
            await ctxa.add(r, 'md'); await hold(r, 500);
            await look(r, 'tools', ['ctxa'], 'l_copy_tools'); tools.offer(true);
            await send('tools', 'ctxa', { role: 'tool', card: { head: tx('ca_tools'), lines: CA_TOOLS.map((x) => x[0]) }, dur: 1400 });
            tools.offer(false);
            await ctxa.add(r, 'tools'); await hold(r, 500);
          };
          /** The runtime assembles the context; the originals stay where they are. */
          const assemble = async (n) => {
            env.all(false);
            await look(r, 'loop', ['ctxa'], n === 1 ? 'l_build' : 'l_build2'); await loop.go(r, 'build');
            if (layered) {
              // The base context is included as a whole; only the conversation is copied message by message.
              ctxa.reset({ call: n, status: 'building' });
              await look(r, 'ctxa', [], 'l_copy_sys');
              await ctxa.pulse(r);
            } else await copySources(n);
            await look(r, 'hist', ['ctxa'], 'l_copy_msgs');
            await ctxa.add(r, 'msgs', n === 2 ? 1 : null);
            const ms = msgsOf(n);
            for (let i = 0; i < ms.length; i++) {
              MSGY.i = i;
              hist.flash(true, (x, j) => j === i); ctxa.slot(ms[i]);
              await hold(r, 400);
              await send('hist', 'ctxa', { role: ROW_ROLE[ms[i].role], card: { lines: [clip(`${tx(`r_${ms[i].role}`)}: ${ms[i].text}`, 30)] }, dur: 1100 });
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
            await send('ctxa', 'llm', { role: 'orch', card: { head: `${tx('tag_ctxa')} · ${tx('call_n', { n })}`, lines: [`${tx('ca_sys')} · CLAUDE.md · ${tx('ca_tools')}`, tx('k_msgs', { n: msgsOf(n).length })] }, dur: 1500 });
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
            const card = n === 1 ? { head: tx('k_call'), lines: ['read_file(', '  path="report.txt")'], dashed: true } : { head: tx('k_answer'), lines: wrap(tx('a_text'), 22) };
            await look(r, 'llm', [], n === 1 ? 'l_req' : 'l_answer');
            llm.busy(true); llm.setOut(n === 1 ? OUT1 : OUT2, n === 1 ? 'call' : 'text'); llm.setRequest(wideReq(n), wideRes(n));
            await r.wait(D(900)); llm.busy(false);
            await hold(r, 600);
            await look(r, 'loop', ['llm', 'rx'], 'l_resp_ret'); llm.flow('out');
            await send('llm', 'loop', { role: 'orch', card, dur: 2200 }); loop.inlet(true);
            loop.set('decide'); if (!layered) await S.ping('loop', 'orch');
            await hold(r, 700);
            S.cool(); llm.flow(null); loop.inlet(false);
            await look(r, 'loop', ['llm'], 'l_processing');
            await hold(r, 1100);
            await look(r, 'hist', ['loop'], 'l_append_asst');
            await send('loop', 'hist', { role: 'orch', card, dur: 1400 });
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
          if (layered) { await user.type(r, '', tx('q_text'), 'question'); await hold(r, 550); } else await user.type(r, '> ', tx('q_text'));
          await look(r, 'loop', ['user'], 'l_recv'); await loop.go(r, 'recv');
          await send('user', 'loop', { role: 'human', card: { head: tx('k_request'), lines: wrap(tx('q_text'), 22) }, dur: 1300 });
          await look(r, 'hist', ['loop'], 'l_rt_append_q');
          await send('loop', 'hist', { role: 'human', card: { lines: [clip(`user: ${tx('q_text')}`, 30)] }, dur: 1500 });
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
          await send('loop', 'tools', { role: 'code', card: { head: tx('k_exec'), lines: ['read_file("report.txt")'] }, dur: 1200 });
          await hold(r, 1000);
          // 6. The function reads the file.
          await beat(r);
          await look(r, 'env', ['tools'], 'l_read'); tools.set('read', 'reading');
          await send('tools', 'env', { role: 'code', card: { lines: ['open report.txt'] }, dur: 1200 });
          for (let i = 0; i < 3; i++) { env.hl(i); tools.prog('read', (i + 1) / 3); await r.wait(D(500)); }
          env.hl(-1); env.all(true);
          await hold(r, 1200);
          // 7. The result goes back to the runtime, which appends it to the history.
          await beat(r);
          await look(r, 'tools', ['env'], 'l_read');
          await send('env', 'tools', { role: 'tool', card: { head: tx('k_result'), lines: FILE }, dur: 1300 });
          tools.set('read', 'done');
          if (layered) { await look(r, 'tools', ['loop'], null); S.label('Returning tool result', LBL.tools, 'tool'); } else await look(r, 'hist', ['tools', 'loop'], 'l_append');
          await send('tools', 'loop', { role: 'tool', dur: 600 }); await loop.go(r, 'record');
          if (layered) { await hold(r, 450); await look(r, 'hist', ['loop'], 'l_append'); }
          await send('loop', 'hist', { role: 'tool', card: { head: tx('k_result'), lines: FILE }, dur: 1400 });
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
          await send('loop', 'user', { role: 'orch', card: { head: tx('k_answer'), lines: wrap(tx('a_text'), 22) }, dur: 1300 });
          await user.type(r, '', tx('a_text'), 'ans'); if (layered) S.cool();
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
      if (layered) settleLayers();
      reveal();
      requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove('ex-snap')));
    }
    /** Layers: a jump to an event that ends in motion shows that motion's result path lit (the reference's completed states). */
    function settleLayers() {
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
        else { if (layered && cur === 7) S.cool(); clock.play(); } // resumes a paused animation, or starts the next event from a completed one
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
      if (layered) {
        svg.dataset.event = cur;
        svg.querySelector('.sidePhase').textContent = cur ? 'EVENT ' + String(cur).padStart(2, '0') + ' / 11' : 'EXECUTION';
        if (!cur) S.label('Ready to play', [1265, 67, 'c'], 'orch');
        svg.classList.toggle('playing', clock.playing);
      }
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
  }
  A.renderHome = () => renderExecution(HOME1);
  /** Experimental: the same visualization in a landscape layout that fits one desktop screen. */
  A.renderHomeV2 = () => renderExecution(HOME2);
  /** Experimental: the approved layout C · Layers. */
  A.renderHomeV3 = () => renderExecution(HOME3);
})();
