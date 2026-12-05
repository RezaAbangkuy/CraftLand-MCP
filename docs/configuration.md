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

- a tool whose name contains `create`, `update`, `upsert`, `delete`, `remove`, `import`, `refresh`, `set-`, `add-`, `clone`, `instantiate`, `detach`, `save`, `build`, `paste`, `connect`, `apply` or `recommend` succeeds, or
- Craftland sends a `tools/list_changed` notification.

State-dependent tools such as `asset-get`, `asset-list` and `asset-entity-get` are never cached.

## Proxy tools

### `proxy_batch`

Runs several tool calls in one request.

| Argument | Type | Description |
|---|---|---|
| `calls` | array, 1-50 | Items of `{ "name": string, "arguments": object }`. |
| `parallel` | boolean | Run all calls at once. Only for independent calls. `stopOnError` is ignored. |
| `stopOnError` | boolean | Sequential mode only. Default `true`. |

Each call is reported as `[i/n] tool-name ok|ERROR` followed by that call's own content, so images and structured output are preserved. Calls to tools on the deny list fail individually. Nested `proxy_` tools are rejected.

### `proxy_find_tools`

Searches the tool catalog.

| Argument | Type | Description |
|---|---|---|
| `query` | string | Words that must all appear in the tool name or description. |
| `category` | string | The part of the tool name before the first `-`, for example `asset`, `eca`, `timeline`. |
| `limit` | number | Maximum results. Default `15`. |

With no arguments it returns the number of tools and the categories.

## Troubleshooting

- **`Set CRAFTLAND_MCP_URL ...`**: no connection mode is configured. Set a URL or a command.
- **Tools appear twice**: the original `craftland_studio` entry is still registered next to the proxy.
- **A call times out**: raise `CRAFTLAND_TIMEOUT_MS`.
- **Stale schema results**: set `CRAFTLAND_CACHE_TTL_MS=0` to rule the cache out.
- **Logs**: the proxy writes to stderr. Check your client's MCP log for lines starting with `[craftland-mcp]`.
