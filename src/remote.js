#!/usr/bin/env node
// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// craftland-mcp-remote: optional second program. It starts the normal CraftLand MCP proxy (src/index.js)
// as a child process and serves it over Streamable HTTP, so a client that cannot run a local program
// (a phone, a remote machine) can connect with a URL and a token. Off by default: nothing here runs
// unless you start this program, and the normal proxy still opens no port.
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  PromptListChangedNotificationSchema,
  ResourceListChangedNotificationSchema,
  ResultSchema,
  ToolListChangedNotificationSchema,
  isInitializeRequest,
} from "@modelcontextprotocol/sdk/types.js";
import { createAuth, isLoopbackHost, readRemoteConfig, tokenFromRequest } from "./remote-auth.js";
import { showCredit } from "./brand.js";

const log = (...a) => console.error("[craftland-mcp-remote]", ...a);
const INDEX = fileURLToPath(new URL("./index.js", import.meta.url));
const MAX_BODY = 4 * 1024 * 1024;

const rpcError = (code, message) => ({ jsonrpc: "2.0", error: { code, message }, id: null });

function send(res, status, body) {
  if (res.headersSent) return;
  const text = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(text),
    "cache-control": "no-store",
  });
  res.end(text);
}

// Resolves with the body text, or null when it is larger than MAX_BODY (the rest is discarded).
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooBig = false;
    req.on("data", (c) => {
      if (tooBig) return;
      size += c.length;
      if (size > MAX_BODY) { tooBig = true; chunks.length = 0; return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(tooBig ? null : Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

export async function startRemote(cfg, { log: say = log, exitOnUpstreamClose = false } = {}) {
  const isAllowed = createAuth(cfg.token);
  let closing = false;

  // The normal proxy, started with the same environment (CRAFTLAND_MCP_URL, CRAFTLAND_DENY, ...).
  const upstream = new Client({ name: "craftland-mcp-remote", version: "0.1.0" }, { capabilities: {} });
  const childEnv = { ...process.env };
  delete childEnv.CRAFTLAND_REMOTE_TOKEN; // the child does not need the access token
  await upstream.connect(new StdioClientTransport({
    command: process.execPath,
    args: [cfg.entry ?? INDEX],
    env: childEnv,
    stderr: "inherit",
  }));
  const info = upstream.getServerVersion();
  const caps = { tools: { listChanged: true }, ...(upstream.getServerCapabilities() ?? {}) };
  const instructions = upstream.getInstructions();
  upstream.onclose = () => {
    if (closing) return;
    say("the CraftLand MCP proxy process exited");
    if (exitOnUpstreamClose) process.exit(1);
  };

  // Every request that is not handled by the SDK itself (tools/*, resources/*, prompts/*, ...) goes to the proxy
  // as it is, with cancellation and progress. Nothing is hard-coded, so new Craftland tools just work.
  const forward = (request, extra) => {
    const params = request.params ? { ...request.params } : undefined;
    const progressToken = params?._meta?.progressToken;
    const options = { signal: extra.signal, timeout: cfg.timeoutMs, resetTimeoutOnProgress: true };
    if (progressToken !== undefined) {
      options.onprogress = (p) => {
        Promise.resolve(extra.sendNotification({ method: "notifications/progress", params: { ...p, progressToken } })).catch(() => {});
      };
    }
    return upstream.request({ method: request.method, params }, ResultSchema, options);
  };

  const sessions = new Map(); // session id -> { server, transport, lastSeen }

  const fan = (fn) => async () => {
    for (const s of [...sessions.values()]) { try { await fn(s.server); } catch { /* that client is gone */ } }
  };
  upstream.setNotificationHandler(ToolListChangedNotificationSchema, fan((s) => s.sendToolListChanged()));
  if (caps.resources) upstream.setNotificationHandler(ResourceListChangedNotificationSchema, fan((s) => s.sendResourceListChanged()));
  if (caps.prompts) upstream.setNotificationHandler(PromptListChangedNotificationSchema, fan((s) => s.sendPromptListChanged()));

  async function openSession() {
    const server = new Server(
      { name: info?.name ?? "craftland_studio", version: info?.version ?? "0.1.0" },
      { capabilities: caps, instructions },
    );
    server.fallbackRequestHandler = forward;
    const entry = { server, transport: null, lastSeen: Date.now() };
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => crypto.randomUUID(),
      onsessioninitialized: (id) => { sessions.set(id, entry); },
    });
    entry.transport = transport;
    transport.onclose = () => { if (transport.sessionId) sessions.delete(transport.sessionId); };
    await server.connect(transport);
    return entry;
  }

  // Sessions of clients that vanished without saying goodbye (a phone that lost signal) are closed after a while.
  const reaper = cfg.sessionTtlMs > 0
    ? setInterval(() => {
      const cutoff = Date.now() - cfg.sessionTtlMs;
      for (const [id, s] of sessions) {
        if (s.lastSeen < cutoff) { sessions.delete(id); s.server.close().catch(() => {}); }
      }
    }, Math.min(60_000, cfg.sessionTtlMs))
    : null;
  reaper?.unref();

  async function handle(req, res) {
    let url;
    try { url = new URL(req.url ?? "/", "http://localhost"); } catch { return send(res, 400, rpcError(-32600, "Bad request")); }

    if (url.pathname === "/healthz") return send(res, 200, { ok: true }); // for checking the tunnel from a phone browser
    if (url.pathname !== cfg.path) return send(res, 404, { error: "not found" });

    if (!isAllowed(tokenFromRequest(req.headers, url))) {
      res.setHeader("WWW-Authenticate", 'Bearer realm="craftland-mcp"');
      return send(res, 401, rpcError(-32001, "Unauthorized: send the access token as 'Authorization: Bearer <token>' or as ?token=<token>"));
    }

    const sid = req.headers["mcp-session-id"];
    if (req.method === "POST") {
      const raw = await readBody(req);
      if (raw === null) return send(res, 413, rpcError(-32600, "Request body too large"));
      let body;
      try { body = JSON.parse(raw); } catch { return send(res, 400, rpcError(-32700, "Parse error")); }

      let entry = typeof sid === "string" ? sessions.get(sid) : undefined;
      if (!entry) {
        if (sid) return send(res, 404, rpcError(-32001, "Session not found: initialize again"));
        if (!isInitializeRequest(body)) return send(res, 400, rpcError(-32000, "Bad Request: no valid session, send an initialize request first"));
        if (sessions.size >= cfg.maxSessions) return send(res, 503, rpcError(-32000, "Too many open sessions"));
        entry = await openSession();
      }
      entry.lastSeen = Date.now();
      return entry.transport.handleRequest(req, res, body);
    }

    if (req.method === "GET" || req.method === "DELETE") {
      const entry = typeof sid === "string" ? sessions.get(sid) : undefined;
      if (!entry) return send(res, sid ? 404 : 400, rpcError(-32000, sid ? "Session not found: initialize again" : "Bad Request: missing session id"));
      entry.lastSeen = Date.now();
      return entry.transport.handleRequest(req, res);
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return send(res, 405, rpcError(-32600, "Method not allowed"));
  }

  const httpServer = http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      say(`request failed: ${err.message}`);
      send(res, 500, rpcError(-32603, "Internal error"));
      if (!res.writableEnded) res.end();
    });
  });

  try {
    await new Promise((resolve, reject) => { httpServer.once("error", reject); httpServer.listen(cfg.port, cfg.host, resolve); });
  } catch (err) {
    closing = true;
    await upstream.close().catch(() => {});
    throw new Error(`Cannot listen on ${cfg.host}:${cfg.port}: ${err.message}`);
  }
  const port = httpServer.address().port;

  showCredit(say); // hidden when CRAFTLAND_CREDIT=off
  say(`listening on http://${cfg.host}:${port}${cfg.path}`);
  if (cfg.generated) {
    say(`access token (new on every start; set CRAFTLAND_REMOTE_TOKEN to keep one): ${cfg.token}`);
  } else {
    say("access token: taken from CRAFTLAND_REMOTE_TOKEN");
  }
  say("clients send it as 'Authorization: Bearer <token>', or as ?token=<token> on the URL");
  if (!isLoopbackHost(cfg.host)) {
    say(`warning: listening on ${cfg.host}, so other devices can reach it. This is plain HTTP: use it only on a network you trust, or put HTTPS in front (see docs/remote.md)`);
  }
  if (!process.env.CRAFTLAND_DENY) {
    say("tip: CRAFTLAND_DENY is not set, so anyone with the token can call destructive tools such as asset-delete (see docs/remote.md)");
  }

  return {
    port,
    token: cfg.token,
    path: cfg.path,
    get sessionCount() { return sessions.size; },
    async close() {
      closing = true;
      if (reaper) clearInterval(reaper);
      for (const s of [...sessions.values()]) await s.server.close().catch(() => {});
      sessions.clear();
      httpServer.closeAllConnections?.();
      await new Promise((resolve) => httpServer.close(() => resolve()));
      await upstream.close().catch(() => {});
    },
  };
}

// True when this file is the program being run, not when it is imported (as the tests do).
function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  (async () => {
    const remote = await startRemote(readRemoteConfig(), { exitOnUpstreamClose: true });
    const stop = async () => { await remote.close(); process.exit(0); };
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
  })().catch((err) => { log("fatal:", err.message); process.exit(1); });
}
