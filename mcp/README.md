# Prompto UI — MCP server

Give your AI agent the whole [Prompto UI](https://gpingitoredev.github.io/prompto-ui/) library.
Claude Code, Claude Desktop, Codex, Cursor, VS Code and Windsurf can **search components, read their source, get the AI prompt and the exact install command**, straight from the chat.

## Tools

| Tool | What it does |
|---|---|
| `search_components` | Finds the right components for a need: *"chat input with attachments"*, *"date range"*, *"pricing"* |
| `list_components` | Lists everything, filterable by `kind` (ui / block) and `category` (AI, Form, Dashboard…) |
| `get_component` | Description, requirements, dependencies, full source and install command |
| `get_ai_prompt` | The ready-made prompt to rebuild a component in Vue, Svelte, Flutter… (`lang`: en / it) |
| `get_install_command` | `npx shadcn add …` for one or more components, plus the `@prompto` namespace setup |

Resource: `prompto://registry` (the full index).

## Setup

The server lives in this folder. Clone the repo once and install it:

```bash
git clone https://github.com/gpingitoredev/prompto-ui.git
cd prompto-ui/mcp && npm install
```

Then register it in your client (use the absolute path to `server.mjs`).

**Claude Code**

```bash
claude mcp add prompto-ui -- node /absolute/path/to/prompto-ui/mcp/server.mjs
```

**Codex CLI** — `~/.codex/config.toml`

```toml
[mcp_servers.prompto-ui]
command = "node"
args = ["/absolute/path/to/prompto-ui/mcp/server.mjs"]
```

**Claude Desktop · Cursor · VS Code · Windsurf** — in the client's MCP config (`claude_desktop_config.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…):

```json
{
  "mcpServers": {
    "prompto-ui": {
      "command": "node",
      "args": ["/absolute/path/to/prompto-ui/mcp/server.mjs"]
    }
  }
}
```

> VS Code uses `"servers"` instead of `"mcpServers"`.

## Options

| Variable | Default | Use |
|---|---|---|
| `PROMPTO_REGISTRY` | `https://gpingitoredev.github.io/prompto-ui/r` | Another published registry, or a local folder such as `../public/r` while you develop the library |

## Test

```bash
npm test                                            # local registry (../public/r)
PROMPTO_REGISTRY=https://gpingitoredev.github.io/prompto-ui/r npm test
```

MIT © [Giuseppe Pingitore](https://github.com/gpingitoredev)
