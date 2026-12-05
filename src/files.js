// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Disk-level tools for the project folder, so fixes can be applied while Craftland Studio stays open.
// Enabled only when CRAFTLAND_PROJECT_DIR is set. Flow for every edit:
//   asset-save (flush the editor's copy) -> read disk -> backup -> write -> asset-refresh -> verify.
// Everything is confined to <project>/Assets; backups live in <project>/.craftland-mcp.
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const STATE_DIR = ".craftland-mcp";
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_BACKUPS = 50;
const startedAt = Date.now();
let lastSync = startedAt;

export const FILE_TOOLS = [
  {
    name: "proxy_write_asset",
    description:
      "Edit a text file under Assets/ ON DISK while Craftland Studio stays open (no need to close it). " +
      "It saves the editor's copy first, writes the file (previous version is backed up), refreshes the asset in the editor, " +
      "then reports whether the editor sees the new content and any new editor errors. " +
      "Give either `content` (whole file) or `edits` (exact string replacements, each old_str must match exactly once). " +
      "Line endings (CRLF/LF) of an existing file are preserved. Needs CRAFTLAND_PROJECT_DIR.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Project-relative path, e.g. Assets/ECA/WeaponPickup.fcg (asset:// prefix allowed)" },
        content: { type: "string", description: "Full new file content" },
        edits: {
          type: "array", minItems: 1,
          items: { type: "object", properties: { old_str: { type: "string" }, new_str: { type: "string" } }, required: ["old_str", "new_str"] },
        },
        create: { type: "boolean", description: "Allow creating the file when it does not exist (content mode only). Default false" },
        backup: { type: "boolean", description: "Back up the previous version. Default true" },
        check: { type: "boolean", description: "After refresh, verify the editor content and read new editor errors. Default true" },
      },
      required: ["path"],
    },
  },
  {
    name: "proxy_restore_asset",
    description:
      "Undo a proxy_write_asset: restore a file under Assets/ from its backup (latest by default) and refresh it in the editor. " +
      "With list=true it only lists the available backup versions. The current file is backed up first.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string" },
        version: { type: "string", description: "A version from list=true. Default: latest" },
        list: { type: "boolean" },
      },
      required: ["path"],
    },
  },
  {
    name: "proxy_sync_assets",
    description:
      "Tell the open editor about files changed on disk by something else (git pull, an external editor, another tool): " +
      "finds files under Assets/ modified since the last sync and runs asset-refresh on them in one call. " +
      "`since` is minutes back (number) or an ISO time; default is the previous sync (or proxy start). `dryRun` only lists.",
    inputSchema: {
      type: "object",
      properties: { since: { type: ["number", "string"] }, dryRun: { type: "boolean" } },
    },
  },
  {
    name: "proxy_search_assets",
    description:
      "Find files and text under Assets/ ON DISK, in every subfolder, to locate a script, UI or asset you no longer know the folder of. " +
      "`name` matches part of the file path (case-insensitive), `ext` limits to one extension (e.g. fcg), `query` looks for text inside files and returns path:line matches. " +
      "Give at least one of them; with only `name` and/or `ext` it lists the matching files. " +
      "Binary, .meta and files over 5 MB are skipped for text search. Read-only. Needs CRAFTLAND_PROJECT_DIR.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Text to look for inside files" },
        name: { type: "string", description: "Part of the file path or name, e.g. menu or UI/Shop" },
        ext: { type: "string", description: "Only files with this extension, e.g. fcg" },
        limit: { type: "number", description: "Max lines or files to return. Default 50" },
      },
    },
  },
];

export const isFileTool = (name) => FILE_TOOLS.some((t) => t.name === name);

const text = (t, isError = false) => ({ content: [{ type: "text", text: t }], ...(isError ? { isError: true } : {}) });
const toLF = (s) => s.replace(/\r\n/g, "\n");
const toCRLF = (s) => toLF(s).replace(/\n/g, "\r\n");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const firstLine = (s) => String(s).split("\n")[0].slice(0, 200);

// Run an upstream tool; never throws, so optional steps cannot break the main flow.
async function up(callTool, name, args) {
  try {
    const r = await callTool({ name, arguments: args });
    return { ok: !r.isError, text: (r.content ?? []).map((c) => c.text ?? "").join("\n") };
  } catch (err) {
    return { ok: false, text: err.message };
  }
}

export function resolveAsset(projectDir, input) {
  if (typeof input !== "string" || !input) throw new Error("path is required");
  const rel0 = input.replace(/^asset:\/\//, "").replace(/\\/g, "/").replace(/^\.\//, "");
  if (!rel0.startsWith("Assets/")) throw new Error(`path must start with Assets/ (got ${input})`);
  const root = path.resolve(projectDir);
  const abs = path.resolve(root, rel0);
  const inside = path.relative(path.join(root, "Assets"), abs);
  if (!inside || inside.startsWith("..") || path.isAbsolute(inside)) throw new Error("path escapes the Assets folder");
  return { rel: path.relative(root, abs).split(path.sep).join("/"), abs, root };
}

// The nearest existing ancestor must really live inside the project (guards against symlinks).
export async function assertInside(root, abs) {
  const realRoot = await fs.realpath(root);
  for (let p = abs; ; p = path.dirname(p)) {
    try {
      const r = path.relative(realRoot, await fs.realpath(p));
      if (r.startsWith("..") || path.isAbsolute(r)) throw new Error("path resolves outside the project folder");
      return;
    } catch (err) {
      if (err.code !== "ENOENT" || path.dirname(p) === p) throw err;
    }
  }
}

export async function readText(abs) {
  try {
    const buf = await fs.readFile(abs);
    if (buf.includes(0)) throw new Error("binary file: only text assets can be edited");
    return buf.toString("utf8");
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}

function computeNext(original, args) {
  const hasContent = typeof args.content === "string";
  const hasEdits = Array.isArray(args.edits) && args.edits.length > 0;
  if (hasContent === hasEdits) throw new Error("give exactly one of `content` or `edits`");
  if (hasContent) {
    let c = args.content;
    if (original !== null) {
      if (original.startsWith("\u{FEFF}") && !c.startsWith("\u{FEFF}")) c = "\u{FEFF}" + c;
      if (original.includes("\r\n") && !c.includes("\r\n")) c = toCRLF(c);
    }
    return c;
  }
  if (original === null) throw new Error("`edits` need an existing file; use `content` to create one");
  let t = toLF(original);
  args.edits.forEach((e, i) => {
    const o = toLF(e?.old_str ?? "");
    if (!o) throw new Error(`edit #${i + 1}: old_str is empty`);
    const n = t.split(o).length - 1;
    if (n !== 1) throw new Error(`edit #${i + 1}: old_str found ${n} times, need exactly 1 (nothing was written)`);
    const at = t.indexOf(o);
    t = t.slice(0, at) + toLF(e.new_str ?? "") + t.slice(at + o.length);
  });
  return original.includes("\r\n") ? toCRLF(t) : t;
}

async function writeFileSafe(root, abs, data) {
  await fs.mkdir(path.dirname(abs), { recursive: true });
  // temp file lives outside Assets so the editor never sees a half-written file
  const tmpDir = path.join(root, STATE_DIR, "tmp");
  await fs.mkdir(tmpDir, { recursive: true });
  const tmp = path.join(tmpDir, crypto.randomBytes(6).toString("hex"));
  try {
    await fs.writeFile(tmp, data);
    await fs.rename(tmp, abs);
  } catch {
    await fs.rm(tmp, { force: true }).catch(() => {});
    await fs.writeFile(abs, data); // rename can fail on Windows when the file is locked; fall back to in-place write
  }
}

async function pruneBackups(base) {
  const stamps = (await fs.readdir(base).catch(() => [])).sort();
  for (const s of stamps.slice(0, Math.max(0, stamps.length - MAX_BACKUPS))) await fs.rm(path.join(base, s), { recursive: true, force: true });
}

async function writeAsset(args, ctx) {
  const t0 = Date.now();
  const { rel, abs, root } = resolveAsset(ctx.projectDir, args.path);
  await assertInside(root, abs);
  const notes = [];

  const saved = await up(ctx.callTool, "asset-save", { assetId: `asset://${rel}` });
  if (!saved.ok) notes.push(`asset-save skipped (${firstLine(saved.text)})`);

  const original = await readText(abs);
  if (original === null && !args.create) throw new Error(`${rel} does not exist; pass create=true with \`content\` to create it`);
  const next = computeNext(original, args);
  if (Buffer.byteLength(next) > MAX_BYTES) throw new Error("file too large (limit 5 MB)");
  if (next === original) return text(`${rel}: no change (content already identical)`);

  if (original !== null && args.backup !== false) {
    const base = path.join(root, STATE_DIR, "backups");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const dest = path.join(base, stamp, rel);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, original);
    await pruneBackups(base);
    notes.push(`backup: ${STATE_DIR}/backups/${stamp}`);
  }

  await writeFileSafe(root, abs, next);
  const refreshed = await up(ctx.callTool, "asset-refresh", { targets: [rel] });
  const lines = [`${rel}: ${original === null ? "created" : "written"} (${Buffer.byteLength(next)} bytes)`];
  lines.push(refreshed.ok ? "editor refreshed" : `WRITTEN TO DISK BUT editor refresh failed: ${firstLine(refreshed.text)}`);

  if (args.check !== false && refreshed.ok) {
    const norm = (s) => toLF(s).replace(/^\u{FEFF}/u, "").trimEnd();
    const seen = await up(ctx.callTool, "read-raw-asset", { assetId: `asset://${rel}` });
    lines.push(!seen.ok ? "editor content: not checked" : norm(seen.text) === norm(next) ? "editor content: matches" : "editor content: not confirmed (editor returned different text)");
    await sleep(ctx.logDelayMs ?? 1000); // let the editor's compile step report
    const logs = await up(ctx.callTool, "game-console-get-logs", { type: "error", limit: 20 });
    let errs = [];
    try { errs = JSON.parse(logs.text).filter((l) => Date.parse(l.date) >= t0 - 1000); } catch { /* logs unavailable: skip */ }
    if (errs.length) lines.push(`new editor errors (${errs.length}):`, ...errs.slice(0, 5).map((l) => `- ${firstLine(l.content)}`));
    else if (logs.ok) lines.push("new editor errors: none");
  }
  return text([...lines, ...notes].join("\n"), !refreshed.ok);
}

async function restoreAsset(args, ctx) {
  const { rel, root } = resolveAsset(ctx.projectDir, args.path);
  const base = path.join(root, STATE_DIR, "backups");
  const have = [];
  for (const s of (await fs.readdir(base).catch(() => [])).sort()) {
    if (await fs.access(path.join(base, s, rel)).then(() => true, () => false)) have.push(s);
  }
  if (!have.length) return text(`no backups for ${rel}`, true);
  if (args.list) return text(have.join("\n"));
  const version = args.version ?? have[have.length - 1];
  if (!have.includes(version)) return text(`unknown version ${version}; available:\n${have.join("\n")}`, true);
  const content = await fs.readFile(path.join(base, version, rel), "utf8");
  return writeAsset({ path: rel, content, create: true }, ctx);
}

async function* walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.isFile() && !e.name.endsWith(".meta")) yield p;
  }
}

async function syncAssets(args, ctx) {
  const t0 = Date.now();
  const root = path.resolve(ctx.projectDir);
  let since = lastSync;
  if (typeof args.since === "number") since = t0 - args.since * 60000;
  else if (typeof args.since === "string") since = Date.parse(args.since);
  if (Number.isNaN(since)) return text("since must be minutes (number) or an ISO time", true);

  const changed = [];
  for await (const abs of walk(path.join(root, "Assets"))) {
    if ((await fs.stat(abs).catch(() => null))?.mtimeMs > since) changed.push(path.relative(root, abs).split(path.sep).join("/"));
    if (changed.length > 1000) return text("more than 1000 changed files: narrow `since`", true);
  }
  if (!changed.length) { if (!args.dryRun) lastSync = t0; return text("nothing changed since the last sync"); }
  if (args.dryRun) return text(`${changed.length} changed file(s):\n${changed.join("\n")}`);

  let failed = 0;
  const msgs = [];
  for (let i = 0; i < changed.length; i += 100) {
    const r = await up(ctx.callTool, "asset-refresh", { targets: changed.slice(i, i + 100) });
    if (!r.ok) { failed++; msgs.push(firstLine(r.text)); }
  }
  if (!failed) lastSync = t0;
  return text(`${changed.length} file(s) refreshed:\n${changed.slice(0, 30).join("\n")}${changed.length > 30 ? "\n..." : ""}${failed ? `\nrefresh failed for ${failed} chunk(s): ${msgs.join("; ")}` : ""}`, failed > 0);
}

async function searchAssets(args, ctx) {
  const q = typeof args.query === "string" ? args.query.toLowerCase() : "";
  const nameQ = typeof args.name === "string" ? args.name.replace(/\\/g, "/").toLowerCase() : "";
  const ext = args.ext ? "." + String(args.ext).replace(/^\./, "").toLowerCase() : "";
  if (!q && !nameQ && !ext) return text("give at least one of query, name or ext", true);
  const root = path.resolve(ctx.projectDir);
  const assets = path.join(root, "Assets");
  await assertInside(root, assets);
  const limit = args.limit > 0 ? Math.min(args.limit, 500) : 50;

  const hits = [];
  let total = 0;
  for await (const abs of walk(assets)) {
    if (ext && !abs.toLowerCase().endsWith(ext)) continue;
    const rel = path.relative(root, abs).split(path.sep).join("/");
    if (nameQ && !rel.toLowerCase().includes(nameQ)) continue;
    if (!q) { // only looking for files: no need to read them
      total++;
      if (hits.length < limit) hits.push(rel);
      continue;
    }
    const size = (await fs.stat(abs).catch(() => null))?.size;
    if (size === undefined || size > MAX_BYTES) continue;
    const buf = await fs.readFile(abs).catch(() => null);
    if (!buf || buf.includes(0)) continue;
    toLF(buf.toString("utf8")).split("\n").forEach((line, i) => {
      const at = line.toLowerCase().indexOf(q);
      if (at < 0) return;
      total++;
      // show the text around the match: asset files can have very long lines
      if (hits.length < limit) hits.push(`${rel}:${i + 1}: ${line.slice(Math.max(0, at - 60), at + q.length + 100).trim()}`);
    });
  }
  if (!total) return text(q ? "no matches" : "no matching files");
  const what = q ? "match(es)" : "file(s)";
  return text(`${total} ${what}${total > hits.length ? `, showing ${hits.length}` : ""}:\n${hits.join("\n")}`);
}

export async function handleFile(name, args, ctx) {
  try {
    if (name === "proxy_write_asset") return await writeAsset(args ?? {}, ctx);
    if (name === "proxy_restore_asset") return await restoreAsset(args ?? {}, ctx);
    if (name === "proxy_search_assets") return await searchAssets(args ?? {}, ctx);
    return await syncAssets(args ?? {}, ctx);
  } catch (err) {
    return text(err.message, true);
  }
}
