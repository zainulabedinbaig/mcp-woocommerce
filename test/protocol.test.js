import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DemoClient } from '../src/demo-client.js';
import { createMessageHandler } from '../src/server.js';

const handle = createMessageHandler(new DemoClient());

test('initialize returns protocol version, capabilities and server info', async () => {
  const response = await handle({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '0' } },
  });
  assert.equal(response.id, 1);
  assert.equal(response.result.protocolVersion, '2024-11-05');
  assert.equal(response.result.serverInfo.name, 'mcp-woocommerce');
  assert.ok('tools' in response.result.capabilities);
});

test('notifications get no response', async () => {
  const response = await handle({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(response, null);
});

test('ping returns an empty result', async () => {
  const response = await handle({ jsonrpc: '2.0', id: 2, method: 'ping' });
  assert.deepEqual(response.result, {});
});

test('tools/list exposes all six read-only tools with schemas', async () => {
  const response = await handle({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
  const names = response.result.tools.map((t) => t.name);
  assert.deepEqual(names, [
    'list_products',
    'get_product',
    'list_orders',
    'get_order',
    'low_stock_products',
    'sales_summary',
  ]);
  for (const tool of response.result.tools) {
    assert.equal(tool.inputSchema.type, 'object');
    assert.ok(tool.description.length > 10);
  }
});

test('tools/call runs a tool and returns text plus structured content', async () => {
  const response = await handle({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: { name: 'sales_summary', arguments: { days: 30 } },
  });
  assert.equal(response.result.isError, false);
  assert.ok(response.result.structuredContent.orders_count > 0);
  const parsed = JSON.parse(response.result.content[0].text);
  assert.equal(parsed.orders_count, response.result.structuredContent.orders_count);
});

test('tools/call with a failing tool returns isError, not a crash', async () => {
  const response = await handle({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: { name: 'get_product', arguments: { id: 999999 } },
  });
  assert.equal(response.result.isError, true);
  assert.match(response.result.content[0].text, /No product found/);
});

test('unknown tool and unknown method return JSON-RPC errors', async () => {
  const badTool = await handle({
    jsonrpc: '2.0',
    id: 6,
    method: 'tools/call',
    params: { name: 'delete_everything', arguments: {} },
  });
  assert.equal(badTool.error.code, -32602);

  const badMethod = await handle({ jsonrpc: '2.0', id: 7, method: 'resources/list' });
  assert.equal(badMethod.error.code, -32601);
});
