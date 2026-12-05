#!/usr/bin/env node
// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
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
import { EXTRA_TOOLS, createCache, handleExtra, isCacheable, isExtra, isWrite } from "./extras.js";
import { FILE_TOOLS, handleFile, isFileTool } from "./files.js";
import { DIAG_TOOLS, handleDiag, isDiagTool } from "./diagnose.js";
import { runDoctor } from "./doctor.js";
import { showCredit, signTool } from "./brand.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
    projectDir: cli.project ?? env.CRAFTLAND_PROJECT_DIR,
    logDelayMs: env.CRAFTLAND_LOG_DELAY_MS === undefined ? 1000 : Number(env.CRAFTLAND_LOG_DELAY_MS) || 0,
    timeoutMs: Number(env.CRAFTLAND_TIMEOUT_MS) || 10 * 60 * 1000,
    cacheTtlMs: env.CRAFTLAND_CACHE_TTL_MS === undefined ? 5 * 60 * 1000 : Number(env.CRAFTLAND_CACHE_TTL_MS) || 0,
  };
}

// ---- upstream connection ----
async function connectUpstream(cfg) {
  const client = new Client({ name: "craftland-mcp-proxy", version: "0.5.0" }, { capabilities: {} });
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
  showCredit(log); // hidden when CRAFTLAND_CREDIT=off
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
  const cache = createCache(cfg.cacheTtlMs);
  const diagState = { lastRun: Date.now() }; // proxy_diagnose reads the console "since the last call"

  // The proxy's own tools carry the creator credit in their description (unless CRAFTLAND_CREDIT=off).
  // Mirrored craftland_studio tools and every tool result stay untouched.
  const ownTools = [...EXTRA_TOOLS, ...DIAG_TOOLS, ...(cfg.projectDir ? FILE_TOOLS : [])].map((t) => signTool(t));

  // every upstream tool (all pages), minus denied ones
  const listAllTools = async () => {
    const all = [];
    let cursor;
    do {
      const res = await viaUpstream((u) => u.listTools(cursor ? { cursor } : undefined, opts));
      all.push(...res.tools);
      cursor = res.nextCursor;
    } while (cursor);
    return all.filter((t) => !cfg.deny.has(t.name));
  };

  // one tool call: deny list, read cache, cache invalidation on writes
  const callTool = async (params) => {
    if (cfg.deny.has(params.name)) {
      throw new McpError(ErrorCode.InvalidParams, `Tool ${params.name} is blocked by CRAFTLAND_DENY`);
    }
    if (isCacheable(params.name)) {
      const hit = cache.get(params.name, params.arguments);
      if (hit) return hit;
    }
    // raw request: no output-schema validation, result is passed through untouched
    const result = await viaUpstream((u) => u.request({ method: "tools/call", params }, CallToolResultSchema, opts));
    if (isCacheable(params.name) && !result.isError) cache.set(params.name, params.arguments, result);
    else if (isWrite(params.name) && !result.isError) cache.clear();
    return result;
  };

  server.setRequestHandler(ListToolsRequestSchema, async (req) => {
    const res = await viaUpstream((u) => u.listTools(req.params, opts));
    const tools = res.tools.filter((t) => !cfg.deny.has(t.name));
    return { ...res, tools: req.params?.cursor ? tools : [...tools, ...ownTools] };
  });
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    if (isExtra(req.params.name)) {
      return handleExtra(req.params.name, req.params.arguments, { callTool, listTools: listAllTools });
    }
    if (isDiagTool(req.params.name)) {
      return handleDiag(req.params.name, req.params.arguments, { callTool, projectDir: cfg.projectDir, logDelayMs: cfg.logDelayMs, state: diagState });
    }
    if (cfg.projectDir && isFileTool(req.params.name)) {
      return handleFile(req.params.name, req.params.arguments, { callTool, projectDir: cfg.projectDir, logDelayMs: cfg.logDelayMs });
    }
    return callTool(req.params);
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
    upstream.setNotificationHandler(ToolListChangedNotificationSchema, () => { cache.clear(); server.sendToolListChanged(); });
    if (caps.resources) upstream.setNotificationHandler(ResourceListChangedNotificationSchema, () => server.sendResourceListChanged());
    if (caps.prompts) upstream.setNotificationHandler(PromptListChangedNotificationSchema, () => server.sendPromptListChanged());
  }
  wireNotifications();

  await server.connect(new StdioServerTransport());
  const { tools } = await upstream.listTools();
  log(`proxying ${tools.length} tools${cfg.deny.size ? `, ${cfg.deny.size} denied` : ""}`);
  if (cfg.projectDir) {
    log(`file tools on, project dir: ${cfg.projectDir}`);
    if (!fs.existsSync(path.join(cfg.projectDir, "Assets"))) log("warning: no Assets folder in CRAFTLAND_PROJECT_DIR; file tools will fail");
  }

  const shutdown = async () => { await upstream.close().catch(() => {}); process.exit(0); };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  process.stdin.on("end", shutdown);
}

// True when this file is the program being run, not when it is imported (as the tests do).
// Compares real paths, so it also holds on Windows (file:///C:/ vs C:\), for paths with
// spaces (%20 in file: URLs) and when started through an npm bin symlink.
function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  const run = process.argv[2] === "doctor"
    ? runDoctor({ readConfig, connect: connectUpstream }).then((code) => process.exit(code))
    : main();
  run.catch((err) => { log("fatal:", err.message); process.exit(1); });
}
