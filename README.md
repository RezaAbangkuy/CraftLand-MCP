<div align="center">

<img src="assets/banner.svg" alt="CraftLand MCP: transparent MCP proxy for Craftland Studio" width="720">

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)
[![Stars](https://img.shields.io/github/stars/RezaAbangkuy/CraftLand-MCP?color=FFB000)](https://github.com/RezaAbangkuy/CraftLand-MCP/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/RezaAbangkuy/CraftLand-MCP?color=FFB000)](https://github.com/RezaAbangkuy/CraftLand-MCP/commits/main)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Made in Indonesia](https://img.shields.io/badge/made%20in-Indonesia-CE1126.svg)](#indonesian-community)

[![Quick start](https://img.shields.io/badge/Quick_start-FFB000?style=for-the-badge)](#quick-start)
[![Setup](https://img.shields.io/badge/Setup-38BDF8?style=for-the-badge)](#setup)
[![Tools](https://img.shields.io/badge/Tools-A78BFA?style=for-the-badge)](#tools)
[![FAQ](https://img.shields.io/badge/FAQ-34D399?style=for-the-badge)](#faq)

**English** | [Bahasa Indonesia](README.id.md) | [Bahasa Melayu](docs/translations/README.ms.md) | [简体中文](docs/translations/README.zh-CN.md) | [日本語](docs/translations/README.ja.md) | [العربية](docs/translations/README.ar.md) | [Español](docs/translations/README.es.md) | [Français](docs/translations/README.fr.md) | [Deutsch](docs/translations/README.de.md) | [Português (BR)](docs/translations/README.pt-BR.md) | [Русский](docs/translations/README.ru.md)

<br>

<img src="assets/features.svg" alt="Full mirror, batch calls, tool search, live file edit, deny list, read cache" width="860">

</div>

---

CraftLand MCP sits between your AI agent and the `craftland_studio` MCP server. It mirrors every tool, resource and prompt, and adds batching, tool search and a read cache so agents spend fewer round trips and less context.

> [!NOTE]
> **Community project.** CraftLand MCP is not an official Garena product and is not affiliated with or endorsed by Garena.

```mermaid
flowchart LR
    A["AI agent<br/>Claude Code, Codex, Cursor..."] -- stdio --> P["CraftLand MCP<br/>proxy"]
    P -- "URL or command" --> C["Craftland Studio<br/>MCP server"]
    P -.-> X["Batch<br/>Tool search<br/>Read cache<br/>File tools"]
    classDef agent fill:#38BDF8,stroke:#38BDF8,color:#0D1117
    classDef proxy fill:#FFB000,stroke:#FFB000,color:#0D1117
    classDef studio fill:#34D399,stroke:#34D399,color:#0D1117
    classDef extra fill:#A78BFA,stroke:#A78BFA,color:#0D1117
    class A agent
    class P proxy
    class C studio
    class X extra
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

## What it can do

### Mirror the whole server

| Feature | What you get |
|---|---|
| **Full mirror** | All tools, resources (`instructions://`, `schema://`) and prompts, 104 tools at the time of writing ([list](docs/tools.md)) |
| **Always current** | Nothing is hard-coded. Server instructions and `list_changed` notifications are forwarded |
| **Auto reconnect** | If the connection drops, it reconnects once and retries the call |
| **Untouched results** | Including images from `camera-screenshot` and `ui-snapshot` |

### Work faster

| Feature | What you get |
|---|---|
| `proxy_batch` | Up to 50 calls in one request, in order or in parallel. In order, it stops at the first error unless `stopOnError` is `false` |
| `proxy_find_tools` | Search by keyword or category, without loading all 104 schemas |
| **Read cache** | Static lookups are kept for five minutes. Any tool that looks like a write clears it |

### Edit files without closing Craftland

Set `CRAFTLAND_PROJECT_DIR` to your project folder (the one that contains `Assets/`) to enable the file tools.

| Tool | What it does |
|---|---|
| `proxy_write_asset` | Edits a text asset (such as an ECA `.fcg` script) while the editor stays open: save, back up, write, refresh, verify |
| `proxy_restore_asset` | Puts a backed-up version back |
| `proxy_sync_assets` | Refreshes every file under `Assets/` that something else changed, such as `git pull` |
| `proxy_search_assets` | Finds text in files under `Assets/` and returns file and line |

> [!TIP]
> Writes are confined to `Assets/`. Backups go to `.craftland-mcp/` in the project folder; add it to your `.gitignore`.

### Stay in control

| Feature | What you get |
|---|---|
| `CRAFTLAND_DENY` | Hides and blocks the tools you list, for example `asset-delete`, also inside `proxy_batch` |
| **Long timeout** | 10 minutes by default, for slow tools such as `game-build` |
| **Clean output** | Logs go to stderr only, so they never corrupt the MCP stream |

See [Configuration](docs/configuration.md) for every option.

## Status

> [!IMPORTANT]
> The proxy is covered by automated tests that run against a mock upstream server: tool and resource mirroring, call forwarding, the deny list, the cache, `proxy_batch`, `proxy_find_tools` and the file tools (`proxy_search_assets` does not have a test in the suite yet).
>
> It has **not** yet been verified end to end against a live Craftland Studio install, because how the Craftland MCP server is exposed (URL or command) depends on your setup. If you hit a problem on a real install, please [open an issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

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

Replace the original `craftland_studio` entry with the proxy so the tools do not appear twice. Click your client to open its config.

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node /absolute/path/to/CraftLand-MCP/src/index.js
```

</details>

<details>
<summary><b>Codex CLI</b> (<code>~/.codex/config.toml</code>)</summary>

```toml
[mcp_servers.craftland]
command = "node"
args = ["/absolute/path/to/CraftLand-MCP/src/index.js"]
env = { CRAFTLAND_MCP_URL = "http://localhost:PORT/mcp" }
```

</details>

<details>
<summary><b>Other clients</b> (Cursor, Claude Desktop, etc.)</summary>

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

</details>

On Windows use a path such as `C:/Users/you/CraftLand-MCP/src/index.js`.

### 4. Restart your client

On start the proxy prints `proxying N tools` to stderr. Ask your agent to call `proxy_find_tools` with no arguments to see the categories.

## Check your setup

Run `doctor` with the same environment variables as your client config. It checks the Node version, the connection to Craftland, the deny list and the project folder, and exits with code 1 if something is wrong.

```bash
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npm run doctor
```

In Windows PowerShell, set `$env:CRAFTLAND_MCP_URL="http://localhost:PORT/mcp"` first, then `npm run doctor`. Without cloning: `npx github:RezaAbangkuy/CraftLand-MCP doctor`.

## Tools

The proxy exposes every Craftland tool (**104**) plus **2** proxy tools and **4** file tools. The full list with descriptions is in [docs/tools.md](docs/tools.md).

<details>
<summary><b>Show tool count by category</b></summary>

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
| File tools, only with `CRAFTLAND_PROJECT_DIR`: `proxy_write_asset`, `proxy_restore_asset`, `proxy_sync_assets`, `proxy_search_assets` | 4 |

</details>

<details>
<summary><b>Example <code>proxy_batch</code> call</b></summary>

```json
{
  "calls": [
    { "name": "asset-import", "arguments": { "sourcePaths": ["C:\\Downloads\\hero.fbx"], "directoryPath": "Assets/Models" } },
    { "name": "asset-refresh", "arguments": { "targets": ["Assets/Models"] } },
    { "name": "asset-list", "arguments": { "assetType": "mesh" } }
  ]
}
```

</details>

## FAQ

<details>
<summary><b>Does it replace the Craftland MCP server?</b></summary>

No. The proxy connects to it and re-exposes it, so Craftland Studio must still be running and reachable. Replace the original entry in your client config with the proxy so the tools do not appear twice.

</details>

<details>
<summary><b>Does it open a network port?</b></summary>

No. The proxy talks to your client over stdio only and opens no port of its own. See the [security policy](SECURITY.md).

</details>

<details>
<summary><b>What happens when Craftland adds or changes a tool?</b></summary>

Nothing to do. Tools are discovered at startup rather than hard-coded, and `list_changed` notifications are forwarded so clients refresh on their own.

</details>

<details>
<summary><b>Can I stop an agent from deleting assets?</b></summary>

Yes. Set `CRAFTLAND_DENY=asset-delete` (comma-separated for more tools). Blocked tools are hidden from the tool list and also fail inside `proxy_batch`.

</details>

<details>
<summary><b>Where do the logs go?</b></summary>

To stderr, prefixed with `[craftland-mcp]`, so they never mix with the MCP stream on stdout.

</details>

## Documentation

| Topic | Guides |
|---|---|
| **Setup and usage** | [Configuration](docs/configuration.md) · [Tool catalog](docs/tools.md) · [Support](SUPPORT.md) |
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
src/files.js     file tools: write, restore, sync and search assets
src/doctor.js    setup checks for the doctor command
test/            mock upstream server and end-to-end proxy tests
docs/            configuration and tool catalog (English and Indonesian), short translations
assets/          banner, feature cards and the old plain-text logo
llms.txt         compact reference for AI agents
```

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Indonesian community

<div align="center">

🇮🇩 **Built in Indonesia. Open to Craftland creators everywhere.**

</div>

CraftLand MCP grows from Indonesia, and creators and developers from all over the country and beyond are welcome to shape it.

| Want to | Start here |
|---|---|
| Ask for help | [Open an issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues), in Bahasa Indonesia or English |
| Suggest a feature | [Use the feature request template](https://github.com/RezaAbangkuy/CraftLand-MCP/issues/new/choose) |
| Contribute code or docs | [Read the contributing guide](CONTRIBUTING.md) |
| Test on a real Craftland Studio install | [Share your results](https://github.com/RezaAbangkuy/CraftLand-MCP/issues), this is the help the project needs most |

## Contributors

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=RezaAbangkuy/CraftLand-MCP" alt="Contributors">
</a>

## Star history

<a href="https://star-history.com/#RezaAbangkuy/CraftLand-MCP&Date">
  <img src="https://api.star-history.com/svg?repos=RezaAbangkuy/CraftLand-MCP&type=Date" alt="Star history chart" width="600">
</a>

---

<div align="center">

[Report issues](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) · [Report a security vulnerability](SECURITY.md) · MIT Licensed

Made with care in Indonesia 🇮🇩

</div>
