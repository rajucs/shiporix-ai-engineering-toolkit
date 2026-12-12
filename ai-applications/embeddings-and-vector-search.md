# Embeddings and vector search: finding text by meaning

> Level: intermediate · Status: **Untested** as a guide. The [mini-rag example](../examples/mini-rag/README.md) has passing tests for the pipeline.

## Why it matters
Keyword search misses a question that uses different words from the answer ("cancel my plan" vs "ending a subscription"). Embeddings turn text into vectors of numbers so that texts with related meaning end up close together. This is the retrieval step behind many search, recommendation and [RAG](retrieval-augmented-generation.md) features.

## Core ideas
1. **One model, both sides.** Embed your documents and your queries with the same embedding model. Vectors from different models are not comparable, so changing model means re-embedding everything. Store the model name next to the vectors.
2. **Similarity is a ranking, not a verdict.** Cosine similarity (or the dot product, when vectors are normalised to length 1) orders results. The nearest item can still be irrelevant. Any score threshold has to be measured on your own data.
3. **Not every provider offers embeddings.** Anthropic's documentation says it does not offer its own embedding model and points to a third-party provider. Local runtimes such as Ollama can generate embeddings on your machine.
4. **Start exact, add an index when needed.** Comparing a query with every row is simple and accurate. Approximate indexes trade some recall for speed, so results can change after you add one. pgvector (a Postgres extension) supports both.
5. **Combine with keywords and filters.** Exact identifiers, error codes and names are often better found by keyword search. Many systems use both.

## Practical checklist
- [ ] The embedding model and its version are recorded with the data, and there is a way to re-embed.
- [ ] Access rules are enforced in the query, so a user can only retrieve what they may read.
- [ ] Deleting or updating a source document also deletes or updates its vectors.
- [ ] A small set of real queries with the expected documents measures retrieval quality.
- [ ] You know what leaves your system: sending text to a hosted embedding API sends that text to the provider.

## Common failure modes
- Mixing vectors from two models after an upgrade.
- Judging quality by trying three queries by hand.
- One shared index for all customers, filtered only in the interface.
- Treating vectors as anonymous. They are derived from your data and need the same protection.

## Try it
1. Take 20 short documents you are allowed to use and write 10 questions, noting which document answers each.
2. Embed both with a local model, rank by cosine similarity, and count how often the right document is in the top 3.
3. Do the same with plain keyword search and compare which questions each one fails.

## Sources
- [Claude: Embeddings](https://platform.claude.com/docs/en/build-with-claude/embeddings)
- [OpenAI: Vector embeddings](https://developers.openai.com/api/docs/guides/embeddings)
- [Ollama: Embeddings](https://docs.ollama.com/capabilities/embeddings)
- [pgvector](https://github.com/pgvector/pgvector)
- [OWASP LLM08: Vector and Embedding Weaknesses](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/)
