# Contributing

Thanks for looking at mcp-woocommerce. Issues and pull requests are welcome.

## Ground rules

- **Read-only stays read-only.** Pull requests that add write operations to the default server will not be merged. If you want write tools, open an issue first so the opt-in design can be agreed.
- No new runtime dependencies without a strong reason. Zero dependencies is a feature: it installs anywhere and audits in minutes.
- Never commit real store URLs, consumer keys or secrets, including in tests, screenshots or issue reports. Use the demo data.

## Development

```bash
git clone https://github.com/zainulabedinbaig/mcp-woocommerce.git
cd mcp-woocommerce
npm test
npm run demo
```

Node.js 18 or newer is required. There is nothing to install.

## Making changes

1. Open an issue describing the problem or idea, unless it is a small obvious fix.
2. Add or update tests in `test/` for any behaviour change. `npm test` must pass.
3. Keep tool responses small and predictable: assistants work better with trimmed fields than raw WooCommerce payloads.
4. Update the README tools table if you add or change a tool.

## Reporting bugs

Include your Node version, your MCP client, whether you used demo mode or a real store, and the exact tool call that failed. Redact keys and customer details before posting.
