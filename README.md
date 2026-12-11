<div align="center">

<img src="assets/banner.svg" alt="Shiporix: Open-Source AI Engineering Toolkit. From Vibe Coding to Production-Ready Software. Learn. Build. Ship." width="100%">

[![Stars](https://img.shields.io/github/stars/rajucs/shiporix-ai-engineering-toolkit?style=flat&color=2DD4BF&labelColor=0A1628)](https://github.com/rajucs/shiporix-ai-engineering-toolkit)
[![Forks](https://img.shields.io/github/forks/rajucs/shiporix-ai-engineering-toolkit?style=flat&color=2DD4BF&labelColor=0A1628)](https://github.com/rajucs/shiporix-ai-engineering-toolkit/forks)
[![Last commit](https://img.shields.io/github/last-commit/rajucs/shiporix-ai-engineering-toolkit?style=flat&color=2DD4BF&labelColor=0A1628)](https://github.com/rajucs/shiporix-ai-engineering-toolkit/commits)
[![CI](https://github.com/rajucs/shiporix-ai-engineering-toolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/rajucs/shiporix-ai-engineering-toolkit/actions/workflows/ci.yml)

</div>

# Shiporix — Open-Source AI Engineering Toolkit

**From vibe coding to production-ready software.** Shiporix helps you build with AI coding tools (Claude Code, OpenAI Codex, Cursor, Copilot and others) and then do the engineering that makes the result trustworthy. It is not another list of links: it combines verified AI coding tool data, reusable prompts, agentic development workflows with human approval points, `AGENTS.md` and `CLAUDE.md` templates, MCP configuration examples, and production-readiness checklists.

> **Status: pre-release.** Phase 1 (foundation) is in progress. What exists today is listed honestly below; what is planned is in the [roadmap](ROADMAP.md). Prompts and workflows are labelled **Untested** until proven otherwise.

## Why this exists

AI can produce a working prototype in an afternoon. Turning it into software you can trust takes engineering: requirements, tests, review, security, deployment and rollback. This project helps you do that part: **AI accelerates engineering, it does not replace engineering knowledge.**

## Quick start

1. **Pick a tool** in the [AI tools directory](tools/README.md). Read the caveats: tools change status quickly.
2. **Give your agent instructions.** Copy [`templates/AGENTS.md`](templates/AGENTS.md) (and [`CLAUDE.md`](templates/CLAUDE.md) if you use Claude Code) into your project.
3. **Follow a workflow**, for example [Idea to MVP](workflows/idea-to-mvp.md) or [Feature implementation](workflows/feature-implementation.md).
4. **Use a prompt** from the [prompt library](prompts/README.md) for the task at hand, and validate the output yourself.
5. **Check before you ship** with the [production readiness checklist](templates/production-readiness-checklist.md).

## What is inside

| Section | What you get | Count |
|---|---|---|
| [AI tools directory](tools/README.md) | Coding agents, IDEs, local models, MCP, agent frameworks, browser automation, testing and security tools, each with licence, cost *link*, status and a `last verified` date | 30 entries |
| [Learning resources](resources/README.md) | Official docs and free, reputable material for AI apps and engineering fundamentals | 28 entries |
| [Prompt library](prompts/README.md) | Original prompts with objective, inputs, constraints, deliverables, validation and safety | 10 prompts |
| [Workflows](workflows/README.md) | Step-by-step processes with approval checkpoints, failure modes and rollback | 5 workflows |
| [Templates](templates/README.md) | AGENTS.md, CLAUDE.md, MCP config, env example, PRD, ADR, PR and review checklists | 9 templates |
| [AI application guides](ai-applications/README.md) | Building software that *uses* models: structured outputs, tools and agents, prompt injection and data safety, retrieval, evaluation | 7 guides |
| [Learning paths](learning-paths/README.md) | Prerequisites, stages, exercises, mini-projects, self-assessment and completion criteria; no "expert in N days" promises | 3 paths |
| [Examples](examples/README.md) | Small runnable examples with tests and a status line saying what was verified | 2 examples |

Counts are of what exists now, not of what is planned.

### Things we verified (and found surprising) on 2026-12-09
- **Gemini CLI** now targets Gemini Code Assist Standard/Enterprise; free and Google AI Pro/Ultra use moved to Antigravity CLI (per its README).
- **Roo Code's** GitHub repository is archived.
- **Cursor's** `/docs` and `/pricing` URLs redirected to another vendor's pages, so we link only its homepage until that is clarified.
- **OpenCode** and **goose** repositories moved to new GitHub owners.

This is why every entry carries a verification date, and why [`npm run links`](scripts/check-links.mjs) flags links that redirect to a different host.

## Website

**Live: https://rajucs.github.io/shiporix-ai-engineering-toolkit/**: searchable tools directory with filters, prompts with copy buttons, workflows, templates, learning paths, favorites saved in your browser, light and dark themes, no tracking. It is built from the same data and Markdown as this repository (`npm run site`, preview with `npm run site:preview`) and its accessibility is checked with axe-core and colour-contrast tests in CI. It has not had a Lighthouse, screen-reader or physical-device review yet.

## How the content stays consistent

Resource data lives in one file, [`data/resources.json`](data/resources.json), checked by a JSON Schema, duplicate detection and quality rules (for example: no price claims, open-source entries must cite a repository). The directory pages are generated from it, and CI fails if they drift.

```bash
npm install
npm run check    # validate data, confirm generated pages are current, run tests
npm run links    # network: verify every URL
npm run site     # build the website into dist/
```

## Contributing

Easy first contributions: report a dead link, fix a licence or status, or suggest a resource via an [issue form](../../issues/new/choose). Read [CONTRIBUTING.md](CONTRIBUTING.md) (inclusion criteria, no pirated material, no price claims) and the [Code of Conduct](CODE_OF_CONDUCT.md). Security reports: [SECURITY.md](SECURITY.md).

## Roadmap

Next: more learning paths, AI application engineering guides (RAG, tool calling, evals, prompt-injection defence), small tested runnable examples, a searchable GitHub Pages site fed by the same JSON, and scheduled link-health reports. Details: [ROADMAP.md](ROADMAP.md) · Project memory for contributors and agents: [AGENTS.md](AGENTS.md) · Current state: [docs/STATUS.md](docs/STATUS.md) · [CHANGELOG](CHANGELOG.md).

## Project history

Shiporix was created and is maintained by **MD. Arman Hossain** ([@rajucs](https://github.com/rajucs)). This repository began in 2023 as *Book-For-Programmers*, a collection of programming books. Those files were removed because of copyright concerns, and the project is being rebuilt as a legitimate engineering toolkit that links only to official and freely, legally available material. The original commit history, stars and forks are preserved. Thank you to the contributors of the early pull requests.

## Licence and attribution

Code, tooling and templates: [MIT](LICENSE). Written content, prompts, workflows and data: [CC BY 4.0](LICENSE-CONTENT). Which is which, and how to credit Shiporix: [LICENSING.md](LICENSING.md). The name and banner are not licensed for implying endorsement. Third-party tools and sites listed here belong to their owners; their trademarks and licences apply. We link to official sources and do not copy their content.
