# LLM fundamentals for application developers

> Level: beginner · Status: **Untested** as a guide. It explains concepts; check the linked official documentation for the behaviour of the model you use.

## Why it matters
A language model is not a database or a rules engine. It produces likely text from the input it is given. Most surprises in AI features (invented facts, forgotten instructions, different answers to the same question, unexpected bills) follow from a few basics. Learn these before choosing a framework.

## Core ideas
1. **Tokens.** Models read and write pieces of text called tokens: a short common word may be one token, a longer word several. Limits and usage are counted in tokens, not words, and the ratio differs between languages and models. Measure with your provider's tools and your own text, especially for Bangla or other non-English content.
2. **Context window.** The text a model can refer to when generating a response, including the response itself. It is finite, and more is not automatically better: irrelevant material can lower quality. Send what the task needs.
3. **No memory of its own.** In a typical API, the model sees only what you send in this request. A chat "remembers" because the application sends the earlier messages again, so long conversations cost more and eventually need trimming or summarising.
4. **Sampling.** The same prompt can give different answers. Some models expose settings such as temperature that change how random the choice is; low settings reduce variation but do not guarantee identical output.
5. **Hallucination.** A model can state something false fluently. Confidence in the wording is not evidence. Give it the source material when facts matter, and check the output.
6. **Knowledge has a date.** Training data ends somewhere. For current or private information, supply it in the request (see [retrieval-augmented generation](retrieval-augmented-generation.md)).
7. **Instructions are not a security boundary.** Text you wrote and text from users or documents reach the same model. Enforce permissions in code (see [prompt injection](prompt-injection-and-data-safety.md)).

## Practical checklist
- [ ] You know the context and output limits of the exact model you call.
- [ ] You measured token usage on realistic input, in the languages your users write.
- [ ] Long input and long conversations have a defined behaviour (trim, summarise or reject).
- [ ] Output that matters is validated by code or reviewed by a person.
- [ ] Your tests tolerate wording changes and check the properties that matter.
- [ ] The model name and settings are recorded in configuration, so a change is deliberate.

## Common failure modes
- Asking about recent or private facts and trusting a fluent guess.
- Pasting whole repositories or documents in "just in case", raising cost and lowering focus.
- Assuming an instruction given many messages ago is still in the context after trimming.
- A test that compares the exact output string and fails at random.
- Budgeting with English word counts for text in another language.

## Try it
1. Take one paragraph in English and the same paragraph in Bangla. Count the tokens of each with your provider's token counting tool and compare.
2. Ask a model the same open question five times and note what changes and what stays.
3. Ask about something that cannot be in its training data, such as a private file name you invented, and see whether it admits it does not know.

## Sources
- [Claude: Glossary](https://platform.claude.com/docs/en/about-claude/glossary)
- [Claude: Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
- [OpenAI: Key concepts](https://developers.openai.com/api/docs/concepts)
- [Hugging Face Learn](https://huggingface.co/learn): free courses, including one on language models
