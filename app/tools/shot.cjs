// Screenshots + error sweep. Run: NODE_PATH=<dir-with-puppeteer-core>/node_modules node tools/shot.cjs file:///…/dist/atlas.html <outDir> [w h] [routes] [waitMs] [theme] [lang]
// File names get a _<lang> suffix when lang is given.
const puppeteer = require('puppeteer-core');
const [, , url, out, w = '1440', hgt = '900', routesArg, waitArg, theme, lang] = process.argv;
const routes = routesArg ? routesArg.split(',') : ['#/', '#/new', '#/labs', '#/lab/context', '#/lab/topologies', '#/lab/patterns', '#/lab/wizard', '#/lab/compare', '#/lab/telephone', '#/lab/reviewloop', '#/ch/basics', '#/ch/subagents'];
const wait = +(waitArg || 4000);
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const page = await browser.newPage();
  await page.setViewport({ width: +w, height: +hgt, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`console.${m.type()}: ${m.text()}`); });
  if (theme || lang) {
    const init = {};
    if (theme) init.theme = theme;
    if (lang) init.lang = lang;
    await page.evaluateOnNewDocument((s) => { try { if (!sessionStorage.getItem('shot-init')) { localStorage.setItem('agent-atlas.v1', s); sessionStorage.setItem('shot-init', '1'); } } catch (e) {} }, JSON.stringify(init));
  }
  await page.goto(url + '#/', { waitUntil: 'load' });
  for (const r of routes) {
    await page.evaluate((h) => { location.hash = h; }, r);
    await new Promise((res) => setTimeout(res, wait));
    const name = (r.replace(/[#/]+/g, '_').replace(/^_|_$/g, '') || 'home') + (lang ? `_${lang}` : '');
    await page.screenshot({ path: `${out}/${name}.png` });
  }
  // sweep every chapter route for runtime errors
  const ids = await page.evaluate(() => window.ATLAS.chapters.map((c) => c.id));
  for (const id of ids) {
    await page.evaluate((h) => { location.hash = h; }, `#/ch/${id}`);
    await new Promise((res) => setTimeout(res, 400));
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await new Promise((res) => setTimeout(res, 400));
  }
  const stats = await page.evaluate(() => ({ lang: ATLAS.lang, chapters: ATLAS.chapters.length, translated: ATLAS.chapters.filter((c) => !c._fallback).length, labs: Object.keys(ATLAS.labs) }));
  console.log(JSON.stringify(stats));
  console.log(errors.length ? errors.join('\n') : 'no errors');
  await browser.close();
})();
