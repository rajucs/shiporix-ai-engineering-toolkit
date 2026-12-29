# Changelog

All notable changes. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Releases are published only with the owner's approval.

## [Unreleased]

### Fixed
- README: the live-site URL was wrapped in bold markers that the Markdown link checker read as part of the URL (reported a false 404).
- Dev dependencies ajv and marked updated within their semver range (patch/minor).
- GitHub stats snapshot refreshed (26 repositories, 0 failed).
- Bangla site: every prompt, workflow, guide, learning path and template now has a Bangla page under `bn/` (Bangla title, menus, labels, breadcrumbs, section headings and a notice that the body is still English). Before, any click from a Bangla page landed on an English page with English menus. The Bangla tools and resources pages are now full directories with Bangla filters and labels, search on Bangla pages opens Bangla pages, and the copy button and result counts speak Bangla.
- Site test no longer runs out of memory as the site grows (anchor targets are parsed once instead of once per link). The deploy after the workflows merge had failed with this error.

### Added
- Bangla bodies for three prompts (debugging, code review, requirements analysis) in `i18n/bn/prompts/`. The prompt block stays English; a test checks that headings, prompt text and placeholders match the English file. Marked as not yet reviewed by a Bangla speaker.
- Prompts: backend implementation, frontend implementation, UI and UX review, deployment and release pipeline.
- Learning path: full-stack AI developer (one complete product with an AI feature: server-side model calls, screens for slow and wrong answers, per-user data, cost, deployment, rollback). All seven planned paths now exist.
- Learning path: agentic software engineer (briefs, plans, test-led work, least privilege, approval gates, review, recovery, teamwork).
- Workflows: security review, test-driven development with an agent, database migrations and codebase onboarding.
- Prompts: API design, accessibility review, performance investigation and safe refactoring.
- Learning path: technical founder (scope, decisions to keep, security, readiness, rollback, handover).
- Learning path: AI application developer (nine stages, exercises, three mini-projects), linking all application guides and examples.
- GitHub stars, forks and last push date in the tools and resources directories (dated snapshot in `data/github-stats.json`), with a minimum-stars filter and sorting.
- Guide: multimodal applications (images, PDFs, audio), with three official sources.
- Guides: local model inference, cost, observability and human-in-the-loop, with seven new official sources.
- Homepage: animated light hero with an illustrated session and "vibe meter", Learn/Build/Ship timeline, topic tabs.
- Navigation: 3D side dock (bottom dock on phones) with Home, a floating top bar and a new footer.
- 404 page now loads its styles from any address.
- Guide: LLM fundamentals, with three official sources.
- Website redesign: Learn / Build / Ship route, task shortcuts, "what / when / how" box on section pages, FAQ.
- Header menu grouped as Learn / Build / Ship; topic hubs that link prompts, workflows, templates and guides (`scripts/topics.mjs`); related links and a module sidebar on articles; "Start here" highlights.
- Bangla pages under `/bn/` (home and eight section pages) with a language switch; articles stay in English. Text lives in `scripts/i18n-bn.mjs`.
- SEO: hreflang pairs, breadcrumb, article and FAQ structured data, sitemap language alternates.

## [0.1.0] - 2026-12-12

First release. Foundation merged to `main` via PR #6.

### Added
- Example `mini-rag`: permission filtering before ranking, citation checking, retrieval evaluation (13 tests, mutation-checked; no real model used).
- Orkas in the open-source coding assistants directory (contributed in #17).
- Guides on embeddings/vector search and retrieval-augmented generation, with six verified sources.
- Example `tool-approval-gate`: agent loop with a code-level human-approval gate, sandboxed file tools and audit log (9 tests, mutation-checked; scripted model only).
- `ai-applications/` guides (5), seven new learning resources, "AI apps" site section.
- Site: command-palette search (Ctrl/Cmd+K), redesigned landing, on-page contents and pager, category chips, favorites export/import; light theme is now the default.
- Project memory: `AGENTS.md`, `ROADMAP.md`, `docs/STATUS.md`, `docs/AUDIT.md`.
- Structured data layer: `data/resources.json` (59 entries, each with its own `lastVerified` date) with JSON Schema.
- Validation tooling: schema, duplicate and quality checks; link checker with retries and off-site-redirect warnings; generated directory pages; unit tests.
- AI tools directory (`tools/`) and learning resources (`resources/`), generated from the data.
- Prompt library, workflows and templates (see ROADMAP for counts and what is still pending).
- Community files, issue forms, PR template and CI workflow.
- Repository banner (`assets/banner.svg`) and new README.
- Brand decision: **Shiporix — Open-Source AI Engineering Toolkit**; `data/repo-metadata.json` (description and topics, validated by tests) and `docs/DISCOVERABILITY.md`.

- Licensing: MIT for code/templates, CC BY 4.0 for content (`LICENSE`, `LICENSE-CONTENT`, `LICENSING.md`).

- Learning paths (3) with a test that only allows verified external links.
- First runnable example: `examples/structured-output-guard` (9 tests, run in CI).
- Social preview image (`assets/social-preview.png`, 1280×640).

- Static website generator and design (`scripts/build-site.mjs`, `site/`), preview server, manual `pages.yml` deploy workflow; 19 new tests (site, accessibility, JS behaviour).

- Website published on GitHub Pages; `pages.yml` deploys on every push to `main`.

- `ai-applications/`: 5 guides (structured outputs, tool calling and agents, prompt injection and data safety, evaluation, AI-assisted vs AI-powered) grounded in OWASP and official provider docs; 7 new verified resource entries (52 total); site section and tests.

### Changed
- Repository direction: from a (removed) book collection to an AI engineering toolkit. History preserved.
