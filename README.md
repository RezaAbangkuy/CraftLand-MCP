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

## What is Craftland?

Craftland is Garena's creator platform for [Free Fire](https://ffcraftland.garena.com): players build their own maps and game modes, share them with the community and play them with friends. Maps made in Craftland can be played in both Free Fire and Free Fire MAX. What you build are game maps and game modes (scenes, UI, rules and scripts) that run inside Free Fire, not standalone apps.

There are two editors:

- **Craftland Mobile**: the map editor inside Free Fire MAX. Creating on mobile is Free Fire MAX only.
- **Craftland Studio PC**: the desktop editor. You make custom maps from templates, custom scenes, custom UI and other game resources, and you can add scripts for advanced logic. CraftLand MCP is built for this editor.

**Official website: <https://ffcraftland.garena.com>** (tutorials, the Craftland Studio PC user manual, patch notes, creator gallery and toolbox).

## Example

One `CraftLand_batch` request runs three calls, then `CraftLand_search_assets` finds a line in the project. The output below is an illustration of that flow.

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/demo.svg" alt="Illustration: one CraftLand_batch request runs three calls, then CraftLand_search_assets finds a line" width="860"></a>

</div>

## Why use it

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/compare.svg" alt="Round trips for 3, 10, 50 and 100 independent calls: direct 3, 10, 50, 100; with CraftLand MCP 1, 1, 1, 2" width="860"></a>

</div>

| Need | Direct | With CraftLand MCP | Test in suite |
|---|---|---|---|
| Several calls in a row | One round trip per call | `CraftLand_batch` runs up to 50 in one request | Yes |
| Finding the right tool | Read all 104 tool schemas | `CraftLand_find_tools` searches by keyword or category | Yes |
| Repeated static lookups | Asked again every time | Cached for five minutes, and any write clears the cache | Yes |
| Editing a script on disk | Close the editor first | `CraftLand_write_asset` saves, backs up, writes, refreshes and verifies while the editor stays open | Yes |
| Knowing if an edit broke something | Find out later in the editor | `CraftLand_write_asset` reports whether the editor sees the new content and lists any new editor errors right away | Yes |
| Undoing a bad edit | Hope the editor's undo covers it | The previous version is backed up (the 50 most recent are kept) and `CraftLand_restore_asset` puts it back | Yes |
| Files changed by `git pull` | Work out which files changed, then refresh them yourself | `CraftLand_sync_assets` finds them and refreshes them in one call | Yes |
| Finding where something is used | Open files one by one | `CraftLand_search_assets` returns file and line for a text search | Yes |
| Finding out why the game breaks | Read the whole console and look up each file yourself | `CraftLand_diagnose` builds, reads the console, groups repeats and shows the source line each error points at | Yes |
| Destructive tools | Always reachable | `CRAFTLAND_DENY` hides and blocks the ones you list, also inside `CraftLand_batch` | Yes |

"Yes" means the behavior is covered by the automated test suite, which runs against a mock Craftland server.

### Versus AI Smith, the AI built into Craftland Studio

Craftland Studio has its own AI chat panel, AI Smith, where you pick a provider and a model and can use MCP. CraftLand MCP does not replace it. It is for when you want to drive Craftland from your own agent (Claude Code, Codex CLI, Cursor and other MCP clients), with fewer round trips and some safety nets. Both can work on the same project.

| | AI Smith (built into the editor) | CraftLand MCP |
|---|---|---|
| Where you work | In a chat panel inside Craftland Studio | In your own MCP client, next to your code and your other tools |
| Which AI | A provider and model picked in the panel | Whatever your own agent uses |
| Many calls in one request | Not verified | Yes: `CraftLand_batch`, up to 50 |
| Backup before an edit, and undo | Not verified | Yes: `CraftLand_write_asset` and `CraftLand_restore_asset` |
| Check for new editor errors after an edit | Not verified | Yes: reported by `CraftLand_write_asset` |
| Refresh files changed by `git pull` | Not verified | Yes: `CraftLand_sync_assets` |
| Block tools such as `asset-delete` | Not verified | Yes: `CRAFTLAND_DENY`, also inside `CraftLand_batch` |
| Setup | Nothing to install outside the editor | Node.js 20 or newer, plus registering the proxy in your client |

"Not verified" means we could not confirm it from the editor or the public docs. It does not mean AI Smith lacks it. This was checked in December 2026 and Craftland can change, so look at the editor yourself before you decide. The honest trade-off: AI Smith needs no setup, and CraftLand MCP is worth the setup when you already work in an external agent or want the safety nets above.

### Is it worth it?

It depends on how many calls your agent makes per task. The more a task needs, the more it pays off: importing a model, refreshing, listing and editing a script becomes one batch instead of several round trips, and a repeated lookup is answered from the cache.

If your agent only makes a handful of single calls per session, the difference is small, and the proxy adds one more process and up to seven more tools (3 proxy tools, 4 file tools). The chart above counts round trips by design. Latency and token savings are not published because they have not been measured on a live Craftland Studio install yet.

## Quick start

Needs Node.js 20 or newer and git. No clone, no `npm install`. Replace `PORT` with the port of your Craftland MCP server.

```bash
# 1. Check the connection (also fills the npx cache, so the first start in your client is fast)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. Add it to your client (Claude Code shown)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Not using Claude Code? [Setup](#setup) has copy-paste configs for Codex, Gemini CLI, Qwen Code, OpenCode, Cursor, VS Code, Cline, Roo Code, Kilo Code, Continue, Windsurf, Zed, Antigravity and Claude Desktop, plus notes for Windows, Linux, macOS, WSL and 9Router.

### Let your AI install it

Do not want to edit config files by hand? Paste one of these prompts into your AI agent (Claude Code, Codex, Cursor, ...) and it does the setup for you. Both prompts are self-contained.

**On your PC** (the normal setup, over stdio):

```text
Install the CraftLand MCP proxy (https://github.com/RezaAbangkuy/CraftLand-MCP) in this client.
Background: Craftland Studio is Garena's PC map editor for Free Fire (https://ffcraftland.garena.com).
This proxy sits between you and its craftland_studio MCP server and mirrors all of its tools.
Needs Node.js 20 or newer. Follow the "Install (for AI agents)" section of
https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
Find my existing craftland_studio entry first (a URL, or a command with args). Ask me if you cannot
find it, and do not guess a port. Ask me if I want the file tools (CRAFTLAND_PROJECT_DIR).
Replace that entry only (do not touch my other MCP servers), set CRAFTLAND_DENY to
asset-delete,fc-asset-registration-remove unless I say otherwise, then run
`npx -y github:RezaAbangkuy/CraftLand-MCP doctor` with the same variables and tell me the result.
Never print tokens or secrets from my config.
```

**For your phone** (remote mode: the proxy keeps running on your PC and the phone connects with a URL and a token):

```text
Set up CraftLand MCP remote mode on this PC so I can use Craftland Studio from my phone.
Project: https://github.com/RezaAbangkuy/CraftLand-MCP (guide: docs/remote.md in that repo).
Craftland Studio is Garena's PC map editor for Free Fire (https://ffcraftland.garena.com).
Do this, in order:
1. Check `node -v` is 20 or newer. Find how my client starts craftland_studio (URL or command).
   Ask me if you cannot find it, and do not guess a port.
2. Generate a random token of at least 24 characters. Keep it only in the environment of the process
   you start. Do not write it to a file, a git repo or a config unless I ask.
3. Set CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove (ask me if I want more tools blocked).
4. Start `npx -y -p github:RezaAbangkuy/CraftLand-MCP craftland-mcp-remote` in the background with
   CRAFTLAND_REMOTE_TOKEN set. Keep the default host 127.0.0.1 and never use 0.0.0.0.
   Check that http://127.0.0.1:8787/healthz answers {"ok":true}.
5. Ask me before installing anything. Then open an HTTPS tunnel to http://127.0.0.1:8787
   (Cloudflare quick tunnel: `cloudflared tunnel --url http://127.0.0.1:8787`, or Tailscale)
   and check that https://<tunnel-address>/healthz answers on that address too.
6. Give me the connector URL https://<tunnel-address>/mcp?token=<token> and tell me to add it on my phone
   as a custom connector in the Claude app (Settings, Connectors, Add custom connector).
   Warn me that this URL is a secret, and tell me how to stop everything (Ctrl+C) and how to rotate the token.
```

The phone does not install anything: it only connects to the URL. See [Use from a phone](docs/remote.md) for the manual steps and the security notes.

## What it does

**Mirrors the server.** All tools, resources (`instructions://`, `schema://`) and prompts, 104 tools at the time of writing ([list](docs/tools.md)). Nothing is hard-coded: server instructions and `list_changed` notifications are forwarded, results (including images from `camera-screenshot` and `ui-snapshot`) are passed through untouched, and a dropped connection is reopened once before the call is retried.

**Cuts round trips.** `CraftLand_batch` runs up to 50 calls in one request, in order or in parallel. In order, it stops at the first error unless `stopOnError` is `false`. `CraftLand_find_tools` searches by keyword or category without loading all 104 schemas. Static lookups are cached for five minutes, and any tool that looks like a write clears the cache.

**Edits files with the editor open.** Set `CRAFTLAND_PROJECT_DIR` to your project folder (the one that contains `Assets/`) to enable these:

| Tool | What it does |
|---|---|
| `CraftLand_write_asset` | Edits a text asset (such as an ECA `.fcg` script) while the editor stays open: save, back up, write, refresh, verify |
| `CraftLand_restore_asset` | Puts a backed-up version back |
| `CraftLand_sync_assets` | Refreshes every file under `Assets/` that something else changed, such as `git pull` |
| `CraftLand_search_assets` | Finds files under `Assets/` by name or extension, or text inside them, across one or more projects |

Writes are confined to `Assets/`. Backups go to `.craftland-mcp/` in the project folder; add it to your `.gitignore`.

**Finds what is broken.** `CraftLand_diagnose` can run `game-build`, then reads the editor console, groups repeated messages and, for each error that names a file under `Assets/` with a line number, shows the source around that line. It can add a screenshot of the editor view. It does not play the game, because the Craftland MCP server has no playtest tool: play the map yourself, then let the agent call `CraftLand_diagnose`, fix the file with `CraftLand_write_asset` and call it again with `build` to check.

**Works from a phone.** The optional `craftland-mcp-remote` program serves the proxy over HTTPS (through a tunnel) with an access token, so a phone can connect to the Craftland Studio on your PC. Off by default. See [Use from a phone](docs/remote.md).

**Limits what agents can do.** `CRAFTLAND_DENY` hides and blocks the tools you list, for example `asset-delete`, also inside `CraftLand_batch`. The default timeout is 10 minutes so slow tools such as `game-build` can finish. Logs go to stderr only, so they never corrupt the MCP stream. See [Configuration](docs/configuration.md) for every option.

## Status

> [!IMPORTANT]
> The proxy is covered by automated tests that run against a mock upstream server: tool and resource mirroring, call forwarding, the deny list, the cache, `CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose` and the file tools (including `CraftLand_search_assets`).
>
> It has **not** yet been verified end to end against a live Craftland Studio install, because how the Craftland MCP server is exposed (URL or command) depends on your setup. If you hit a problem on a real install, please [open an issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues), in Bahasa Indonesia or English. Results from real installs are the most useful help right now.

## Setup

Three steps: pick how to run the proxy, find how your client reaches Craftland, add the proxy to your client. You need Node.js 20 or newer. Git is needed for the `github:` install and for cloning.

### 1. Pick how to run it

| | How | Good for |
|---|---|---|
| **A. npx (recommended)** | `npx -y github:RezaAbangkuy/CraftLand-MCP` | Nothing to clone or install. The first start downloads the package (about 10 seconds), later starts use the npx cache. |
| **B. Global install** | `npm install -g github:RezaAbangkuy/CraftLand-MCP`, then run `craftland-mcp` | Fast start every time. Update by running the same command again. |
| **C. Clone** | `git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git`, then `cd CraftLand-MCP && npm install`, then run `node /absolute/path/to/CraftLand-MCP/src/index.js` | Development, offline use, or a client that cannot run `npx` (common with nvm on Linux and macOS, see [Windows, Linux, macOS and WSL](#windows-linux-macos-and-wsl)). |

The examples below use **A**. For **B** replace `npx -y github:RezaAbangkuy/CraftLand-MCP` with `craftland-mcp`. For **C** use `node` as the command and the path to `src/index.js` as its argument.

### 2. Find how your client starts Craftland

Open your MCP client's config and look at the existing `craftland_studio` entry. It will have either a **URL** or a **command with arguments**. The proxy needs the same information:

| Craftland entry | Proxy setting |
|---|---|
| URL, for example `http://localhost:PORT/mcp` | `CRAFTLAND_MCP_URL` |
| command and args | `CRAFTLAND_MCP_COMMAND` and `CRAFTLAND_MCP_ARGS` |
| optional: your project folder (contains `Assets/`) | `CRAFTLAND_PROJECT_DIR` |

Also handy: `CRAFTLAND_DENY=asset-delete` blocks deletes. All options are in [Configuration](docs/configuration.md).

These go in the client's `env` block (or `-e` flags), not in your shell, because the client starts the proxy.

### 3. Add the proxy to your client

Replace the original `craftland_studio` entry with the proxy so the tools do not appear twice. Click your client to open its config. `~` is your home folder (on Windows `C:\Users\you`).

#### Terminal agents

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add craftland --scope user \
  -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp \
  -e CRAFTLAND_PROJECT_DIR=/path/to/your/project \
  -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

`--scope user` makes it available in every folder. Leave it out for the current project only. On Windows put `cmd /c` before `npx`: `-- cmd /c npx -y github:RezaAbangkuy/CraftLand-MCP`.

To share it with your team, put it in `.mcp.json` at the root of the project:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Check with `claude mcp list`, or `/mcp` inside Claude Code.

</details>

<details>
<summary><b>Codex CLI</b> (<code>~/.codex/config.toml</code>)</summary>

```bash
codex mcp add craftland --env CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Or edit the file yourself:

```toml
[mcp_servers.craftland]
command = "npx"
args = ["-y", "github:RezaAbangkuy/CraftLand-MCP"]
env = { CRAFTLAND_MCP_URL = "http://localhost:PORT/mcp" }
```

On Windows use `command = "cmd"` and `args = ["/c", "npx", "-y", "github:RezaAbangkuy/CraftLand-MCP"]`.

</details>

<details>
<summary><b>Gemini CLI</b> (<code>~/.gemini/settings.json</code>) and <b>Qwen Code</b> (<code>~/.qwen/settings.json</code>)</summary>

Both use the same shape. Add this to the settings file of the one you use (a project can have its own `.gemini/settings.json` or `.qwen/settings.json`):

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Check with `/mcp` inside the CLI.

</details>

<details>
<summary><b>OpenCode</b> (<code>opencode.json</code> in the project, or <code>~/.config/opencode/opencode.json</code>)</summary>

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "craftland": {
      "type": "local",
      "command": ["npx", "-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "enabled": true,
      "environment": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

OpenCode's `command` is one array (program and arguments together) and the variables go under `environment`. Newer OpenCode docs show the same entry under `mcp.servers`; if `mcp.craftland` is not picked up, follow the docs of your version.

</details>

#### Editors and extensions

<details>
<summary><b>Cursor</b> (<code>~/.cursor/mcp.json</code>, or <code>.cursor/mcp.json</code> in the project)</summary>

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Then open Cursor Settings, MCP, and switch `craftland` on.

</details>

<details>
<summary><b>VS Code with GitHub Copilot</b> (<code>.vscode/mcp.json</code>)</summary>

VS Code uses `servers`, not `mcpServers`:

```json
{
  "servers": {
    "craftland": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

For every project instead of one, run **MCP: Open User Configuration** from the Command Palette and add the same entry there. Use Copilot Chat in Agent mode.

</details>

<details>
<summary><b>Cline, Roo Code and Kilo Code</b> (VS Code extensions)</summary>

Open the extension's panel, click the MCP Servers icon, and choose the option to edit the MCP settings (for Cline: Configure, then **Configure MCP Servers**; for Roo Code: **Edit Global MCP** or **Edit Project MCP**; Kilo Code has the same flow). Add:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Save, and the server shows up in the MCP list with its tools.

</details>

<details>
<summary><b>Continue</b> (VS Code and JetBrains extension)</summary>

Create `.continue/mcpServers/craftland.yaml` in your project:

```yaml
name: CraftLand MCP
version: 0.0.1
schema: v1
mcpServers:
  - name: craftland
    command: npx
    args:
      - "-y"
      - "github:RezaAbangkuy/CraftLand-MCP"
    env:
      CRAFTLAND_MCP_URL: "http://localhost:PORT/mcp"
```

MCP tools are only available in Continue's Agent mode.

</details>

<details>
<summary><b>Windsurf</b> (<code>~/.codeium/windsurf/mcp_config.json</code>)</summary>

You can also reach the file from Cascade: click the MCPs icon, then Configure.

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

</details>

<details>
<summary><b>Zed</b> (<code>settings.json</code>)</summary>

Zed uses `context_servers`, not `mcpServers`. Open the file with the `zed: open settings file` action:

```json
{
  "context_servers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

A green dot next to `craftland` in the Agent Panel settings means it is running.

</details>

<details>
<summary><b>Google Antigravity</b></summary>

In the agent panel open the menu, choose **MCP Servers**, then **Manage MCP Servers**, then **View raw config**, and add the usual `mcpServers` entry:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

</details>

#### Desktop apps

<details>
<summary><b>Claude Desktop</b></summary>

Open **Settings, Developer, Edit Config**. The file is `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS and `%APPDATA%\Claude\claude_desktop_config.json` on Windows. Add:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Fully quit and reopen the app. On Windows use the `cmd /c` form below if it cannot find `npx`.

</details>

#### Any other client

Any MCP client that can start a local stdio server works. Look for "add MCP server" or "MCP settings" and give it:

| Field | Value |
|---|---|
| command | `npx` |
| args | `-y` and `github:RezaAbangkuy/CraftLand-MCP` |
| env | `CRAFTLAND_MCP_URL` (or `CRAFTLAND_MCP_COMMAND` and `CRAFTLAND_MCP_ARGS`), optionally `CRAFTLAND_PROJECT_DIR` |

Most clients take it as the `mcpServers` JSON shown above. If your client wants a different shape, only the field names change.

### Windows, Linux, macOS and WSL

**Windows.** If the client says `spawn npx ENOENT` or cannot find `npx`, run it through `cmd`:

```json
"command": "cmd",
"args": ["/c", "npx", "-y", "github:RezaAbangkuy/CraftLand-MCP"]
```

Write paths with forward slashes (`C:/Users/you/MyProject`) or doubled backslashes in JSON.

**Linux and macOS with nvm, fnm or asdf.** Terminal agents see your shell's `PATH`, but apps started from the desktop (Cursor, VS Code, Claude Desktop, Zed) often do not, so `npx` and `node` are "not found" there. Use way **C** with absolute paths. Find them with `which node`:

```json
"command": "/home/you/.nvm/versions/node/v22.0.0/bin/node",
"args": ["/home/you/CraftLand-MCP/src/index.js"]
```

Installing Node from your package manager or from nodejs.org also fixes it.

**WSL.** Run the client and the proxy on the same side where you can. If the client runs inside WSL but Craftland Studio runs on Windows, `localhost` may not reach Windows. Turn on mirrored networking (`networkingMode=mirrored` under `[wsl2]` in `%UserProfile%\.wslconfig`, then `wsl --shutdown`) or use the Windows host IP in `CRAFTLAND_MCP_URL`. `CRAFTLAND_PROJECT_DIR` must be a path that the proxy process itself can see.

### Using it with 9Router, LiteLLM, OpenRouter and other model routers

Tools like [9Router](https://github.com/decolua/9router) route your **model** requests: client, then router, then the AI provider. CraftLand MCP is a different layer: client, then proxy, then Craftland Studio. They do not touch each other, so there is nothing to configure in 9Router. Do two separate things:

1. Point your client at the router the way that router's docs say (Claude Code, Codex, Cline, Roo Code, Cursor, OpenCode and others are supported by 9Router).
2. Add CraftLand MCP to the same client as shown above.

One thing to check: the model you route to must support tool calling, otherwise the agent cannot use any MCP tool. Smaller and free models tend to cope better with a short tool list, so start with `CraftLand_find_tools` instead of loading all 104 schemas. Combinations with specific routers are not individually tested.

### What does not work

Web chat apps (ChatGPT, Gemini or Claude in the browser) cannot start a program on your computer, so they cannot use the proxy. Clients that only accept a **remote URL** for MCP (a phone, for example) cannot use the normal proxy either: it talks over stdio and deliberately opens no port. For those, use the optional remote mode: see [Use from a phone](docs/remote.md).

### 4. Restart your client and check

On start the proxy prints `proxying N tools` to stderr. Ask your agent to call `CraftLand_find_tools` with no arguments to see the categories.

### Update and remove

- **A. npx:** npx keeps a cache. To get the newest version delete it (`rm -rf ~/.npm/_npx` on Linux and macOS, `Remove-Item -Recurse -Force "$env:LOCALAPPDATA\npm-cache\_npx"` in PowerShell), then restart the client.
- **B. Global:** run `npm install -g github:RezaAbangkuy/CraftLand-MCP` again.
- **C. Clone:** `git pull && npm install`.
- **Remove:** delete the `craftland` entry from your client (`claude mcp remove craftland` for Claude Code) and, if you want, put the original `craftland_studio` entry back.

### Troubleshooting

| Symptom | Fix |
|---|---|
| `spawn npx ENOENT`, or `npx` not found | On Windows use the `cmd /c` form. On Linux and macOS with nvm use way C with absolute paths. |
| The client says the server timed out on its first start | Run the `doctor` command once in a terminal so the download is cached, or use way B. |
| `Set CRAFTLAND_MCP_URL ...` | The variable is missing from the client's `env` block. Setting it in your shell does not reach a client that starts the proxy. |
| `ECONNREFUSED` | Craftland Studio is not running, the port is wrong, or you are in WSL (see above). |
| Tools appear twice | The original `craftland_studio` entry is still registered next to the proxy. |
| `git` not found while downloading | Install git, or use way C with a ZIP download. |
| Tool results look stale | Set `CRAFTLAND_CACHE_TTL_MS=0` to rule the cache out. |

More in [Configuration](docs/configuration.md). If nothing helps, [open an issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) and paste the `[craftland-mcp]` lines from your client's MCP log.

## Check your setup

Run `doctor` with the same environment variables as your client config. It checks the Node version, the connection to Craftland, the deny list and the project folder, and exits with code 1 if something is wrong.

```bash
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor
```

In Windows PowerShell, set `$env:CRAFTLAND_MCP_URL="http://localhost:PORT/mcp"` first, then run the same `npx` command. With a clone you can use `npm run doctor` instead.

## Tools

The proxy exposes every Craftland tool (**104**) plus **3** proxy tools and **4** file tools. The full list with descriptions is in [docs/tools.md](docs/tools.md). For one table of all 111 tools and where each one lives, see the [Tool index](docs/tool-index.md).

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
| Proxy tools: `CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose` | 3 |
| File tools, only with `CRAFTLAND_PROJECT_DIR`: `CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets` | 4 |

</details>

<details>
<summary><b>Example <code>CraftLand_batch</code> call</b></summary>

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

Any MCP client that can start a local stdio server: Claude Code, Codex CLI, Gemini CLI, Qwen Code, OpenCode, Cursor, VS Code with Copilot, Cline, Roo Code, Kilo Code, Continue, Windsurf, Zed, Antigravity, Claude Desktop and others. Config examples for each are in [Setup](#setup).

</details>

<details>
<summary><b>Do I have to clone the repository?</b></summary>

No. `npx -y github:RezaAbangkuy/CraftLand-MCP` runs it straight from GitHub. You need Node.js 20 or newer and git. Cloning is only needed for development or a client that cannot run `npx`.

</details>

<details>
<summary><b>Does it work with 9Router or other model routers?</b></summary>

Yes, they are independent. A router like 9Router handles the model requests of your client, and CraftLand MCP is added to that same client as an MCP server. The routed model has to support tool calling. See [Using it with 9Router](#using-it-with-9router-litellm-openrouter-and-other-model-routers).

</details>

<details>
<summary><b>Does it open a network port?</b></summary>

No. The proxy talks to your client over stdio only and opens no port of its own. The one exception is the optional `craftland-mcp-remote` program, which opens a token-protected HTTP port only when you start it (see [Use from a phone](docs/remote.md)). See the [security policy](SECURITY.md).

</details>

<details>
<summary><b>What happens when Craftland adds or changes a tool?</b></summary>

Nothing to do. Tools are discovered at startup rather than hard-coded, and `list_changed` notifications are forwarded so clients refresh on their own.

</details>

<details>
<summary><b>Can the agent edit a script while Craftland Studio is open?</b></summary>

Yes. Set `CRAFTLAND_PROJECT_DIR` and use `CraftLand_write_asset`. It saves the editor's copy first, backs up the old file, writes the new one, refreshes it in the editor, then reports whether the editor sees the new content and any new editor errors. Writes are confined to `Assets/`. Without `CRAFTLAND_PROJECT_DIR` the file tools are not listed at all.

</details>

<details>
<summary><b>Can I undo a bad edit?</b></summary>

Yes. Before each edit of an existing file the previous version is saved in `.craftland-mcp/backups/` (the 50 most recent are kept). `CraftLand_restore_asset` puts the latest back, or a version you pick, and with `list` it only shows what is available. If an agent passes `backup: false`, that edit has no backup.

</details>

<details>
<summary><b>I changed files outside the editor (for example `git pull`). How does the editor notice?</b></summary>

Call `CraftLand_sync_assets`. It finds the files under `Assets/` that changed on disk since the last sync and refreshes them in one call. Use `dryRun` to only see the list.

</details>

<details>
<summary><b>Can the agent playtest the game?</b></summary>

Not yet. The Craftland MCP server has no tool to start a play session or send input, so the proxy cannot add one. What it can do: play the map yourself, then the agent calls `CraftLand_diagnose` to read the errors, see the source lines they point at, fix the files and build again to check. If Craftland adds a playtest tool, the proxy mirrors it automatically.

</details>

<details>
<summary><b>Can I stop an agent from deleting assets?</b></summary>

Yes. Set `CRAFTLAND_DENY=asset-delete` (comma-separated for more tools). Blocked tools are hidden from the tool list and also fail inside `CraftLand_batch`.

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

The runtime credit, yes. By default CraftLand MCP prints one credit line in the startup log, one at the end of `doctor`, and adds a short note to the description of every `CraftLand_*` tool. Set `CRAFTLAND_CREDIT=off` to hide all three. It is never added to the result of a Craftland tool.

What stays, because Apache 2.0 requires it to travel with every copy: the `LICENSE` and `NOTICE` files and the notices in the source headers. Hiding the runtime credit does not remove them, and removing them from a copy you share is not allowed.

</details>

## Documentation

| Topic | Guides |
|---|---|
| **Setup and usage** | [Configuration](docs/configuration.md) · [Use from a phone](docs/remote.md) · [Tool catalog](docs/tools.md) · [Tool index](docs/tool-index.md) · [Support](SUPPORT.md) |
| **Project** | [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md) · [Changelog](CHANGELOG.md) · [License](LICENSE) · [Notice](NOTICE) |
| **For AI agents** | [llms.txt](llms.txt): a compact reference that saves tokens, with an install guide |
| **Bahasa Indonesia** | [README](README.id.md) · [Konfigurasi](docs/id/configuration.md) · [Daftar tool](docs/id/tools.md) · [Indeks tool](docs/id/tool-index.md) |
| **Other languages** | Short READMEs in [docs/translations](docs/translations): Melayu, 简体中文, 日本語, العربية, Español, Français, Deutsch, Português (BR), Русский |

## Development

```bash
npm install
npm test
```

```
src/index.js     proxy server: upstream connection, request forwarding
src/extras.js    proxy-only features: read cache, CraftLand_batch, CraftLand_find_tools
src/files.js     file tools: write, restore, sync and search assets
src/diagnose.js  CraftLand_diagnose: build, read the console, map errors to source lines
src/doctor.js    setup checks for the doctor command
src/remote.js    craftland-mcp-remote: optional HTTP bridge with an access token, for phones
src/remote-auth.js  config and token helpers for the remote bridge
src/brand.js     creator credit: startup log, doctor and CraftLand_* tool descriptions (CRAFTLAND_CREDIT=off hides it)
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
