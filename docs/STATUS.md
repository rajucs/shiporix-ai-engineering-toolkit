# Project status

Last updated: 2026-12-12 · Default branch `main` is the only branch. Foundation merged via PR #6 (CI green on GitHub). Repository renamed to `rajucs/shiporix-ai-engineering-toolkit` (stars/forks/history preserved; old URL redirects). Auto-delete of merged branches is enabled.

## Completed
- First release **v0.1.0** (2026-12-12).
- `ai-applications/`: 7 guides. Examples: `structured-output-guard`, `tool-approval-gate`, `mini-rag` (31 tests in total, run in CI; no real model used).
- Website generator (Phase 3): 44 pages from the same data/Markdown; light theme by default; Ctrl/Cmd+K search palette; contents sidebar and pager on guides; tested (metadata, links, privacy, contrast, axe-core, JS behaviour). **Deployed to GitHub Pages** (live URL checked: all key pages, assets, sitemap return 200; 404 page works).
- Phase 2 started: 3 learning paths, `examples/structured-output-guard`, social preview PNG (not yet uploaded to GitHub settings).
- Licensing (LICENSE, LICENSE-CONTENT, LICENSING.md).
- Phase 0 audit ([AUDIT.md](AUDIT.md)).
- Data layer: `data/resources.json` (59 entries: 29 tools, 2 specs, 28 learning) + JSON Schema + validators + generator + tests.
- Pages: `tools/`, `resources/` (generated), `prompts/` (10), `workflows/` (5), `templates/` (9).
- Governance: AGENTS.md, ROADMAP, CHANGELOG, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue forms, PR template, CI and weekly link-health workflows (**not yet run on GitHub**).
- README and accessible SVG banner (rendered and checked in Chrome).

## Validation results (2026-12-12, local)
| Check | Result |
|---|---|
| `npm run check` (data, generated pages, tests, website) | 38 of 38 pass |
| Example suites | 31 of 31 pass (mini-rag 13, structured-output-guard 9, tool-approval-gate 9) |
| `npm run links` (data URLs) | 92 checked: 92 ok, 0 broken; 2 redirects to a different host |
| Link-health workflow on GitHub | not run yet (scheduled weekly, or run manually) |
| Real-browser visual check | Screenshots in headless Chrome only. **No** Lighthouse audit, screen-reader or physical-device testing |

## Current priorities
1. Remaining `ai-applications/` guides: LLM fundamentals, local inference, cost, observability, human-in-the-loop, multimodal.
2. Remaining learning paths, then prompts, workflows and templates.
3. Owner: upload the social preview, decide on private vulnerability reporting, check the site on a phone.

## Pending
Remaining prompts (API design, backend, frontend, UI/UX, accessibility, SEO, performance, refactoring, docs, deployment/DevOps) · 10 more workflows · 8 more templates (incl. Cursor rules after re-verifying format) · 4 more learning paths · 6 guides · more examples · human accessibility pass · launch plan review.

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
