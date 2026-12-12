import { DemoClient } from './demo-client.js';
import { WooClient } from './woo-client.js';
import { runStdioServer } from './server.js';

export { DemoClient } from './demo-client.js';
export { WooClient } from './woo-client.js';
export { createMessageHandler, runStdioServer, SERVER_INFO } from './server.js';
export { TOOL_DEFINITIONS, createToolHandlers } from './tools.js';

export function clientFromEnv(env = process.env, argv = process.argv.slice(2)) {
  const demo = argv.includes('--demo') || env.WOO_DEMO === '1' || env.WOO_DEMO === 'true';
  if (demo) return new DemoClient();
  return new WooClient({
    storeUrl: env.WOO_STORE_URL,
    consumerKey: env.WOO_CONSUMER_KEY,
    consumerSecret: env.WOO_CONSUMER_SECRET,
  });
}

export function main() {
  let client;
  try {
    client = clientFromEnv();
  } catch (error) {
    console.error(`mcp-woocommerce: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  runStdioServer(client);
}
