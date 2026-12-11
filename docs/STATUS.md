# Project status

Last updated: 2026-12-11 · Default branch `main` is the only branch. Foundation merged via PR #6 (CI green on GitHub). Repository renamed to `rajucs/shiporix-ai-engineering-toolkit` (stars/forks/history preserved; old URL redirects). Auto-delete of merged branches is enabled.

## Completed
- Website generator (Phase 3): 42 pages from the same data/Markdown; light theme by default; Ctrl/Cmd+K search palette; contents sidebar and pager on guides; tested (metadata, links, privacy, contrast, axe-core, JS behaviour). **Deployed to GitHub Pages** (live URL checked: all key pages, assets, sitemap return 200; 404 page works).
- Phase 2 started: 3 learning paths, `examples/structured-output-guard`, social preview PNG (not yet uploaded to GitHub settings).
- Licensing (LICENSE, LICENSE-CONTENT, LICENSING.md).
- Phase 0 audit ([AUDIT.md](AUDIT.md)).
- Data layer: `data/resources.json` (58 entries: 28 tools, 2 specs, 28 learning) + JSON Schema + validators + generator + tests.
- Pages: `tools/`, `resources/` (generated), `prompts/` (10), `workflows/` (5), `templates/` (9).
- Governance: AGENTS.md, ROADMAP, CHANGELOG, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue forms, PR template, CI and weekly link-health workflows (**not yet run on GitHub**).
- README and accessible SVG banner (rendered and checked in Chrome).

## Validation results (2026-12-09, local)
| Check | Result |
|---|---|
| `npm run validate` (schema, duplicates, quality rules) | pass, 45 resources |
| `npm run check:built` | pass |
| `npm test` (root) | 17 of 17 pass; example suite 9 of 9, run in CI. Earlier: 10 of 10 pass. Mutation-checked: a broken prompt heading, a fake token and a dead relative link each made the suite fail |
| `npm run links` (data URLs) | 76 checked: 76 ok, 0 broken, 0 unverified; 2 off-site redirects reviewed (Codex docs, Gemini API docs), both noted in entries |
| `npm run links:md` (prose links) | 88 checked, 85 ok; the only 404s are the 2 CI-badge URLs, which cannot resolve until `ci.yml` exists on GitHub. (An unauthenticated `/stargazers` URL also returned 404, so the badge now links to the repo root.) |
| CI workflow on GitHub (PR #6) | pass (first run). Link-health workflow has not run yet (scheduled weekly, or run manually) |
| `npm run check` (root, incl. website) | 38 of 38 pass. Site tests: metadata, links/anchors, privacy, contrast light+dark, axe-core on all pages, JS behaviour with real `site.js` in jsdom |
| Real-browser visual check | Screenshots reviewed in Chrome headless (desktop dark/light, 500 px mobile). **Not** a Lighthouse audit, **no** screen-reader or physical-device testing |

## Current priorities
1. Owner review and decisions below.
2. Re-run `npm run links:md` after merge (CI badge URLs resolve now).
3. Phase 2: AI-application guides (`ai-applications/`), then more examples.

## Pending
Remaining prompts (API design, backend, frontend, UI/UX, accessibility, SEO, performance, refactoring, docs, deployment/DevOps) · 10 more workflows · 8 more templates (incl. Cursor rules after re-verifying format) · 4 more learning paths · ai-applications · more examples · website deployment and a human accessibility pass · uploading the social preview in GitHub settings (owner) · launch plan review.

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
