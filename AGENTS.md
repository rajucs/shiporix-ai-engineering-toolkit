# AGENTS.md: Shiporix

Permanent project memory. Read this first, then [ROADMAP.md](ROADMAP.md), [CHANGELOG.md](CHANGELOG.md) and [docs/STATUS.md](docs/STATUS.md). A future session should be able to continue the project without the owner re-explaining it.

## Mission

Brand: **Shiporix**. Full title: *Shiporix — Open-Source AI Engineering Toolkit*. Repository name: `shiporix-ai-engineering-toolkit` (the brand is distinctive; the long name carries search intent). Metadata source of truth: [data/repo-metadata.json](data/repo-metadata.json).

Help developers, students, startups and teams learn, build, validate and ship reliable software using AI-assisted and agentic engineering workflows. Tagline: *From Vibe Coding to Production-Ready Software.* Brand line: *Learn. Build. Ship.*

The differentiator is **the path from AI-generated prototype to reliable, secure, maintainable production software**. This is a toolkit (resources, prompts, workflows, templates, tested examples), not another list of links.

Philosophy: AI accelerates engineering; it does not remove the need for engineering knowledge.
- Website Bangla text lives in `scripts/i18n-bn.mjs`. When you add a prompt, workflow, guide, template, path or example, add its Bangla title and description there, and add the page to a topic in `scripts/topics.mjs` (tests fail otherwise).

## Owner and repository

- Founder/owner: **MD. Arman Hossain** (GitHub: `rajucs`). Use exactly this form of the name for attribution in the README, website footer/about page, package metadata and release notes. Attribution is one line, never a sales pitch. Community value comes first; do not turn the project into a personal advertisement.
- Origin: formerly `rajucs/Book-For-Programmers`, now `rajucs/shiporix-ai-engineering-toolkit` (history preserved: 755 stars / 204 forks at audit on 2026-12-09). New name `shiporix-ai-engineering-toolkit` (brand and name verified unused on GitHub, npm, PyPI and six TLDs on 2026-12-09; not a trademark clearance).
- Default branch `main`. Work on `feat/*` or `maintenance/*` branches. Never force-push, rewrite history, delete pre-existing branches or releases, or recreate the repo. Short-lived work branches are merged through a pull request (CI must pass) and auto-deleted on merge, so `main` stays the only long-lived branch.

## Non-negotiable rules

1. No copyrighted books or PDFs, leaked prompts, proprietary code, secrets or private data. The repo's original book collection was removed for copyright reasons; never reintroduce it.
2. Never fabricate stars, forks, contributors, statistics, test results, or "verified" claims. Never use artificial engagement.
3. A link or fact is "verified" only after it was actually checked against the official source (see *Verification*). Otherwise mark it *Not verified* or leave it out.
4. Never guess pricing, licensing, platforms or capabilities. Link to the vendor's pricing page instead of quoting a price.
5. Distinguish **verified working examples** from **conceptual or untested** ones, in the file itself.
6. No paid dependencies/services without owner approval. Prefer free and open-source.
7. Ask for owner approval before: renaming the repo, publishing a release, merging to `main`, enabling GitHub Pages/Discussions, pushing major changes. Describe the exact action first.
8. Never describe incomplete or untested work as production-ready.

## Architecture decisions

| Decision | Choice | Why |
|---|---|---|
| Single source of truth | `data/resources.json` validated by `data/resources.schema.json` | README tables, directory pages and the future website must never disagree |
| Generated pages | `tools/README.md`, `resources/README.md` via `npm run build` | CI fails if they are stale (`npm run check:built`) |
| Tooling | Node ≥ 20, ESM, dev-dependencies `ajv` + `ajv-formats` only | Minimal, free, no build step |
| Hand-written content | Markdown in `prompts/`, `workflows/`, `templates/`, `learning-paths/` | Easy to review and contribute |
| Examples | Self-contained folders in `examples/`, each with its own `package.json`, tests, `.env.example`, README with a Status line; run in CI | Independently runnable; "verified" only if tests pass |
| Website (Phase 3) | `scripts/build-site.mjs` renders static HTML (only runtime-free dependency: `marked` at build time) from `data/` and the Markdown; `site/assets/` holds CSS/JS; pages work without JS; no external requests | Simple, free hosting, no tracking, one source of truth |
| Licence | MIT for code/tooling/templates; CC BY 4.0 for written content and data (see LICENSING.md) | Templates are copied into other projects, so they must not require attribution; prose and prompts stay credited |

## Quality requirements

- `npm run check` must pass (schema, duplicates, quality rules, generated-docs freshness, tests).
- `npm run links` before claiming links are verified. 401/403/429/5xx/timeouts are *unverified*, never a reason to delete a resource; only repeated 404/410/DNS failures count as broken.
- Cross-host redirects (`OFFSITE` in link-check output) must be reviewed by a human. Example: on 2026-12-09 `cursor.com/docs` redirected to another vendor's docs, so no Cursor docs link is listed.
- Each prompt has the 7 required sections; each workflow 9; each learning path 7; each example the required README sections (tests enforce this). External links in learning paths must already exist in `data/resources.json`.
- Website changes must keep `scripts/site*.test.mjs` green (metadata, links, no trackers, WCAG AA contrast of both themes, axe-core, JS behaviour). Never add external scripts, fonts or analytics. Publishing (GitHub Pages) needs owner approval.
- Accessible by default: meaningful alt/`<title>` on graphics, sufficient contrast, no information conveyed by colour alone.

## Content conventions

- Resource entries carry `lastVerified` (ISO date). Update it only when re-checked.
- Prompts use `{{PLACEHOLDER}}` syntax. Config templates use obvious fake values (`YOUR_API_KEY_HERE`), never real credentials.
- Write plainly. No hype, no "10x", no promises of expertise in N days.
- Banglish/Bangla is fine in chat with the owner; repository content is English unless a page is explicitly localized.

## Privacy rules

- Do not put the owner's email, private projects or infrastructure details into the repo or into external requests.
- Examples must not need real API keys to browse; runnable examples read keys from env vars documented in `.env.example`.

## Maintenance expectations

- Weekly: run the maintenance review (links, tools' status changes, issues/PRs, security advisories, docs accuracy), on a `maintenance/YYYY-MM-DD` branch, then present changes for approval.
- Update CHANGELOG, `lastVerified` dates and STATUS with every meaningful change.
- Tool landscape moves fast: Gemini CLI, Roo Code, Cursor and OpenCode all changed status or location during 2026. Re-verify before repeating any claim.

## Commands

```bash
npm install          # once
npm run validate     # schema + duplicates + quality rules
npm run build        # regenerate tools/ and resources/ pages
npm run check        # validate + generated-docs freshness + tests (run before every commit)
npm run stats        # network: refresh data/github-stats.json, then npm run build
npm run links        # network: check every URL in data/*.json
npm run links:md     # network: check external links in all Markdown files
npm run site         # build the website into dist/ (gitignored)
npm run site:preview # serve dist/ at http://localhost:8080/
```
