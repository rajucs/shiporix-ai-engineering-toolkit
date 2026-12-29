import test from 'node:test';
import assert from 'node:assert/strict';
import { StreamableHttpMcpClient, parseSseJsonRpc } from '../src/mcp-client.mjs';
import { McpToolApprovalGate } from '../src/approval-gate.mjs';
import { startMockMcpServer } from '../src/mock-server.mjs';

test('auto-runs allowlisted read-only tool and blocks side-effecting tool before network call', async () => {
  const mock = await startMockMcpServer();
  try {
    const client = new StreamableHttpMcpClient(mock.url);
    await client.initialize();
    const gate = new McpToolApprovalGate(client, { approve: async () => false });
    const tools = await gate.discover();
    assert.equal(tools.length, 3);

    const readEntry = await gate.invoke('list_ladders', {});
    assert.equal(readEntry.decision, 'auto');
    assert.ok(readEntry.result?.content?.[0]?.text.includes('Season 3 Arena'));

    const writeEntry = await gate.invoke('create_bot', { name: 'should-not-run' });
    assert.equal(writeEntry.decision, 'denied');
    assert.equal(writeEntry.result, null);

    // Crucial security invariant: denied tool NEVER reached the server.
    assert.deepEqual(
      mock.receivedCalls.map((c) => c.name),
      ['list_ladders']
    );
  } finally {
    await mock.close();
  }
});

test('allows side-effecting tool only when approval callback returns true', async () => {
  const mock = await startMockMcpServer();
  try {
    const client = new StreamableHttpMcpClient(mock.url);
    await client.initialize();
    const gate = new McpToolApprovalGate(client, { approve: async () => true });
    await gate.discover();

    const writeEntry = await gate.invoke('create_bot', { name: 'approved-bot' });
    assert.equal(writeEntry.decision, 'approved');
    assert.deepEqual(
      mock.receivedCalls.map((c) => c.name),
      ['create_bot']
    );
  } finally {
    await mock.close();
  }
});

test('rejects unknown tools not advertised by tools/list', async () => {
  const mock = await startMockMcpServer();
  try {
    const client = new StreamableHttpMcpClient(mock.url);
    await client.initialize();
    const gate = new McpToolApprovalGate(client, { approve: async () => true });
    await gate.discover();

    const unknown = await gate.invoke('drop_all_tables', {});
    assert.equal(unknown.decision, 'rejected');
    assert.equal(mock.receivedCalls.length, 0);
  } finally {
    await mock.close();
  }
});

test('supports text/event-stream responses and preserves Mcp-Session-Id', async () => {
  const mock = await startMockMcpServer({ useSse: true });
  try {
    const client = new StreamableHttpMcpClient(mock.url);
    await client.initialize();
    assert.equal(client.sessionId, 'mock-session-001');
    const tools = await client.listTools();
    assert.equal(tools.length, 3);
  } finally {
    await mock.close();
  }
});

test('parseSseJsonRpc extracts JSON-RPC messages from SSE frames', () => {
  const raw = 'event: message\ndata: {"jsonrpc":"2.0","id":1,"result":{"ok":true}}\n\n';
  const parsed = parseSseJsonRpc(raw);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].result.ok, true);
});
