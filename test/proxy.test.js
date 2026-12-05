import assert from "node:assert/strict";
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
assert.deepEqual(tools.map((t) => t.name).sort(), ["asset-delete", "asset-refresh", "proxy_batch", "proxy_find_tools", "scene-map-list"]);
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
assert.deepEqual((await c.listTools()).tools.map((t) => t.name).sort(), ["asset-refresh", "proxy_batch", "proxy_find_tools", "scene-map-list"]);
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

// 6. proxy_batch: ordered, stops on error by default, continues with stopOnError=false
let b = await c.callTool({ name: "proxy_batch", arguments: { calls: [{ name: "asset-refresh", arguments: { targets: ["a"] } }, { name: "boom" }, { name: "asset-delete", arguments: { assetId: "z" } }] } });
assert.equal(b.isError, true);
assert.ok(b.content.some((x) => x.text === "boom failed"));
assert.ok(b.content.some((x) => /1 call\(s\) skipped/.test(x.text)));
assert.ok(!b.content.some((x) => x.text?.startsWith("asset-delete")));
b = await c.callTool({ name: "proxy_batch", arguments: { stopOnError: false, calls: [{ name: "boom" }, { name: "asset-delete", arguments: { assetId: "z" } }] } });
assert.ok(b.content.some((x) => x.text === 'asset-delete:{"assetId":"z"}'));
b = await c.callTool({ name: "proxy_batch", arguments: { parallel: true, calls: [{ name: "asset-refresh" }, { name: "proxy_batch" }] } });
assert.ok(b.content.some((x) => /nested proxy_/.test(x.text)));

// 7. proxy_find_tools: categories overview, keyword search, category filter
assert.match(await txt("proxy_find_tools"), /3 tools[\s\S]*asset \(2\)[\s\S]*scene \(1\)/);
const f = await txt("proxy_find_tools", { query: "delete" });
assert.match(f, /^1 match/);
assert.match(f, /asset-delete - Delete an asset \| required: assetId/);
assert.match(await txt("proxy_find_tools", { category: "scene" }), /scene-map-list/);
await c.close();

console.log("all proxy tests passed");
