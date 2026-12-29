# Examples

Small, independently runnable examples. Each has a purpose, requirements, install steps, an environment example, usage, security considerations, tests and known limitations. A status line says exactly what was and was not verified.

| Example | What it shows | Free/local | Status |
|---|---|---|---|
| [structured-output-guard](structured-output-guard/README.md) | Validate LLM JSON against a schema and auto-repair, with an offline demo | Yes (no keys; optional Ollama) | Core verified (CI); Ollama adapter not run live |
| [tool-approval-gate](tool-approval-gate/README.md) | Agent loop where read tools run automatically and side-effecting tools need human approval, with an audit log | Yes (no keys, no dependencies) | Core verified (CI, scripted model only) |
| [mini-rag](mini-rag/README.md) | Retrieval with permission filtering, citation checks and an offline retrieval evaluation | Yes (no keys, no dependencies; optional Ollama) | Core verified (CI); Ollama adapter not run live |
| [mcp-tool-approval-client](mcp-tool-approval-client/README.md) | Remote Streamable HTTP MCP client with code-enforced read-only allowlist, human approval gate and audit log | Yes (no keys, no dependencies; optional live MCP) | Core verified (CI, local mock MCP); live read-only tested |

Planned: AI-generated code-review workflow, Node/TypeScript and Laravel integration examples. See [ROADMAP](../ROADMAP.md).
