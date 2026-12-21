# Accessibility review of a user interface

> Category: Quality · Level: intermediate · Status: **Untested**

## Objective
Find accessibility barriers in a page or component, rank them by the harm they cause, and fix them with evidence that the fix works. Automated tools and an AI can find some problems; they cannot replace testing with real assistive technology.

## Required inputs
- `{{PAGE_OR_COMPONENT}}`: the code or the route to review
- `{{STACK}}`: framework and component library
- `{{TARGET}}`: the conformance level you aim for, for example WCAG 2.2 level AA
- `{{USERS}}`: anything you know about your users' needs

## Constraints
- Prefer native HTML elements over custom widgets with ARIA added later.
- Do not convey information by colour alone, and keep visible focus on every interactive element.
- Change one issue at a time and keep the visual design unless it causes the barrier.

## Prompt
```text
You are an accessibility engineer. Stack: {{STACK}}. Target: {{TARGET}}.
Review: {{PAGE_OR_COMPONENT}}
Users: {{USERS}}

1. Check: page title and language, heading order, landmarks, form labels and error messages, link and button names, images and their text alternatives, tables, keyboard operation and focus order, focus visibility, colour contrast, text resizing, motion, and live updates.
2. For each issue give the file and line, who is affected and how, the criterion it breaks, and a minimal fix.
3. Rank by impact: blocks a task, makes it hard, or annoys.
4. List what cannot be judged from code and must be tested by a person (screen reader, voice control, zoom, a phone).
5. Write automated checks for the issues you can: an accessibility rule run in the test suite and keyboard-only interaction tests.
Do not claim the result is conformant.
```

## Deliverables
A ranked issue list with fixes, new automated tests, and a manual test script for what remains.

## Validation
- Run an automated checker (for example axe-core) before and after, and keep the report.
- Complete every main task using only the keyboard.
- Test with at least one screen reader and with the page zoomed to 200 percent.
- Reproduce each fixed issue on the old version to be sure the check can fail.

## Safety
An automated pass does not mean an accessible product. State what was and was not tested, and do not publish an accessibility claim you have not verified. Use test accounts, not real user data.
