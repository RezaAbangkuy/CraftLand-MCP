// Stand-in for craftland_studio: a few tools, one resource, to verify the proxy mirrors them.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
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
server.setRequestHandler(CallToolRequestSchema, async (req) => ({
  content: [{ type: "text", text: `${req.params.name}:${JSON.stringify(req.params.arguments ?? {})}` }],
}));
server.setRequestHandler(ListResourcesRequestSchema, async () => ({ resources: [{ uri: "instructions://entities-assets", name: "entities-assets" }] }));
server.setRequestHandler(ReadResourceRequestSchema, async (req) => ({ contents: [{ uri: req.params.uri, text: "entity docs" }] }));
await server.connect(new StdioServerTransport());
