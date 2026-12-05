#!/usr/bin/env node
// CraftLand-MCP: transparent proxy for the craftland_studio MCP server.
// It connects to the real server, then re-exposes ALL of its tools, resources
// and prompts (discovered at runtime, never hard-coded) over stdio.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  CallToolResultSchema,
  ErrorCode,
  GetPromptRequestSchema,
  ListPromptsRequestSchema,
  ListResourceTemplatesRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  PromptListChangedNotificationSchema,
  ReadResourceRequestSchema,
  ResourceListChangedNotificationSchema,
  ToolListChangedNotificationSchema,
} from "@modelcontextprotocol/sdk/types.js";

const log = (...a) => console.error("[craftland-mcp]", ...a);

// ---- config: env vars, with --url / --command / --args as CLI overrides ----
function readConfig(argv = process.argv.slice(2), env = process.env) {
  const cli = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) cli[argv[i].slice(2)] = argv[++i];
  }
  const splitList = (s) => (s ? s.split(",").map((x) => x.trim()).filter(Boolean) : []);
  const parseArgs = (s) => {
    if (!s) return [];
    try { const v = JSON.parse(s); if (Array.isArray(v)) return v.map(String); } catch {}
    return s.split(/\s+/).filter(Boolean);
  };
  return {
    url: cli.url ?? env.CRAFTLAND_MCP_URL,
    command: cli.command ?? env.CRAFTLAND_MCP_COMMAND,
    args: parseArgs(cli.args ?? env.CRAFTLAND_MCP_ARGS),
    headers: env.CRAFTLAND_MCP_HEADERS ? JSON.parse(env.CRAFTLAND_MCP_HEADERS) : {},
    deny: new Set(splitList(cli.deny ?? env.CRAFTLAND_DENY)),
    timeoutMs: Number(env.CRAFTLAND_TIMEOUT_MS) || 10 * 60 * 1000,
  };
}

// ---- upstream connection ----
async function connectUpstream(cfg) {
  const client = new Client({ name: "craftland-mcp-proxy", version: "0.1.0" }, { capabilities: {} });
  if (cfg.command) {
    await client.connect(new StdioClientTransport({
      command: cfg.command,
      args: cfg.args,
      env: { ...process.env },
      stderr: "inherit",
    }));
  } else if (cfg.url) {
    const url = new URL(cfg.url);
    const requestInit = { headers: cfg.headers };
    try {
      await client.connect(new StreamableHTTPClientTransport(url, { requestInit }));
    } catch (err) {
      log("streamable HTTP failed (" + err.message + "), trying SSE");
      await client.connect(new SSEClientTransport(url, { requestInit }));
    }
  } else {
    throw new Error("Set CRAFTLAND_MCP_URL (or CRAFTLAND_MCP_COMMAND + CRAFTLAND_MCP_ARGS) to the craftland_studio MCP server.");
  }
  return client;
}

export async function main(cfg = readConfig()) {
  let upstream = await connectUpstream(cfg);
  const info = upstream.getServerVersion();
  const caps = upstream.getServerCapabilities() ?? {};
  log(`connected to upstream ${info?.name ?? "?"} ${info?.version ?? ""}`);

  const proxyCaps = { tools: { listChanged: true } };
  if (caps.resources) proxyCaps.resources = { listChanged: true };
  if (caps.prompts) proxyCaps.prompts = { listChanged: true };

  const server = new Server(
    { name: info?.name ?? "craftland_studio", version: info?.version ?? "0.1.0" },
    { capabilities: proxyCaps, instructions: upstream.getInstructions() },
  );

  // Run a call against upstream; if the link died, reconnect once and retry.
  const viaUpstream = async (fn) => {
    try {
      return await fn(upstream);
    } catch (err) {
      if (!(err instanceof McpError) || err.code !== ErrorCode.ConnectionClosed) throw err;
      log("upstream connection closed, reconnecting");
      upstream = await connectUpstream(cfg);
      wireNotifications();
      return await fn(upstream);
    }
  };
  const opts = { timeout: cfg.timeoutMs, resetTimeoutOnProgress: true };

  // tools
  server.setRequestHandler(ListToolsRequestSchema, async (req) => {
    const res = await viaUpstream((u) => u.listTools(req.params, opts));
    return { ...res, tools: res.tools.filter((t) => !cfg.deny.has(t.name)) };
  });
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    if (cfg.deny.has(req.params.name)) {
      throw new McpError(ErrorCode.InvalidParams, `Tool ${req.params.name} is blocked by CRAFTLAND_DENY`);
    }
    // raw request: no output-schema validation, result is passed through untouched
    return viaUpstream((u) => u.request({ method: "tools/call", params: req.params }, CallToolResultSchema, opts));
  });

  // resources (craftland tool descriptions point at instructions:// and schema:// resources)
  if (caps.resources) {
    server.setRequestHandler(ListResourcesRequestSchema, (req) => viaUpstream((u) => u.listResources(req.params, opts)));
    server.setRequestHandler(ListResourceTemplatesRequestSchema, (req) => viaUpstream((u) => u.listResourceTemplates(req.params, opts)));
    server.setRequestHandler(ReadResourceRequestSchema, (req) => viaUpstream((u) => u.readResource(req.params, opts)));
  }
  if (caps.prompts) {
    server.setRequestHandler(ListPromptsRequestSchema, (req) => viaUpstream((u) => u.listPrompts(req.params, opts)));
    server.setRequestHandler(GetPromptRequestSchema, (req) => viaUpstream((u) => u.getPrompt(req.params, opts)));
  }

  // forward "list changed" so clients refresh when Craftland adds/removes tools
  function wireNotifications() {
    upstream.setNotificationHandler(ToolListChangedNotificationSchema, () => server.sendToolListChanged());
    if (caps.resources) upstream.setNotificationHandler(ResourceListChangedNotificationSchema, () => server.sendResourceListChanged());
    if (caps.prompts) upstream.setNotificationHandler(PromptListChangedNotificationSchema, () => server.sendPromptListChanged());
  }
  wireNotifications();

  await server.connect(new StdioServerTransport());
  const { tools } = await upstream.listTools();
  log(`proxying ${tools.length} tools${cfg.deny.size ? `, ${cfg.deny.size} denied` : ""}`);

  const shutdown = async () => { await upstream.close().catch(() => {}); process.exit(0); };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  process.stdin.on("end", shutdown);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("craftland-mcp")) {
  main().catch((err) => { log("fatal:", err.message); process.exit(1); });
}
