# Controlling the cost of LLM features

> Level: intermediate · Status: **Untested** as a guide. This guide quotes no prices; check your provider's current pricing and limits.

## Why it matters
A feature that costs little in a demo can cost a lot with real users, long conversations and retry loops. Cost is an engineering property: measure it, set limits and test them like anything else.

## Core ideas
1. **Measure per feature, not per month.** Record the input and output token usage of every request, tagged with the feature and model. Without this you cannot tell what to fix.
2. **Send less.** Trim history, retrieve only relevant passages and remove unused instructions and tool definitions.
3. **Use the smallest model that passes your tests.** Route easy tasks to a smaller model and keep the larger one for cases your evaluation shows need it.
4. **Reuse repeated input.** Some providers offer prompt caching for a repeated beginning of a prompt. Put stable content first and check the usage figures to confirm the cache is used.
5. **Batch what can wait.** Background work may be cheaper through a batch or flexible processing option.
6. **Put hard limits in code.** Cap output length, retries, agent steps and requests per user. A budget alert tells you afterwards; a limit stops it.

## Practical checklist
- [ ] Token usage is logged per request and summed per feature.
- [ ] Every loop (retry, agent, tool call) has a maximum, and a test proves it stops.
- [ ] Each user or tenant has a rate or usage limit.
- [ ] A spending alert exists at the provider, and someone receives it.
- [ ] A cheaper model or setting is adopted only after the evaluation set still passes.

## Common failure modes
- An agent that repeats the same failing tool call until it runs out of budget.
- Re-sending a whole document on every turn of a chat.
- Changing content at the start of a prompt on every request (a timestamp, for example) so that nothing can be cached.
- Cutting cost by switching models with no quality check.

## Try it
1. Log token usage for one feature for a day and find the single largest contributor.
2. Add a step limit to an agent loop and write a test with a scripted model that never finishes (the [tool-approval-gate example](../examples/tool-approval-gate/README.md) has a `maxSteps` setting).
3. Halve the context you send, rerun your evaluation and compare.

## Sources
- [Claude: Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)
- [Claude: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [OpenAI: Cost optimization](https://developers.openai.com/api/docs/guides/cost-optimization)
