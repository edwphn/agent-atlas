# Agent Atlas

An offline interactive guide to building systems of AI agents: from a single LLM call to orchestrated subagents, with Claude Code mechanics, diagrams, interactive labs and self-check quizzes. Available in Russian, English and Czech.

Live version: https://atlas.pishon.store/

## Use

```bash
cd app
node build.mjs          # writes dist/atlas.html, a single self-contained file
```

Open `app/dist/atlas.html` in a browser. The source version, `app/src/index.html`, also opens directly via `file://`.

## Check

```bash
cd app
node tools/validate.mjs                                  # content schema, translations, links
NODE_PATH=<dir>/node_modules node tools/smoke.cjs        # every page × language × theme (needs puppeteer-core + Chrome)
NODE_PATH=<dir>/node_modules node tools/stress.cjs <url> <out> <lang> <theme>   # random-click stress test of the labs
```

## Layout

- `app/src/` — the app: plain HTML, CSS and JS, no frameworks or CDNs.
  - `content/{ru,en,cs}/` — chapters (format in `content/SCHEMA.md`, translation rules in `content/GLOSSARY.md`).
  - `js/labs/`, `css/labs/` — interactive labs.
- `app/tools/` — validator and headless browser tests.
- `.github/workflows/pages.yml` — on every push: validate, build, smoke test; on `main` also deploy to GitHub Pages. Put `[fast]` in the commit message to skip the smoke test while iterating; push the final commit without it.
- `*.md` in the root — source notes (Russian) the chapters are based on.
