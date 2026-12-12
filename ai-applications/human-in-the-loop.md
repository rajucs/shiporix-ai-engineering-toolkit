# Human-in-the-loop design

> Level: intermediate · Status: **Untested** as a guide. The linked [example](../examples/tool-approval-gate/README.md) has passing tests with a scripted model only.

## Why it matters
A model can be wrong or manipulated. When its output can send, delete, pay or publish, a person should be able to stop it first. A badly designed approval step is clicked through without reading and protects nobody.

## Core ideas
1. **Decide by consequence.** Reading is usually safe to automate. Actions that are hard to undo, cost money or reach other people need approval.
2. **Enforce it in code.** The model must not be able to perform the action by any path that skips the check. An instruction in a prompt is not a control.
3. **Show exactly what will happen.** The reviewer sees the real arguments, the target and the effect, not the model's summary of them.
4. **Approve the thing that runs.** If anything changes after approval, ask again.
5. **Make "no" easy and safe.** Rejection is the default on timeout or error, and it leaves things as they were.
6. **Ask less, so people keep reading.** Narrow the tools and permissions first; then fewer actions need a person.

## Practical checklist
- [ ] Every side-effecting tool is listed, with who may approve it.
- [ ] Invalid requests are rejected before a person is asked.
- [ ] The approval screen shows full arguments and highlights unusual values.
- [ ] Approvals and rejections are recorded with who, what and when.
- [ ] A test proves that a denied action does not happen.

## Common failure modes
- "Approve all" switches that are left on.
- Approval of a description that differs from the call that actually runs.
- So many prompts that the reviewer stops reading.
- A second tool, such as a shell, that can do the protected action without asking.

## Try it
1. Run the [tool-approval-gate example](../examples/tool-approval-gate/README.md) with `npm run demo:ask` and deny a write.
2. Add one new side-effecting tool to it, with a test that fails if the gate is bypassed.
3. List every way your own agent could change data, and check each one passes the gate.

## Sources
- [OWASP LLM06: Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)
- [OWASP LLM01: Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- [Claude: Tool use overview](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
