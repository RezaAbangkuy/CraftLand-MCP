// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// CraftLand_diagnose: find out what is wrong in the project without the agent playing the game.
// Optional build, then it reads the editor console, groups repeated messages, maps each one to a
// file under Assets/ and shows the source around the line, and can capture screenshots.
// It does NOT run the game: the Craftland MCP server has no playtest tool. Play the map yourself,
// then call CraftLand_diagnose to read what the console collected.
import { assertInside, readText, resolveAsset } from "./files.js";

export const DIAG_TOOLS = [
  {
    name: "CraftLand_diagnose",
    description:
      "Find out what is wrong without playing the game: optionally build, then read the editor console (errors, optionally warnings), " +
      "group repeats, map each message to a file under Assets/ and show the source around the line (needs CRAFTLAND_PROJECT_DIR), " +
      "and optionally capture screenshots. It does not run the game: play the map yourself first, then call this to read what the console collected. " +
      "Screenshots show the editor view, not a playtest. After fixing a file, call it again with build to check.",
    inputSchema: {
      type: "object",
      properties: {
        build: { type: "string", enum: ["debug", "release"], description: "Run game-build first. Omit to only read the console" },
        since: {
          type: ["number", "string"],
          description: "Which log entries to read: \"last\" (since the previous CraftLand_diagnose, or proxy start; default), \"all\", minutes back (number) or an ISO time. With build, the default is only entries from that build",
        },
        types: { type: "array", items: { type: "string", enum: ["error", "warning"] }, description: "Default [\"error\"]" },
        category: { type: "string", enum: ["editor", "client", "server", "ai", "system", "build", "resource", "release"], description: "Only this log source" },
        keyword: { type: "string", description: "Only entries containing this text" },
        context: { type: "number", description: "Lines of source to show around the error line. Default 3, max 20" },
        maxIssues: { type: "number", description: "Default 20, max 100" },
        screenshot: { type: "boolean", description: "Also capture camera-screenshot (editor 3D view)" },
        ui: { type: "boolean", description: "Also capture ui-snapshot (editor UI view)" },
      },
    },
  },
];

export const isDiagTool = (name) => DIAG_TOOLS.some((t) => t.name === name);

const text = (t, isError = false) => ({ content: [{ type: "text", text: t }], ...(isError ? { isError: true } : {}) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clip = (s, n) => (s.length > n ? s.slice(0, n) + "…" : s);
const clock = (ms) => new Date(ms).toTimeString().slice(0, 8);

// Run an upstream tool; never throws, so one failing step cannot break the report.
async function up(callTool, name, args) {
  try {
    const r = await callTool({ name, arguments: args });
    return { ok: !r.isError, content: r.content ?? [], text: (r.content ?? []).map((c) => c.text ?? "").join("\n") };
  } catch (err) {
    return { ok: false, content: [], text: err.message };
  }
}

function parseLogs(raw) {
  try {
    const v = JSON.parse(raw);
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.logs)) return v.logs;
  } catch { /* not JSON */ }
  return null;
}

function parseSince(since, t0, built, state) {
  if (since === undefined) return built ? t0 - 1000 : state.lastRun;
  if (since === "all") return 0;
  if (since === "last") return state.lastRun;
  if (typeof since === "number" && since >= 0) return t0 - since * 60000;
  if (typeof since === "string") { const t = Date.parse(since); if (!Number.isNaN(t)) return t; }
  return null;
}

// "Assets/ECA/a.fcg:12", "asset://Assets/ECA/a.fcg (line 12)" ...
// Folder and file names may contain spaces: the path ends at the first extension that is not followed by more path.
const REF_RE = /(?:asset:\/\/)?(Assets\/[^"'<>|?*:()[\]\n\r]*?\.[A-Za-z0-9]{1,8})(?![A-Za-z0-9_\/])(?:\s*[:(,]\s*(?:line\s*)?(\d+))?/i;
const findRef = (content) => {
  const m = REF_RE.exec(content);
  return m ? { path: m[1], line: m[2] ? Number(m[2]) : null } : null;
};

async function diagnose(args, ctx) {
  const { callTool, projectDir } = ctx;
  const state = ctx.state ?? (ctx.state = { lastRun: Date.now() });
  const t0 = Date.now();

  const build = args.build;
  if (build !== undefined && !["debug", "release"].includes(build)) throw new Error('build must be "debug" or "release"');
  const types = args.types ?? ["error"];
  if (!Array.isArray(types) || !types.length || types.some((t) => !["error", "warning"].includes(t))) throw new Error('types must be a non-empty list of "error" and/or "warning"');
  const since = parseSince(args.since, t0, !!build, state);
  if (since === null) throw new Error('since must be "last", "all", minutes (number) or an ISO time');
  const lines = Number.isInteger(args.context) ? Math.min(Math.max(args.context, 0), 20) : 3;
  const maxIssues = args.maxIssues > 0 ? Math.min(args.maxIssues, 100) : 20;

  const out = [];

  if (build) {
    const b = await up(callTool, "game-build", { buildConfig: build });
    out.push(`build (${build}): ${b.ok ? "ok" : "FAILED"}`);
    if (b.text) out.push(...b.text.split("\n").slice(0, 12).map((l) => "  " + clip(l, 200)));
    await sleep(ctx.logDelayMs ?? 1000); // let the editor's compile step report
  }

  // read the console, one call per severity
  const raw = [];
  let unparsed = null;
  let logError = null;
  const readAt = Date.now();
  for (const type of types) {
    const a = { type, limit: 500 };
    if (args.category) a.category = args.category;
    if (args.keyword) a.keyword = args.keyword;
    const r = await up(callTool, "game-console-get-logs", a);
    if (!r.ok) { logError = r.text; continue; }
    const list = parseLogs(r.text);
    if (list) raw.push(...list.map((l) => ({ type, ...l })));
    else unparsed = r.text;
  }

  const recent = raw.filter((l) => { const at = Date.parse(l.date); return Number.isNaN(at) || at >= since; });
  const groups = new Map();
  for (const l of recent) {
    const content = String(l.content ?? "").trim();
    const key = `${l.type}|${l.category ?? ""}|${content}`;
    const at = Date.parse(l.date);
    const g = groups.get(key) ?? { type: l.type, category: l.category, content, count: 0, first: at, last: at, pin: l.pin };
    g.count++;
    if (!Number.isNaN(at)) { g.first = Number.isNaN(g.first) ? at : Math.min(g.first, at); g.last = Number.isNaN(g.last) ? at : Math.max(g.last, at); }
    groups.set(key, g);
  }
  const issues = [...groups.values()].sort((a, b) => (a.first || 0) - (b.first || 0));

  const sinceLabel = since === 0 ? "the start" : clock(since);
  if (logError && !raw.length) out.push(`console: could not be read (${clip(logError, 200)})`);
  else if (unparsed && !raw.length) out.push("console (unparsed):", clip(unparsed, 2000));
  else if (!issues.length) {
    out.push(`console since ${sinceLabel}: no ${types.join("/")} entries.`);
    out.push("That does not prove the game works: the console only shows what has already run. Play the map, then call CraftLand_diagnose again.");
  } else {
    const n = (t) => issues.filter((i) => i.type === t).length;
    out.push(`console since ${sinceLabel}: ${issues.length} distinct issue(s) from ${recent.length} entries (${n("error")} error, ${n("warning")} warning)`);
    const sources = new Map(); // path -> file lines, or null when it cannot be read
    const load = async (p) => {
      if (sources.has(p)) return sources.get(p);
      let lines_ = null;
      try {
        const { abs, root } = resolveAsset(projectDir, p);
        await assertInside(root, abs);
        const t = await readText(abs);
        if (t !== null) lines_ = t.replace(/\r\n/g, "\n").split("\n");
      } catch { /* unsafe path, binary or unreadable: no snippet */ }
      sources.set(p, lines_);
      return lines_;
    };
    let shown = 0;
    for (const g of issues) {
      if (shown === maxIssues) { out.push("", `... ${issues.length - maxIssues} more issue(s), raise maxIssues or narrow with category/keyword`); break; }
      shown++;
      out.push("", `${shown}. [${g.type}${g.count > 1 ? ` x${g.count}` : ""}] ${g.category ? g.category + ": " : ""}${clip(g.content.split("\n")[0], 300)}`);
      if (g.count > 1 && g.first && g.last) out.push(`   first ${clock(g.first)}, last ${clock(g.last)}`);
      const ref = findRef(g.content);
      if (ref) {
        out.push(`   file: ${ref.path}${ref.line ? ":" + ref.line : ""}`);
        const src = projectDir && ref.line ? await load(ref.path) : null;
        if (src && ref.line <= src.length) {
          const from = Math.max(1, ref.line - lines), to = Math.min(src.length, ref.line + lines);
          const w = String(to).length;
          for (let i = from; i <= to; i++) out.push(`   ${i === ref.line ? ">" : " "} ${String(i).padStart(w)} | ${clip(src[i - 1], 160)}`);
        }
      }
      if (g.pin?.gfileId) out.push(`   pinned to gfileId ${g.pin.gfileId}${g.pin.entityId ? `, entity ${g.pin.entityId}` : ""} (asset-get shows which asset)`);
    }
    out.push("", "Next: fix the files with CraftLand_write_asset, then call CraftLand_diagnose again with build to check.");
  }

  // optional screenshots (editor view)
  const images = [];
  for (const [flag, tool] of [["screenshot", "camera-screenshot"], ["ui", "ui-snapshot"]]) {
    if (!args[flag]) continue;
    const s = await up(callTool, tool, {});
    if (s.ok && s.content.length) images.push(...s.content);
    else out.push(`${tool} failed: ${clip(s.text, 200)}`);
  }

  // move the "since last" mark only when everything was really read
  if (!logError && !unparsed && !args.keyword && !args.category && types.includes("error")) state.lastRun = readAt;
  return { content: [{ type: "text", text: out.join("\n") }, ...images] };
}

export async function handleDiag(name, args, ctx) {
  try {
    return await diagnose(args ?? {}, ctx);
  } catch (err) {
    return text(err.message, true);
  }
}
