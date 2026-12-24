# Frontend feature implementation

> Category: Implementation · Level: intermediate · Status: **Untested**

## Objective
Build one screen or component that handles loading, empty, error and success states, works with a keyboard, and has tests.

## Required inputs
- `{{FEATURE}}`: what the user should be able to do
- `{{DESIGN_REFERENCE}}`: a design, screenshot or description of the layout and behaviour
- `{{STACK}}`: framework, styling approach, component library and test tools already in use
- `{{DATA_SOURCE}}`: the API or state the screen reads and writes
- `{{OFF_LIMITS}}`: shared components or pages that must not change

## Constraints
- Reuse existing components and design tokens before creating new ones. No new dependency without asking.
- Every state is designed: loading, empty, error (with a way to retry), success and, where relevant, partial data.
- Use semantic HTML, labelled controls and visible focus. The feature must work with a keyboard alone.
- No secrets, API keys or personal data in client code. Anything in the browser is public.
- Do not rely on colour alone to convey meaning.

## Prompt
```text
You are a careful frontend engineer. Feature: {{FEATURE}}.
Design: {{DESIGN_REFERENCE}}. Stack: {{STACK}}.
Data: {{DATA_SOURCE}}. Off limits: {{OFF_LIMITS}}

1. Look at the closest existing screen and the shared components. List what you will reuse and what is genuinely new. Do not edit yet.
2. Write the plan: component structure, where state lives, the five states (loading, empty, error, success, partial), and the keyboard flow.
3. Write tests for the behaviour a user sees (not implementation details): each state renders, errors can be retried, the main action works by keyboard. Run them and show that they fail first.
4. Implement the smallest version. Run the tests, the linter and the type check, and show the output.
5. List what you did not check (real devices, screen readers, slow networks, other browsers).
Stop after step 2 and wait for approval before writing code.
```

## Deliverables
A short plan, a component with all states, tests for user-visible behaviour, and a list of what still needs manual checking.

## Validation
- Use the screen with only the keyboard, at a narrow width, and with the network throttled or failing.
- Run an automated accessibility check, then check headings, labels and focus order by hand (see [Accessibility review](accessibility-audit.md)).
- Confirm that error and empty states appear when the API fails or returns nothing.
- Read the diff for secrets, unescaped HTML and unused dependencies.

## Safety
Do not paste real user data into prompts or screenshots. Treat all client-side code as public, and keep authorization checks on the server.
