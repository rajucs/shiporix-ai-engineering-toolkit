# Agentic development workflows

Step-by-step processes with **human approval checkpoints**, expected artifacts, failure modes and rollback. Each has nine sections: Purpose, Prerequisites, Steps, Human approval checkpoints, Commands and examples, Expected artifacts, Testing and validation, Common failure modes, Recovery and rollback.

> **Status:** conceptual and **Untested** as end-to-end recipes. Commands are illustrative; adapt them to your stack. AI-generated code must be reviewed and tested before production use.

| Workflow | Use it to |
|---|---|
| [Idea to MVP](idea-to-mvp.md) | Build a first release in small, reviewed slices |
| [Feature implementation](feature-implementation.md) | Add a feature to an existing codebase safely |
| [Bug investigation](bug-investigation.md) | Reproduce, root-cause and fix with a regression test |
| [AI-assisted code review](ai-assisted-code-review.md) | Add an AI reviewer without losing human sign-off |
| [Deployment and rollback](deployment-and-rollback.md) | Release gradually with a rehearsed way back |
| [Security review](security-review.md) | Find and fix likely vulnerabilities with evidence and human triage |
| [Test-driven development](test-driven-development.md) | Let tests steer the agent, one behaviour at a time |
| [Database migrations](database-migrations.md) | Change a schema with expand-and-contract, rehearsal and a restore plan |
| [Codebase onboarding](codebase-onboarding.md) | Learn an unfamiliar codebase and leave verified notes behind |

Planned: MVP to production, multi-agent collaboration, legacy migration, API integration, CI, production maintenance.
