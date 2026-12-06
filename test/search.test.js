// CraftLand_search_assets: find files by name or extension, and text inside them, in any subfolder.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const proj = fs.mkdtempSync(path.join(os.tmpdir(), "craftland-search-"));
const put = (rel, body) => { const f = path.join(proj, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); };
put("Assets/UI/Shop/ShopMenu.json", '{"title":"Shop"}');
put("Assets/Old/stuff/deep/Door.fcg", "event open_door\nset hp 5\n");
put("Assets/Scripts/Player.fcg", "set hp 100\n");
put("Assets/Scripts/Player.fcg.meta", "meta");
fs.writeFileSync(path.join(proj, "Assets/Old/blob.bin"), Buffer.from([0, 1, 2, 3]));

const client = new Client({ name: "test", version: "0" }, { capabilities: {} });
await client.connect(new StdioClientTransport({
  command: "node",
  args: ["src/index.js"],
  env: { ...process.env, CRAFTLAND_MCP_COMMAND: "node", CRAFTLAND_MCP_ARGS: JSON.stringify(["test/fake-upstream.js"]), CRAFTLAND_PROJECT_DIR: proj },
  stderr: "pipe",
}));
const search = async (args) => (await client.callTool({ name: "CraftLand_search_assets", arguments: args })).content[0].text;

// by extension: every .fcg, wherever it is (the .meta file is not listed)
const fcg = await search({ ext: "fcg" });
assert.match(fcg, /2 file\(s\)/);
assert.match(fcg, /Assets\/Old\/stuff\/deep\/Door\.fcg/);
assert.match(fcg, /Assets\/Scripts\/Player\.fcg/);
assert.doesNotMatch(fcg, /\.meta/);

// by name, case-insensitive, also a folder name
assert.match(await search({ name: "shopmenu" }), /Assets\/UI\/Shop\/ShopMenu\.json/);
assert.match(await search({ name: "UI/Shop" }), /1 file\(s\)/);
assert.match(await search({ name: "nothing-like-this" }), /no matching files/);

// text inside files, optionally narrowed by extension
const hp = await search({ query: "set hp", ext: "fcg" });
assert.match(hp, /2 match\(es\)/);
assert.match(hp, /Door\.fcg:2:/);
assert.match(await search({ query: "open_door", name: "Old" }), /Door\.fcg:1:/);
assert.match(await search({ query: "zzz" }), /no matches/);

// no filter at all is an error, not a listing of the whole project
const none = await client.callTool({ name: "CraftLand_search_assets", arguments: {} });
assert.equal(none.isError, true);

// age filter and newest-first order
const old = new Date(Date.now() - 30 * 86400000);
fs.utimesSync(path.join(proj, "Assets/Old/stuff/deep/Door.fcg"), old, old);
const fresh = await search({ ext: "fcg", days: 7 });
assert.match(fresh, /1 file\(s\)/);
assert.match(fresh, /Player\.fcg \(changed \d{4}-\d\d-\d\d \d\d:\d\d UTC\)/);
const sorted = await search({ ext: "fcg", sort: "recent" });
assert.ok(sorted.indexOf("Player.fcg") < sorted.indexOf("Door.fcg"), "newest first");
assert.match(await search({ query: "set hp", sort: "recent", limit: 1 }), /Player\.fcg:1 \(changed/);
await client.close();

// several projects: one given directly, one found inside a parent folder, one entry that does not exist
const base = fs.mkdtempSync(path.join(os.tmpdir(), "craftland-many-"));
const add = (rel, body) => { const f = path.join(base, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); };
add("MapA/Assets/a.fcg", "set coins 1\n");
add("MapB/Assets/UI/b.fcg", "set coins 2\n");
add("more/MapC/Assets/c.fcg", "set coins 3\n");
const many = new Client({ name: "test", version: "0" }, { capabilities: {} });
await many.connect(new StdioClientTransport({
  command: "node",
  args: ["src/index.js"],
  env: {
    ...process.env, CRAFTLAND_MCP_COMMAND: "node", CRAFTLAND_MCP_ARGS: JSON.stringify(["test/fake-upstream.js"]),
    CRAFTLAND_PROJECT_DIR: path.join(base, "MapA"),
    CRAFTLAND_SEARCH_DIRS: [path.join(base, "MapB"), path.join(base, "more"), path.join(base, "gone")].join(path.delimiter),
  },
  stderr: "pipe",
}));
const run = (name, args) => many.callTool({ name, arguments: args });
const find = async (args) => (await run("CraftLand_search_assets", args)).content[0].text;
const all = await find({ query: "set coins" });
assert.match(all, /3 match\(es\)/);
assert.match(all, /\[MapA\] Assets\/a\.fcg:1:/);
assert.match(all, /\[MapB \(search only\)\] Assets\/UI\/b\.fcg:1:/);
assert.match(all, /\[MapC \(search only\)\] Assets\/c\.fcg:1:/);
assert.match(all, /no Assets folder found: .*gone/);
const one = await find({ ext: "fcg", project: "mapc" });
assert.match(one, /1 file\(s\)/);
assert.doesNotMatch(one, /MapB/);
assert.equal((await run("CraftLand_search_assets", { ext: "fcg", project: "nope" })).isError, true);
// the write tool stays inside the main project
assert.equal((await run("CraftLand_write_asset", { path: "../MapB/Assets/UI/b.fcg", content: "x" })).isError, true);
await many.close();

fs.rmSync(base, { recursive: true, force: true });
fs.rmSync(proj, { recursive: true, force: true });
console.log("search tests passed");
