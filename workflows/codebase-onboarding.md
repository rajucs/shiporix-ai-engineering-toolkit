# Workflow: Codebase onboarding

> Status: **Untested** (conceptual). Related: [codebase understanding prompt](../prompts/codebase-understanding.md), [AGENTS.md template](../templates/AGENTS.md).

## Purpose
Learn an unfamiliar codebase quickly, with an AI agent as a guide, and leave behind notes that help the next person. The agent can be wrong, so every claim is checked against the code.

## Prerequisites
Read access to the repository; the ability to run it locally; a person to ask about intent (if one exists); a place for notes, such as a `docs/` folder or the `AGENTS.md` file.

## Steps
1. **Run it first.** Install, build, run the tests, start the app. Write down every step that was not in the README.
2. **Map the structure**: ask the agent for a directory overview, entry points, main modules and how data flows. Ask for file paths with each claim.
3. **Verify the map.** Open three or four of the cited files and check the claims. Correct the map.
4. **Trace one real path** end to end, for example a request from route to database and back. Have the agent follow it with file and line references.
5. **Find the rules**: tests, lint settings, CI, conventions, areas marked risky. Note what is undocumented.
6. **Make a small change**, such as a typo fix or a tiny test, and take it through review. This teaches the real process.
7. **Write it down**: update `AGENTS.md` (commands, structure, conventions, things to avoid) and fix the README gaps you found.

## Human approval checkpoints
The verified architecture notes before they are committed · any change that touches production configuration · the first pull request, reviewed by someone who knows the code.

## Commands and examples
```bash
git log --oneline -n 30
git shortlog -sn --since="12 months ago"   # who knows which areas
```
Prompt to the agent: "Explain how `{{FEATURE}}` works in this repository. Cite file and line for every claim. Mark anything you inferred without reading code as a guess."

## Expected artifacts
Working local setup notes, a verified architecture map, one traced flow, updated `AGENTS.md`, a first small pull request.

## Testing and validation
Ask someone else (or a fresh agent session) to follow your setup notes from scratch. Fix every place they get stuck.

## Common failure modes
- Trusting a confident summary. *Fix:* open the cited files.
- The agent describes how code "usually" works, not how this repository does. *Fix:* require file and line evidence.
- Reading everything before running anything. *Fix:* run it on day one.
- Notes that are never committed, so the knowledge is lost. *Fix:* put them in the repo.
- Large "cleanup" changes as a first contribution. *Fix:* start small.

## Recovery and rollback
If a note turns out to be wrong, correct it and say so in the commit message. If the first change causes trouble, revert it. Learning notes can always be edited, so keep them honest and dated.
