# Learning path: Technical founder

> For founders and solo builders who use AI tools to get a product from idea to a first release, and who need to know which decisions stay theirs. The goal is a product you can explain, secure, change and hand to someone else, not only one that runs in a demo. This is general engineering guidance, not legal, financial or compliance advice. Plan for weeks of regular practice, not days. Status: **Untested** as a curriculum (a reasoned sequence, not a measured outcome).

## Prerequisites
- You can read code well enough to follow a diff, or you are willing to learn that first (the [Beginner to AI-assisted developer](beginner-to-ai-assisted-developer.md) path covers it)
- A real problem and at least one person who has it
- A computer, Git and an account with one AI coding tool from the [tools directory](../tools/README.md)

## Learning stages
1. **Decide what you are building.** One user, one main flow, a written list of what is out of scope. Use the [requirements prompt](../prompts/requirements-analysis.md) and answer its open questions yourself.
2. **Choose boring technology and write it down.** Pick a stack you can get help with and record each major choice as a short decision record ([ADR template](../templates/adr.md), [architecture prompt](../prompts/software-architecture.md)).
3. **Set the rules for the agent.** Put your standards in a project instruction file so every session starts from the same rules ([AGENTS.md template](../templates/AGENTS.md), [CLAUDE.md template](../templates/CLAUDE.md)).
4. **Build in small, reviewed slices.** Follow [Idea to MVP](../workflows/idea-to-mvp.md): tests and checks first, one slice at a time, every diff read before it is merged.
5. **Keep the risky parts yours.** Sign-in, permissions, payments, personal data and anything that deletes or sends. Decide these yourself, test them directly and use the [security audit prompt](../prompts/security-audit.md) as a second opinion, not as the only one.
6. **If the product calls a model, treat that as a separate engineering job.** Validate output, assume inputs are hostile, keep a person in front of important actions and track cost. Start with [AI-assisted development vs building AI-powered applications](../ai-applications/ai-assisted-vs-ai-powered.md) and [Prompt injection and data safety](../ai-applications/prompt-injection-and-data-safety.md).
7. **Check before real users arrive.** Work through the [production readiness checklist](../templates/production-readiness-checklist.md) and mark every open item with an owner and a decision.
8. **Release so you can go back.** Staging first, a rehearsed rollback and a short list of what you will watch after launch ([Deployment and rollback](../workflows/deployment-and-rollback.md)).
9. **Plan for other people.** A README, a way to run the tests, decisions on record and no secrets in the repository, so a new developer or a new agent session can continue without you re-explaining ([Production engineering with AI](production-engineering-with-ai.md) goes deeper).

## Recommended resources
- Orientation: [roadmap.sh](https://roadmap.sh/)
- Version control: [Pro Git](https://git-scm.com/book/en/v2)
- Project instructions: [AGENTS.md](https://agents.md/)
- Architecture and deployment: [The Twelve-Factor App](https://12factor.net/)
- Security: [OWASP Top Ten](https://owasp.org/www-project-top-ten/), [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/), [Gitleaks](https://github.com/gitleaks/gitleaks)
- If you add AI features: [OWASP Top 10 for LLM applications](https://genai.owasp.org/llm-top-10/), [OWASP LLM06: Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)
- Operations: [Site Reliability Engineering](https://sre.google/sre-book/table-of-contents/)
- Users and quality: [web.dev Learn](https://web.dev/learn), [MDN accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)

## Practical exercises
1. Write the problem, the single main user flow and five things you will not build. Ask an AI to challenge it, then keep only the challenges you can defend.
2. Take one AI-generated change and explain every line of its diff out loud. Revert anything you cannot explain.
3. List every place your product holds personal data, and for each one write who can read it and how it is deleted.
4. Pick the sign-in or permission code. Write a test proving that user A cannot read user B's data, and run it.
5. Search your repository history for secrets with a scanner. If you find a real one, rotate it; deleting it from Git is not enough.
6. Rehearse a rollback on staging with a deliberately bad version.

## Mini-projects
- **MVP with a paper trail:** build the smallest useful version of your idea with the [Idea to MVP](../workflows/idea-to-mvp.md) workflow, and keep the requirements, three decision records and the agent instruction file in the repository.
- **Readiness review:** complete the [production readiness checklist](../templates/production-readiness-checklist.md) for it and publish the list of open items with owners.
- **Handover test:** ask someone else, or a fresh agent session with no context, to run the tests and make one small change using only your README and instruction file. Fix whatever stopped them.

## Self-assessment questions
- Who is the user, what is the one main flow, and what did you deliberately leave out?
- Which decisions did you hand to an AI, and which did you keep? Why?
- What is the worst thing a user, or an attacker pretending to be one, can do in your product today?
- Where is personal data stored, and how would you delete one person's data?
- How do you find out within a day that a release broke something, and how do you undo it?
- If you were unavailable for a month, could someone else keep the product running?

## Completion criteria
You can: state your scope and what is excluded; show decision records for the main choices; explain every change you merged; show tests for sign-in, permissions and any payment or deletion path; complete the readiness checklist with owners for open items; roll back a release; and let another person run and change the project from the README alone. Next step: [Production engineering with AI](production-engineering-with-ai.md), or [AI application developer](ai-application-developer.md) if your product calls a model.
