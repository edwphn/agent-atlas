// Builds a single offline file: dist/atlas.html (all CSS and JS inlined).
// Usage: node build.mjs
// Fails when a @build block is missing or doubled, a referenced file is missing,
// or a chapter, lab or lab stylesheet exists in src/ but is not listed in index.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, 'src');
const out = path.join(root, 'dist', 'atlas.html');
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');

const read = (rel) => {
  const p = path.join(src, rel);
  if (!fs.existsSync(p)) throw new Error(`missing ${rel}`);
  return fs.readFileSync(p, 'utf8');
};
const listed = [];

function inline(kind, attr, wrap) {
  const re = new RegExp(`<!-- @build:${kind} -->([\\s\\S]*?)<!-- @end -->`, 'g');
  const n = (html.match(re) || []).length;
  if (n !== 1) throw new Error(`index.html: expected one @build:${kind} block, found ${n}`);
  html = html.replace(re, (_, block) => {
    const files = [...block.matchAll(new RegExp(`${attr}="([^"]+)"`, 'g'))].map((m) => m[1]);
    listed.push(...files);
    return wrap(files);
  });
}

// "</style" and "</script" would end the inline element early; "<!--" inside a script can confuse the HTML parser.
inline('css', 'href', (files) => `<style>\n${files.map(read).join('\n').replace(/<\/style/gi, '<\\/style')}\n</style>`);
inline('js', 'src', (files) => {
  const js = files.map((f) => `/* ${f} */\n${read(f)}`).join('\n;\n').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
  return `<script>\n${js}\n</script>`;
});

// Everything that should ship must be listed: chapters in every language, labs and their stylesheets.
const walk = (dir, re) => (fs.existsSync(path.join(src, dir)) ? fs.readdirSync(path.join(src, dir)).filter((f) => re.test(f)).map((f) => `${dir}/${f}`) : []);
const expected = [
  ...['ru', 'en', 'cs'].flatMap((l) => walk(`content/${l}`, /^\d\d-.+\.js$/)),
  ...walk('js/labs', /\.js$/),
  ...walk('css/labs', /\.css$/),
];
const missing = expected.filter((f) => !listed.includes(f));
if (missing.length) throw new Error(`not listed in index.html: ${missing.join(', ')}`);

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`${path.relative(root, out)}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
