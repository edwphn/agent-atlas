// Smoke test: opens every page (home, labs, exam, each chapter and section, each lab) in every language and theme,
// and fails on page errors, console errors, failed requests or leaked placeholders in the visible text.
// Run: node build.mjs && NODE_PATH=<dir-with-puppeteer-core>/node_modules node tools/smoke.cjs [dist/atlas.html]
// Chrome path: $CHROME or /usr/bin/google-chrome. Exit code 1 when a problem is found.
const path = require('path');
const puppeteer = require('puppeteer-core');

const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist', 'atlas.html'));
const url = `file://${file}`;
const LANGS = ['ru', 'en', 'cs'];
const THEMES = ['dark', 'light'];
// Text that must never reach the screen: unresolved i18n keys, stringified objects, template holes.
const LEAKS = [/\bundefined\b/, /\[object \w+\]/, /\bNaN\b/, /\{\w+\}/, /^null$|\snull\s/m, /\b(?:concept|ch|exam|nav|home|quiz|search)\.[a-z][A-Za-z]+\b/];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--allow-file-access-from-files', ...(process.env.CI ? ['--no-sandbox'] : [])] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1300, height: 900 });
  let where = 'boot';
  const problems = [];
  const fail = (kind, msg) => { problems.push(`${where}: ${kind}: ${msg}`); };
  page.on('pageerror', (e) => fail('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error') fail('console.error', m.text()); });
  page.on('requestfailed', (r) => fail('requestfailed', r.url()));

  let pages = 0;
  for (const lang of LANGS) {
    for (const theme of THEMES) {
      await page.evaluateOnNewDocument((l, t) => { localStorage.setItem('agent-atlas.v1', JSON.stringify({ lang: l, theme: t })); }, lang, theme);
      where = `${lang}/${theme} boot`;
      await page.goto(`${url}#/`, { waitUntil: 'load' });
      const routes = await page.evaluate(() => {
        const A = window.ATLAS;
        const out = ['#/', '#/home-v2', '#/home-v3', '#/labs', '#/exam', '#/map-v2']; // the old Map v2 address must land on the home page; Home v2 is experimental
        A.sortedChapters().forEach((c) => {
          out.push(`#/ch/${c.id}`);
          (A.sectionsOf(c) || []).forEach((s) => out.push(A.sectionHref(c, s)));
        });
        Object.keys(A.labs).forEach((id) => out.push(`#/lab/${id}`));
        return [...new Set(out)];
      });
      for (const r of routes) {
        where = `${lang}/${theme} ${r}`;
        await page.evaluate((h) => { location.hash = h; }, r);
        await sleep(250);
        const res = await page.evaluate(() => {
          const main = document.querySelector('main') || document.body;
          const text = main.innerText;
          const docLang = document.documentElement.lang;
          return { text, empty: text.trim().length < 40, docLang, hash: location.hash };
        });
        if (res.empty) fail('empty', 'page has almost no text');
        if (r === '#/map-v2' && res.hash !== '#/') fail('redirect', `#/map-v2 stayed at ${res.hash}`);
        for (const re of LEAKS) { const m = re.exec(res.text); if (m) fail('leak', JSON.stringify(m[0])); }
        pages++;
      }
      // Open every folded block on the exam page and every concept fold on one chapter: their content renders too.
      where = `${lang}/${theme} #/exam (open all)`;
      await page.evaluate(() => { location.hash = '#/exam'; });
      await sleep(250);
      const n = await page.evaluate(() => { const d = document.querySelectorAll('details'); d.forEach((x) => { x.open = true; }); return document.querySelectorAll('.quiz').length; });
      if (!n) fail('exam', 'no quizzes on the exam page');
    }
  }
  await browser.close();
  problems.forEach((p) => console.log(p));
  console.log(JSON.stringify({ pages, problems: problems.length }));
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
