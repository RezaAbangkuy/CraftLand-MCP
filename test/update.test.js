// Tests for the update check and the automatic update (no real network: fetch is faked).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { applyUpdate, autoUpdateEnabled, checkForUpdate, detectInstall, isNewer, repoSlug, startUpdateCheck, updateCheckEnabled, updateHint } from "../src/update.js";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "craftland-update-"));
const mkRoot = (version, repository = "git+https://github.com/Someone/CraftLand-MCP.git") => {
  const root = fs.mkdtempSync(path.join(tmp, "root-"));
  fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ name: "craftland-mcp", version, repository: { type: "git", url: repository } }));
  return root;
};
const fakeFetch = (version, calls = []) => async (url) => {
  calls.push(url);
  return { ok: true, status: 200, text: async () => JSON.stringify({ version }) };
};

// ---- versions and config ----
assert.equal(isNewer("0.6.0", "0.5.0"), true);
assert.equal(isNewer("0.10.0", "0.9.9"), true);
assert.equal(isNewer("1.0.0", "0.99.99"), true);
assert.equal(isNewer("0.5.0", "0.5.0"), false);
assert.equal(isNewer("0.4.9", "0.5.0"), false);
assert.equal(isNewer("garbage", "0.5.0"), false);
assert.equal(repoSlug({ repository: { url: "git+https://github.com/RezaAbangkuy/CraftLand-MCP.git" } }), "RezaAbangkuy/CraftLand-MCP");
assert.equal(repoSlug({ repository: "https://github.com/a/b" }), "a/b");
assert.equal(repoSlug({}), null);
assert.equal(updateCheckEnabled({}), true);
assert.equal(updateCheckEnabled({ CRAFTLAND_UPDATE_CHECK: "off" }), false);
assert.equal(autoUpdateEnabled({}), false);
assert.equal(autoUpdateEnabled({ CRAFTLAND_AUTO_UPDATE: "on" }), true);
assert.equal(detectInstall(path.join(tmp, "x", "_npx", "abc", "node_modules", "craftland-mcp")), "npx");
assert.equal(detectInstall(tmp), "unknown");

// ---- check: newer, same, cache, failures ----
{
  const root = mkRoot("0.5.0"), calls = [], dir = fs.mkdtempSync(path.join(tmp, "state-"));
  const r = await checkForUpdate({ root, fetchImpl: fakeFetch("0.6.0", calls), tmpDir: dir, now: 1000 });
  assert.equal(r.newer, true);
  assert.equal(r.latest, "0.6.0");
  assert.equal(calls[0], "https://raw.githubusercontent.com/Someone/CraftLand-MCP/main/package.json"); // a fork checks itself
  await checkForUpdate({ root, fetchImpl: fakeFetch("0.6.0", calls), tmpDir: dir, now: 2000 });
  assert.equal(calls.length, 1, "second check inside 12 hours uses the remembered answer");
  await checkForUpdate({ root, fetchImpl: fakeFetch("0.6.0", calls), tmpDir: dir, now: 1000 + 13 * 3600 * 1000 });
  assert.equal(calls.length, 2, "after 12 hours GitHub is asked again");
  await checkForUpdate({ root, fetchImpl: fakeFetch("0.6.0", calls), tmpDir: dir, now: 3000, force: true });
  assert.equal(calls.length, 3, "force skips the remembered answer");
  assert.match(updateHint({ ...r, install: "git" }), /git pull/);
  assert.match(updateHint({ ...r, install: "global" }), /npm install -g github:Someone\/CraftLand-MCP/);
}
{
  const same = await checkForUpdate({ root: mkRoot("0.5.0"), fetchImpl: fakeFetch("0.5.0"), tmpDir: fs.mkdtempSync(path.join(tmp, "s-")) });
  assert.equal(same.newer, false);
  const offline = await checkForUpdate({ root: mkRoot("0.5.0"), fetchImpl: async () => { throw new Error("offline"); }, tmpDir: fs.mkdtempSync(path.join(tmp, "s-")) });
  assert.equal(offline.error, "offline");
  const http404 = await checkForUpdate({ root: mkRoot("0.5.0"), fetchImpl: async () => ({ ok: false, status: 404 }), tmpDir: fs.mkdtempSync(path.join(tmp, "s-")) });
  assert.match(http404.error, /404/);
  const noRepo = await checkForUpdate({ root: mkRoot("0.5.0", "not a github url"), fetchImpl: fakeFetch("9.9.9"), tmpDir: fs.mkdtempSync(path.join(tmp, "s-")) });
  assert.match(noRepo.error, /no GitHub repository/);
}

// ---- startUpdateCheck: notify only by default, silent when off ----
{
  const lines = [], opts = (env) => ({ env, root: mkRoot("0.5.0"), fetchImpl: fakeFetch("0.6.0"), tmpDir: fs.mkdtempSync(path.join(tmp, "s-")) });
  await startUpdateCheck((m) => lines.push(m), opts({}));
  assert.equal(lines.length, 1);
  assert.match(lines[0], /update available: 0\.5\.0 -> 0\.6\.0/);
  lines.length = 0;
  const off = await startUpdateCheck((m) => lines.push(m), opts({ CRAFTLAND_UPDATE_CHECK: "off" }));
  assert.equal(off, null);
  assert.equal(lines.length, 0, "no log and no network call when the check is off");
}

// ---- auto update, git clone: a real local repository ----
{
  const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } });
  const origin = path.join(tmp, "origin"); fs.mkdirSync(origin);
  git(origin, "init", "-q", "-b", "main");
  fs.writeFileSync(path.join(origin, "package.json"), JSON.stringify({ name: "x", version: "0.5.0" }));
  git(origin, "add", "."); git(origin, "commit", "-q", "-m", "one");
  const clone = path.join(tmp, "clone");
  git(tmp, "clone", "-q", origin, clone);
  fs.writeFileSync(path.join(origin, "package.json"), JSON.stringify({ name: "x", version: "0.6.0" }));
  git(origin, "commit", "-qam", "two");
  const r = { install: "git", current: "0.5.0", latest: "0.6.0", slug: "a/b" };
  const calls = [];
  // npm install is faked: this test is about git
  const runImpl = async (cmd, args, opts) => {
    if (cmd === "npm") { calls.push("npm"); return { ok: true, out: "" }; }
    try { return { ok: true, out: execFileSync(cmd, args, { encoding: "utf8", ...opts }).trim() }; } catch (e) { return { ok: false, out: String(e.stderr || e.message) }; }
  };
  // local changes: refuse, change nothing
  fs.writeFileSync(path.join(clone, "mine.txt"), "wip");
  const refused = await applyUpdate(r, { root: clone, runImpl });
  assert.equal(refused.applied, false);
  assert.match(refused.message, /local changes/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(clone, "package.json"), "utf8")).version, "0.5.0");
  fs.rmSync(path.join(clone, "mine.txt"));
  // clean: pulls
  const done = await applyUpdate(r, { root: clone, runImpl });
  assert.equal(done.applied, true, done.message);
  assert.equal(JSON.parse(fs.readFileSync(path.join(clone, "package.json"), "utf8")).version, "0.6.0");
  assert.deepEqual(calls, ["npm"]);
}

// ---- auto update, npx: the cache entry is removed on exit, not right away ----
{
  const entry = path.join(tmp, "npxcache", "_npx", "abc123");
  const root = path.join(entry, "node_modules", "craftland-mcp");
  fs.mkdirSync(root, { recursive: true });
  let onExit, removed;
  const r = { install: "npx", current: "0.5.0", latest: "0.6.0", slug: "a/b" };
  const done = await applyUpdate(r, { root, onExit: (fn) => { onExit = fn; }, rm: (p) => { removed = p; } });
  assert.equal(done.applied, true);
  assert.equal(removed, undefined, "nothing is deleted while the proxy runs");
  onExit();
  assert.equal(removed, entry, "only this one _npx entry is removed");
  const unknown = await applyUpdate({ install: "unknown" }, { root: tmp });
  assert.equal(unknown.applied, false);
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log("update tests passed");
