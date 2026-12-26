/**
 * CLI demo for the Streamable HTTP MCP tool-approval gate.
 *
 * Offline by default (runs against a local mock MCP server — zero network calls).
 * Pass `--live` to query a real keyless Streamable HTTP MCP endpoint
 * (defaults to `MCP_SERVER_URL` or `https://api.battle.training/mcp`).
 */
import { StreamableHttpMcpClient } from './mcp-client.mjs';
import { McpToolApprovalGate } from './approval-gate.mjs';
import { startMockMcpServer } from './mock-server.mjs';

function parseArgs(argv) {
  const opts = { live: false, approve: 'no', url: process.env.MCP_SERVER_URL || 'https://api.battle.training/mcp' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--live') opts.live = true;
    else if (arg === '--approve' && argv[i + 1]) opts.approve = argv[++i];
    else if (arg === '--url' && argv[i + 1]) opts.url = argv[++i];
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  let mock = null;
  let targetUrl = opts.url;

  if (!opts.live) {
    mock = await startMockMcpServer();
    targetUrl = mock.url;
  }

  try {
    const client = new StreamableHttpMcpClient(targetUrl);
    const init = await client.initialize();
    const gate = new McpToolApprovalGate(client, {
      approve: async ({ name, reason }) => {
        if (opts.approve === 'yes') return true;
        console.log(`[gate] blocked side-effecting tool "${name}": ${reason}`);
        return false;
      },
    });

    const tools = await gate.discover();
    console.log(
      `Connected to ${init?.serverInfo?.name || targetUrl} (protocol ${client.protocolVersion}, ${tools.length} tools discovered)`
    );

    const readTool =
      tools.find((t) => t.name === 'list_ladders')?.name ||
      tools.find((t) => gate.readOnlySet.has(t.name))?.name ||
      'list_ladders';
    const writeTool =
      tools.find((t) => t.name === 'create_bot')?.name ||
      tools.find((t) => !gate.readOnlySet.has(t.name))?.name ||
      'create_bot';

    await gate.invoke(readTool, {});
    await gate.invoke(writeTool, { name: 'demo-blocked-bot' });

    const summary = gate.audit.map(({ step, name, risk, decision }) => ({ step, name, risk, decision }));
    console.log('Audit log:', JSON.stringify(summary, null, 2));
  } finally {
    if (mock) await mock.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
