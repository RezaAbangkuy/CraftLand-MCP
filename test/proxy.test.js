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
assert.deepEqual(tools.map((t) => t.name).sort(), ["asset-delete", "asset-refresh", "scene-map-list"]);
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
assert.deepEqual((await c.listTools()).tools.map((t) => t.name).sort(), ["asset-refresh", "scene-map-list"]);
await assert.rejects(c.callTool({ name: "asset-delete", arguments: { assetId: "x" } }), /blocked/);
await c.close();

console.log("all proxy tests passed");
