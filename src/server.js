// Minimal Model Context Protocol server over stdio (JSON-RPC 2.0,
// newline-delimited). Zero dependencies, so it installs and runs anywhere
// Node 18+ runs. Implements initialize, ping, tools/list and tools/call.

import { createInterface } from 'node:readline';
import { TOOL_DEFINITIONS, createToolHandlers } from './tools.js';

export const SERVER_INFO = { name: 'mcp-woocommerce', version: '1.0.0' };
const DEFAULT_PROTOCOL_VERSION = '2024-11-05';

export function createMessageHandler(client) {
  const handlers = createToolHandlers(client);

  return async function handleMessage(message) {
    if (!message || typeof message !== 'object') return null;
    const { id, method, params } = message;
    const isNotification = id === undefined || id === null;

    const reply = (result) => ({ jsonrpc: '2.0', id, result });
    const error = (code, text) => ({ jsonrpc: '2.0', id, error: { code, message: text } });

    try {
      switch (method) {
        case 'initialize':
          return reply({
            protocolVersion: params?.protocolVersion || DEFAULT_PROTOCOL_VERSION,
            capabilities: { tools: {} },
            serverInfo: SERVER_INFO,
          });

        case 'notifications/initialized':
        case 'notifications/cancelled':
          return null;

        case 'ping':
          return reply({});

        case 'tools/list':
          return reply({ tools: TOOL_DEFINITIONS });

        case 'tools/call': {
          const name = params?.name;
          const handler = handlers[name];
          if (!handler) return error(-32602, `Unknown tool: ${name}`);
          try {
            const result = await handler(params?.arguments || {});
            return reply({
              content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
              structuredContent: result,
              isError: false,
            });
          } catch (toolError) {
            return reply({
              content: [{ type: 'text', text: `Error: ${toolError.message}` }],
              isError: true,
            });
          }
        }

        default:
          return isNotification ? null : error(-32601, `Method not found: ${method}`);
      }
    } catch (unexpected) {
      return isNotification ? null : error(-32603, `Internal error: ${unexpected.message}`);
    }
  };
}

export function runStdioServer(client, { input = process.stdin, output = process.stdout } = {}) {
  const handleMessage = createMessageHandler(client);
  const lines = createInterface({ input, crlfDelay: Infinity });

  lines.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let message;
    try {
      message = JSON.parse(trimmed);
    } catch {
      output.write(
        JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n',
      );
      return;
    }
    const response = await handleMessage(message);
    if (response) output.write(JSON.stringify(response) + '\n');
  });

  return lines;
}
