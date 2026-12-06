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
import { startUpdateCheck } from "./update.js";
import { createNamer, prefixEnabled } from "./prefix.js";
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
    prefix: prefixEnabled(env.CRAFTLAND_PREFIX),
    logDelayMs: env.CRAFTLAND_LOG_DELAY_MS === undefined ? 1000 : Number(env.CRAFTLAND_LOG_DELAY_MS) || 0,
    timeoutMs: Number(env.CRAFTLAND_TIMEOUT_MS) || 10 * 60 * 1000,
    cacheTtlMs: env.CRAFTLAND_CACHE_TTL_MS === undefined ? 5 * 60 * 1000 : Number(env.CRAFTLAND_CACHE_TTL_MS) || 0,
    // how long to wait for Craftland at start before serving anyway and retrying in the background (0 = wait, fail fast)
    connectWaitMs: env.CRAFTLAND_CONNECT_WAIT_MS === undefined ? 8000 : Number(env.CRAFTLAND_CONNECT_WAIT_MS) || 0,
    // progress ping to the client while a call runs, so clients that reset their timeout on progress keep waiting (0 = off)
    heartbeatMs: env.CRAFTLAND_HEARTBEAT_MS === undefined ? 15000 : Number(env.CRAFTLAND_HEARTBEAT_MS) || 0,
  };
}

const NO_CONNECTION = "Set CRAFTLAND_MCP_URL (or CRAFTLAND_MCP_COMMAND + CRAFTLAND_MCP_ARGS) to the craftland_studio MCP server.";
const NOT_CONNECTED = "Craftland Studio is not connected yet. The proxy keeps retrying in the background: start Craftland Studio (or check CRAFTLAND_MCP_URL), then try again.";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Resolves with { value } | { error } | { timedOut }, never rejects.
const withTimeout = (p, ms) => new Promise((resolve) => {
  const t = setTimeout(() => resolve({ timedOut: true }), ms);
  p.then((value) => { clearTimeout(t); resolve({ value }); }, (error) => { clearTimeout(t); resolve({ error }); });
});

// ---- upstream connection ----
async function connectUpstream(cfg) {
  const client = new Client({ name: "craftland-mcp-proxy", version: "0.6.0" }, { capabilities: {} });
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
    throw new Error(NO_CONNECTION);
  }
  return client;
}

export async function main(cfg = readConfig()) {
  if (!cfg.command && !cfg.url) throw new Error(NO_CONNECTION);
  if (!cfg.command) new URL(cfg.url); // a malformed URL is a setup mistake: fail now, do not retry forever

  let upstream = null; // current connection to Craftland; null until the first connection works
  let down = false;    // the connection closed; reconnect before the next call
  let caps = {};
  let info = null;
  let stopped = false;

  // First connection. Usually Craftland is already running and this finishes at once, so the proxy
  // mirrors its instructions and capabilities exactly as before. If Craftland is slow or not running,
  // start serving anyway (clients have their own startup timeout) and keep retrying in the background.
  const firstAttempt = connectUpstream(cfg);
  firstAttempt.catch(() => {}); // handled below; no unhandled rejection if we stop waiting for it
  let degraded = false;
  if (cfg.connectWaitMs > 0) {
    const r = await withTimeout(firstAttempt, cfg.connectWaitMs);
    if (r.value) upstream = r.value;
    else {
      degraded = true;
      log(r.error ? `cannot reach Craftland yet (${r.error.message})` : `Craftland did not answer within ${cfg.connectWaitMs} ms`,
        "- serving anyway and retrying in the background");
    }
  } else {
    upstream = await firstAttempt; // CRAFTLAND_CONNECT_WAIT_MS=0: wait and fail fast, the old behaviour
  }
  if (upstream) { info = upstream.getServerVersion(); caps = upstream.getServerCapabilities() ?? {}; }

  const proxyCaps = { tools: { listChanged: true } };
  if (caps.resources || degraded) proxyCaps.resources = { listChanged: true };
  if (caps.prompts || degraded) proxyCaps.prompts = { listChanged: true };

  const server = new Server(
    { name: info?.name ?? "craftland_studio", version: info?.version ?? "0.1.0" },
    { capabilities: proxyCaps, instructions: upstream?.getInstructions() },
  );
  const safe = (p) => { try { return p?.catch?.(() => {}); } catch { /* not connected to a client yet */ } };

  // tools
  const cache = createCache(cfg.cacheTtlMs);
  const diagState = { lastRun: Date.now() }; // CraftLand_diagnose reads the console "since the last call"

  // forward "list changed" so clients refresh when Craftland adds/removes tools
  function wireNotifications() {
    upstream.setNotificationHandler(ToolListChangedNotificationSchema, () => { cache.clear(); safe(server.sendToolListChanged()); });
    if (caps.resources) upstream.setNotificationHandler(ResourceListChangedNotificationSchema, () => safe(server.sendResourceListChanged()));
    if (caps.prompts) upstream.setNotificationHandler(PromptListChangedNotificationSchema, () => safe(server.sendPromptListChanged()));
  }
  // make a connected client the current upstream
  function adopt(client) {
    const old = upstream;
    upstream = client;
    if (old && old !== client) old.close().catch(() => {}); // do not leave the old link (or its child process) hanging
    down = false;
    caps = client.getServerCapabilities() ?? {};
    client.onclose = () => {
      if (upstream === client) { down = true; log("connection to Craftland closed, will reconnect on the next call"); }
    };
    wireNotifications();
  }
  if (upstream) adopt(upstream);

  // One reconnect at a time, shared by every call that needs it.
  let reconnecting = null;
  const reconnect = () => (reconnecting ??= (async () => {
    try {
      adopt(await connectUpstream(cfg));
      cache.clear();
      safe(server.sendToolListChanged());
    } finally { reconnecting = null; }
  })());
  const reopen = async () => {
    log("reconnecting to Craftland");
    try { await reconnect(); }
    catch (err) { throw new McpError(ErrorCode.InternalError, `Cannot reach Craftland Studio: ${err.message}`); }
  };

  // Run a call against upstream. If the link is down, reconnect first. If it dies mid-call, reconnect and
  // repeat the call once, but only when `retry` allows it: a write may already have been applied.
  const viaUpstream = async (fn, { retry = true, signal, what = "request" } = {}) => {
    if (!upstream) throw new McpError(ErrorCode.InternalError, NOT_CONNECTED);
    if (down) await reopen();
    try {
      return await fn(upstream);
    } catch (err) {
      // an answer from Craftland (McpError) is final; anything else is the link failing, except a cancelled call
      const linkFailed = !(err instanceof McpError) || err.code === ErrorCode.ConnectionClosed;
      if (!linkFailed || signal?.aborted) throw err;
      log(`upstream link failed during ${what} (${err.message})`);
      await reopen();
      if (!retry) {
        throw new McpError(ErrorCode.InternalError,
          `The connection to Craftland was lost during ${what}. The proxy reconnected but did not repeat the call, ` +
          "because it may already have been applied. Check the project, then retry if needed.");
      }
      return await fn(upstream);
    }
  };
  const opts = { timeout: cfg.timeoutMs, resetTimeoutOnProgress: true };

  // The proxy's own tools carry the creator credit in their description (unless CRAFTLAND_CREDIT=off).
  // Mirrored craftland_studio tools and every tool result stay untouched.
  const ownTools = [...EXTRA_TOOLS, ...DIAG_TOOLS, ...(cfg.projectDir ? FILE_TOOLS : [])].map((t) => signTool(t));

  // optional prefix on mirrored tool names; CRAFTLAND_DENY accepts either form
  const namer = createNamer(cfg.prefix, [...EXTRA_TOOLS, ...DIAG_TOOLS, ...FILE_TOOLS].map((t) => t.name));
  const deny = new Set([...cfg.deny].map(namer.resolve));

  // every upstream tool (all pages), minus denied ones
  const listAllTools = async () => {
    const all = [];
    let cursor;
    do {
      const res = await viaUpstream((u) => u.listTools(cursor ? { cursor } : undefined, opts), { what: "tools/list" });
      all.push(...res.tools);
      cursor = res.nextCursor;
    } while (cursor);
    return all.filter((t) => !deny.has(t.name));
  };

  // one tool call: deny list, read cache, cache invalidation on writes.
  // `call.signal` cancels it (also upstream); `call.onprogress` receives upstream progress.
  const callTool = async (params, call = {}) => {
    if (deny.has(params.name)) {
      throw new McpError(ErrorCode.InvalidParams, `Tool ${params.name} is blocked by CRAFTLAND_DENY`);
    }
    if (call.signal?.aborted) throw new McpError(ErrorCode.InternalError, `${params.name} was cancelled`);
    if (isCacheable(params.name)) {
      const hit = cache.get(params.name, params.arguments);
      if (hit) return hit;
    }
    // raw request: no output-schema validation, result is passed through untouched
    const result = await viaUpstream(
      (u) => u.request({ method: "tools/call", params }, CallToolResultSchema, { ...opts, signal: call.signal, onprogress: call.onprogress }),
      { retry: !isWrite(params.name), signal: call.signal, what: params.name },
    );
    if (isCacheable(params.name) && !result.isError) cache.set(params.name, params.arguments, result);
    else if (isWrite(params.name) && !result.isError) cache.clear();
    return result;
  };

  server.setRequestHandler(ListToolsRequestSchema, async (req) => {
    if (!upstream) return { tools: req.params?.cursor ? [] : ownTools }; // not connected yet: only the proxy's own tools
    const res = await viaUpstream((u) => u.listTools(req.params, opts), { what: "tools/list" });
    const tools = res.tools.filter((t) => !deny.has(t.name)).map((t) => ({ ...t, name: namer.show(t.name) }));
    return { ...res, tools: req.params?.cursor ? tools : [...tools, ...ownTools] };
  });
  server.setRequestHandler(CallToolRequestSchema, async (req, extra) => {
    const token = req.params._meta?.progressToken;
    let n = 0;
    // tell the client the call is alive: clients that reset their timeout on progress then keep waiting
    const notify = (message) => {
      if (token === undefined) return;
      safe(extra.sendNotification({ method: "notifications/progress", params: { progressToken: token, progress: ++n, message } }));
    };
    const beat = token !== undefined && cfg.heartbeatMs > 0
      ? setInterval(() => notify(`${req.params.name} is still running`), cfg.heartbeatMs) : null;
    const call = { signal: extra.signal, onprogress: token === undefined ? undefined : (p) => notify(p?.message) };
    const boundCall = (params) => callTool(params, call);
    try {
      if (isExtra(req.params.name)) {
        return await handleExtra(req.params.name, req.params.arguments, { callTool: boundCall, listTools: listAllTools, signal: extra.signal, namer });
      }
      if (isDiagTool(req.params.name)) {
        return await handleDiag(req.params.name, req.params.arguments, { callTool: boundCall, projectDir: cfg.projectDir, logDelayMs: cfg.logDelayMs, state: diagState });
      }
      if (cfg.projectDir && isFileTool(req.params.name)) {
        return await handleFile(req.params.name, req.params.arguments, { callTool: boundCall, projectDir: cfg.projectDir, logDelayMs: cfg.logDelayMs });
      }
      return await boundCall({ ...req.params, name: namer.resolve(req.params.name) });
    } finally {
      if (beat) clearInterval(beat);
    }
  });

  // resources (craftland tool descriptions point at instructions:// and schema:// resources)
  if (proxyCaps.resources) {
    server.setRequestHandler(ListResourcesRequestSchema, async (req) => (upstream && caps.resources ? viaUpstream((u) => u.listResources(req.params, opts), { what: "resources/list" }) : { resources: [] }));
    server.setRequestHandler(ListResourceTemplatesRequestSchema, async (req) => (upstream && caps.resources ? viaUpstream((u) => u.listResourceTemplates(req.params, opts), { what: "resources/templates/list" }) : { resourceTemplates: [] }));
    server.setRequestHandler(ReadResourceRequestSchema, (req) => viaUpstream((u) => u.readResource(req.params, opts), { what: "resources/read" }));
  }
  if (proxyCaps.prompts) {
    server.setRequestHandler(ListPromptsRequestSchema, async (req) => (upstream && caps.prompts ? viaUpstream((u) => u.listPrompts(req.params, opts), { what: "prompts/list" }) : { prompts: [] }));
    server.setRequestHandler(GetPromptRequestSchema, (req) => viaUpstream((u) => u.getPrompt(req.params, opts), { what: "prompts/get" }));
  }

  // Startup log only: counts every page, leaves out denied tools, and never fails the proxy.
  const logToolCount = () => listAllTools().then(
    (tools) => log(`proxying ${tools.length} tools${deny.size ? `, ${deny.size} denied` : ""}`),
    (err) => log(`could not list tools yet (${err.message})`),
  );

  await server.connect(new StdioServerTransport());
  if (upstream) {
    showCredit(log); // hidden when CRAFTLAND_CREDIT=off
    log(`connected to upstream ${info?.name ?? "?"} ${info?.version ?? ""}`);
    logToolCount();
  } else {
    showCredit(log);
    // Background: keep trying until Craftland answers, then tell the client its lists changed.
    (async () => {
      let attempt = firstAttempt;
      let delay = 1000;
      while (!stopped) {
        try {
          adopt(await attempt);
          const i = upstream.getServerVersion();
          log(`connected to upstream ${i?.name ?? "?"} ${i?.version ?? ""} (late start: its server instructions are only passed on after a restart)`);
          logToolCount();
          cache.clear();
          safe(server.sendToolListChanged());
          if (caps.resources) safe(server.sendResourceListChanged());
          if (caps.prompts) safe(server.sendPromptListChanged());
          return;
        } catch (err) {
          log(`Craftland not reachable (${err.message}), retrying in ${Math.round(delay / 1000)}s`);
          await sleep(delay);
          delay = Math.min(delay * 2, 30000);
          attempt = connectUpstream(cfg);
        }
      }
    })();
  }
  if (cfg.projectDir) {
    log(`file tools on, project dir: ${cfg.projectDir}`);
    if (!fs.existsSync(path.join(cfg.projectDir, "Assets"))) log("warning: no Assets folder in CRAFTLAND_PROJECT_DIR; file tools will fail");
  }

  const shutdown = async () => { stopped = true; await upstream?.close().catch(() => {}); process.exit(0); };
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
    : main().then(() => { startUpdateCheck(log).catch(() => {}); }); // in the background, never blocks or fails the proxy
  run.catch((err) => { log("fatal:", err.message); process.exit(1); });
}
