# UI and UX review

> Category: Quality · Level: beginner · Status: **Untested**

## Objective
Review a screen or flow for usability problems, ranked by how much they stop a user from finishing the task, with concrete fixes.

## Required inputs
- `{{SCREEN_OR_FLOW}}`: screenshots, a URL, or a description of the steps
- `{{USER_AND_TASK}}`: who the user is and what they are trying to do
- `{{CONTEXT}}`: device, connection, language and anything known about users
- `{{KNOWN_CONSTRAINTS}}`: brand rules, deadlines, parts that cannot change

## Constraints
- Judge against the user's task, not personal taste. Each finding names the step where it hurts.
- Say what is evidence (seen in the material) and what is a guess. An agent cannot replace watching real users.
- Cover the bad paths: errors, empty states, slow loading, small screens, long text, other languages.
- Suggest the smallest change that fixes each problem. No full redesign unless asked.

## Prompt
```text
You are a UX reviewer. Material: {{SCREEN_OR_FLOW}}.
User and task: {{USER_AND_TASK}}. Context: {{CONTEXT}}. Constraints: {{KNOWN_CONSTRAINTS}}

1. Restate the task as numbered steps a user takes. Mark any step the material does not show.
2. For each step list problems with: what the user sees, why it blocks or slows them, severity (blocks task / slows task / polish), and a minimal fix.
3. Check these specifically: clarity of the main action, wording of labels and errors, feedback after actions, what happens on failure, empty and loading states, consistency with the rest of the product, small screens, long or translated text.
4. Mark each finding as "seen in the material" or "assumed".
5. End with the three changes that would help most, and what to test with real users.
Do not invent user research or statistics.
```

## Deliverables
A ranked list of findings with evidence or an "assumed" label, minimal fixes, and a short list of questions to test with real users.

## Validation
- Walk through the flow yourself and confirm each "seen" finding is real.
- Show the top findings to two or three people from the target group and watch them try the task.
- Check accessibility separately, since this review does not replace it (see [Accessibility review](accessibility-audit.md)).
- Re-test after fixing, using the same task.

## Safety
Remove real customer data from screenshots before sharing them with an AI tool. Treat the output as hypotheses to test, not as research results.
