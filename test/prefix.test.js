// Tests for CRAFTLAND_PREFIX (CraftLand_ prefix on mirrored tool names) and for the write detection
// that decides what clears the read cache.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { createNamer, prefixEnabled } from "../src/prefix.js";
import { isWrite } from "../src/extras.js";

async function startProxy(extraEnv = {}) {
  const client = new Client({ name: "test", version: "0" }, { capabilities: {} });
  await client.connect(new StdioClientTransport({
    command: "node",
    args: ["src/index.js"],
    env: { ...process.env, CRAFTLAND_MCP_COMMAND: "node", CRAFTLAND_MCP_ARGS: JSON.stringify(["test/fake-upstream.js"]), ...extraEnv },
    stderr: "pipe",
  }));
  return client;
}
const names = async (c) => (await c.listTools()).tools.map((t) => t.name).sort();
const OWN = ["CraftLand_batch", "CraftLand_diagnose", "CraftLand_find_tools"];

// 1. unit: the namer and the on/off values
assert.equal(prefixEnabled("on"), true);
assert.equal(prefixEnabled(" TRUE "), true);
assert.equal(prefixEnabled("1"), true);
assert.equal(prefixEnabled("off"), false);
assert.equal(prefixEnabled(undefined), false);
const on = createNamer(true, ["CraftLand_batch"]);
assert.equal(on.show("asset-list"), "CraftLand_asset-list");
assert.equal(on.resolve("CraftLand_asset-list"), "asset-list");
assert.equal(on.resolve("asset-list"), "asset-list");           // the bare name still works
assert.equal(on.resolve("CraftLand_batch"), "CraftLand_batch"); // the proxy's own tools are never stripped
const off = createNamer(false, []);
assert.equal(off.show("asset-list"), "asset-list");
assert.equal(off.resolve("CraftLand_asset-list"), "CraftLand_asset-list");

// 2. unit: reads are not writes, writes are
for (const n of ["asset-list", "asset-get", "asset-entity-get", "asset-store-search", "scene-ground-info", "eca-graph-get", "game-console-get-logs", "eca-list-addable-components"]) {
  assert.equal(isWrite(n), false, `${n} is a read`);
}
for (const n of ["asset-set-property", "eca-graph-set-field", "camera-set-state", "timeline-add-track", "game-console-add-log", "asset-save", "asset-refresh", "asset-delete", "game-build", "game-console-clear", "requirement-intake-report"]) {
  assert.equal(isWrite(n), true, `${n} is a write`);
}

// 3. default (off): the bare names are listed and a prefixed call is not routed
let c = await startProxy();
assert.deepEqual(await names(c), [...OWN, "asset-delete", "asset-refresh", "scene-map-list"].sort());
const refused = await c.callTool({ name: "CraftLand_asset-refresh", arguments: { targets: ["x"] } }).then((r) => r, (e) => e);
assert.ok(refused instanceof Error || refused.isError || refused.content[0].text.startsWith("CraftLand_asset-refresh:"), "prefixed name is passed upstream untouched when the prefix is off");
await c.close();

// 4. on: mirrored tools are listed with the prefix, own tools only once
c = await startProxy({ CRAFTLAND_PREFIX: "on" });
assert.deepEqual(await names(c), [...OWN, "CraftLand_asset-delete", "CraftLand_asset-refresh", "CraftLand_scene-map-list"].sort());
const txt = async (name, args = {}) => (await c.callTool({ name, arguments: args })).content[0].text;

// 5. on: prefixed and bare calls both reach the upstream tool under its real name
assert.equal(await txt("CraftLand_asset-refresh", { targets: ["a"] }), 'asset-refresh:{"targets":["a"]}');
assert.equal(await txt("asset-refresh", { targets: ["b"] }), 'asset-refresh:{"targets":["b"]}');

// 6. on: CraftLand_batch accepts both forms, still rejects the proxy's own tools
const b = await c.callTool({ name: "CraftLand_batch", arguments: { calls: [{ name: "CraftLand_asset-refresh", arguments: { targets: ["c"] } }, { name: "asset-refresh", arguments: { targets: ["d"] } }] } });
assert.notEqual(b.isError, true);
assert.ok(b.content.some((x) => x.text === 'asset-refresh:{"targets":["c"]}'));
assert.ok(b.content.some((x) => x.text === 'asset-refresh:{"targets":["d"]}'));
assert.ok(b.content.some((x) => x.text === "[1/2] CraftLand_asset-refresh ok"), "the report keeps the name the caller used");
const nested = await c.callTool({ name: "CraftLand_batch", arguments: { calls: [{ name: "CraftLand_batch", arguments: { calls: [] } }] } });
assert.equal(nested.isError, true);
assert.ok(nested.content.some((x) => /nested CraftLand_ tools/.test(x.text)));

// 7. on: CraftLand_find_tools shows the prefixed name, category still means the bare name
const found = await txt("CraftLand_find_tools", { category: "asset" });
assert.match(found, /CraftLand_asset-delete/);
assert.match(found, /CraftLand_asset-refresh/);
assert.doesNotMatch(found, /scene-map-list/);
assert.match(await txt("CraftLand_find_tools", { query: "craftland_scene" }), /CraftLand_scene-map-list/);
await c.close();

// 8. on: CRAFTLAND_DENY works with either form, also inside CraftLand_batch
for (const deny of ["CraftLand_asset-delete", "asset-delete"]) {
  c = await startProxy({ CRAFTLAND_PREFIX: "on", CRAFTLAND_DENY: deny });
  assert.deepEqual(await names(c), [...OWN, "CraftLand_asset-refresh", "CraftLand_scene-map-list"].sort());
  await assert.rejects(c.callTool({ name: "CraftLand_asset-delete", arguments: { assetId: "x" } }), /blocked/);
  await assert.rejects(c.callTool({ name: "asset-delete", arguments: { assetId: "x" } }), /blocked/);
  const blocked = await c.callTool({ name: "CraftLand_batch", arguments: { calls: [{ name: "CraftLand_asset-delete", arguments: { assetId: "x" } }] } });
  assert.equal(blocked.isError, true);
  assert.ok(blocked.content.some((x) => /blocked/.test(x.text)));
  await c.close();
}

// 9. the read cache survives reads: asset-list / asset-get are not writes
c = await startProxy();
const cached = async (name, args = {}) => (await c.callTool({ name, arguments: args })).content[0].text;
assert.equal(await cached("scene-map-list"), "maps#1");
await cached("asset-list", { assetType: "mesh" });
await cached("asset-get", { assetId: "x" });
assert.equal(await cached("scene-map-list"), "maps#1", "reads must not clear the cache");
await cached("asset-set-property", { assetId: "x" });
assert.equal(await cached("scene-map-list"), "maps#2", "a write clears the cache");
await c.close();

// 10. doctor: a prefixed deny entry is not reported as unknown
const doctor = (extra) => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("CRAFTLAND_")));
  return spawnSync(process.execPath, [fileURLToPath(new URL("../src/index.js", import.meta.url)), "doctor"], {
    env: { CRAFTLAND_UPDATE_CHECK: "off", ...env, CRAFTLAND_MCP_COMMAND: process.execPath, CRAFTLAND_MCP_ARGS: JSON.stringify([fileURLToPath(new URL("./fake-upstream.js", import.meta.url))]), ...extra },
    encoding: "utf8", timeout: 30000,
  });
};
const d1 = doctor({ CRAFTLAND_PREFIX: "on", CRAFTLAND_DENY: "CraftLand_asset-delete" });
assert.equal(d1.status, 0, d1.stdout + d1.stderr);
assert.doesNotMatch(d1.stdout, /unknown tools/);
assert.match(d1.stdout, /CRAFTLAND_PREFIX is on/);
const d2 = doctor({ CRAFTLAND_DENY: "CraftLand_asset-delete" }); // prefix off: this name does not exist upstream
assert.match(d2.stdout, /unknown tools: CraftLand_asset-delete/);

console.log("prefix tests passed");
