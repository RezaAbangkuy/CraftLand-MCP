import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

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

// 1. every upstream tool is mirrored, with schema intact
let c = await startProxy();
const { tools } = await c.listTools();
assert.deepEqual(tools.map((t) => t.name).sort(), ["CraftLand_batch", "CraftLand_diagnose", "CraftLand_find_tools", "asset-delete", "asset-refresh", "scene-map-list"]);
assert.deepEqual(tools.find((t) => t.name === "asset-refresh").inputSchema.required, ["targets"]);
assert.equal(c.getServerVersion().name, "fake-craftland");
assert.equal(c.getInstructions(), "fake instructions");

// 2. calls are forwarded with arguments
const r = await c.callTool({ name: "asset-refresh", arguments: { targets: ["Assets/a.png"] } });
assert.equal(r.content[0].text, 'asset-refresh:{"targets":["Assets/a.png"]}');

// 3. resources are forwarded
assert.equal((await c.listResources()).resources[0].uri, "instructions://entities-assets");
assert.equal((await c.readResource({ uri: "instructions://entities-assets" })).contents[0].text, "entity docs");
await c.close();

// 4. CRAFTLAND_DENY hides and blocks a tool
c = await startProxy({ CRAFTLAND_DENY: "asset-delete" });
assert.deepEqual((await c.listTools()).tools.map((t) => t.name).sort(), ["CraftLand_batch", "CraftLand_diagnose", "CraftLand_find_tools", "asset-refresh", "scene-map-list"]);
await assert.rejects(c.callTool({ name: "asset-delete", arguments: { assetId: "x" } }), /blocked/);
await c.close();

// 5. read cache: static lookups reused, any write clears it
c = await startProxy();
const txt = async (name, args = {}) => (await c.callTool({ name, arguments: args })).content[0].text;
assert.equal(await txt("scene-map-list"), "maps#1");
assert.equal(await txt("scene-map-list"), "maps#1"); // cached
await txt("asset-refresh", { targets: ["x"] });        // write -> cache cleared
assert.equal(await txt("scene-map-list"), "maps#2");
await c.close();
c = await startProxy({ CRAFTLAND_CACHE_TTL_MS: "0" }); // cache off
assert.equal(await txt("scene-map-list"), "maps#1");
assert.equal(await txt("scene-map-list"), "maps#2");

// 6. CraftLand_batch: ordered, stops on error by default, continues with stopOnError=false
let b = await c.callTool({ name: "CraftLand_batch", arguments: { calls: [{ name: "asset-refresh", arguments: { targets: ["a"] } }, { name: "boom" }, { name: "asset-delete", arguments: { assetId: "z" } }] } });
assert.equal(b.isError, true);
assert.ok(b.content.some((x) => x.text === "boom failed"));
assert.ok(b.content.some((x) => /1 call\(s\) skipped/.test(x.text)));
assert.ok(!b.content.some((x) => x.text?.startsWith("asset-delete")));
b = await c.callTool({ name: "CraftLand_batch", arguments: { stopOnError: false, calls: [{ name: "boom" }, { name: "asset-delete", arguments: { assetId: "z" } }] } });
assert.ok(b.content.some((x) => x.text === 'asset-delete:{"assetId":"z"}'));
b = await c.callTool({ name: "CraftLand_batch", arguments: { parallel: true, calls: [{ name: "asset-refresh" }, { name: "CraftLand_batch" }] } });
assert.ok(b.content.some((x) => /nested CraftLand_/.test(x.text)));

// 7. CraftLand_find_tools: categories overview, keyword search, category filter
assert.match(await txt("CraftLand_find_tools"), /3 tools[\s\S]*asset \(2\)[\s\S]*scene \(1\)/);
const f = await txt("CraftLand_find_tools", { query: "delete" });
assert.match(f, /^1 match/);
assert.match(f, /asset-delete - Delete an asset \| required: assetId/);
assert.match(await txt("CraftLand_find_tools", { category: "scene" }), /scene-map-list/);
await c.close();

// 8. file tools: only exposed with CRAFTLAND_PROJECT_DIR; edit on disk, backup, refresh, verify, restore, sync
const proj = fs.mkdtempSync(path.join(os.tmpdir(), "cl-proj-"));
const asset = (p) => path.join(proj, p);
fs.mkdirSync(asset("Assets/ECA"), { recursive: true });
fs.writeFileSync(asset("Assets/ECA/a.fcg"), "hello\r\nworld\r\n");
fs.writeFileSync(asset("secret.txt"), "outside");
c = await startProxy({ CRAFTLAND_PROJECT_DIR: proj, FAKE_PROJECT_DIR: proj, CRAFTLAND_LOG_DELAY_MS: "0" });
const names = (await c.listTools()).tools.map((t) => t.name);
for (const n of ["CraftLand_write_asset", "CraftLand_restore_asset", "CraftLand_sync_assets"]) assert.ok(names.includes(n), n);
const res = async (name, args) => c.callTool({ name, arguments: args });
const callsLog = async () => JSON.parse((await res("fake-calls", {})).content[0].text).map((x) => x.name);

// edit keeps CRLF, backs up, saves before and refreshes after
let w = await res("CraftLand_write_asset", { path: "Assets/ECA/a.fcg", edits: [{ old_str: "hello\nworld", new_str: "hi\nworld" }] });
assert.ok(!w.isError, w.content[0].text);
assert.equal(fs.readFileSync(asset("Assets/ECA/a.fcg"), "utf8"), "hi\r\nworld\r\n");
assert.match(w.content[0].text, /editor refreshed[\s\S]*editor content: matches[\s\S]*new editor errors: none/);
const order = await callsLog();
assert.ok(order.indexOf("asset-save") !== -1 && order.indexOf("asset-save") < order.indexOf("asset-refresh"));
const backups = fs.readdirSync(asset(".craftland-mcp/backups"));
assert.equal(fs.readFileSync(asset(`.craftland-mcp/backups/${backups[0]}/Assets/ECA/a.fcg`), "utf8"), "hello\r\nworld\r\n");

// bad edits and unsafe paths write nothing
w = await res("CraftLand_write_asset", { path: "Assets/ECA/a.fcg", edits: [{ old_str: "nope", new_str: "x" }] });
assert.equal(w.isError, true);
assert.match(w.content[0].text, /found 0 times/);
for (const bad of ["Assets/../secret.txt", "../secret.txt", "secret.txt", path.join(proj, "secret.txt")]) {
  assert.equal((await res("CraftLand_write_asset", { path: bad, content: "pwn" })).isError, true, bad);
}
assert.equal(fs.readFileSync(asset("secret.txt"), "utf8"), "outside");
assert.equal((await res("CraftLand_write_asset", { path: "Assets/ECA/new.fcg", content: "x" })).isError, true); // needs create
w = await res("CraftLand_write_asset", { path: "Assets/ECA/new.fcg", content: "x", create: true });
assert.match(w.content[0].text, /created/);
assert.equal((await res("CraftLand_write_asset", { path: "Assets/ECA/new.fcg", content: "x" })).content[0].text.includes("no change"), true);

// restore: list, then put the original back
assert.equal((await res("CraftLand_restore_asset", { path: "Assets/ECA/a.fcg", list: true })).content[0].text, backups[0]);
w = await res("CraftLand_restore_asset", { path: "Assets/ECA/a.fcg" });
assert.ok(!w.isError, w.content[0].text);
assert.equal(fs.readFileSync(asset("Assets/ECA/a.fcg"), "utf8"), "hello\r\nworld\r\n");

// sync: only files newer than `since`, .meta skipped
const old = new Date("2020-01-01");
fs.utimesSync(asset("Assets/ECA/a.fcg"), old, old);
fs.utimesSync(asset("Assets/ECA/new.fcg"), old, old);
fs.writeFileSync(asset("Assets/ECA/b.fcg"), "b");
fs.writeFileSync(asset("Assets/ECA/b.fcg.meta"), "m");
let sy = await res("CraftLand_sync_assets", { since: 5, dryRun: true });
assert.match(sy.content[0].text, /1 changed file\(s\):\nAssets\/ECA\/b\.fcg$/);
sy = await res("CraftLand_sync_assets", { since: 5 });
assert.match(sy.content[0].text, /1 file\(s\) refreshed/);
const lastRefresh = JSON.parse((await res("fake-calls", {})).content[0].text).filter((x) => x.name === "asset-refresh").pop();
assert.deepEqual(lastRefresh.args.targets, ["Assets/ECA/b.fcg"]);
await c.close();

// editor errors after a write are reported
c = await startProxy({ CRAFTLAND_PROJECT_DIR: proj, FAKE_PROJECT_DIR: proj, CRAFTLAND_LOG_DELAY_MS: "0", FAKE_ERRORS: "1" });
w = await res("CraftLand_write_asset", { path: "Assets/ECA/b.fcg", content: "broken" });
assert.match(w.content[0].text, /new editor errors \(1\):\n- compile error: unexpected token/);

// CraftLand_diagnose through the proxy: reads the console and shows the issue (works without the file tools too)
const d = await res("CraftLand_diagnose", { since: "all" });
assert.ok(!d.isError, d.content[0].text);
assert.match(d.content[0].text, /1 distinct issue\(s\)[\s\S]*\[error\] editor: compile error: unexpected token/);
await c.close();
fs.rmSync(proj, { recursive: true, force: true });

// 9. entry point starts with an absolute path and through a symlink (how npm installs bins)
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cl link-"));
  const entry = path.resolve("src/index.js");
  const link = path.join(dir, "craftland-mcp");
  const entries = [entry];
  try { fs.symlinkSync(entry, link); entries.push(link); } catch {} // symlinks can need privileges on Windows
  for (const e of entries) {
    const cl = new Client({ name: "test", version: "0" }, { capabilities: {} });
    await cl.connect(new StdioClientTransport({
      command: "node",
      args: [e],
      env: { ...process.env, CRAFTLAND_MCP_COMMAND: "node", CRAFTLAND_MCP_ARGS: JSON.stringify([path.resolve("test/fake-upstream.js")]) },
      stderr: "pipe",
    }));
    assert.ok((await cl.listTools()).tools.length > 0, e);
    await cl.close();
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

console.log("all proxy tests passed");
