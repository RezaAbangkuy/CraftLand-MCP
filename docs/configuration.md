# Configuration

**English** | [Bahasa Indonesia](id/configuration.md)

The proxy is configured with environment variables. A few options can also be passed as command-line flags.

## Connecting to Craftland

Set **one** of the two connection modes.

| Variable | Flag | Description |
|---|---|---|
| `CRAFTLAND_MCP_URL` | `--url` | URL of the Craftland MCP server. Streamable HTTP is tried first, then SSE. |
| `CRAFTLAND_MCP_COMMAND` | `--command` | Executable that starts a stdio Craftland MCP server. |
| `CRAFTLAND_MCP_ARGS` | `--args` | Arguments for the command. A JSON array (`["a","b"]`) or a space-separated string. |
| `CRAFTLAND_MCP_HEADERS` | | JSON object of extra HTTP headers, for example an auth token. URL mode only. |

If both a command and a URL are set, the command wins. If neither is set, the proxy exits with an error message.

## Behavior

| Variable | Flag | Default | Description |
|---|---|---|---|
| `CRAFTLAND_DENY` | `--deny` | none | Comma-separated tool names to hide and block, for example `asset-delete,fc-asset-registration-remove`. |
| `CRAFTLAND_TIMEOUT_MS` | | `600000` | Per-call timeout in milliseconds. The timer resets when the server reports progress. |
| `CRAFTLAND_CACHE_TTL_MS` | | `300000` | Lifetime of cached read results in milliseconds. `0` turns the cache off. |
| `CRAFTLAND_CONNECT_WAIT_MS` | | `8000` | How long the proxy waits for Craftland at start. After that it starts serving anyway (only the `CraftLand_*` tools are listed) and keeps retrying in the background; the full tool list appears as soon as Craftland answers. `0` waits and fails fast. |
| `CRAFTLAND_HEARTBEAT_MS` | | `15000` | While a call runs, the proxy sends a progress ping to the client this often, so clients that reset their timeout on progress keep waiting. `0` turns it off. |
| `CRAFTLAND_UPDATE_CHECK` | | `on` | On start the proxy asks GitHub for the version in `package.json` on `main` (at most once every 12 hours) and logs how to update when a newer one exists. `doctor` shows it too. Set to `off` to never contact GitHub. A fork checks its own repository. |
| `CRAFTLAND_AUTO_UPDATE` | | `off` | Set to `on` to apply the update for you. A clone is updated with `git pull --ff-only` (only when it has no local changes) and `npm install`; a global install with `npm install -g`; for `npx` the cache entry is removed when the proxy exits, so the next start downloads the new version. A running proxy never changes itself: restart your client to use the new version. Off by default because it runs code from GitHub without you reading it first. |
| `CRAFTLAND_CREDIT` | | `on` | Set to `off` (also `0`, `false`, `no` or `hide`) to hide the creator credit shown at runtime. See [Creator credit](#creator-credit). |

### Creator credit

By default CraftLand MCP shows a short credit to its creator, RezaResduy, in three places: one line in the startup log (stderr), the last line of `doctor`, and a note at the end of the description of every `CraftLand_*` tool. It is never added to the result of a Craftland tool.

You choose whether to see it. `CRAFTLAND_CREDIT=off` hides all three. What the setting does not change: the `LICENSE` and `NOTICE` files and the notices in the source headers. Under the Apache License 2.0 they stay with every copy or fork you redistribute.

## File tools

Setting `CRAFTLAND_PROJECT_DIR` turns on the file tools. Without it they are not listed at all.

| Variable | Flag | Default | Description |
|---|---|---|---|
| `CRAFTLAND_PROJECT_DIR` | `--project` | none | Absolute path of the Craftland project folder, the one that contains `Assets/`. |
| `CRAFTLAND_LOG_DELAY_MS` | | `1000` | How long `CraftLand_write_asset` waits after a refresh before it reads editor errors, and `CraftLand_diagnose` waits after a build, so the compile step can report. |
| `CRAFTLAND_SEARCH_DIRS` | | none | Extra project folders (or folders that hold projects) that `CraftLand_search_assets` also searches. Separate with `;` on Windows, `:` elsewhere. |

All file tools write only inside `<project>/Assets`. Backups and temporary files go to `<project>/.craftland-mcp/`; add that folder to `.gitignore`. At most 50 backup versions are kept. Only text files up to 5 MB are edited.

### `CraftLand_write_asset`

Edits a file on disk while the editor stays open. Steps: `asset-save` (so the editor's unsaved copy is not lost), read the file, back it up, write it, `asset-refresh`, then check the editor.

| Argument | Type | Description |
|---|---|---|
| `path` | string | Project-relative path such as `Assets/ECA/WeaponPickup.fcg`. `asset://` prefix allowed. |
| `content` | string | Whole new file content. Use this or `edits`, not both. |
| `edits` | array | Items of `{ "old_str": string, "new_str": string }`. Each `old_str` must match exactly once, otherwise nothing is written. |
| `create` | boolean | Allow creating a missing file (with `content`). Default `false`. |
| `backup` | boolean | Back up the previous version. Default `true`. |
| `check` | boolean | After the refresh, compare the editor's content with the new file and report new editor errors. Default `true`. |

CRLF line endings and a UTF-8 BOM in an existing file are preserved. A file that is not valid UTF-8 is refused and left untouched. If the refresh fails, the file stays written on disk and the result says so.

### `CraftLand_restore_asset`

Restores a file from its backup and refreshes it. Arguments: `path`, optional `version` (default: latest), and `list` to only list the available versions. The current file is backed up first.

### `CraftLand_sync_assets`

Refreshes the files under `Assets/` that changed on disk since the last sync (`.meta` files and hidden folders are skipped). Arguments: `since` (minutes back as a number, or an ISO time; default is the previous sync, or proxy start) and `dryRun` to only list the files.

### `CraftLand_search_assets`

Finds files and text under `Assets/` on disk, in every subfolder, so you can locate a script, UI or asset when you no longer know which folder it is in. Read-only. Give at least one of:

- `name`: part of the file path or name, case-insensitive (for example `menu` or `UI/Shop`).
- `ext`: only files with this extension, for example `fcg`.
- `query`: text to look for inside the files; returns `path:line` matches.

With only `name` and/or `ext` it lists the matching files. `limit` caps the lines or files returned (default `50`). Text search is case-insensitive plain text; binary files, `.meta` files and files over 5 MB are skipped. The file list never includes `.meta` files. `days`, `sort`, `project` and searching several projects are described in [search.md](search.md).

## Client setup

Use absolute paths. Replace the existing `craftland_studio` entry so the tools do not appear twice.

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

**JSON clients (stdio upstream)**

```json
{
  "mcpServers": {
    "craftland": {
      "command": "node",
      "args": ["/absolute/path/to/CraftLand-MCP/src/index.js"],
      "env": {
        "CRAFTLAND_MCP_COMMAND": "path/to/craftland-mcp-server",
        "CRAFTLAND_MCP_ARGS": "[\"--flag\"]"
      }
    }
  }
}
```

## Read cache

Static lookups are cached for `CRAFTLAND_CACHE_TTL_MS`:

- Schemas and catalogs: `entity-type-schemas-get`, `component-list`, `component-schema-get`, `eca-list-actions`, `eca-list-events`, `eca-list-types`, `eca-list-valuations`, `eca-list-addable-components`, `eca-get-action`, `eca-get-event`, `eca-get-type`, `eca-get-valuation`, `eca-get-block-type`, `eca-block-config-list`, `eca-block-config-get`
- Project and store metadata: `asset-supported-types`, `asset-library-categories`, `asset-store-categories`, `scene-map-list`, `behavior-tree-list-node-templates`

The cache is keyed by tool name and arguments, and only successful results are stored. It is cleared when:

- a tool whose name contains `create`, `update`, `upsert`, `delete`, `remove`, `import`, `refresh`, `set-`, `add-`, `clone`, `instantiate`, `detach`, `save`, `build`, `paste`, `connect`, `apply`, `recommend`, `report`, `clear`, `reset` or `subscribe` succeeds, or
- Craftland sends a `tools/list_changed` notification.

State-dependent tools such as `asset-get`, `asset-list` and `asset-entity-get` are never cached.

## Proxy tools

### `CraftLand_batch`

Runs several tool calls in one request.

| Argument | Type | Description |
|---|---|---|
| `calls` | array, 1-50 | Items of `{ "name": string, "arguments": object }`. |
| `parallel` | boolean | Run all calls at once. Only for independent calls. `stopOnError` is ignored. |
| `stopOnError` | boolean | Sequential mode only. Default `true`. |

Each call is reported as `[i/n] tool-name ok|ERROR` followed by that call's own content, so images and structured output are preserved. Calls to tools on the deny list fail individually. Nested `CraftLand_` tools, including the file tools, are rejected.

### `CraftLand_find_tools`

Searches the tool catalog.

| Argument | Type | Description |
|---|---|---|
| `query` | string | Words that must all appear in the tool name or description. |
| `category` | string | The part of the tool name before the first `-`, for example `asset`, `eca`, `timeline`. |
| `limit` | number | Maximum results. Default `15`. |

With no arguments it returns the number of tools and the categories.

### `CraftLand_diagnose`

Finds out what is wrong in the project and points at the file to fix. It does **not** run the game: the Craftland MCP server has no playtest tool. Play the map in the editor first, then call `CraftLand_diagnose` to read what the console collected. Always listed; the source snippets need `CRAFTLAND_PROJECT_DIR`.

Steps: optional `game-build`, wait `CRAFTLAND_LOG_DELAY_MS`, read `game-console-get-logs` (one call per severity), keep the entries in the time window, group identical messages, find an `Assets/...` path with a line number in each message and show the source around that line, then optional `camera-screenshot` and `ui-snapshot`. A step that fails is noted in the report instead of failing the call.

| Argument | Type | Description |
|---|---|---|
| `build` | `"debug"` or `"release"` | Run `game-build` first. Omit to only read the console. |
| `since` | number or string | `"last"` (since the previous `CraftLand_diagnose`, or proxy start; default), `"all"`, minutes back, or an ISO time. With `build`, the default is only entries from that build. |
| `types` | array | `"error"` and/or `"warning"`. Default `["error"]`. |
| `category` | string | Only one log source: `editor`, `client`, `server`, `ai`, `system`, `build`, `resource`, `release`. |
| `keyword` | string | Only entries that contain this text. |
| `context` | number | Source lines shown above and below the error line. Default `3`, max `20`. |
| `maxIssues` | number | Default `20`, max `100`. |
| `screenshot` | boolean | Also capture `camera-screenshot` (editor 3D view, not a playtest). |
| `ui` | boolean | Also capture `ui-snapshot`. |

An empty report only means the console has no new entries. It does not prove the game works, because the console only shows code that has already run.

A typical loop: play the map, `CraftLand_diagnose`, fix the file with `CraftLand_write_asset`, then `CraftLand_diagnose` with `build: "debug"` to check.

## Troubleshooting

- **`Set CRAFTLAND_MCP_URL ...`**: no connection mode is configured. Set a URL or a command.
- **Tools appear twice**: the original `craftland_studio` entry is still registered next to the proxy.
- **A call times out**: raise `CRAFTLAND_TIMEOUT_MS`.
- **Craftland was closed or crashed**: the proxy reconnects by itself on the next call. A read is repeated once after reconnecting; a write is not repeated, because it may already have been applied, so check the project and call it again.
- **`Craftland Studio is not connected yet`**: Craftland was not running when the proxy started. Start it; the proxy keeps retrying and the tools appear by themselves. Its server instructions are only passed on after a restart of the proxy.
- **File tools are missing**: set `CRAFTLAND_PROJECT_DIR` to the folder that contains `Assets/`.
- **`editor refresh failed`**: the file is already written on disk. Check that Craftland is running, then call `CraftLand_sync_assets`.
- **`CraftLand_diagnose` finds nothing**: the console only holds code that has already run. Play the map, then call it again, or pass `since: "all"` to read older entries.
- **Stale schema results**: set `CRAFTLAND_CACHE_TTL_MS=0` to rule the cache out.
- **Logs**: the proxy writes to stderr. Check your client's MCP log for lines starting with `[craftland-mcp]`.
