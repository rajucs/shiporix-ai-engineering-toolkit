# Backend feature implementation

> Category: Implementation · Level: intermediate · Status: **Untested**

## Objective
Add one backend feature (endpoint, job or data change) in small steps, with validation, access checks and tests, so it can be reviewed and rolled back.

## Required inputs
- `{{FEATURE}}`: what the feature must do, in one or two sentences
- `{{ACCEPTANCE_CRITERIA}}`: observable conditions that mean it works
- `{{STACK}}`: language, framework, database and test tools already in use
- `{{CONVENTIONS}}`: where code of this kind lives and how it is named (or "infer from the repo")
- `{{OFF_LIMITS}}`: files, tables or behaviour that must not change

## Constraints
- Follow the conventions already in the repo. Do not add a dependency without asking.
- Validate every input at the boundary and check who is allowed to call it. Never trust the client.
- Database changes are reversible migrations, reviewed separately (see [Database design](database-design.md)).
- Secrets come from environment variables. Never write real keys, tokens or personal data into code, tests or logs.
- One change per commit. Stop for review at the end of each step.

## Prompt
```text
You are a careful backend engineer. Feature: {{FEATURE}}.
Acceptance criteria: {{ACCEPTANCE_CRITERIA}}. Stack: {{STACK}}.
Conventions: {{CONVENTIONS}}. Off limits: {{OFF_LIMITS}}

1. Read the code that is closest to this feature. List the files you will touch and the existing patterns you will copy. Do not edit yet.
2. Write the plan: inputs and validation, who may call it, the data it reads and writes, error cases, and what is logged (never secrets or personal data).
3. Write failing tests first for the acceptance criteria and for at least three failure cases (bad input, not allowed, dependency down). Run them and show that they fail for the right reason.
4. Implement the smallest change that makes them pass. Run the full test suite and show the output.
5. List what you did not do and any risk you see (concurrency, retries, large inputs, migrations).
Stop after step 2 and wait for approval before writing code.
```

## Deliverables
A short plan, tests that failed before the change and pass after it, a small diff, and a list of known risks.

## Validation
- The new tests fail without the change and pass with it; the full suite still passes.
- Try the endpoint with missing, oversized and malicious input, and as a user who should not have access.
- Read the diff for secrets, unvalidated input and queries built from strings.
- Run any migration forward and backward on a copy of the data.

## Safety
Do not point the agent at production databases or real credentials. Use a local or disposable environment, and review every migration and permission change yourself.
