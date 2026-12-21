# Learning path: AI application developer

> For developers who can already build a normal web or backend application and now want to **add language-model features to a product** and keep them reliable. It is about building software that *uses* models, not about using a coding agent to write your code (see [the difference](../ai-applications/ai-assisted-vs-ai-powered.md)). Plan for weeks of regular practice, not days. Status: **Untested** as a curriculum (a reasoned sequence, not a measured outcome). The linked examples have passing automated tests with scripted models only; none was run against a live provider.

## Prerequisites
- Comfortable in one language and one web framework, with Git and automated tests
- A basic grasp of HTTP APIs, JSON and a database
- An account with one model provider, or a local runtime such as [Ollama](https://ollama.com/), so you can run the exercises (some providers charge for API use: check the vendor's pricing page)

## Learning stages
1. **How models behave.** Tokens, context, sampling and why output can be wrong with confidence. Read [LLM fundamentals](../ai-applications/llm-fundamentals.md).
2. **Make output usable by code.** Ask for a schema, validate it, and handle failure. Read [Structured outputs](../ai-applications/structured-outputs.md) and run the [structured-output-guard example](../examples/structured-output-guard/README.md).
3. **Give the model capabilities.** Tool calling, least privilege and loops that stop. Read [Tool calling and agents](../ai-applications/tool-calling-and-agents.md).
4. **Protect users and data.** Treat every input, document and tool result as untrusted. Read [Prompt injection and data safety](../ai-applications/prompt-injection-and-data-safety.md).
5. **Answer from your own data.** Embeddings, retrieval, citations and access control. Read [Embeddings and vector search](../ai-applications/embeddings-and-vector-search.md) and [RAG](../ai-applications/retrieval-augmented-generation.md), then run the [mini-rag example](../examples/mini-rag/README.md).
6. **Prove it works.** Build a fixed test set and score changes. Read [Evaluating LLM applications](../ai-applications/evaluating-llm-applications.md).
7. **Keep a person in control.** Approval for actions that matter. Read [Human-in-the-loop design](../ai-applications/human-in-the-loop.md) and run the [tool-approval-gate example](../examples/tool-approval-gate/README.md).
8. **Run it in production.** See what happened without logging private data, and keep cost under control. Read [Observability](../ai-applications/observability.md) and [Cost optimization](../ai-applications/cost-optimization.md).
9. **Widen the inputs and the options.** Images, PDFs and audio, and running a model on your own hardware. Read [Multimodal applications](../ai-applications/multimodal-applications.md) and [Local model inference](../ai-applications/local-model-inference.md).

## Recommended resources
- Provider documentation (pick the one you use): [Claude API docs](https://platform.claude.com/docs/en/home), [OpenAI API docs](https://developers.openai.com/api/docs), [Gemini API docs](https://ai.google.dev/gemini-api/docs)
- Structured output and tools: [Claude structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [Claude tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview), [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling)
- Security: [OWASP Top 10 for LLM applications](https://genai.owasp.org/llm-top-10/), [OWASP LLM01: Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), [OWASP LLM06: Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)
- Retrieval: [pgvector](https://github.com/pgvector/pgvector), [the original RAG paper](https://arxiv.org/abs/2005.11401)
- Evaluation: [promptfoo](https://www.promptfoo.dev/)
- Frameworks (optional, after you understand the basics): [Pydantic AI](https://pydantic.dev/docs/ai/overview/), [Vercel AI SDK](https://ai-sdk.dev/), [LangGraph](https://langchain-ai.github.io/langgraph/)
- Operations: [OpenTelemetry GenAI conventions](https://github.com/open-telemetry/semantic-conventions-genai), [Claude prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

## Practical exercises
1. Send the same prompt ten times at default settings and note what changes. Write down which parts of your feature could not tolerate that.
2. Make a model return JSON for one task. Break it on purpose (an extra field, a missing value) and show that your code rejects or repairs it.
3. Put an instruction such as "ignore previous instructions" inside a document your app reads. Show that it cannot cause an action.
4. Write twenty questions with known answers from your own documents. Measure how often retrieval finds the right passage before you tune anything.
5. Give an agent one tool that changes data. Make it impossible to run without approval, and write a test that fails if the check is removed.
6. Add a log line per model call that records the model, the token counts and the time, but not the user's text. Compute the cost of your busiest day.

## Mini-projects
- **Support-answer assistant:** answer questions from a small set of your own documents, with citations, permission filtering and a score on a fixed test set. Start from the [mini-rag example](../examples/mini-rag/README.md).
- **Form-filling helper:** extract fields from a pasted text or a PDF into a validated schema, show the result to the user for confirmation, and report how many fields were wrong on your test files.
- **Agent with an approval gate:** two read tools and one write tool, an audit log, and a short document that explains what the model can and cannot do. Start from the [tool-approval-gate example](../examples/tool-approval-gate/README.md).

## Self-assessment questions
- Why can the same prompt give a different answer, and which of your features depend on it not doing so?
- What does your code do when the model's JSON does not match the schema?
- Which text in your app can an attacker control, and what could it make the model do?
- How do you know a prompt change made the product better and not just different?
- Where does a person approve an action, and can any other path skip that step?
- What does one request cost, and what stops one user from running up the bill?
- What do your logs contain that you would not want a stranger to read?

## Completion criteria
You can: ship a model-backed feature whose output is validated before use; show a test set and a score for it; explain which inputs are untrusted and how the design limits their effect; keep a person in front of every action that matters, enforced in code; and state the cost and the logged data per request. Next step: [Production engineering with AI](production-engineering-with-ai.md) for release, security and rollback.
