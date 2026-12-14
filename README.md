# WebScrapingAPI skills

Choose the skill for the work you want your agent to do. Each installs independently.

| Skill | Use it for | What you need |
| --- | --- | --- |
| [webscrapingapi](skills/webscrapingapi/SKILL.md) | Research public pages, collect structured data, interact with a browser, ask AI models and check credits. | Web MCP or the CLI with a WebScrapingAPI sign-in. |
| [webscrapingapi-build](skills/webscrapingapi-build/SKILL.md) | Write and debug server-side integrations with the Scraper, Browser, SERP and Data APIs. | A product API key only when running live requests. |

## Install a skill without signing in

With Node.js 22.20 or newer and Git, run either command from your project directory. Choose the agent and installation scope when prompted.

```bash
npx skills add WebScrapingAPI/skills --skill webscrapingapi
npx skills add WebScrapingAPI/skills --skill webscrapingapi-build
```

These commands install instructions. They leave authentication and MCP configuration to you. Reload your agent after installation if needed.

## Set up agents with the CLI

The [CLI](https://www.npmjs.com/package/wsa-cli) requires Node.js 20 or newer. Run the command that fits your task and choose your agents when prompted.

| Command | What it installs |
| --- | --- |
| `npx -y wsa-cli@latest init --browser` | Connects Web MCP and installs `webscrapingapi` on agents that support skills. |
| `npx -y wsa-cli@latest setup skill` | Installs or updates just `webscrapingapi` without signing in. |
| `npx -y wsa-cli@latest setup build --browser` | Signs in and installs or updates `webscrapingapi-build` separately. |

To use both skills with Web MCP, complete `init` in the browser, then run `npx -y wsa-cli@latest setup build` to reuse your saved sign-in. The CLI's `--browser` flag forces a fresh login. Choose an agent with `--agent codex` or use the prompt. Without a specific agent, the CLI's `--all` or `--yes` selects every detected agent. Restart the selected agents to load changes.

## Connect Web MCP manually

Add `https://mcp.webscrapingapi.com/mcp` to a Streamable HTTP client and sign in with OAuth if available. To use a dedicated token instead, follow these steps.

1. As the account owner, [create an MCP token](https://app.webscrapingapi.com/mcp). Save it in your client's secret store. Keep credentials out of chats and repositories.
2. Add `webscrapingapi` at `https://mcp.webscrapingapi.com/mcp` using Streamable HTTP. Enter the token in the bearer-token field. If your client asks for a header, use `Authorization: Bearer <MCP token>` with a secret reference. Set the tool timeout above 60 seconds.
3. Reconnect and inspect the tools and engine choices available to your account.

For clients that load [the plugin manifest](.cursor-plugin/plugin.json), set `WEBSCRAPINGAPI_MCP_TOKEN` in the plugin's private configuration. [mcp.json](mcp.json) supplies the bearer prefix. If the client lacks plugin variable support, configure the server manually as above. Only share a connection with people authorized to use its allowance.

To verify discovery without a metered read, inspect the client's tool list or run `npx -y wsa-cli@latest tools` after CLI sign-in. The [tool reference](skills/webscrapingapi/references/tools.md) covers all nine production tools. Your account may expose a subset.

To try a metered read, ask “Use WebScrapingAPI to read https://example.com/ and cite its heading.” See [Web MCP setup](https://docs.webscrapingapi.com/web-mcp/getting-started) and [usage and troubleshooting](https://docs.webscrapingapi.com/web-mcp/usage-and-errors).

See [connection settings](skills/webscrapingapi/rules/connect.md), [security guidance](skills/webscrapingapi/rules/security.md), [workflows](skills/webscrapingapi/references/workflows.md), [CLI commands](skills/webscrapingapi/references/cli.md) and [error handling](skills/webscrapingapi/references/errors.md).

## Build an integration

For live calls, set `WEBSCRAPINGAPI_API_KEY` in your server environment using a key for the product in the [dashboard](https://app.webscrapingapi.com/). If the CLI has a saved shared key, `npx -y wsa-cli@latest env` writes or replaces it in `./.env`. Check that the file is private, untracked and ignored by Git first. An MCP token alone cannot supply a REST key.

Try “Use WebScrapingAPI to write a Python function that extracts the title and links of a public page. Test it with a mock response.” See the [API reference](https://docs.webscrapingapi.com/current-api-reference).

## Contributing

Run `node --test tests/*.test.mjs` to check the package offline. This repository is published from `agent-skills/` in the WebScrapingAPI monorepo. Maintainers should apply changes there before the next export.

[MIT license](https://github.com/WebScrapingAPI/skills/blob/main/LICENSE)
