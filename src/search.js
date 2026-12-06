// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// CraftLand_search_assets: read-only search under Assets/ of the main project and of any extra
// folders in CRAFTLAND_SEARCH_DIRS. The write tools never touch those extra folders.
import fs from "node:fs/promises";
import path from "node:path";

const MAX_BYTES = 5 * 1024 * 1024;

export const SEARCH_TOOL = {
  name: "CraftLand_search_assets",
  description:
    "Find files and text under Assets/ ON DISK, in every subfolder, to locate a script, UI or asset you no longer know the folder of. " +
    "`name` matches part of the file path (case-insensitive), `ext` limits to one extension (e.g. fcg), `query` looks for text inside files and returns path:line matches, " +
    "`days` keeps only files changed in the last N days, `sort`=recent puts the newest first. Give at least one of query, name, ext or days. " +
    "Also searches the projects listed in CRAFTLAND_SEARCH_DIRS; results then start with [project]. Those marked (search only) cannot be edited by the CraftLand_ file tools. " +
    "Binary, .meta and files over 5 MB are skipped for text search. Read-only. Needs CRAFTLAND_PROJECT_DIR.",
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string", description: "Text to look for inside files" },
      name: { type: "string", description: "Part of the file path or name, e.g. menu or UI/Shop" },
      ext: { type: "string", description: "Only files with this extension, e.g. fcg" },
      days: { type: "number", description: "Only files changed in the last N days" },
      sort: { type: "string", enum: ["path", "recent"], description: "Default path; recent when days is set" },
      project: { type: "string", description: "Only projects whose folder name contains this (full path when two projects share a folder name)" },
      limit: { type: "number", description: "Max lines or files to return. Default 50" },
    },
  },
};

const text = (t, isError = false) => ({ content: [{ type: "text", text: t }], ...(isError ? { isError: true } : {}) });

export async function* walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.isFile() && !e.name.endsWith(".meta")) yield p;
  }
}

// Same separator as PATH: ";" on Windows, ":" elsewhere.
export const parseSearchDirs = (value) => String(value ?? "").split(path.delimiter).map((s) => s.trim()).filter(Boolean);

const isDir = (p) => fs.stat(p).then((s) => s.isDirectory(), () => false);

// The main project first, then each extra entry: a project itself, or a folder that holds projects.
async function findProjects(main, extra) {
  const roots = new Set([path.resolve(main)]);
  const missing = [];
  for (const entry of extra) {
    const dir = path.resolve(entry);
    if (await isDir(path.join(dir, "Assets"))) { roots.add(dir); continue; }
    let found = 0;
    for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
      if (!e.isDirectory() || e.name.startsWith(".") || !(await isDir(path.join(dir, e.name, "Assets")))) continue;
      roots.add(path.join(dir, e.name));
      found++;
    }
    if (!found) missing.push(entry);
  }
  const all = [...roots];
  const names = all.map((r) => path.basename(r));
  const projects = all.map((root, i) => ({
    root,
    main: i === 0,
    name: names.filter((n) => n === names[i]).length > 1 ? root : names[i], // same folder name twice: show the full path
  }));
  return { projects, missing };
}

export async function searchAssets(args, ctx, assertInside) {
  const q = typeof args.query === "string" ? args.query.toLowerCase() : "";
  const nameQ = typeof args.name === "string" ? args.name.replace(/\\/g, "/").toLowerCase() : "";
  const ext = args.ext ? "." + String(args.ext).replace(/^\./, "").toLowerCase() : "";
  const days = args.days > 0 ? Number(args.days) : 0;
  if (!q && !nameQ && !ext && !days) return text("give at least one of query, name, ext or days", true);
  const sort = args.sort ?? (days ? "recent" : "path");
  if (sort !== "path" && sort !== "recent") return text("sort must be path or recent", true);
  const dated = days > 0 || sort === "recent";
  const cutoff = days ? Date.now() - days * 86400000 : 0;
  const limit = args.limit > 0 ? Math.min(args.limit, 500) : 50;

  const { projects, missing } = await findProjects(ctx.projectDir, ctx.searchDirs ?? parseSearchDirs(process.env.CRAFTLAND_SEARCH_DIRS));
  const wanted = typeof args.project === "string" ? args.project.toLowerCase() : "";
  const norm = (s) => s.replace(/\\/g, "/").toLowerCase();
  const selected = projects.filter((p) => norm(p.name === p.root ? p.root : path.basename(p.root)).includes(norm(wanted)));
  if (!selected.length) return text(`no project matches "${args.project}". Projects: ${projects.map((p) => p.name).join(", ")}`, true);

  if (!(await isDir(path.join(projects[0].root, "Assets")))) {
    return text(`CRAFTLAND_PROJECT_DIR has no Assets folder: ${projects[0].root}. Point it at the project folder (the one that contains Assets).`, true);
  }
  const notes = missing.map((m) => `skipped, no Assets folder found: ${m}`);
  const files = [];
  for (const p of selected) {
    const assets = path.join(p.root, "Assets");
    try {
      await assertInside(p.root, assets);
    } catch (err) {
      if (p.main) throw err;
      notes.push(`skipped ${p.name}: ${err.message}`);
      continue;
    }
    const tag = projects.length > 1 ? `[${p.name}${p.main ? "" : " (search only)"}] ` : "";
    for await (const abs of walk(assets)) {
      if (ext && !abs.toLowerCase().endsWith(ext)) continue;
      const rel = path.relative(p.root, abs).split(path.sep).join("/");
      if (nameQ && !rel.toLowerCase().includes(nameQ)) continue;
      let mtime = 0;
      if (dated) {
        mtime = (await fs.stat(abs).catch(() => null))?.mtimeMs ?? 0;
        if (mtime < cutoff) continue;
      }
      files.push({ abs, label: tag + rel, mtime });
    }
  }
  if (sort === "recent") files.sort((a, b) => b.mtime - a.mtime);
  const when = (f) => (dated ? ` (changed ${new Date(f.mtime).toISOString().slice(0, 16).replace("T", " ")} UTC)` : "");

  const hits = [];
  let total = 0;
  for (const f of files) {
    if (!q) { // only looking for files: no need to read them
      total++;
      if (hits.length < limit) hits.push(f.label + when(f));
      continue;
    }
    const size = (await fs.stat(f.abs).catch(() => null))?.size;
    if (size === undefined || size > MAX_BYTES) continue;
    const buf = await fs.readFile(f.abs).catch(() => null);
    if (!buf || buf.includes(0)) continue;
    buf.toString("utf8").split(/\r?\n/).forEach((line, i) => {
      const at = line.toLowerCase().indexOf(q);
      if (at < 0) return;
      total++;
      // show the text around the match: asset files can have very long lines
      if (hits.length < limit) hits.push(`${f.label}:${i + 1}${when(f)}: ${line.slice(Math.max(0, at - 60), at + q.length + 100).trim()}`);
    });
  }
  const head = total
    ? `${total} ${q ? "match(es)" : "file(s)"}${total > hits.length ? `, showing ${hits.length}` : ""}:`
    : q ? "no matches" : "no matching files";
  return text([head, ...hits, ...notes].join("\n"));
}
