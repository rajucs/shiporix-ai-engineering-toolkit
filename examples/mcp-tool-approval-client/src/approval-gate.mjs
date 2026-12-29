/**
 * Code-enforced approval gate for remote MCP tools.
 *
 * Security model (mirrors examples/tool-approval-gate):
 *  - Only tools explicitly listed in `readOnlyAllowlist` run automatically (`auto`).
 *  - Every other discovered tool (side-effecting or unknown) requires explicit approval.
 *  - Denied or unlisted tools NEVER trigger an outbound `tools/call` network request.
 *  - Every decision is appended to an in-memory audit log.
 */

export const DEFAULT_READ_ONLY_ALLOWLIST = Object.freeze([
  'list_ladders',
  'get_ladder',
  'list_seasons',
  'get_season',
  'list_matches',
  'get_match',
  'list_bots',
  'get_bot',
  'get_game_rules',
]);

export class McpToolApprovalGate {
  constructor(client, { readOnlyAllowlist = DEFAULT_READ_ONLY_ALLOWLIST, approve = async () => false } = {}) {
    this.client = client;
    this.readOnlySet = new Set(readOnlyAllowlist);
    this.approve = approve;
    this.discoveredTools = new Map();
    this.audit = [];
  }

  async discover() {
    const tools = await this.client.listTools();
    this.discoveredTools.clear();
    for (const tool of tools) {
      if (tool && typeof tool.name === 'string') {
        this.discoveredTools.set(tool.name, tool);
      }
    }
    return tools;
  }

  classify(toolName) {
    if (!this.discoveredTools.has(toolName)) {
      return { risk: 'unknown', reason: 'Tool was not advertised by server tools/list' };
    }
    if (this.readOnlySet.has(toolName)) {
      return { risk: 'read', reason: 'Explicitly allowlisted read-only tool' };
    }
    return { risk: 'side_effect', reason: 'Not in read-only allowlist; requires explicit human approval' };
  }

  async invoke(toolName, args = {}) {
    const step = this.audit.length + 1;
    const { risk, reason } = this.classify(toolName);

    if (risk === 'unknown') {
      const entry = { step, name: toolName, args, risk, decision: 'rejected', reason, result: null };
      this.audit.push(entry);
      return entry;
    }

    let decision = 'auto';
    if (risk !== 'read') {
      const granted = Boolean(await this.approve({ name: toolName, args, risk, reason }));
      if (!granted) {
        const entry = { step, name: toolName, args, risk, decision: 'denied', reason, result: null };
        this.audit.push(entry);
        return entry;
      }
      decision = 'approved';
    }

    const result = await this.client.callTool(toolName, args);
    const entry = { step, name: toolName, args, risk, decision, reason, result };
    this.audit.push(entry);
    return entry;
  }
}
