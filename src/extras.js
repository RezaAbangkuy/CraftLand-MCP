// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Proxy-only additions on top of the mirrored craftland_studio tools:
//  - read cache for static lookups (schemas, ECA catalogs, base maps)
//  - CraftLand_batch: many tool calls in one request
//  - CraftLand_find_tools: search the tool catalog without loading every schema

// Static, read-only lookups: safe to reuse for a few minutes.
const CACHEABLE = new Set([
  "entity-type-schemas-get", "component-list", "component-schema-get",
  "eca-list-actions", "eca-list-events", "eca-list-types", "eca-list-valuations",
  "eca-list-addable-components", "eca-get-action", "eca-get-event", "eca-get-type",
  "eca-get-valuation", "eca-get-block-type", "eca-block-config-list", "eca-block-config-get",
  "asset-supported-types", "asset-library-categories", "asset-store-categories",
  "scene-map-list", "behavior-tree-list-node-templates",
]);
// Anything that looks like a write drops the whole cache (project data may have changed).
// `set-` and `add-` only count at the start of a name or after a `-`: a plain substring match would
// flag reads such as `asset-list` and `asset-get` ("asset-" contains "set-").
const WRITE_RE = /(create|update|upsert|delete|remove|import|refresh|clone|instantiate|detach|save|build|paste|connect|apply|recommend|report|clear|reset|subscribe)|(^|-)(set|add)-/;

export const isCacheable = (name) => CACHEABLE.has(name);
export const isWrite = (name) => WRITE_RE.test(name);

export function createCache(ttlMs) {
  const store = new Map();
  const key = (name, args) => name + "\0" + JSON.stringify(args ?? {});
  return {
    get(name, args) {
      if (!ttlMs) return undefined;
      const hit = store.get(key(name, args));
      if (!hit) return undefined;
      if (Date.now() - hit.at > ttlMs) { store.delete(key(name, args)); return undefined; }
      return hit.result;
    },
    set(name, args, result) { if (ttlMs) store.set(key(name, args), { at: Date.now(), result }); },
    clear() { store.clear(); },
  };
}

export const EXTRA_TOOLS = [
  {
    name: "CraftLand_batch",
    description:
      "Run several craftland_studio tool calls in ONE request (fewer round trips). Calls run in order and stop at the first error unless stopOnError=false. " +
      "Set parallel=true only for independent calls (then stopOnError is ignored). Max 50 calls; nested CraftLand_ tools are not allowed.",
    inputSchema: {
      type: "object",
      properties: {
        calls: {
          type: "array", minItems: 1, maxItems: 50,
          items: {
            type: "object",
            properties: { name: { type: "string", description: "craftland_studio tool name (with CRAFTLAND_PREFIX=on the CraftLand_ prefix is accepted too)" }, arguments: { type: "object" } },
            required: ["name"],
          },
        },
        parallel: { type: "boolean" },
        stopOnError: { type: "boolean", description: "Default true (sequential mode only)" },
      },
      required: ["calls"],
    },
  },
  {
    name: "CraftLand_find_tools",
    description:
      "Search the craftland_studio tool catalog by keyword and/or category (the part of the name before the first '-', e.g. asset, eca, timeline). " +
      "Returns name, short description and required arguments. With no arguments it lists the categories.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Words that must all appear in the tool name or description" },
        category: { type: "string", description: "Part of the tool name before the first '-' (the CraftLand_ prefix is not part of it)" },
        limit: { type: "number", description: "Default 15" },
      },
    },
  },
];

const text = (t, isError = false) => ({ content: [{ type: "text", text: t }], ...(isError ? { isError: true } : {}) });
const category = (name) => name.split("-")[0];

async function batch(args, { callTool, signal, namer }) {
  const calls = args?.calls;
  if (!Array.isArray(calls) || calls.length === 0 || calls.length > 50) return text("calls must be an array of 1-50 items", true);
  const run = async (c) => {
    if (!c || typeof c.name !== "string") return { name: String(c?.name), isError: true, content: [{ type: "text", text: "missing tool name" }] };
    const name = namer.resolve(c.name);
    if (name.startsWith("CraftLand_")) return { name: c.name, isError: true, content: [{ type: "text", text: "nested CraftLand_ tools are not allowed" }] };
    try {
      const r = await callTool({ name, arguments: c.arguments ?? {} });
      return { name: c.name, isError: !!r.isError, content: r.content ?? [] };
    } catch (err) {
      return { name: c.name, isError: true, content: [{ type: "text", text: err.message }] };
    }
  };
  let results;
  if (args.parallel) {
    results = await Promise.all(calls.map(run));
  } else {
    results = [];
    for (const c of calls) {
      if (signal?.aborted) break; // the client gave up: do not start the remaining calls
      const r = await run(c);
      results.push(r);
      if (r.isError && args.stopOnError !== false) break;
    }
  }
  const content = [];
  results.forEach((r, i) => {
    content.push({ type: "text", text: `[${i + 1}/${calls.length}] ${r.name} ${r.isError ? "ERROR" : "ok"}` });
    content.push(...r.content);
  });
  if (results.length < calls.length) content.push({ type: "text", text: `stopped ${signal?.aborted ? "(cancelled by the client)" : "after an error"}; ${calls.length - results.length} call(s) skipped` });
  return { content, ...(results.some((r) => r.isError) ? { isError: true } : {}) };
}

async function findTools(args, { listTools, namer }) {
  const tools = await listTools();
  const q = (args?.query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const cat = args?.category?.toLowerCase();
  if (!q.length && !cat) {
    const counts = {};
    for (const t of tools) counts[category(t.name)] = (counts[category(t.name)] ?? 0) + 1;
    return text(`${tools.length} tools. Categories:\n` + Object.entries(counts).sort().map(([c, n]) => `${c} (${n})`).join("\n"));
  }
  const hits = tools.filter((t) => {
    if (cat && category(t.name) !== cat) return false;
    const hay = (namer.show(t.name) + " " + (t.description ?? "")).toLowerCase();
    return q.every((w) => hay.includes(w));
  });
  const limit = args?.limit > 0 ? args.limit : 15;
  const line = (t) => {
    const desc = (t.description ?? "").replace(/\s+/g, " ").slice(0, 140);
    const req = (t.inputSchema?.required ?? []).join(", ") || "-";
    return `${namer.show(t.name)} - ${desc} | required: ${req}`;
  };
  const shown = hits.slice(0, limit).map(line);
  if (!shown.length) return text("no matching tools");
  return text(`${hits.length} match(es)${hits.length > limit ? `, showing ${limit}` : ""}:\n` + shown.join("\n"));
}

export const isExtra = (name) => EXTRA_TOOLS.some((t) => t.name === name);
export function handleExtra(name, args, ctx) {
  return name === "CraftLand_batch" ? batch(args, ctx) : findTools(args, ctx);
}
