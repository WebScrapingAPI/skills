# WebScrapingAPI skills

Agent skills for [WebScrapingAPI](https://www.webscrapingapi.com).

| Skill | For |
| --- | --- |
| `webscrapingapi` | Agents that use the WebScrapingAPI MCP server to read pages, search the web and extract data. |
| `webscrapingapi-build` | Coding agents that write code calling the Scraper API, SERP API, Data API and Browser API. |

## Install

```bash
npx skills add webscrapingapi/skills --skill webscrapingapi
npx skills add webscrapingapi/skills --skill webscrapingapi-build
```

Or install both skills and connect the MCP server to every agent on your computer:

```bash
npx -y github:webscrapingapi/cli init --all --browser
```

## MCP server

`https://mcp.webscrapingapi.com/mcp` (Streamable HTTP). Clients that support MCP OAuth sign in through the browser; others can send `Authorization: Bearer <token>` with a token from the dashboard.

## Layout

- `skills/<name>/SKILL.md`: the skills.
- `.cursor-plugin/plugin.json` and `mcp.json`: plugin manifest for the Cursor and Grok Bot marketplaces.

The source of truth is `agent-skills/` in the WebScrapingAPI monorepo; this repository is its published copy.

## License

MIT
