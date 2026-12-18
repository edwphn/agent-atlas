// Lab stress test: random clicks on players, knobs and inputs, step-back checks, full step-through, fast navigation and a leak check.
// Run: NODE_PATH=<dir-with-puppeteer-core>/node_modules node tools/stress.cjs file:///…/dist/atlas.html <outDir> <lang> <theme> [seed] [labs]
// Prints one line per problem and a JSON summary at the end. Screenshots of failing states go to <outDir>.
const puppeteer = require('puppeteer-core');
const [, , url, out, lang = 'ru', theme = 'dark', seedArg, labsArg] = process.argv;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let seed = +(seedArg || 1);
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const problems = [];
  let ctx = 'boot', trail = [];
  const report = async (kind, msg) => {
    const line = `[${lang}/${theme}] ${ctx}: ${kind}: ${msg}`;
    problems.push({ ctx, kind, msg, trail: trail.slice(-12) });
    console.log(line, trail.length ? `\n    last actions: ${trail.slice(-12).join(' → ')}` : '');
    try { await page.screenshot({ path: `${out}/${lang}_${theme}_${ctx.replace(/[^a-z0-9]+/gi, '_')}_${problems.length}.png` }); } catch (e) { /* page gone */ }
  };
  page.on('pageerror', (e) => report('pageerror', e.message));
  // A lab must never reload or leave the page; log it with the last actions instead of crashing on a destroyed context.
  page.on('framenavigated', (f) => { if (f === page.mainFrame() && !/#\//.test(f.url())) console.log(`[${lang}/${theme}] ${ctx}: navigated to ${f.url()}`, `\n    last actions: ${trail.slice(-8).join(' → ')}`); });
  page.on('console', async (m) => {
    if (m.type() !== 'error') return;
    let text = m.text();
    // console.error(err) prints as JSHandle@error: unwrap the stack
    if (/JSHandle@/.test(text) && m.args().length) { try { text = await m.args()[0].evaluate((e) => (e && e.stack) || String(e)); } catch (e) { /* page gone */ } }
    report('console.error', text.split('\n').slice(0, 3).join(' | '));
  });
  page.on('dialog', (d) => { report('dialog', d.message()); d.dismiss(); });
  await page.evaluateOnNewDocument((s) => {
    try { if (!sessionStorage.getItem('stress-init')) { localStorage.setItem('agent-atlas.v1', s); sessionStorage.setItem('stress-init', '1'); } } catch (e) { /* ignore */ }
    // Count animation frames, to see whether anything keeps animating after its page is gone.
    window.__raf = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => raf((t) => { window.__raf++; f(t); });
  }, JSON.stringify({ lang, theme, quizIds: 1 }));
  await page.goto(`${url}#/`, { waitUntil: 'load' });
  await sleep(800);
  const go = async (hash, wait = 700) => { await page.evaluate((h) => { location.hash = h; }, hash); await sleep(wait); };

  // ---- helpers evaluated in the page ----
  const playerState = (i = 0) => page.evaluate((i) => {
    const w = document.querySelectorAll('.player-wrap')[i];
    if (!w) return null;
    const b = w.querySelectorAll('.pbtn');
    return { label: w.querySelector('.stepn').textContent, play: b[2].textContent, caption: w.querySelector('.ctext').textContent.slice(0, 80), speed: b[4].textContent };
  }, i);
  const clickPbtn = (n, i = 0) => page.evaluate((n, i) => { const w = document.querySelectorAll('.player-wrap')[i]; const b = w && w.querySelectorAll('.pbtn')[n]; if (b && !b.disabled) { b.click(); return true; } return false; }, n, i);
  const domGarbage = () => page.evaluate(() => {
    const bad = [];
    const re = /\bNaN\b|\bundefined\b|\[object Object\]/;
    document.querySelectorAll('.lab, .lab *').forEach((el) => {
      for (const a of el.attributes) if (re.test(a.value)) bad.push(`<${el.tagName.toLowerCase()} ${a.name}="${a.value.slice(0, 60)}">`);
      for (const n of el.childNodes) if (n.nodeType === 3 && re.test(n.textContent)) bad.push(`text "${n.textContent.trim().slice(0, 60)}"`);
    });
    // Step label must read k/N with k <= N.
    document.querySelectorAll('.player-wrap .stepn').forEach((s) => { const m = /^(\d+)\/(\d+)$/.exec(s.textContent); if (s.textContent && (!m || +m[1] > +m[2])) bad.push(`step label "${s.textContent}"`); });
    return [...new Set(bad)].slice(0, 6);
  });
  const checkGarbage = async () => { const g = await domGarbage(); if (g.length) await report('dom', g.join(' | ')); };

  // Random action on lab #idx: player buttons, keys, knobs, inputs; theme flips are rare.
  const randomAction = async () => {
    const r = rnd();
    if (r < 0.16) { trail.push('step'); await clickPbtn(3); } else if (r < 0.26) { trail.push('back'); await clickPbtn(1); } else if (r < 0.31) { trail.push('restart'); await clickPbtn(0); } else if (r < 0.38) { trail.push('play'); await clickPbtn(2); } else if (r < 0.41) { trail.push('speed'); await clickPbtn(4); } else if (r < 0.5) {
      const k = pick(['ArrowRight', 'ArrowLeft', ' ']);
      trail.push(`key:${k === ' ' ? 'Space' : k}`);
      await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
      await page.keyboard.press(k === ' ' ? 'Space' : k);
    } else if (r < 0.985) {
      const what = await page.evaluate((x) => {
        const els = [...document.querySelectorAll('.lab-body button:not(.pbtn):not([disabled]), .lab-body input, .lab-body select')].filter((e) => e.offsetParent);
        if (!els.length) return null;
        const el = els[Math.floor(x * els.length) % els.length];
        if (el.tagName === 'INPUT' && el.type === 'range') { el.value = String(+el.min + Math.round(Math.random() * (+el.max - +el.min))); el.dispatchEvent(new Event('input', { bubbles: true })); return `range=${el.value}`; }
        if (el.tagName === 'INPUT') { el.value = pickVal(); el.dispatchEvent(new Event('input', { bubbles: true })); return `input=${el.value}`; }
        if (el.tagName === 'SELECT') { el.selectedIndex = Math.floor(Math.random() * el.options.length); el.dispatchEvent(new Event('change', { bubbles: true })); return `select=${el.value}`; }
        el.click();
        return `btn "${el.textContent.trim().slice(0, 24)}"`;
        function pickVal() { return ['', '0', '3', '15.5', '-1', 'abc', '1e9'][Math.floor(Math.random() * 7)]; }
      }, rnd());
      trail.push(what || 'noop');
    } else {
      trail.push('theme');
      await page.evaluate(() => { const b = document.querySelector('.side .icon-btn[aria-label]') || document.querySelector('.icon-btn'); if (b) b.click(); });
    }
    await sleep(20 + Math.floor(rnd() * 450));
  };

  // Some steps run 15–18 s at 1x (oversight, topologies), so the limit is 30 s of 1x time: 60 s at 0.5x, 15 s at 2x.
  const limitMs = (s) => 30000 / (parseFloat(s && s.speed) || 1);
  // Wait until the player is paused at a step boundary (or finished); null on timeout.
  const settle = async (ms) => {
    const t0 = Date.now();
    for (;;) {
      const s = await playerState();
      if (ms == null) ms = limitMs(s);
      if (!s || s.play !== '❚❚') return s;
      if (Date.now() - t0 > ms) return null;
      await sleep(120);
    }
  };
  // Back must land exactly one step earlier: step forward to at least 3, then step back once.
  const backCheck = async () => {
    trail.push('back-check'); backChecks++;
    // A knob or mode switch restarts the run in continuous play: one step click switches it to stepping first.
    if ((await playerState()).play === '❚❚') { await clickPbtn(3); await sleep(150); }
    let s = await settle();
    for (let i = 0; i < 8 && s && s.play !== '⟲'; i++) {
      const m = /^(\d+)\/(\d+)$/.exec(s.label);
      if (m && +m[1] >= 3) break;
      await clickPbtn(3); await sleep(150);
      s = await settle();
    }
    if (!s) { await report('stuck', 'player did not settle while preparing the back check'); return; }
    const m = /^(\d+)\/(\d+)$/.exec(s.label);
    if (!m || +m[1] < 2 || s.play === '⟲') return;
    await clickPbtn(1);
    const s2 = await settle(15000);
    const m2 = s2 && /^(\d+)\/(\d+)$/.exec(s2.label);
    if (!m2 || +m2[1] !== +m[1] - 1) await report('back', `was ${s.label}, after back "${s2 ? s2.label : 'still playing'}"`);
  };

  // Restart and step through to the end at 2x; each step must start at once and settle within the limit (15 s at 2x).
  const stepThrough = async () => {
    for (let i = 0; i < 3; i++) { const s = await playerState(); if (s.speed === '2×') break; await clickPbtn(4); }
    trail.push('restart'); await clickPbtn(0); await sleep(300);
    trail.push('step'); await clickPbtn(3); // switch the run to stepping mode
    const t0 = Date.now();
    let prev = (await playerState()).label;
    for (let i = 0; i < 30; i++) {
      // wait until this step's animation settles (paused at the next boundary) or the run is finished
      let s; const ts = Date.now();
      for (;;) {
        s = await playerState();
        if (s.play !== '❚❚') break;
        if (Date.now() - ts > limitMs(s)) { await report('stuck', `step ${s.label} still playing after ${limitMs(s) / 1000} s; caption "${s.caption}"`); return; }
        await sleep(150);
      }
      if (s.play === '⟲') return Date.now() - t0;
      trail.push('step'); await clickPbtn(3); await sleep(250);
      const s2 = await playerState();
      if (s2.label === prev && s2.play !== '⟲') { await report('step', `step did not advance from "${prev}"`); return; }
      prev = s2.label;
    }
    await report('stuck', 'more than 30 steps without finishing');
  };

  let backChecks = 0;
  const labIds = labsArg ? labsArg.split(',') : await page.evaluate(() => Object.keys(window.ATLAS.labs));
  const timing = {};
  for (const id of labIds) {
    ctx = `lab:${id}`; trail = [];
    await go(`#/lab/${id}`, 900);
    const hasPlayer = await page.evaluate(() => !!document.querySelector('.player-wrap'));
    for (let i = 0; i < 70; i++) {
      await randomAction();
      if (i % 14 === 13) { await checkGarbage(); if (hasPlayer) await backCheck(); }
    }
    await checkGarbage();
    if (hasPlayer) { const ms = await stepThrough(); if (ms) timing[id] = Math.round(ms / 100) / 10; await checkGarbage(); }
    if (process.env.STRESS_DEBUG) {
      const kinds = {};
      trail.forEach((t) => { const k = t.split(/[ =:"]/)[0]; kinds[k] = (kinds[k] || 0) + 1; });
      console.log(`  ${id}: ${JSON.stringify(kinds)} back-checks=${backChecks}`);
    }
    backChecks = 0;
  }

  // Fast navigation: random hops with short gaps, then a lab must still play and the labs index must be quiet.
  ctx = 'fast-nav'; trail = [];
  const chapterRoutes = await page.evaluate(() => {
    const A = window.ATLAS, r = [];
    A.chapters.forEach((c) => { r.push(`#/ch/${c.id}`); (A.sectionsOf(c) || []).forEach((s) => s.id && r.push(`#/ch/${c.id}/${s.id}`)); });
    return r;
  });
  const routes = ['#/', '#/labs', '#/new', '#/exam', ...labIds.map((l) => `#/lab/${l}`), ...chapterRoutes];
  for (let i = 0; i < 80; i++) {
    const r = pick(routes); trail.push(r);
    await page.evaluate((h) => { location.hash = h; }, r);
    if (rnd() < 0.2) await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * Math.random()));
    await sleep(15 + Math.floor(rnd() * 180));
  }
  await go('#/lab/context', 1200);
  const s = await playerState();
  if (!s || (!s.label && s.play !== '❚❚')) await report('fast-nav', `lab did not start after fast navigation: ${JSON.stringify(s)}`);
  // The home page hosts the Execution player, so the quiet page to check is the labs index.
  await go('#/labs', 1500);
  const raf = await page.evaluate(async () => { const a = window.__raf; await new Promise((r) => setTimeout(r, 2000)); return window.__raf - a; });
  if (raf > 10) await report('leak', `${raf} animation frames in 2 s on the labs index after leaving the labs`);
  const leftovers = await page.evaluate(() => document.querySelectorAll('.player-wrap, .lab').length);
  if (leftovers) await report('leak', `${leftovers} lab elements left on the labs index`);

  console.log(JSON.stringify({ lang, theme, labs: labIds.length, problems: problems.length, stepThroughSec: timing }));
  await browser.close();
})();
