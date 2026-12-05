// Stand-in for craftland_studio: a few tools, one resource, to verify the proxy mirrors them.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fs from "node:fs";
import path from "node:path";
import {
  CallToolRequestSchema, ListToolsRequestSchema,
  ListResourcesRequestSchema, ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const tools = [
  { name: "asset-refresh", description: "Re-import assets", inputSchema: { type: "object", properties: { targets: { type: "array", items: { type: "string" } } }, required: ["targets"] } },
  { name: "asset-delete", description: "Delete an asset", inputSchema: { type: "object", properties: { assetId: { type: "string" } }, required: ["assetId"] } },
  { name: "scene-map-list", description: "List maps", inputSchema: { type: "object", properties: {} } },
];
const server = new Server({ name: "fake-craftland", version: "9.9.9" }, { capabilities: { tools: {}, resources: {} }, instructions: "fake instructions" });
server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));
const calls = []; // every tools/call the fake receives, readable through the "fake-calls" tool
let maps = 0; // counts real upstream hits, so tests can see whether the proxy cached
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
server.setRequestHandler(CallToolRequestSchema, async (req, extra) => {
  const { name, arguments: args } = req.params;
  if (name === "fake-calls") return { content: [{ type: "text", text: JSON.stringify(calls) }] };
  calls.push({ name, args });
  if (name === "read-raw-asset") {
    try { return { content: [{ type: "text", text: fs.readFileSync(path.join(process.env.FAKE_PROJECT_DIR, args.assetId.replace(/^asset:\/\//, "")), "utf8") }] }; }
    catch { return { isError: true, content: [{ type: "text", text: "not found" }] }; }
  }
  if (name === "game-console-get-logs") {
    const logs = process.env.FAKE_ERRORS ? [{ id: 1, content: "compile error: unexpected token", type: "error", category: "editor", date: new Date().toISOString() }] : [];
    return { content: [{ type: "text", text: JSON.stringify(logs) }] };
  }
  // resilience tests: unlisted helper tools
  if (name === "pid") return { content: [{ type: "text", text: String(process.pid) }] };
  if (name === "slow") {
    extra.signal.addEventListener("abort", () => calls.push({ name: "slow-aborted" }));
    await sleep(args?.ms ?? 1000);
    return { content: [{ type: "text", text: "slow done" }] };
  }
  if (name === "die-later") { setTimeout(() => process.exit(0), 50); return { content: [{ type: "text", text: "dying" }] }; }
  if (name.startsWith("die-")) { // dies in the middle of the call, but only the first time per tool name (marker file)
    const marker = `${process.env.FAKE_DIE_MARKER}-${name}`;
    if (!fs.existsSync(marker)) { fs.writeFileSync(marker, "x"); process.exit(1); }
    return { content: [{ type: "text", text: `survived:${name}` }] };
  }
  if (name === "boom") return { isError: true, content: [{ type: "text", text: "boom failed" }] };
  const text = name === "scene-map-list" ? `maps#${++maps}` : `${name}:${JSON.stringify(args ?? {})}`;
  return { content: [{ type: "text", text }] };
});
server.setRequestHandler(ListResourcesRequestSchema, async () => ({ resources: [{ uri: "instructions://entities-assets", name: "entities-assets" }] }));
server.setRequestHandler(ReadResourceRequestSchema, async (req) => ({ contents: [{ uri: req.params.uri, text: "entity docs" }] }));
if (process.env.FAKE_START_DELAY_MS) await sleep(Number(process.env.FAKE_START_DELAY_MS)); // simulates a slow-starting Craftland
await server.connect(new StdioServerTransport());
