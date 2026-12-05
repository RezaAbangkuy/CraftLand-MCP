<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/banner.svg" alt="CraftLand MCP: transparent MCP proxy for Craftland Studio" width="720"></a>

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

**English** | [Bahasa Indonesia](README.id.md) | [Other languages](docs/translations)

<br>

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/features.svg" alt="Full mirror, batch calls, tool search, live file edit, deny list, read cache" width="860"></a>

</div>

---

CraftLand MCP sits between your AI agent and the `craftland_studio` MCP server. It mirrors every tool, resource and prompt, and adds batching, tool search and a read cache so agents spend fewer round trips and less context.

> [!NOTE]
> Community project. CraftLand MCP is not an official Garena product and is not affiliated with or endorsed by Garena.

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/flow.svg" alt="AI agent to CraftLand MCP proxy (stdio) to Craftland Studio MCP server (URL or command)" width="860"></a>

</div>

## Example

One `proxy_batch` request runs three calls, then `proxy_search_assets` finds a line in the project. The output below is an illustration of that flow.

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/demo.svg" alt="Illustration: one proxy_batch request runs three calls, then proxy_search_assets finds a line" width="860"></a>

</div>

## Why use it

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/compare.svg" alt="Round trips for 3, 10, 50 and 100 independent calls: direct 3, 10, 50, 100; with CraftLand MCP 1, 1, 1, 2" width="860"></a>

</div>

| Need | Direct | With CraftLand MCP | Test in suite |
|---|---|---|---|
| Several calls in a row | One round trip per call | `proxy_batch` runs up to 50 in one request | Yes |
| Finding the right tool | Read all 104 tool schemas | `proxy_find_tools` searches by keyword or category | Yes |
| Repeated static lookups | Asked again every time | Cached for five minutes, and any write clears the cache | Yes |
| Editing a script on disk | Close the editor first | `proxy_write_asset` saves, backs up, writes, refreshes and verifies while the editor stays open | Yes |
| Knowing if an edit broke something | Find out later in the editor | `proxy_write_asset` reports whether the editor sees the new content and lists any new editor errors right away | Yes |
| Undoing a bad edit | Hope the editor's undo covers it | The previous version is backed up (the 50 most recent are kept) and `proxy_restore_asset` puts it back | Yes |
| Files changed by `git pull` | Work out which files changed, then refresh them yourself | `proxy_sync_assets` finds them and refreshes them in one call | Yes |
| Finding where something is used | Open files one by one | `proxy_search_assets` returns file and line for a text search | Not yet |
| Finding out why the game breaks | Read the whole console and look up each file yourself | `proxy_diagnose` builds, reads the console, groups repeats and shows the source line each error points at | Yes |
| Destructive tools | Always reachable | `CRAFTLAND_DENY` hides and blocks the ones you list, also inside `proxy_batch` | Yes |

"Yes" means the behavior is covered by the automated test suite, which runs against a mock Craftland server.

### Versus AI Smith, the AI built into Craftland Studio

Craftland Studio has its own AI chat panel, AI Smith, where you pick a provider and a model and can use MCP. CraftLand MCP does not replace it. It is for when you want to drive Craftland from your own agent (Claude Code, Codex CLI, Cursor and other MCP clients), with fewer round trips and some safety nets. Both can work on the same project.

| | AI Smith (built into the editor) | CraftLand MCP |
|---|---|---|
| Where you work | In a chat panel inside Craftland Studio | In your own MCP client, next to your code and your other tools |
| Which AI | A provider and model picked in the panel | Whatever your own agent uses |
| Many calls in one request | Not verified | Yes: `proxy_batch`, up to 50 |
| Backup before an edit, and undo | Not verified | Yes: `proxy_write_asset` and `proxy_restore_asset` |
| Check for new editor errors after an edit | Not verified | Yes: reported by `proxy_write_asset` |
| Refresh files changed by `git pull` | Not verified | Yes: `proxy_sync_assets` |
| Block tools such as `asset-delete` | Not verified | Yes: `CRAFTLAND_DENY`, also inside `proxy_batch` |
| Setup | Nothing to install outside the editor | Node.js 20 or newer, plus registering the proxy in your client |

"Not verified" means we could not confirm it from the editor or the public docs. It does not mean AI Smith lacks it. This was checked in December 2026 and Craftland can change, so look at the editor yourself before you decide. The honest trade-off: AI Smith needs no setup, and CraftLand MCP is worth the setup when you already work in an external agent or want the safety nets above.

### Is it worth it?

It depends on how many calls your agent makes per task. The more a task needs, the more it pays off: importing a model, refreshing, listing and editing a script becomes one batch instead of several round trips, and a repeated lookup is answered from the cache.

If your agent only makes a handful of single calls per session, the difference is small, and the proxy adds one more process and up to seven more tools (3 proxy tools, 4 file tools). The chart above counts round trips by design. Latency and token savings are not published because they have not been measured on a live Craftland Studio install yet.

## Quick start

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Replace `PORT` with the port of your Craftland MCP server. For Windows, other clients and the command-based setup, see [Setup](#setup).

## What it does

**Mirrors the server.** All tools, resources (`instructions://`, `schema://`) and prompts, 104 tools at the time of writing ([list](docs/tools.md)). Nothing is hard-coded: server instructions and `list_changed` notifications are forwarded, results (including images from `camera-screenshot` and `ui-snapshot`) are passed through untouched, and a dropped connection is reopened once before the call is retried.

**Cuts round trips.** `proxy_batch` runs up to 50 calls in one request, in order or in parallel. In order, it stops at the first error unless `stopOnError` is `false`. `proxy_find_tools` searches by keyword or category without loading all 104 schemas. Static lookups are cached for five minutes, and any tool that looks like a write clears the cache.

**Edits files with the editor open.** Set `CRAFTLAND_PROJECT_DIR` to your project folder (the one that contains `Assets/`) to enable these:

| Tool | What it does |
|---|---|
| `proxy_write_asset` | Edits a text asset (such as an ECA `.fcg` script) while the editor stays open: save, back up, write, refresh, verify |
| `proxy_restore_asset` | Puts a backed-up version back |
| `proxy_sync_assets` | Refreshes every file under `Assets/` that something else changed, such as `git pull` |
| `proxy_search_assets` | Finds text in files under `Assets/` and returns file and line |

Writes are confined to `Assets/`. Backups go to `.craftland-mcp/` in the project folder; add it to your `.gitignore`.

**Finds what is broken.** `proxy_diagnose` can run `game-build`, then reads the editor console, groups repeated messages and, for each error that names a file under `Assets/` with a line number, shows the source around that line. It can add a screenshot of the editor view. It does not play the game, because the Craftland MCP server has no playtest tool: play the map yourself, then let the agent call `proxy_diagnose`, fix the file with `proxy_write_asset` and call it again with `build` to check.

**Limits what agents can do.** `CRAFTLAND_DENY` hides and blocks the tools you list, for example `asset-delete`, also inside `proxy_batch`. The default timeout is 10 minutes so slow tools such as `game-build` can finish. Logs go to stderr only, so they never corrupt the MCP stream. See [Configuration](docs/configuration.md) for every option.

## Status

> [!IMPORTANT]
> The proxy is covered by automated tests that run against a mock upstream server: tool and resource mirroring, call forwarding, the deny list, the cache, `proxy_batch`, `proxy_find_tools`, `proxy_diagnose` and the file tools (`proxy_search_assets` does not have a test in the suite yet).
>
> It has **not** yet been verified end to end against a live Craftland Studio install, because how the Craftland MCP server is exposed (URL or command) depends on your setup. If you hit a problem on a real install, please [open an issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues), in Bahasa Indonesia or English. Results from real installs are the most useful help right now.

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

The proxy exposes every Craftland tool (**104**) plus **3** proxy tools and **4** file tools. The full list with descriptions is in [docs/tools.md](docs/tools.md).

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
| Proxy tools: `proxy_batch`, `proxy_find_tools`, `proxy_diagnose` | 3 |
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
<summary><b>Which clients does it work with?</b></summary>

Any MCP client that can start a stdio server: Claude Code, Codex CLI, Cursor, Claude Desktop and others. Config examples for each are in [Setup](#setup).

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
<summary><b>Can the agent edit a script while Craftland Studio is open?</b></summary>

Yes. Set `CRAFTLAND_PROJECT_DIR` and use `proxy_write_asset`. It saves the editor's copy first, backs up the old file, writes the new one, refreshes it in the editor, then reports whether the editor sees the new content and any new editor errors. Writes are confined to `Assets/`. Without `CRAFTLAND_PROJECT_DIR` the file tools are not listed at all.

</details>

<details>
<summary><b>Can I undo a bad edit?</b></summary>

Yes. Before each edit of an existing file the previous version is saved in `.craftland-mcp/backups/` (the 50 most recent are kept). `proxy_restore_asset` puts the latest back, or a version you pick, and with `list` it only shows what is available. If an agent passes `backup: false`, that edit has no backup.

</details>

<details>
<summary><b>I changed files outside the editor (for example `git pull`). How does the editor notice?</b></summary>

Call `proxy_sync_assets`. It finds the files under `Assets/` that changed on disk since the last sync and refreshes them in one call. Use `dryRun` to only see the list.

</details>

<details>
<summary><b>Can the agent playtest the game?</b></summary>

Not yet. The Craftland MCP server has no tool to start a play session or send input, so the proxy cannot add one. What it can do: play the map yourself, then the agent calls `proxy_diagnose` to read the errors, see the source lines they point at, fix the files and build again to check. If Craftland adds a playtest tool, the proxy mirrors it automatically.

</details>

<details>
<summary><b>Can I stop an agent from deleting assets?</b></summary>

Yes. Set `CRAFTLAND_DENY=asset-delete` (comma-separated for more tools). Blocked tools are hidden from the tool list and also fail inside `proxy_batch`.

</details>

<details>
<summary><b>Where do the logs go?</b></summary>

To stderr, prefixed with `[craftland-mcp]`, so they never mix with the MCP stream on stdout.

</details>

<details>
<summary><b>Can I fork it or build on it?</b></summary>

Yes, that is the point of the Apache 2.0 license: use it, change it, share it, also commercially, as long as it is not misused. The condition that matters here is credit. Keep the `LICENSE` and `NOTICE` files and the copyright and creator notices (RezaResduy) in the source headers with any copy or derivative, and mark the files you changed.

</details>

<details>
<summary><b>Can I hide the creator credit?</b></summary>

The runtime credit, yes. By default CraftLand MCP prints one credit line in the startup log, one at the end of `doctor`, and adds a short note to the description of every `proxy_*` tool. Set `CRAFTLAND_CREDIT=off` to hide all three. It is never added to the result of a Craftland tool.

What stays, because Apache 2.0 requires it to travel with every copy: the `LICENSE` and `NOTICE` files and the notices in the source headers. Hiding the runtime credit does not remove them, and removing them from a copy you share is not allowed.

</details>

## Documentation

| Topic | Guides |
|---|---|
| **Setup and usage** | [Configuration](docs/configuration.md) · [Tool catalog](docs/tools.md) · [Support](SUPPORT.md) |
| **Project** | [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md) · [Changelog](CHANGELOG.md) · [License](LICENSE) · [Notice](NOTICE) |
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
src/diagnose.js  proxy_diagnose: build, read the console, map errors to source lines
src/doctor.js    setup checks for the doctor command
src/brand.js     creator credit: startup log, doctor and proxy_* tool descriptions (CRAFTLAND_CREDIT=off hides it)
test/            mock upstream server and end-to-end proxy tests
docs/            configuration and tool catalog (English and Indonesian), short translations
assets/          banner, feature cards, diagrams, demo and the old plain-text logo
llms.txt         compact reference for AI agents
```

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Made by the community

CraftLand MCP was created by **RezaResduy** ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) and is made with all our heart by the Indonesian Craftland community, for Craftland creators everywhere. Terima kasih sudah mampir, and thank you for using it.

What went into it:

- An automated test suite that runs the real proxy against a mock Craftland server. It covers mirroring, call forwarding, the deny list, the cache, batching, tool search, console diagnosis, the file tools, unsafe paths, and starting through a symlink the way npm installs it.
- `doctor`, a setup check that exits with code 1 when something is wrong.
- Docs in English and Bahasa Indonesia, plus short READMEs in nine more languages.
- `llms.txt`, so agents can read a compact reference instead of the whole repository.

It keeps growing through issues, tests on real installs and pull requests. You are welcome to join from Indonesia or anywhere else.

---

Apache 2.0 licensed. Created by RezaResduy: please keep the [LICENSE](LICENSE) and [NOTICE](NOTICE) files with every copy and fork. [Report issues](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) · [Report a security vulnerability](SECURITY.md)
