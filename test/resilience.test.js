// Timeouts, cancel, late start and reconnect, against the fake upstream (see test/fake-upstream.js).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "craftland-resilience-"));
let marker = 0;

async function startProxy(extraEnv = {}) {
  const client = new Client({ name: "test", version: "0" }, { capabilities: {} });
  await client.connect(new StdioClientTransport({
    command: "node",
    args: ["src/index.js"],
    env: {
      ...process.env,
      CRAFTLAND_MCP_COMMAND: "node",
      CRAFTLAND_MCP_ARGS: JSON.stringify(["test/fake-upstream.js"]),
      FAKE_DIE_MARKER: path.join(tmp, `die-${++marker}`),
      ...extraEnv,
    },
    stderr: "pipe",
  }));
  return client;
}
const txt = (r) => r.content[0].text;
const call = (c, name, args = {}, opts) => c.callTool({ name, arguments: args }, undefined, opts);
const fakeCalls = async (c) => JSON.parse(txt(await call(c, "fake-calls")));

// 1. a call the client cancels is cancelled upstream too
let c = await startProxy();
const ac = new AbortController();
const slow = call(c, "slow", { ms: 5000 }, { signal: ac.signal });
await sleep(300);
ac.abort();
await assert.rejects(slow);
await sleep(300);
assert.ok((await fakeCalls(c)).some((x) => x.name === "slow-aborted"), "the cancel reached the upstream server");

// 2. a cancelled CraftLand_batch does not start the calls that are left
const ac2 = new AbortController();
const batch = call(c, "CraftLand_batch", { calls: [{ name: "slow", arguments: { ms: 5000 } }, { name: "asset-refresh", arguments: { targets: ["Assets/never.png"] } }], stopOnError: false }, { signal: ac2.signal });
await sleep(300);
ac2.abort();
await assert.rejects(batch);
await sleep(400);
assert.ok(!(await fakeCalls(c)).some((x) => x.name === "asset-refresh"), "second call of a cancelled batch must not run");
await c.close();

// 3. progress: the client hears from the proxy while a long call runs
c = await startProxy({ CRAFTLAND_HEARTBEAT_MS: "100" });
let pings = 0;
const r3 = await call(c, "slow", { ms: 700 }, { onprogress: () => { pings++; } });
assert.equal(txt(r3), "slow done");
assert.ok(pings >= 3, `expected progress pings, got ${pings}`);
await c.close();

// 4. Craftland dies between two calls: the next call reconnects by itself
c = await startProxy();
const pid1 = txt(await call(c, "pid"));
await call(c, "die-later");
await sleep(500);
const pid2 = txt(await call(c, "pid")); // a read: reconnect, then answer
assert.notEqual(pid1, pid2, "a new upstream process serves the call");
await call(c, "die-later");
await sleep(500);
assert.match(txt(await call(c, "asset-refresh", { targets: ["Assets/a.png"] })), /asset-refresh/); // a write is fine too: it was not sent yet
await c.close();

// 5. Craftland dies in the middle of a call
c = await startProxy();
assert.equal(txt(await call(c, "die-get")), "survived:die-get"); // a read is repeated once after reconnecting
await assert.rejects(call(c, "die-update"), /did not repeat the call/); // a write is NOT repeated: it may have been applied
assert.ok(txt(await call(c, "pid")), "the proxy is still serving afterwards");
await c.close();

// 6. Craftland starts slowly: the proxy answers the client first, then catches up
const t0 = Date.now();
c = await startProxy({ CRAFTLAND_CONNECT_WAIT_MS: "300", FAKE_START_DELAY_MS: "2500" });
assert.ok(Date.now() - t0 < 2200, `start must not wait for Craftland (took ${Date.now() - t0} ms)`);
const early = (await c.listTools()).tools.map((t) => t.name);
assert.ok(early.includes("CraftLand_batch") && !early.includes("asset-refresh"), "only the proxy tools before Craftland is up");
await assert.rejects(call(c, "asset-refresh", { targets: ["x"] }), /not connected/i);
let late = [];
for (let i = 0; i < 40 && !late.includes("asset-refresh"); i++) { await sleep(250); late = (await c.listTools()).tools.map((t) => t.name); }
assert.ok(late.includes("asset-refresh"), "Craftland tools appear once it is up");
assert.match(txt(await call(c, "asset-refresh", { targets: ["Assets/a.png"] })), /asset-refresh/);
await c.close();

// 7. a wrong setup still fails right away (no endless retry)
await assert.rejects(startProxy({ CRAFTLAND_MCP_COMMAND: "", CRAFTLAND_MCP_ARGS: "", CRAFTLAND_MCP_URL: "" }));

fs.rmSync(tmp, { recursive: true, force: true });
console.log("resilience tests passed");
