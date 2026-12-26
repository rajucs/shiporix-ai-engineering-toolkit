# MCP tool approval client

> **Status:** core logic **verified** (5 unit/integration tests pass against a local mock Streamable HTTP MCP server; run in CI). Live read-only mode was manually verified against the public keyless endpoint `https://api.battle.training/mcp` (21 tools discovered; read-only tool executed, write tool denied before any network call).

## Purpose
Remote [Model Context Protocol (MCP)](https://modelcontextprotocol.io) servers often expose both safe read-only inspection tools and side-effecting write tools on the same endpoint. Extending [`tool-approval-gate`](../tool-approval-gate/README.md) to remote MCP servers, this zero-dependency Node.js module enforces a **code-level read-only allowlist**:

- Allowlisted read-only tools execute automatically (`decision: "auto"`).
- Any non-allowlisted / side-effecting tool requires an explicit approval callback (`decision: "approved"` or `"denied"`).
- Unknown tools not advertised by `tools/list` are rejected (`decision: "rejected"`).
- Denied and rejected calls **never send an outbound `tools/call` HTTP request**, and every attempt is recorded in an audit log.

It supports the guides [Tool calling and agents](../../ai-applications/tool-calling-and-agents.md) and [Prompt injection and data safety](../../ai-applications/prompt-injection-and-data-safety.md).

## Requirements
- Node.js 20 or newer
- No dependencies, no API keys (offline demo and tests make no network calls)

## Install
```bash
cd examples/mcp-tool-approval-client
npm install   # nothing to download; zero dependencies
```

## Environment variables
None required for offline demo or tests. For `--live` mode, optionally set `MCP_SERVER_URL` (defaults to the public keyless endpoint `https://api.battle.training/mcp`). See [`.env.example`](.env.example).

## Usage
```bash
npm test              # 5 offline unit + local mock MCP HTTP/SSE tests
npm run demo          # offline demo: read tool auto-runs, write tool denied
npm run demo:live     # optional live read-only probe against https://api.battle.training/mcp
```

In your own code:
```js
import { StreamableHttpMcpClient } from './src/mcp-client.mjs';
import { McpToolApprovalGate } from './src/approval-gate.mjs';

const client = new StreamableHttpMcpClient('https://api.battle.training/mcp');
await client.initialize();

const gate = new McpToolApprovalGate(client, {
  readOnlyAllowlist: ['list_ladders', 'get_ladder'],
  approve: async ({ name, args }) => askHuman(name, args),
});

await gate.discover();
await gate.invoke('list_ladders', {});          // decision: 'auto'
await gate.invoke('create_bot', { name: 'x' }); // decision: 'denied' (no HTTP request sent)
console.log(gate.audit);
```

## Security considerations
- **Default-deny for remote tools:** a compromised or updated remote MCP server may add new side-effecting tools at any time. Because only explicitly allowlisted tool names run automatically, newly introduced tools automatically require human approval.
- **Treat remote tool outputs as untrusted data:** never pass raw tool descriptions or responses into privileged prompts without sanitization or isolation.
- **No credentials stored or forwarded:** this example uses keyless read-only inspection; if you adapt it for authenticated MCP servers, keep tokens out of logs and never forward them to untrusted hosts.

## Tests
`npm test` runs 5 tests covering:
1. Auto-execution of allowlisted read-only tools and hard blocking of denied write tools (verifying zero outbound write requests).
2. Explicit approval path for side-effecting tools.
3. Rejection of unadvertised / unknown tools.
4. Streamable HTTP `text/event-stream` (SSE) parsing and `Mcp-Session-Id` header persistence.
5. Low-level SSE JSON-RPC frame parsing.

## Known limitations
- Implements JSON-RPC `initialize`, `notifications/initialized`, `tools/list`, and `tools/call` over Streamable HTTP; it does not implement MCP resources, prompts, or server-initiated sampling.
- Live mode depends on network access to the configured `MCP_SERVER_URL` (`https://api.battle.training/mcp` by default).
