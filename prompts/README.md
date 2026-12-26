# Prompt library

Original, reusable prompts for verifiable engineering outcomes. Each has the same seven sections: **Objective, Required inputs, Constraints, Prompt, Deliverables, Validation, Safety**. Replace `{{PLACEHOLDERS}}`. Every prompt asks the agent to *show evidence* and ends with human validation steps, because the goal is shippable software, not plausible text.

> **Status:** all prompts are labelled **Untested** in their headers: they are well-formed starting points, not benchmarked results. Tell us what works and what does not.

| Prompt | Category | Use it to |
|---|---|---|
| [Requirements analysis](requirements-analysis.md) | Planning | Turn an idea into testable requirements and an MVP cut |
| [Software architecture](software-architecture.md) | Architecture | Compare options and record a decision (ADR) |
| [Database design](database-design.md) | Data | Design or review a schema with indexes and reversible migrations |
| [Codebase understanding](codebase-understanding.md) | Existing code | Build a cited, read-only map of an unfamiliar repo |
| [Debugging](debugging.md) | Debugging | Reproduce, find root cause, fix with a regression test |
| [API design](api-design.md) | Architecture | Design or review an HTTP API: contract, errors, access checks, versioning |
| [Code review](code-review.md) | Review | Ranked findings with failing scenarios |
| [Security review](security-audit.md) | Security | Defensive review against OWASP-style checklist |
| [Test generation](test-generation.md) | Testing | Add tests and prove they can fail |
| [Legacy modernization](legacy-modernization.md) | Modernization | Incremental plan protected by characterization tests |
| [Incident troubleshooting](incident-troubleshooting.md) | Operations | Read-only triage and postmortem outline |
| [Accessibility review](accessibility-audit.md) | Quality | Ranked barriers with fixes and checks, plus what needs human testing |
| [Performance investigation](performance-optimization.md) | Quality | Measure, find the cause, change one thing, prove the result |
| [Safe refactoring](refactoring.md) | Maintenance | Small behaviour-preserving steps protected by tests |
| [Backend implementation](backend-implementation.md) | Implementation | Plan, test first, then build one backend feature with validation and access checks |
| [Frontend implementation](frontend-implementation.md) | Implementation | Build a screen with all states, keyboard support and user-visible tests |
| [UI and UX review](ui-ux-review.md) | Quality | Ranked usability problems with minimal fixes and what to test with users |
| [Deployment and release pipeline](deployment-devops.md) | Operations | Pipeline, rollback, secrets and post-deploy checks, with human approval |

Planned: documentation, SEO. See [ROADMAP](../ROADMAP.md).
