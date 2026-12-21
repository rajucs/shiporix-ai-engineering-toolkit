# Workflow: Test-driven development with an AI agent

> Status: **Untested** (conceptual). Related: [test generation prompt](../prompts/test-generation.md), [feature implementation workflow](feature-implementation.md).

## Purpose
Use tests to steer an AI agent. A human fixes the behaviour in a failing test first, and the agent writes the smallest code that passes. This keeps the agent from changing the tests to match wrong code.

## Prerequisites
A working test runner; one small behaviour to build or change; the agent told not to edit existing tests unless you ask.

## Steps
1. **Write the behaviour in plain words**: inputs, outputs, edge cases, errors. One behaviour at a time.
2. **Write the test first** (you or the agent), then read it yourself. The test is the specification.
3. **Run it and watch it fail** for the right reason. A test that never failed proves nothing.
4. **Ask the agent for the smallest change** that makes this one test pass. Say which files it may touch.
5. **Run the whole suite.** Fix anything that broke before moving on.
6. **Refactor with the tests green**, in small steps. Do not mix refactoring with new behaviour.
7. **Repeat** for the next behaviour. Commit after each green step.

## Human approval checkpoints
Every new test is read by a human before the agent implements against it · any change to an existing test · any new dependency.

## Commands and examples
```bash
npm test -- --watch      # or pytest -x, go test ./..., cargo test
git commit -m "Add test: rejects empty email"
git commit -m "Implement: reject empty email"
```
Prompt to the agent: "Here is a failing test. Change only `{{SOURCE_FILE}}`, write the smallest code that makes it pass, and do not edit any test file."

## Expected artifacts
A test per behaviour, small commits that alternate test and implementation, a passing suite.

## Testing and validation
Break the implementation on purpose (for example, return a constant) and confirm the test fails. Check that tests assert behaviour, not internal calls. Review test coverage reports as a hint, not as a goal.

## Common failure modes
- The agent edits the test until it passes. *Fix:* forbid test edits in the prompt and check the diff.
- Tests that mirror the implementation, so any refactor breaks them. *Fix:* test inputs and outputs, not private steps.
- Generated tests that assert nothing meaningful. *Fix:* mutate the code and confirm a test fails.
- Flaky tests from time, randomness or network. *Fix:* inject a clock and seed, fake the network.
- Too big a step. *Fix:* one behaviour per cycle.

## Recovery and rollback
If a cycle goes wrong, `git restore` or revert to the last green commit and make the step smaller. Keep tests that describe correct behaviour, even if the implementation is thrown away.
