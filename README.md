<div align="center">

```text
                         +#####                    #####+
                       #########                  #########
                        #########   ++++++++++   #########
                        +################################+
                         ################################
                      ######################################
                   +######################+++++###############+
                  ###################...............############
       #++      ##################+...................+###########      ++#
      ########+#################+.......................+##########+########
     +########################............................+#################+
     #######################.................................################
      +###################..............@@@@@@@@@..............############+
           #############..............@@@@@@@@@@@@@..............######
           ###########..............@@@@@@@@@@@@@@@@@..............####
          +##########.............@@@@@@@@@@@@@@@@@@@@@..............##+
          +#########............@@@@@@@@@@@@@@@@@@@@@@@@@..............
          +#########..........@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..............
          +########...........@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..............
           #########..........@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@.............
           #########............@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@............
      ++#############.............@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..........
     #################..............@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..........
     ###################..............@@@@@@@@@@@@@@@@@@@@@@@@@@@@...........
      ####################..............@@@@@@@@@@@@@@@@@@@@@@@@.............
       ##+      ############..............@@@@@@@@@@@@@@@@@@@@..............
                 +############+..............@@@@@@@@@@@@@@@..............
                   +############+..............@@@@@@@@@@@..............
                     +#############..............@@@@@@@..............
                        +############...............................
                        +##############...........................
                        #########  ++++++.......................
                       #########           ..................
                        +######+              ............

    __________  ___    ______________    ___    _   ______     __  _____________
   / ____/ __ \/   |  / ____/_  __/ /   /   |  / | / / __ \   /  |/  / ____/ __ \
  / /   / /_/ / /| | / /_    / / / /   / /| | /  |/ / / / /  / /|_/ / /   / /_/ /
 / /___/ _, _/ ___ |/ __/   / / / /___/ ___ |/ /|  / /_/ /  / /  / / /___/ ____/
 \____/_/ |_/_/  |_/_/     /_/ /_____/_/  |_/_/ |_/_____/  /_/  /_/\____/_/

                    transparent MCP proxy for Craftland Studio
               batch  |  tool search  |  read cache  |  file tools
```

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)
[![Stars](https://img.shields.io/github/stars/RezaAbangkuy/CraftLand-MCP?color=FFB000)](https://github.com/RezaAbangkuy/CraftLand-MCP/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/RezaAbangkuy/CraftLand-MCP?color=FFB000)](https://github.com/RezaAbangkuy/CraftLand-MCP/commits/main)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**English** | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](docs/translations/README.ms.md) | [简体中文](docs/translations/README.zh-CN.md) | [日本語](docs/translations/README.ja.md) | [العربية](docs/translations/README.ar.md) | [Español](docs/translations/README.es.md) | [Français](docs/translations/README.fr.md) | [Deutsch](docs/translations/README.de.md) | [Português (BR)](docs/translations/README.pt-BR.md) | [Русский](docs/translations/README.ru.md)

</div>

---

CraftLand MCP sits between your AI agent and the `craftland_studio` MCP server. It mirrors every tool, resource and prompt, and adds batching, tool search and a read cache so agents spend fewer round trips and less context.

```mermaid
flowchart LR
    A["AI agent<br/>Claude Code, Codex, Cursor..."] -- stdio --> P["CraftLand MCP<br/>proxy"]
    P -- "URL or command" --> C["Craftland Studio<br/>MCP server"]
    P -.-> X["batch · tool search<br/>read cache · file tools"]
```

## Why use it

| Without the proxy | With CraftLand MCP |
|---|---|
| One tool call per round trip | `proxy_batch` runs up to 50 calls in one request |
| The agent loads all 104 tool schemas to find the right one | `proxy_find_tools` searches by keyword or category |
| The same static lookups are repeated | A read cache answers them for five minutes |
| Editing a script on disk means closing the editor | `proxy_write_asset` edits it while the editor stays open |
| Destructive tools are always reachable | `CRAFTLAND_DENY` hides and blocks the ones you list |

## Quick start

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Replace `PORT` with the port of your Craftland MCP server. For Windows, other clients and the command-based setup, see [Setup](#setup).

## Contents

- [What it can do](#what-it-can-do)
- [Status](#status)
- [Setup](#setup)
- [Tools](#tools)
- [FAQ](#faq)
- [Documentation](#documentation)
- [Development](#development)

## What it can do

### Mirror the whole server

- Copies **all** tools, resources (`instructions://...`, `schema://...`) and prompts from the real Craftland server at startup. Nothing is hard-coded: when Craftland adds or changes a tool, the proxy follows. At the time of writing that is 104 tools, listed in [docs/tools.md](docs/tools.md).
- Forwards the server's `instructions` and `list_changed` notifications, so clients refresh their tool list automatically.
- Reconnects to Craftland once if the connection drops, then retries the call.
- Passes results through untouched, including images from `camera-screenshot` and `ui-snapshot`.

### Work faster

- `proxy_batch` runs up to 50 tool calls in a single request, in order or in parallel. It stops at the first error unless `stopOnError` is `false`.
- `proxy_find_tools` searches the catalog by keyword or category and returns names, short descriptions and required arguments, so an agent does not need all 104 schemas in context.
- A read cache keeps static lookups (`entity-type-schemas-get`, `component-schema-get`, every `eca-list-*` / `eca-get-*`, `scene-map-list`, and similar) for five minutes. Any tool that looks like a write clears the cache.

### Edit files without closing Craftland

Set `CRAFTLAND_PROJECT_DIR` to your project folder (the one that contains `Assets/`) and the proxy adds three file tools:

- `proxy_write_asset` edits a text asset such as an ECA `.fcg` script on disk while the editor stays open. It saves the editor's copy first, writes the file (the previous version is backed up), refreshes the asset in the editor, then reports whether the editor sees the new content and any new editor errors. Existing line endings are preserved.
- `proxy_restore_asset` puts a backed-up version back.
- `proxy_sync_assets` refreshes, in one call, every file under `Assets/` that something else changed on disk (git pull, an external editor).

Writes are confined to `Assets/`. Backups go to `.craftland-mcp/` in the project folder; add it to your `.gitignore`.

### Stay in control

- `CRAFTLAND_DENY` hides and blocks the tools you list, for example `asset-delete`. Blocked tools also fail inside `proxy_batch`.
- Long timeout (10 minutes by default) for slow tools such as `game-build`.
- Logs go to stderr only, so they never corrupt the MCP stream on stdout.

See [Configuration](docs/configuration.md) for every option.

## Status

The proxy is covered by automated tests that run against a mock upstream server: tool and resource mirroring, call forwarding, the deny list, the cache, `proxy_batch` and `proxy_find_tools`. That includes the file tools. It has **not** yet been verified end to end against a live Craftland Studio install, because how the Craftland MCP server is exposed (URL or command) depends on your setup. If you hit a problem on a real install, please [open an issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## Setup

### 1. Install

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git
cd CraftLand-MCP
npm install
```

Requires Node.js 20 or newer.

### 2. Find how your client starts Craftland

Open your MCP client's config and look at the existing `craftland_studio` entry. It will have either a **URL** or a **command with arguments**. The proxy needs the same information:

| Craftland entry | Proxy setting |
|---|---|
| URL, for example `http://localhost:PORT/mcp` | `CRAFTLAND_MCP_URL` |
| command and args | `CRAFTLAND_MCP_COMMAND` and `CRAFTLAND_MCP_ARGS` |
| optional: your project folder (contains `Assets/`) | `CRAFTLAND_PROJECT_DIR` |

### 3. Register the proxy

Replace the original `craftland_studio` entry with the proxy so the tools do not appear twice.

**Claude Code**

```bash
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node /absolute/path/to/CraftLand-MCP/src/index.js
```

**Codex CLI** (`~/.codex/config.toml`)

```toml
[mcp_servers.craftland]
command = "node"
args = ["/absolute/path/to/CraftLand-MCP/src/index.js"]
env = { CRAFTLAND_MCP_URL = "http://localhost:PORT/mcp" }
```

**Other clients (Cursor, Claude Desktop, etc.)**

```json
{
  "mcpServers": {
    "craftland": {
      "command": "node",
      "args": ["/absolute/path/to/CraftLand-MCP/src/index.js"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

On Windows use a path such as `C:/Users/you/CraftLand-MCP/src/index.js`.

### 4. Restart your client

On start the proxy prints `proxying N tools` to stderr. Ask your agent to call `proxy_find_tools` with no arguments to see the categories.

## Tools

The proxy exposes every Craftland tool plus its own tools.

| Category | Tools |
|---|---|
| Asset | 14 |
| Entities and components | 12 |
| Create new assets | 11 |
| Prefabs | 5 |
| Scene, camera, UI | 9 |
| Timeline | 8 |
| Behavior tree and definitions | 5 |
| ECA catalog | 12 |
| ECA graph and scripts | 17 |
| FC registration | 3 |
| Game and editor | 8 |
| **Mirrored from Craftland** | **104** |
| Proxy tools: `proxy_batch`, `proxy_find_tools` | 2 |
| File tools, only with `CRAFTLAND_PROJECT_DIR`: `proxy_write_asset`, `proxy_restore_asset`, `proxy_sync_assets` | 3 |

The full list with descriptions is in [docs/tools.md](docs/tools.md).

Example `proxy_batch` call:

```json
{
  "calls": [
    { "name": "asset-import", "arguments": { "sourcePaths": ["C:\\Downloads\\hero.fbx"], "directoryPath": "Assets/Models" } },
    { "name": "asset-refresh", "arguments": { "targets": ["Assets/Models"] } },
    { "name": "asset-list", "arguments": { "assetType": "mesh" } }
  ]
}
```

## FAQ

**Does it replace the Craftland MCP server?**
No. The proxy connects to it and re-exposes it, so Craftland Studio must still be running and reachable. Replace the original entry in your client config with the proxy so the tools do not appear twice.

**Does it open a network port?**
No. The proxy talks to your client over stdio only and opens no port of its own. See the [security policy](SECURITY.md).

**What happens when Craftland adds or changes a tool?**
Nothing to do. Tools are discovered at startup rather than hard-coded, and `list_changed` notifications are forwarded so clients refresh on their own.

**Can I stop an agent from deleting assets?**
Yes. Set `CRAFTLAND_DENY=asset-delete` (comma-separated for more tools). Blocked tools are hidden from the tool list and also fail inside `proxy_batch`.

**Where do the logs go?**
To stderr, prefixed with `[craftland-mcp]`, so they never mix with the MCP stream on stdout.

## Documentation

| Topic | Guides |
|---|---|
| **Setup and usage** | [Configuration](docs/configuration.md) · [Tool catalog](docs/tools.md) |
| **Project** | [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md) · [Changelog](CHANGELOG.md) |
| **For AI agents** | [llms.txt](llms.txt): a compact reference that saves tokens |
| **Bahasa Indonesia** | [README](README.id.md) · [Konfigurasi](docs/id/configuration.md) · [Daftar tool](docs/id/tools.md) |
| **Other languages** | Short READMEs in [docs/translations](docs/translations): Melayu, 简体中文, 日本語, العربية, Español, Français, Deutsch, Português (BR), Русский |

## Development

```bash
npm install
npm test
```

```
src/index.js     proxy server: upstream connection, request forwarding
src/extras.js    proxy-only features: read cache, proxy_batch, proxy_find_tools
src/files.js     file tools: proxy_write_asset, proxy_restore_asset, proxy_sync_assets
test/            mock upstream server and end-to-end proxy tests
docs/            configuration and tool catalog (English and Indonesian), short translations
assets/          ASCII logo
llms.txt         compact reference for AI agents
```

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

---

<div align="center">

[Report issues](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) · [Report a security vulnerability](SECURITY.md) · MIT Licensed

</div>
