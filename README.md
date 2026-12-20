# mcp-woocommerce

[![M8ven Score](https://m8ven.ai/badge/mcp/zainulabedinbaig-mcp-woocommerce-wkuyyj?v=7ebd1846e56c7ec6ab585ec9b80601cf)](https://m8ven.ai/mcp/zainulabedinbaig-mcp-woocommerce-wkuyyj?s=readme)

**Ask your WooCommerce store questions. Get real answers.**

`mcp-woocommerce` is a read-only [Model Context Protocol](https://modelcontextprotocol.io) server that connects AI assistants like Claude and Cursor to a WooCommerce store. Ask "what sold this week?", "what is about to run out of stock?" or "show me today's orders" and the assistant reads the store directly, instead of you digging through wp-admin.

It only ever reads. There is no code path in this server that creates, updates or deletes anything in your store.

## The problem

Store owners live in wp-admin: checking orders, watching stock, working out whether this week was actually good. AI assistants are great at answering questions, but they cannot see your store. This server is the safe bridge between the two, using a WooCommerce REST API key with **Read** permission only.

## Quick start: try the demo in one command

No store, no keys, no signup. Demo mode ships with a realistic sample store:

```bash
git clone https://github.com/zainulabedinbaig/mcp-woocommerce.git
cd mcp-woocommerce
npm run demo
```

Requires Node.js 18 or newer. There are no dependencies to install.

## Connect a real store

1. In wp-admin, go to **WooCommerce > Settings > Advanced > REST API** and add a key with **Read** permission. Read is enough, and Read is all you should grant.
2. Note your store URL, the consumer key (`ck_...`) and the consumer secret (`cs_...`).
3. Add the server to your AI client with those values as environment variables. Examples below.

### Claude Desktop

Add this to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "woocommerce": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-woocommerce/bin/mcp-woocommerce.js"],
      "env": {
        "WOO_STORE_URL": "https://your-store.example.com",
        "WOO_CONSUMER_KEY": "ck_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
        "WOO_CONSUMER_SECRET": "cs_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
      }
    }
  }
}
```

For the demo store instead, add `"--demo"` to the `args` list and drop the `env` block.

### Cursor

Add this to `.cursor/mcp.json` in your project, or to your global Cursor MCP settings:

```json
{
  "mcpServers": {
    "woocommerce": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-woocommerce/bin/mcp-woocommerce.js"],
      "env": {
        "WOO_STORE_URL": "https://your-store.example.com",
        "WOO_CONSUMER_KEY": "ck_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
        "WOO_CONSUMER_SECRET": "cs_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
      }
    }
  }
}
```

Restart the client, then ask something like:

- "How did the store do in the last 7 days?"
- "Which products are running low on stock?"
- "Show me the latest processing orders."
- "Find the candle product and tell me its stock level."

### VS Code (demo store)

Open the Command Palette and run **MCP: Open User Configuration**. Alternatively, use `.vscode/mcp.json` in your workspace. If you already have a `servers` object, add just the `woocommerce-demo` entry to it.

```json
{
  "servers": {
    "woocommerce-demo": {
      "type": "stdio",
      "command": "node",
      "args": [
        "/absolute/path/to/mcp-woocommerce/bin/mcp-woocommerce.js",
        "--demo"
      ]
    }
  }
}
```

Replace the first argument with the absolute path to the script in your clone. Keep `--demo` to use the read-only sample store without credentials. Start the server from the configuration editor, then ask for one product with `list_products` and a limit of 1.

## Tools

| Tool | What it does | Arguments |
| --- | --- | --- |
| `list_products` | List products, newest first | `search`, `limit` (default 20), `stock_status` (`instock`, `outofstock`, `onbackorder`) |
| `get_product` | Full details for one product | `id` (required) |
| `list_orders` | Recent orders, newest first | `status`, `limit` (default 20) |
| `get_order` | Full details for one order, with line items | `id` (required) |
| `low_stock_products` | Products at or below a stock threshold, lowest first | `threshold` (default 10) |
| `sales_summary` | Order count, revenue, average order value, top products | `days` (default 30) |

Sales figures exclude cancelled, refunded and failed orders. Products that do not manage stock, like gift cards, are ignored by the low-stock check.

## Security notes

- **Read-only by design.** The client code contains only `GET` requests. Even with a write-capable key, this server cannot change your store. Still, create the key with **Read** permission so nothing else can misuse it either.
- **Never commit your keys.** Keep them in your MCP client config or environment variables, never in git. `.env` is already in `.gitignore` here; see `.env.example` for the variable names.
- Keys travel over HTTPS to your own store only. Nothing is sent anywhere else, and there is no telemetry.
- Customer names appear in order results because the assistant needs them to answer questions. If that matters for your store, use demo mode to evaluate first and think about who has access to the machine running the client.

## Development

```bash
npm test
```

Tests use the built-in Node test runner and cover the demo tools, sales maths, low-stock filtering and the MCP protocol handling. No network access needed.

Project layout:

- `src/server.js` - MCP protocol over stdio (JSON-RPC 2.0)
- `src/tools.js` - tool definitions and handlers
- `src/woo-client.js` - read-only WooCommerce REST API client
- `src/demo-client.js`, `src/demo-data.js` - sample store for demo mode
- `src/sales.js` - pure sales and stock calculations
- `test/` - unit tests

## FAQ

**Does it work with any WooCommerce store?**
Yes, any store with the REST API enabled, which is standard WooCommerce. Your store must be reachable over HTTPS from the machine running the AI client.

**Can it update stock or mark orders complete?**
No, deliberately. Read-only is the feature: you can hand this to an assistant without worrying about what it might change. Write tools may come later behind an explicit opt-in flag.

**Which AI clients work with it?**
Any MCP client that runs stdio servers, including Claude Desktop and Cursor. The config shape is the same; only the file location changes.

**What does demo mode contain?**
Twelve sample products and a month of sample orders, generated relative to today so sales summaries always look alive. Nothing leaves your machine.

## Roadmap

- Pagination for large catalogues in stock checks
- Optional write tools behind an explicit `--allow-writes` flag, off by default
- Customer lookup and coupon reporting tools
- HTTP transport option for hosted setups

## Licence

MIT. See [LICENSE](LICENSE).

---

Built by [Zain ul Abedin Baig](https://github.com/zainulabedinbaig), senior full-stack engineer, founder of [Techzimmo](https://techzimmo.co.uk), a Manchester web agency building e-commerce stores and tools for small businesses.
