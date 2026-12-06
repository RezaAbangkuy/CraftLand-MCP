// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Config and access-token helpers for craftland-mcp-remote (src/remote.js).
import crypto from "node:crypto";

export const MIN_TOKEN_LENGTH = 24;
const DEFAULT_PORT = 8787;

// Number from an env/CLI string; undefined or "" means "not set".
function num(value, name, { min = 0, max = Infinity } = {}) {
  if (value === undefined || value === "") return undefined;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${name} must be an integer between ${min} and ${max}, got "${value}"`);
  return n;
}

// Config from env vars, with --port / --host / --path as CLI overrides.
// The token is deliberately not a CLI option: command lines are visible to other users in `ps`.
export function readRemoteConfig(argv = process.argv.slice(2), env = process.env) {
  const cli = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) cli[argv[i].slice(2)] = argv[++i];
  }
  let path = cli.path ?? env.CRAFTLAND_REMOTE_PATH ?? "/mcp";
  if (!path.startsWith("/")) path = "/" + path;

  let token = env.CRAFTLAND_REMOTE_TOKEN?.trim();
  let generated = false;
  if (token) {
    if (token.length < MIN_TOKEN_LENGTH) {
      throw new Error(`CRAFTLAND_REMOTE_TOKEN must be at least ${MIN_TOKEN_LENGTH} characters (try: node -e "console.log(require('crypto').randomBytes(24).toString('hex'))")`);
    }
  } else {
    token = crypto.randomBytes(24).toString("hex");
    generated = true;
  }

  return {
    host: cli.host ?? env.CRAFTLAND_REMOTE_HOST ?? "127.0.0.1",
    port: num(cli.port ?? env.CRAFTLAND_REMOTE_PORT, "CRAFTLAND_REMOTE_PORT", { max: 65535 }) ?? DEFAULT_PORT,
    path,
    token,
    generated,
    maxSessions: num(env.CRAFTLAND_REMOTE_MAX_SESSIONS, "CRAFTLAND_REMOTE_MAX_SESSIONS", { min: 1 }) ?? 20,
    // sessions of clients that went silent are closed after this long (0 = never)
    sessionTtlMs: num(env.CRAFTLAND_REMOTE_SESSION_TTL_MS, "CRAFTLAND_REMOTE_SESSION_TTL_MS") ?? 30 * 60 * 1000,
    timeoutMs: num(env.CRAFTLAND_TIMEOUT_MS, "CRAFTLAND_TIMEOUT_MS", { min: 1 }) ?? 10 * 60 * 1000,
  };
}

// Returns isAllowed(candidate). Both sides are hashed first, so the comparison takes the same time
// whatever the candidate looks like (and whatever its length is).
export function createAuth(token) {
  const want = crypto.createHash("sha256").update(String(token)).digest();
  return (candidate) => {
    if (typeof candidate !== "string" || candidate === "") return false;
    return crypto.timingSafeEqual(crypto.createHash("sha256").update(candidate).digest(), want);
  };
}

// Token from "Authorization: Bearer <token>", else from ?token=<token> (for clients that only take a URL).
export function tokenFromRequest(headers, url) {
  const m = /^Bearer\s+(\S+)\s*$/i.exec(String(headers?.authorization ?? ""));
  if (m) return m[1];
  return url?.searchParams?.get("token") ?? null;
}

// True for addresses that only this machine can reach.
export function isLoopbackHost(host) {
  const h = String(host).trim().toLowerCase().replace(/^\[|\]$/g, "");
  return h === "localhost" || h === "::1" || h === "::ffff:127.0.0.1" || /^127(\.\d{1,3}){3}$/.test(h);
}
