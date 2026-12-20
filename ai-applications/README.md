# Building AI applications

Guides for building software that **uses** models: structured outputs, tools and agents, prompt injection and data safety, retrieval, and evaluation. This is different from *AI-assisted development* (using a coding agent to write code), which is covered by the [workflows](../workflows/README.md) and [prompts](../prompts/README.md). [AI-assisted development vs building AI-powered applications](ai-assisted-vs-ai-powered.md) explains the difference.

Each guide has: why it matters, core ideas, a practical checklist, common failure modes, an exercise and verified sources. Provider features change quickly, so the guides teach concepts and link to official documentation instead of repeating API details.

> **Status:** conceptual guides, labelled **Untested**. Only the linked example has automated tests.

| Guide | Use it to |
|---|---|
| [AI-assisted development vs building AI-powered applications](ai-assisted-vs-ai-powered.md) | Understand the two jobs and what changes when a model is part of your product |
| [LLM fundamentals](llm-fundamentals.md) | Learn tokens, context, sampling and hallucination before building |
| [Structured outputs](structured-outputs.md) | Make model output safe for your code to consume |
| [Tool calling and agents](tool-calling-and-agents.md) | Give a model capabilities with least privilege and human approval |
| [Prompt injection and data safety](prompt-injection-and-data-safety.md) | Design for manipulated input; protect data and secrets |
| [Embeddings and vector search](embeddings-and-vector-search.md) | Find text by meaning, and know the limits |
| [Retrieval-augmented generation (RAG)](retrieval-augmented-generation.md) | Answer from your own documents with citations and access control |
| [Evaluating LLM applications](evaluating-llm-applications.md) | Test model-driven behaviour repeatably |
| [Human-in-the-loop design](human-in-the-loop.md) | Put a person in front of actions that matter |
| [Observability](observability.md) | See what happened without logging private data |
| [Cost optimization](cost-optimization.md) | Measure, limit and lower the cost of model calls |
| [Local model inference](local-model-inference.md) | Run models on your own hardware and know the trade-offs |
| [Multimodal applications](multimodal-applications.md) | Work with images, PDFs and audio without trusting what was read |
