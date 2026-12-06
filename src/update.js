// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Update check. On start the proxy asks GitHub for the version in package.json on `main` and, when it
// is newer than the installed one, tells you how to update. With CRAFTLAND_AUTO_UPDATE=on it also
// applies the update for you (see applyUpdate). A running proxy never swaps its own code: a new version
// is used from the next start of your client.
//
//   CRAFTLAND_UPDATE_CHECK=off   never contact GitHub
//   CRAFTLAND_AUTO_UPDATE=on     apply the update too (off by default)
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OFF = new Set(["off", "0", "false", "no"]);
const ON = new Set(["on", "1", "true", "yes"]);
export const CHECK_EVERY_MS = 12 * 60 * 60 * 1000;
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const updateCheckEnabled = (env = process.env) => !OFF.has(String(env.CRAFTLAND_UPDATE_CHECK ?? "").trim().toLowerCase());
export const autoUpdateEnabled = (env = process.env) => ON.has(String(env.CRAFTLAND_AUTO_UPDATE ?? "").trim().toLowerCase());

// "1.2.3" -> [1,2,3]; anything that is not a plain version gives null.
function parseVersion(v) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(v ?? "").trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

// True when `latest` is a higher version than `current`.
export function isNewer(latest, current) {
  const a = parseVersion(latest), b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

export function readPackage(root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
}

// "git+https://github.com/Owner/Repo.git" -> "Owner/Repo" (forks check their own repository).
export function repoSlug(pkg) {
  const url = typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url;
  const m = /github\.com[/:]([^/]+)\/([^/.]+?)(?:\.git)?\/?$/.exec(String(url ?? ""));
  return m ? `${m[1]}/${m[2]}` : null;
}

// How this copy was installed: "git" (a clone), "npx" (npx cache), "global"/"package" (in a node_modules) or "unknown".
export function detectInstall(root = ROOT) {
  if (fs.existsSync(path.join(root, ".git"))) return "git";
  const parts = root.split(path.sep);
  if (parts.includes("_npx")) return "npx";
  if (parts.includes("node_modules")) return /(^|[\\/])lib[\\/]node_modules[\\/]|[\\/]npm[\\/]node_modules[\\/]/.test(root) ? "global" : "package";
  return "unknown";
}

const stateFile = (dir = os.tmpdir()) => path.join(dir, "craftland-mcp-update.json");

// Ask GitHub for the newest version. Never throws: any failure (offline, timeout, odd answer) gives { error }.
// The answer is remembered for 12 hours so restarting your client does not call GitHub every time.
export async function checkForUpdate({ root = ROOT, env = process.env, fetchImpl = globalThis.fetch, now = Date.now(), tmpDir = os.tmpdir(), force = false } = {}) {
  try {
    const pkg = readPackage(root);
    const slug = repoSlug(pkg);
    if (!slug) return { error: "package.json has no GitHub repository" };
    const current = pkg.version;
    let latest;
    const file = stateFile(tmpDir);
    if (!force) {
      try {
        const s = JSON.parse(fs.readFileSync(file, "utf8"));
        if (s.slug === slug && now - s.checkedAt < CHECK_EVERY_MS && parseVersion(s.latest)) latest = s.latest;
      } catch {}
    }
    if (!latest) {
      const res = await fetchImpl(`https://raw.githubusercontent.com/${slug}/main/package.json`, { signal: AbortSignal.timeout(5000), headers: { "user-agent": "craftland-mcp-update-check" } });
      if (!res.ok) return { error: `GitHub answered ${res.status}` };
      latest = JSON.parse(await res.text()).version;
      if (!parseVersion(latest)) return { error: "no version found on GitHub" };
      try { fs.writeFileSync(file, JSON.stringify({ slug, latest, checkedAt: now })); } catch {}
    }
    return { slug, current, latest, newer: isNewer(latest, current), install: detectInstall(root) };
  } catch (err) {
    return { error: err.message };
  }
}

// What to tell the user to do by hand.
export function updateHint(r) {
  const how = {
    git: "run `git pull && npm install` in the CraftLand-MCP folder",
    global: `run \`npm install -g github:${r.slug}\``,
    npx: "delete the npx cache (README, Update and remove) and restart your client",
  }[r.install] ?? `install the newest version from https://github.com/${r.slug}`;
  return `update available: ${r.current} -> ${r.latest}. To update, ${how}, then restart your client. Set CRAFTLAND_AUTO_UPDATE=on to have it done for you.`;
}

const run = (cmd, args, opts) => new Promise((resolve) => {
  execFile(cmd, args, { timeout: 180000, windowsHide: true, shell: process.platform === "win32" && cmd === "npm", ...opts }, (err, stdout, stderr) => {
    resolve({ ok: !err, out: `${stdout}${stderr}`.trim() });
  });
});

// Apply an update, only for what can be done safely. Returns { applied, message }.
//   git     : `git pull --ff-only` (only when the working tree is clean), then `npm install`
//   global  : `npm install -g github:<repo>`
//   npx     : removes this npx cache entry when the proxy exits, so the next start downloads the new version
// Nothing is changed in the running process.
export async function applyUpdate(r, { root = ROOT, runImpl = run, onExit = (fn) => process.once("exit", fn), rm = fs.rmSync } = {}) {
  if (r.install === "git") {
    const status = await runImpl("git", ["-C", root, "status", "--porcelain"]);
    if (!status.ok) return { applied: false, message: `git status failed: ${status.out}` };
    if (status.out) return { applied: false, message: "this clone has local changes, so it was not updated automatically (commit or stash them, then git pull)" };
    const pull = await runImpl("git", ["-C", root, "pull", "--ff-only"]);
    if (!pull.ok) return { applied: false, message: `git pull failed: ${pull.out}` };
    const inst = await runImpl("npm", ["install", "--no-audit", "--no-fund"], { cwd: root });
    if (!inst.ok) return { applied: false, message: `git pull worked but npm install failed: ${inst.out}` };
    return { applied: true, message: `updated to ${r.latest}; restart your client to use it` };
  }
  if (r.install === "global") {
    const inst = await runImpl("npm", ["install", "-g", `github:${r.slug}`]);
    return inst.ok ? { applied: true, message: `updated to ${r.latest}; restart your client to use it` } : { applied: false, message: `npm install -g failed: ${inst.out}` };
  }
  if (r.install === "npx") {
    const parts = root.split(path.sep);
    const i = parts.lastIndexOf("_npx");
    if (i < 0 || !parts[i + 1]) return { applied: false, message: "could not find the npx cache entry" };
    const entry = parts.slice(0, i + 2).join(path.sep) || path.sep;
    onExit(() => { try { rm(entry, { recursive: true, force: true }); } catch {} });
    return { applied: true, message: `${r.latest} will be downloaded the next time your client starts the proxy` };
  }
  return { applied: false, message: "this install type cannot be updated automatically" };
}

// Used at startup: check, log, and update when asked to. Never throws.
export async function startUpdateCheck(log, { env = process.env, ...opts } = {}) {
  if (!updateCheckEnabled(env)) return null;
  const r = await checkForUpdate({ env, ...opts });
  if (r.error) { log(`update check skipped: ${r.error}`); return r; }
  if (!r.newer) return r;
  if (!autoUpdateEnabled(env)) { log(updateHint(r)); return r; }
  log(`update available: ${r.current} -> ${r.latest}, updating (CRAFTLAND_AUTO_UPDATE=on)`);
  const done = await applyUpdate(r, opts);
  log(done.applied ? done.message : `automatic update did not run: ${done.message}. ${updateHint(r)}`);
  return { ...r, ...done };
}
