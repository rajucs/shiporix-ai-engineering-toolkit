# Project status

Last updated: 2026-12-21 · Default branch `main` is the only branch. Foundation merged via PR #6 (CI green on GitHub). Repository renamed to `rajucs/shiporix-ai-engineering-toolkit` (stars/forks/history preserved; old URL redirects). Auto-delete of merged branches is enabled.

## Completed
- First release **v0.1.0** (2026-12-12).
- `ai-applications/`: 13 guides. Examples: `structured-output-guard`, `tool-approval-gate`, `mini-rag` (31 tests in total, run in CI; no real model used).
- Website generator (Phase 3): 44 pages from the same data/Markdown; light theme by default; Ctrl/Cmd+K search palette; contents sidebar and pager on guides; tested (metadata, links, privacy, contrast, axe-core, JS behaviour). **Deployed to GitHub Pages** (live URL checked: all key pages, assets, sitemap return 200; 404 page works).
- Phase 2 started: 7 learning paths, `examples/structured-output-guard`, social preview PNG (not yet uploaded to GitHub settings).
- Licensing (LICENSE, LICENSE-CONTENT, LICENSING.md).
- Phase 0 audit ([AUDIT.md](AUDIT.md)).
- Data layer: `data/resources.json` (72 entries: 29 tools, 2 specs, 41 learning) + JSON Schema + validators + generator + tests.
- Pages: `tools/`, `resources/` (generated), `prompts/` (18), `workflows/` (9), `templates/` (9).
- Governance: AGENTS.md, ROADMAP, CHANGELOG, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue forms, PR template, CI and weekly link-health workflows (link health ran successfully on 2026-12-14).
- README and accessible SVG banner (rendered and checked in Chrome).

## Validation results (2026-12-12, local)
| Check | Result |
|---|---|
| `npm run check` (data, generated pages, tests, website) | 47 of 47 pass (2026-12-30) |
| Example suites | 31 of 31 pass (mini-rag 13, structured-output-guard 9, tool-approval-gate 9) |
| `npm run links` (data URLs) | 2026-12-30: 105 checked, 105 ok, 0 broken. Markdown links: 119 ok, 0 broken |
| Cross-host redirects awaiting human review | `ai.google.dev/gemini-api/docs` → `aistudio.google.com/docs`; `developers.openai.com/codex/cli` → `learn.chatgpt.com/docs/codex/cli` (both same vendor; confirm the new location is the intended docs before changing entries) |
| Link-health workflow on GitHub | scheduled run succeeded on 2026-12-14 |
| Real-browser visual check | Screenshots in headless Chrome only. **No** Lighthouse audit, screen-reader or physical-device testing |

## Current priorities
1. Bangla bodies for the other 15 prompts (`i18n/bn/prompts/`), after the owner approves the wording of the first three.
2. Prompts: SEO, documentation. Then 6 workflows, templates, examples.
3. Owner: upload the social preview, decide on private vulnerability reporting, check the site on a phone.

## Pending
Remaining prompts (SEO, documentation and a few more) · 6 more workflows · 8 more templates (incl. Cursor rules after re-verifying format) · more examples · human accessibility pass · launch plan review.

## Known issues
- Counts in README ("30 entries", "10 prompts", ...) are hand-maintained. A future task should generate them.
- Public profile attribution (LinkedIn, GitHub profile) must be updated by the owner.
- `data/resources.json` `lastVerified` covers site/repo reachability and GitHub-reported licence/archive status, not a deep review of each product's feature claims.
- Cursor: docs and pricing links omitted because they redirect to another vendor's pages; needs human clarification.
- `link-health.yml` uses `--md` which also checks example URLs in prose; may produce noise on first run.

## Unresolved decisions (owner)
1. **Repository name.** Owner chose brand **Shiporix**, repo `shiporix-ai-engineering-toolkit`. Availability verified (see [DISCOVERABILITY.md](DISCOVERABILITY.md)); trademark/domain checks are the owner's to do. **Renamed 2026-12-09.**
2. ~~Licence~~ Decided: MIT (code, tooling, templates) + CC BY 4.0 (content, data). See [LICENSING.md](../LICENSING.md). Not legal advice; the owner may wish to have it reviewed.
3. ~~Merge/push~~ Done via PR #6.
4. **GitHub features:** Pages is **live** at https://rajucs.github.io/shiporix-ai-engineering-toolkit/ (deployed 2026-12-09 via `pages.yml`, now automatic on push to `main`), Discussions, private vulnerability reporting (SECURITY.md assumes it): not enabled; owner to decide. Social preview upload is also a manual settings step.
5. ~~Description and topics~~ Applied on 2026-12-09 (16 topics; those for unbuilt content are held back).
6. **Issue #5** ("Where are the books?"): suggested reply once relaunched: *"The book collection was removed because of copyright concerns. This repository is being rebuilt as an AI engineering toolkit that links only to official and legally free resources. See the README."*
7. **Maintainer contact** for the Code of Conduct and Security policy beyond GitHub's own tools.

## Bangla
Every article and template has a Bangla twin page (title, menus, headings, labels in Bangla). Article **bodies are English unless a translation exists** in `i18n/bn/<dir>/<file>.md` (same `##` headings and the same prompt block as the English file; a test enforces it). Translated so far: 3 prompts (debugging, code review, requirements analysis), **not yet reviewed by a Bangla speaker**, and the page says so. Open work: the other 15 prompts, then guides. The prompt block itself stays English until a Bangla version is tested.
