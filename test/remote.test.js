// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Remote mode end to end: craftland-mcp-remote starts the normal proxy (against the fake Craftland server)
// and a real MCP client connects to it over HTTP with a token.
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { startRemote } from "../src/remote.js";
import { readRemoteConfig } from "../src/remote-auth.js";

// the child proxy inherits this environment
process.env.CRAFTLAND_MCP_COMMAND = "node";
process.env.CRAFTLAND_MCP_ARGS = JSON.stringify(["test/fake-upstream.js"]);
process.env.CRAFTLAND_CREDIT = "off";
process.env.CRAFTLAND_DENY = "asset-delete";

const TOKEN = "k".repeat(32);
const remote = await startRemote(
  readRemoteConfig([], { CRAFTLAND_REMOTE_PORT: "0", CRAFTLAND_REMOTE_TOKEN: TOKEN, CRAFTLAND_REMOTE_MAX_SESSIONS: "2" }),
  { log: () => {} },
);
const url = `http://127.0.0.1:${remote.port}${remote.path}`;

async function connect(u, headers) {
  const c = new Client({ name: "test", version: "0" }, { capabilities: {} });
  const transport = new StreamableHTTPClientTransport(new URL(u), headers ? { requestInit: { headers } } : undefined);
  await c.connect(transport);
  c.http = transport;
  return c;
}
const txt = async (c, name, args = {}) => (await c.callTool({ name, arguments: args })).content[0].text;

// 0. health check needs no token
assert.equal((await fetch(`http://127.0.0.1:${remote.port}/healthz`)).status, 200);

// 1. no token, or a wrong one: refused
await assert.rejects(connect(url));
await assert.rejects(connect(url, { Authorization: "Bearer wrong" }));
await assert.rejects(connect(url + "?token=wrong"));

// 2. with the token in the header: tools, instructions and server info come through
const a = await connect(url, { Authorization: `Bearer ${TOKEN}` });
assert.deepEqual((await a.listTools()).tools.map((t) => t.name).sort(),
  ["CraftLand_batch", "CraftLand_diagnose", "CraftLand_find_tools", "asset-refresh", "scene-map-list"]);
assert.equal(a.getServerVersion().name, "fake-craftland");
assert.equal(a.getInstructions(), "fake instructions");

// 3. calls are forwarded, the deny list still applies, resources work
assert.equal(await txt(a, "asset-refresh", { targets: ["Assets/a.png"] }), 'asset-refresh:{"targets":["Assets/a.png"]}');
await assert.rejects(a.callTool({ name: "asset-delete", arguments: { assetId: "x" } }), /blocked/);
assert.equal((await a.listResources()).resources[0].uri, "instructions://entities-assets");
assert.equal((await a.readResource({ uri: "instructions://entities-assets" })).contents[0].text, "entity docs");

// 4. the proxy's own tools work too
const b = await a.callTool({ name: "CraftLand_batch", arguments: { calls: [{ name: "asset-refresh", arguments: { targets: ["a"] } }, { name: "scene-map-list" }] } });
assert.ok(!b.isError);
assert.ok(b.content.some((x) => x.text?.startsWith("asset-refresh")));

// 5. token in the URL (for clients that only take a URL), two sessions at once
const q = await connect(`${url}?token=${TOKEN}`);
assert.equal((await q.listTools()).tools.length, 5);
assert.equal(remote.sessionCount, 2);
const [x, y] = await Promise.all([txt(a, "asset-refresh", { targets: ["1"] }), txt(q, "asset-refresh", { targets: ["2"] })]);
assert.match(x, /"1"/);
assert.match(y, /"2"/);

// 6. the session limit holds
await assert.rejects(connect(url, { Authorization: `Bearer ${TOKEN}` }));

// 7. a client that says goodbye (DELETE) frees its session
await a.http.terminateSession();
await a.close();
await q.http.terminateSession();
await q.close();
for (let i = 0; i < 20 && remote.sessionCount > 0; i++) await new Promise((r) => setTimeout(r, 50));
assert.equal(remote.sessionCount, 0);

await remote.close();

// 8. a client that just vanishes (phone lost signal) is cleaned up after the session TTL
const quick = await startRemote(
  readRemoteConfig([], { CRAFTLAND_REMOTE_PORT: "0", CRAFTLAND_REMOTE_TOKEN: TOKEN, CRAFTLAND_REMOTE_SESSION_TTL_MS: "300" }),
  { log: () => {} },
);
const ghost = await connect(`http://127.0.0.1:${quick.port}${quick.path}`, { Authorization: `Bearer ${TOKEN}` });
assert.equal(quick.sessionCount, 1);
await ghost.close(); // no DELETE sent
for (let i = 0; i < 40 && quick.sessionCount > 0; i++) await new Promise((r) => setTimeout(r, 50));
assert.equal(quick.sessionCount, 0);
await quick.close();

console.log("remote tests passed");
process.exit(0);
