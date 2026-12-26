# Roadmap

Status key: ✅ done · 🟡 partial · ⬜ not started. Detail and validation results live in [docs/STATUS.md](docs/STATUS.md). Quality over breadth: a phase is done only when its content is usable and validated.

## Phase 0: Audit and planning ✅
- ✅ Inspect repository, licence, permissions, branches, issues, history ([docs/AUDIT.md](docs/AUDIT.md))
- ✅ Name and brand availability check (Shiporix; see [docs/DISCOVERABILITY.md](docs/DISCOVERABILITY.md))
- ✅ Verify official tool status and links
- ✅ Permanent project instructions ([AGENTS.md](AGENTS.md))
- 🟡 Competitive research: only lightly done; see AUDIT "Open items"

## Phase 1: Foundation 🟡
- ✅ Data layer, schema, validators, generator, tests
- ✅ AI tools directory and learning resources (58 entries)
- ✅ README, banner, contribution docs, code of conduct, security policy
- ✅ Issue forms, PR template, CI workflow
- 🟡 Prompt library: 18 of ~24 planned prompts
- 🟡 Workflows: 9 of 15 planned
- 🟡 Templates: 9 of 17 planned
- ⬜ Cursor rules template (format must be re-verified; cursor.com/docs currently redirects off-site)
- ⬜ Historical resource preservation: nothing legitimate remains in the repo; see AUDIT

## Phase 2: Engineering content ⬜
- ✅ `learning-paths/`: 7 of 7 roadmaps (beginner, experienced developer, production engineering, AI application developer, technical founder, agentic software engineer, full-stack AI developer)
- ✅ `ai-applications/`: 13 guides done (LLM fundamentals, AI-assisted vs AI-powered, structured outputs, tool calling and agents, prompt injection and data safety, evaluation, embeddings and vector search, RAG, human-in-the-loop, observability, cost, local inference, multimodal)
- ⬜ `engineering/` fundamentals (security, testing, architecture, multi-tenant SaaS)
- 🟡 `examples/`: 3 of ~10 (structured-output-guard, tool-approval-gate, mini-rag; core verified in CI)
- ⬜ Remaining prompts, workflows, templates

## Phase 3: Website 🟡
- ✅ Static site built from `data/*.json` and the Markdown (`scripts/build-site.mjs`): landing, tools and resources directories with search and filters, prompts (copy), workflows, templates (copy and download), learning paths, examples index, favourites in localStorage, light/dark, mobile menu, SEO/Open Graph/sitemap/robots
- ✅ Automated checks: metadata, internal links and anchors, privacy (no trackers), WCAG AA contrast of both themes, axe-core on every page, JS behaviour tests
- ✅ Published on GitHub Pages (2026-12-09); auto-deploys on push to `main`
- ⬜ Real-browser/Lighthouse audit and keyboard-navigation pass by a human
- ⬜ Custom domain (optional, owner)

## Phase 4: Community and maintenance ⬜
- ⬜ Scheduled link health report (opens an issue; never auto-removes entries)
- ⬜ Dependency review, secret scanning
- ⬜ Weekly maintenance review, regular releases, freshness reviews
- ⬜ Organic growth plan (see [docs/launch-plan.md](docs/launch-plan.md), draft)

## Needs owner approval before happening
Repo rename · licence choice · merge to `main` · first release · enabling GitHub Pages/Discussions · applying description and topics.
