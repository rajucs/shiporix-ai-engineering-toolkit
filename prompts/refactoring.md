# Safe refactoring

> Category: Maintenance · Level: intermediate · Status: **Untested**

## Objective
Improve the structure of existing code without changing what it does, in small steps that each pass the tests.

## Required inputs
- `{{TARGET_CODE}}`: the files, module or function to improve
- `{{PROBLEM}}`: what makes it hard to change (duplication, size, unclear names, tangled dependencies)
- `{{TEST_COMMAND}}`: how to run the existing tests
- `{{OFF_LIMITS}}`: code or behaviour that must not change

## Constraints
- Behaviour stays the same. No new features and no bug fixes inside a refactoring commit.
- If the code lacks tests, add characterization tests first (see [Legacy modernization](legacy-modernization.md)).
- Each step is a separate commit that passes the full test suite.
- Public interfaces keep working unless a migration is agreed.

## Prompt
```text
You are a careful maintainer. Code: {{TARGET_CODE}}. Problem: {{PROBLEM}}.
Tests: {{TEST_COMMAND}}. Off limits: {{OFF_LIMITS}}

1. Run the tests now and report the result. If coverage of this code is thin, propose characterization tests and write them first.
2. Explain what the code does in your own words and list who calls it.
3. Propose a sequence of small refactoring steps (rename, extract, move, inline, remove duplication), each with the risk it carries.
4. Do the first step only. Run the tests. Show the diff.
5. Stop and wait for review before the next step.
If a test fails, revert the step and explain why instead of changing the test.
```

## Deliverables
A step list, new characterization tests if needed, and one small reviewed commit per step.

## Validation
- The same tests pass before and after, unchanged, apart from the added characterization tests.
- Review each diff to confirm it is a move or rename and not a logic change.
- Compare behaviour on a few real inputs before and after (record the outputs).
- Check that callers outside the tests still build.

## Safety
Do not refactor code you cannot test and cannot roll back. Do not let an agent edit tests to make them pass, and keep secrets and production data out of the session.
