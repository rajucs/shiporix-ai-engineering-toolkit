/**
 * Local zero-dependency mock Streamable HTTP MCP server for offline tests and CI demo.
 */
import http from 'node:http';
import { MCP_PROTOCOL_VERSION } from './mcp-client.mjs';

const MOCK_TOOLS = [
  { name: 'list_ladders', description: 'List public competition ladders (read-only)' },
  { name: 'get_ladder', description: 'Fetch rankings for a ladder (read-only)' },
  { name: 'create_bot', description: 'Create a new bot account (side-effecting write)' },
];

export async function startMockMcpServer({ useSse = false } = {}) {
  const receivedCalls = [];

  const server = http.createServer((req, res) => {
    if (req.method !== 'POST' || req.url !== '/mcp') {
      res.writeHead(404).end('Not Found');
      return;
    }
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      const msg = JSON.parse(body || '{}');
      const sid = 'mock-session-001';

      if (msg.method === 'notifications/initialized') {
        res.writeHead(202, { 'Mcp-Session-Id': sid }).end();
        return;
      }

      let result;
      if (msg.method === 'initialize') {
        result = {
          protocolVersion: MCP_PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: 'mock-battle-training-mcp', version: '0.1.0' },
        };
      } else if (msg.method === 'tools/list') {
        result = { tools: MOCK_TOOLS };
      } else if (msg.method === 'tools/call') {
        receivedCalls.push(msg.params);
        if (msg.params?.name === 'list_ladders') {
          result = {
            content: [{ type: 'text', text: JSON.stringify({ ladders: [{ id: 's3', name: 'Season 3 Arena' }] }) }],
          };
        } else {
          result = {
            content: [{ type: 'text', text: JSON.stringify({ ok: true, tool: msg.params?.name }) }],
          };
        }
      } else {
        const errPayload = { jsonrpc: '2.0', id: msg.id ?? null, error: { code: -32601, message: 'Method not found' } };
        res.writeHead(200, { 'Content-Type': 'application/json', 'Mcp-Session-Id': sid });
        res.end(JSON.stringify(errPayload));
        return;
      }

      const rpcResponse = { jsonrpc: '2.0', id: msg.id, result };
      if (useSse) {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Mcp-Session-Id': sid });
        res.end(`event: message\ndata: ${JSON.stringify(rpcResponse)}\n\n`);
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json', 'Mcp-Session-Id': sid });
        res.end(JSON.stringify(rpcResponse));
      }
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}/mcp`,
    receivedCalls,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
