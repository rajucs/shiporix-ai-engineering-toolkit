# Local model inference

> Level: intermediate · Status: **Untested** as a guide. Commands, model support and hardware needs change; check the official documentation of the runtime you choose.

## Why it matters
Running a model on your own machine or server can keep data inside your network, work offline and remove per-request fees. It also makes you the operator: hardware, updates, security and quality are now your job.

## Core ideas
1. **Runtime and model are separate choices.** A runtime (for example Ollama, llama.cpp or LM Studio) loads and serves a model file. Each model has its own licence; read it before commercial use.
2. **Memory is the first limit.** The weights plus the working memory for the context must fit. A longer context or more parallel requests need more.
3. **Quantization trades precision for size.** Smaller formats fit on smaller machines, and quality can drop. Compare on your own task, not on the model's name.
4. **Speed depends on hardware and settings.** Measure the time to the first token and the tokens per second on the machine you will actually use.
5. **A local API is still an API.** If a runtime listens beyond your own computer, put authentication and network limits in front of it.
6. **Local is not automatically private.** Your application's logs, telemetry, downloaded tools and backups can still move data elsewhere.

## Practical checklist
- [ ] You can name the model, its version or digest, and its licence.
- [ ] You tested quality on a fixed set of your own examples before and after changing model or quantization.
- [ ] You measured memory use and speed at the context length and concurrency you need.
- [ ] The server is not reachable from networks that do not need it.
- [ ] There is a plan for when the local model is too slow or wrong (a smaller task, a queue, or a hosted model the user agreed to).

## Common failure modes
- Judging a model from one impressive prompt.
- Exposing the runtime's port to the internet with no authentication.
- Silently cutting long input because the configured context is smaller than expected.
- Assuming a hosted model's behaviour (tool calling, structured output) works the same locally without testing it.

## Try it
1. Install one runtime, run a small model, and time the same prompt three times.
2. Write ten inputs with expected properties from your project and score two models against them (see [evaluation](evaluating-llm-applications.md)).
3. Run the [structured-output-guard example](../examples/structured-output-guard/README.md) with its Ollama adapter and record what fails. That adapter has not been run against a live server yet.

## Sources
- [Ollama documentation](https://docs.ollama.com/)
- [Ollama: FAQ](https://docs.ollama.com/faq): caching, configuration and network settings
- [llama.cpp](https://github.com/ggml-org/llama.cpp)
- [LM Studio](https://lmstudio.ai/)
