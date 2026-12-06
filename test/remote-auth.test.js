// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Unit tests for the remote-mode config and token helpers.
import assert from "node:assert/strict";
import { MIN_TOKEN_LENGTH, createAuth, isLoopbackHost, readRemoteConfig, tokenFromRequest } from "../src/remote-auth.js";

// defaults: loopback only, port 8787, /mcp, a fresh random token
let c = readRemoteConfig([], {});
assert.equal(c.host, "127.0.0.1");
assert.equal(c.port, 8787);
assert.equal(c.path, "/mcp");
assert.equal(c.generated, true);
assert.ok(c.token.length >= MIN_TOKEN_LENGTH);
assert.notEqual(readRemoteConfig([], {}).token, c.token);
assert.equal(c.maxSessions, 20);

// env, CLI override, port 0 stays 0, path gets its slash
c = readRemoteConfig(["--port", "9000", "--host", "0.0.0.0"], { CRAFTLAND_REMOTE_PORT: "1", CRAFTLAND_REMOTE_TOKEN: "x".repeat(30), CRAFTLAND_REMOTE_PATH: "mcp2" });
assert.equal(c.port, 9000);
assert.equal(c.host, "0.0.0.0");
assert.equal(c.path, "/mcp2");
assert.equal(c.generated, false);
assert.equal(c.token, "x".repeat(30));
assert.equal(readRemoteConfig([], { CRAFTLAND_REMOTE_PORT: "0" }).port, 0);

// bad values fail loudly
assert.throws(() => readRemoteConfig([], { CRAFTLAND_REMOTE_TOKEN: "short" }), /at least/);
assert.throws(() => readRemoteConfig([], { CRAFTLAND_REMOTE_PORT: "99999" }), /CRAFTLAND_REMOTE_PORT/);
assert.throws(() => readRemoteConfig([], { CRAFTLAND_REMOTE_PORT: "abc" }), /CRAFTLAND_REMOTE_PORT/);
assert.throws(() => readRemoteConfig([], { CRAFTLAND_REMOTE_MAX_SESSIONS: "0" }), /MAX_SESSIONS/);

// token check
const ok = createAuth("a".repeat(32));
assert.equal(ok("a".repeat(32)), true);
for (const bad of ["a".repeat(31), "a".repeat(33), "b".repeat(32), "", null, undefined, 5]) assert.equal(ok(bad), false, String(bad));

// token extraction
const u = (s) => new URL(s, "http://x");
assert.equal(tokenFromRequest({ authorization: "Bearer abc" }, u("/mcp")), "abc");
assert.equal(tokenFromRequest({ authorization: "bearer abc" }, u("/mcp")), "abc");
assert.equal(tokenFromRequest({ authorization: "Basic abc" }, u("/mcp")), null);
assert.equal(tokenFromRequest({}, u("/mcp?token=q")), "q");
assert.equal(tokenFromRequest({ authorization: "Bearer h" }, u("/mcp?token=q")), "h");
assert.equal(tokenFromRequest({}, u("/mcp")), null);

// loopback detection
for (const h of ["127.0.0.1", "127.1.2.3", "localhost", "::1", "[::1]"]) assert.equal(isLoopbackHost(h), true, h);
for (const h of ["0.0.0.0", "192.168.1.5", "::", "example.com"]) assert.equal(isLoopbackHost(h), false, h);

console.log("remote-auth tests passed");
