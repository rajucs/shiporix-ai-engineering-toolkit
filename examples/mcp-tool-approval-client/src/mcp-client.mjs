/**
 * Minimal zero-dependency MCP Streamable HTTP client (protocol 2025-03-26).
 * Supports both application/json and text/event-stream responses.
 */

export const MCP_PROTOCOL_VERSION = '2025-03-26';

export function parseSseJsonRpc(bodyText) {
  const messages = [];
  let dataLines = [];
  for (const rawLine of bodyText.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (line === '') {
      if (dataLines.length > 0) {
        const payload = dataLines.join('\n').trim();
        dataLines = [];
        if (payload && payload !== '[DONE]') {
          messages.push(JSON.parse(payload));
        }
      }
      continue;
    }
    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart());
    }
  }
  if (dataLines.length > 0) {
    const payload = dataLines.join('\n').trim();
    if (payload && payload !== '[DONE]') {
      messages.push(JSON.parse(payload));
    }
  }
  return messages;
}

export class StreamableHttpMcpClient {
  constructor(url, { timeoutMs = 15000, clientInfo = { name: 'shiporix-mcp-gate', version: '0.1.0' } } = {}) {
    if (!url || typeof url !== 'string') {
      throw new Error('StreamableHttpMcpClient requires a server URL');
    }
    this.url = url;
    this.timeoutMs = timeoutMs;
    this.clientInfo = clientInfo;
    this.sessionId = null;
    this.protocolVersion = MCP_PROTOCOL_VERSION;
    this._nextId = 1;
  }

  async _post(payload, { expectResponse = true } = {}) {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': this.protocolVersion,
    };
    if (this.sessionId) {
      headers['Mcp-Session-Id'] = this.sessionId;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    let res;
    try {
      res = await fetch(this.url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    const sid = res.headers.get('mcp-session-id');
    if (sid) this.sessionId = sid;

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`MCP HTTP ${res.status}: ${errText.slice(0, 240)}`);
    }

    if (!expectResponse || res.status === 202 || res.status === 204) {
      return null;
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const rawText = await res.text();
    if (!rawText.trim()) return null;

    if (contentType.includes('text/event-stream')) {
      const events = parseSseJsonRpc(rawText);
      const match = events.find((e) => e && e.id === payload.id) || events.at(-1) || null;
      return match;
    }
    return JSON.parse(rawText);
  }

  async request(method, params = {}) {
    const id = this._nextId++;
    const msg = await this._post({ jsonrpc: '2.0', id, method, params }, { expectResponse: true });
    if (!msg) throw new Error(`Empty JSON-RPC response for ${method}`);
    if (msg.error) {
      const code = msg.error.code ?? 'unknown';
      throw new Error(`MCP RPC error (${code}) in ${method}: ${msg.error.message || 'unknown error'}`);
    }
    return msg.result;
  }

  async notify(method, params = {}) {
    await this._post({ jsonrpc: '2.0', method, params }, { expectResponse: false });
  }

  async initialize() {
    const result = await this.request('initialize', {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: this.clientInfo,
    });
    if (result && typeof result.protocolVersion === 'string') {
      this.protocolVersion = result.protocolVersion;
    }
    await this.notify('notifications/initialized', {});
    return result;
  }

  async listTools() {
    const result = await this.request('tools/list', {});
    return Array.isArray(result?.tools) ? result.tools : [];
  }

  async callTool(name, args = {}) {
    return this.request('tools/call', { name, arguments: args });
  }
}
