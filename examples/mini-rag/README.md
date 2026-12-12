# Mini RAG with permissions and citation checks

> **Status:** core pipeline **verified** (13 unit tests pass, mutation-checked: removing the role filter or the citation check makes tests fail; run in CI). The demo uses keyword search and a stand-in "model" that quotes the best passage. The Ollama embedding adapter is tested against the documented request shape only, and has **not** been run against a live server. No real language model has been used.

## Purpose
Shows the parts of retrieval-augmented generation that are easy to get wrong: splitting documents, **filtering by permission before ranking**, refusing when nothing relevant is found, **checking citations in code**, and measuring retrieval on its own. It goes with the guides [Retrieval-augmented generation](../../ai-applications/retrieval-augmented-generation.md) and [Embeddings and vector search](../../ai-applications/embeddings-and-vector-search.md). The documents in `docs/` are invented sample data.

## Requirements
- Node.js 20 or newer
- No dependencies, no API keys, no network for the demo and tests
- Optional: a local [Ollama](https://ollama.com/) server with an embedding model

## Install
```bash
cd examples/mini-rag
npm install   # there are no dependencies to download
```

## Environment variables
Optional, for semantic search with Ollama (see [`.env.example`](.env.example); the CLI reads `process.env`):
- `OLLAMA_EMBED_MODEL`: an embedding model you have pulled
- `OLLAMA_BASE_URL`: default `http://localhost:11434`

## Usage
```bash
npm run demo                                        # asks about the refund window
node src/cli.mjs "What discount can staff offer?"   # public user: no answer
node src/cli.mjs --staff "What discount can staff offer?"
npm run eval                                        # retrieval hit rate and refusals
npm test
```

## What the evaluation shows
With the offline keyword index, `npm run eval` finds 3 of 4 answerable questions and refuses both unanswerable ones. The miss is "I want to stop paying every month": the answer says "cancel a subscription" and shares no words with the question. That gap is what embeddings are meant to close. Whether a particular model closes it has not been measured here; run the eval with yours. Six questions are far too few to judge a real system.

## Security considerations
- **Filter before ranking.** A passage the user may not read never reaches the prompt, the citations or the logs. A document with no access label is treated as staff-only.
- The `roles` value must come from your authentication, never from the question or the model.
- Passages are marked as untrusted data, but that is only a signal. A poisoned document can still steer the text of an answer. Only index sources you trust, and give the answering model no tools.
- Citation checking proves a cited passage was retrieved, **not** that it supports the answer.
- Embedding with a hosted service sends your documents to that provider.

## Tests
`npm test` covers chunking and default access, retrieval, role filtering (and no roles at all), refusal without calling the model, rejection of invented or missing citations, the untrusted-data instruction, cosine ranking with a fake embedder, the Ollama request shape, and the evaluation report.

## Known limitations
- Keyword scoring is deliberately simple (English only, crude stemming) and its score threshold suits only this sample data.
- Vectors are kept in memory and recomputed on every run; a real system stores them and re-embeds on change.
- One passage per `##` section, with no size limit or overlap.
- Changing the embedding model requires choosing a new `minScore`.
