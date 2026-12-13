# Глоссарий переводов: RU → EN, CS

Источник правды — `content/ru/`. Переводы в `content/en/` и `content/cs/` повторяют русский файл блок в блок. Этот файл фиксирует, как переводить, чтобы три языка звучали одинаково.

## Что не переводится никогда

- `id`, `num`, `part`, `checked`, `related`, `status`, `since`, `delta`, `type`, `tone`, `lang` у блока `code`, `ok` у вариантов quiz.
- URL: в `sources`, в `numbers[].source`, в `<a href>`.
- Всё внутри `<code>…</code>` и `<kbd>…</kbd>`: команды, поля, переменные окружения, имена файлов, версии. Исключение — русские плейсхолдеры внутри кода (`/goal условие`, `@имя`, `<вопрос>`): их переводят (`/goal condition`, `@name`). Валидатор это допускает.
- Блок `code`: код как есть. Переводятся только комментарии на русском и поле `title`.
- Цифры, версии, проценты, суммы, множители (`≈7x`, `3–10x`, `$200`, `2.1.219`). Меняется только запись: десятичный разделитель и пробел перед `%` по правилам языка.
- Порядок блоков, порядок вариантов в quiz, число пунктов в списках.

## Термины: везде по-английски

Как в русском тексте. Без кавычек и курсива, в предложении склоняются по правилам языка, где это естественно (в CS: «subagenta», «forku», «workflow» не склоняется).

agent, subagent, fork, agent team(s), teammate, lead (в RU «лид»), orchestrator, worker, evaluator, optimizer, workflow, dynamic workflow, harness, context window, prompt cache, task list, mailbox, hook, skill, plan mode, worktree, frontmatter, scope, prompt, tool, MCP, advisor, agent view, research preview, tool search, compaction, resume, brief (в RU «бриф»).

Названия паттернов: prompt chaining, routing, parallelization (sectioning, voting), orchestrator–workers, evaluator–optimizer.

Тоже по-английски: handoff, agents as tools, swarm, group chat, magentic, LLM council, maker-checker, generator–verifier, LLM-judge, prompt injection, lethal trifecta, Rule of Two, sandbox, least privilege, identity, guardrails, time horizon, pass^k, context engineering, prompt caching, scaffold, harness engineering, guides, sensors. Названия продуктов и стандартов (Codex, Cursor, Copilot, Antigravity, Foundry, AgentCore, ADK, MAF, A2A, AAIF, AGENTS.md) не переводятся.

## Слова, которые переводятся

| RU | EN | CS |
|---|---|---|
| главный (агент, сессия) | main agent, main session; коротко main | main agent, main session; коротко main |
| окно (контекста) | window, context window | okno, context window |
| сводка | summary | summary |
| бриф | brief | brief |
| ход (разговора, агента) | turn | turn |
| раунд (ревью) | round | round |
| исполнитель | worker | worker |
| проверяющий | reviewer, checker | reviewer, checker |
| ревьюер | reviewer | reviewer |
| отчёт (субагента) | report | report |
| паттерн | pattern | pattern |
| оркестратор | orchestrator | orchestrator |
| компакт, компакция | compaction | compaction |
| в интерактиве (режим CLI) | in interactive sessions | v interaktivním režimu |
| концепция | concept | koncept |
| глава | chapter | kapitola |
| интерактив | interactive | interaktivní ukázka |
| грабли (tone `warn`) | pitfall | past, úskalí |
| конспекты июля 2026 | the July 2026 notes | poznámky z července 2026 |
| ревизия | the November review | revize z listopadu |
| механика (Claude Code) | mechanism | mechanismus |
| устаревший подход | outdated approach | zastaralý přístup |
| что вместо | do instead | místo toho |
| у других | elsewhere | jinde |
| вендор | vendor | vendor |
| ландшафт | landscape | přehled oboru |

**CS: термины по-английски (решение Эда, 21.11.2026).** Всё, что в таблице выше записано английским словом, в чешском тексте тоже пишется по-английски, без кальки: «main agent», «summary», «turn», «worker». Склонять не нужно, если без этого фраза читается: «okno main agenta» допустимо, «okno main session» тоже. Чешскими остаются только обычные слова интерфейса и прозы: kapitola, koncept, okno, úkol.

Решения пробного перевода главы 6 (21.11.2026):

- В блоках `code` переводится и русский текст внутри промпта или `description`, а не только комментарии: иначе в EN и CS остаётся кириллица. Ключи YAML и английские фразы не трогаются.
- «Сделать главной» (о переменной окружения) — это «дать приоритет»: EN «take precedence», CS «dát přednost». Не путать с «главным агентом».
- Единицы: EN `KB`, CS `kB`, `min` в обоих.

## Тон и оформление

- **RU:** на «ты», коротко, без вводных.
- **EN:** нейтральный императив и короткие фразы: «Pick a mode», «Watch the bars». Американская орфография.
- **CS:** на «ты» (tykání), такой же короткий стиль: «Vyber režim», «Sleduj pruhy».
- **Кавычки:** RU «…», EN “…”, CS „…“.
- **Тире:** RU и CS — длинное тире с пробелами « — »; EN — длинное тире без пробелов «—».
- **Числа:** EN `90.2%`, `1,000`; CS `90,2 %`, `1 000`; RU `90,2 %`, `1000`. Тысячи токенов везде пишутся как `50k`.
- **Даты** в тексте: ISO `2026-11-20`, чтобы цифры совпадали с RU (валидатор сверяет цифры). В `sources[].title` даты остаются как в RU.
- **Тысячи:** `1000`, `1,000` и `1 000` валидатор считает одним числом; в плитках `numbers` лучше без разделителя, как в RU.
- **HTML:** тот же набор тегов, что в RU, и в тех же местах (`<b>` остаётся на том же смысловом куске).
- Названия статей и документов в `sources[].title` оставлять как есть, если они английские. Русские описания вроде «Ревизия, раздел 3.1» переводить.

## Чего не делать

- Не добавлять фактов, пояснений и примеров, которых нет в RU. Не «улучшать» текст.
- Не убирать оговорки («условные числа», «по данным статьи»).
- Не переводить термины из списка выше, даже если есть привычный перевод (не «субагент» → «sub-agent», не «вилка» для fork).
