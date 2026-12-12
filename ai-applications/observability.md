# Observability for LLM applications

> Level: intermediate · Status: **Untested** as a guide.

## Why it matters
When an answer is wrong, "the model did it" is not a diagnosis. You need to see what was sent, what came back, which tools ran and which version of the prompt was in use, without turning your logs into a store of private data.

## Core ideas
1. **Trace one request end to end.** Give it an identifier and record each step: retrieval, model call, validation, tool call and final result.
2. **Record what changes behaviour.** Model name, prompt version, settings, token usage, latency, finish reason and validation outcome.
3. **Content is sensitive.** Prompts and responses can contain personal data and secrets. Log metadata by default; capture content only deliberately, redacted, access-controlled and for a limited time.
4. **Watch outcomes, not only errors.** A request can succeed and still be useless. Track validation failures, refusals, retries, user corrections and feedback.
5. **Use shared names where you can.** OpenTelemetry maintains semantic conventions for generative AI. They are still evolving, so note the version you follow.
6. **Turn incidents into tests.** A bad case you found in the logs, cleaned of private data, belongs in your evaluation set.

## Practical checklist
- [ ] Every response can be traced to a model, prompt version and input source.
- [ ] Secrets and personal data are removed before anything is written.
- [ ] Access to traces is limited and retention is defined.
- [ ] Someone is alerted on a rise in errors, latency, token usage or validation failures.
- [ ] Tool actions that change data have an audit record separate from debug logs.

## Common failure modes
- Logging full prompts, including credentials, to a third-party service by default.
- Keeping only the final answer, so the retrieval step that caused it is invisible.
- Dashboards of latency and cost with nothing about whether answers were acceptable.
- Changing a prompt without recording the version, then being unable to explain a regression.

## Try it
1. Add a request identifier and a one-line structured log for each step of a small feature.
2. Read the audit log written by the [tool-approval-gate example](../examples/tool-approval-gate/README.md) and decide what is missing for your use.
3. Write a test that fails if a fake secret placed in the input appears in the log.

## Sources
- [OpenTelemetry: Generative AI semantic conventions](https://github.com/open-telemetry/semantic-conventions-genai)
- [OWASP: Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
