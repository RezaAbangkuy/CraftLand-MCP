import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { handleDiag } from "../src/diagnose.js";

const proj = fs.mkdtempSync(path.join(os.tmpdir(), "cl-diag-"));
fs.mkdirSync(path.join(proj, "Assets/ECA"), { recursive: true });
fs.writeFileSync(path.join(proj, "Assets/ECA/a.fcg"), "line1\r\nline2 broken\r\nline3\r\nline4\r\n");
fs.writeFileSync(path.join(proj, "secret.txt"), "TOP-SECRET");

const now = Date.now();
const iso = (msAgo) => new Date(now - msAgo).toISOString();
const LOGS = [
  { type: "error", category: "client", content: "attempt to index nil at Assets/ECA/a.fcg:2", date: iso(30000) },
  { type: "error", category: "client", content: "attempt to index nil at Assets/ECA/a.fcg:2", date: iso(20000) },
  { type: "error", category: "build", content: "no file mentioned here", date: iso(25000), pin: { gfileId: "g-1", entityId: "e-9" } },
  { type: "error", category: "server", content: "bad path Assets/../secret.txt:1", date: iso(10000) },
  { type: "error", category: "client", content: "ancient failure", date: iso(3 * 3600 * 1000) },
  { type: "warning", category: "client", content: "just a warning", date: iso(5000) },
];

// stub for the proxy's callTool: records every call, answers like the editor would
const calls = [];
let buildOk = true;
const callTool = async ({ name, arguments: a }) => {
  calls.push(name);
  if (name === "game-console-get-logs") {
    let l = LOGS.filter((x) => x.type === a.type);
    if (a.category) l = l.filter((x) => x.category === a.category);
    if (a.keyword) l = l.filter((x) => x.content.toLowerCase().includes(a.keyword.toLowerCase()));
    return { content: [{ type: "text", text: JSON.stringify(l) }] };
  }
  if (name === "game-build") return buildOk ? { content: [{ type: "text", text: `built ${a.buildConfig}` }] } : { isError: true, content: [{ type: "text", text: "compile failed" }] };
  if (name === "camera-screenshot") return { content: [{ type: "image", data: "AAAA", mimeType: "image/png" }] };
  if (name === "ui-snapshot") throw new Error("Tool ui-snapshot is blocked by CRAFTLAND_DENY");
  return { isError: true, content: [{ type: "text", text: "unknown " + name }] };
};
const mk = (extra = {}) => ({ callTool, projectDir: proj, logDelayMs: 0, state: { lastRun: now - 60000 }, ...extra });
const run = async (args, ctx = mk()) => handleDiag("CraftLand_diagnose", args, ctx);
const body = (r) => r.content[0].text;

// 1. default: errors since the last run, repeats grouped, source shown around the line, warnings and old entries left out
let r = await run({});
assert.ok(!r.isError, body(r));
assert.match(body(r), /3 distinct issue\(s\) from 4 entries \(3 error, 0 warning\)/);
assert.match(body(r), /1\. \[error x2\] client: attempt to index nil at Assets\/ECA\/a\.fcg:2/);
assert.match(body(r), /file: Assets\/ECA\/a\.fcg:2\n     1 \| line1\n   > 2 \| line2 broken\n     3 \| line3\n     4 \| line4/);
assert.match(body(r), /pinned to gfileId g-1, entity e-9/);
assert.ok(!/ancient|just a warning/.test(body(r)));
assert.match(body(r), /Next: fix the files with CraftLand_write_asset/);

// 2. a path that escapes Assets/ is reported but its file is never read
assert.match(body(r), /file: Assets\/\.\.\/secret\.txt:1/);
assert.ok(!body(r).includes("TOP-SECRET"));

// 3. since: "all" brings back old entries, minutes limit it, types adds warnings, context narrows the snippet
assert.match(body(await run({ since: "all" })), /ancient failure/);
assert.ok(!/ancient/.test(body(await run({ since: 5 }))));
assert.match(body(await run({ types: ["error", "warning"] })), /\[warning\] client: just a warning/);
r = await run({ context: 0 });
assert.match(body(r), /> 2 \| line2 broken/);
assert.ok(!/line1|line3/.test(body(r)));

// 4. category and keyword filters go to the editor
assert.match(body(await run({ category: "server" })), /1 distinct issue/);
assert.match(body(await run({ keyword: "NIL" })), /\[error x2\]/);

// 5. the "last" cursor moves: a second call sees nothing new
const ctx = mk();
await run({}, ctx);
r = await run({}, ctx);
assert.match(body(r), /no error entries/);
assert.match(body(r), /Play the map, then call CraftLand_diagnose again/);

// 6. build runs first, then the console is read, and the build only reports entries from that build
calls.length = 0;
r = await run({ build: "debug" });
assert.equal(calls[0], "game-build");
assert.ok(calls.indexOf("game-console-get-logs") > 0);
assert.match(body(r), /build \(debug\): ok\n  built debug/);
assert.match(body(r), /no error entries/); // all stub logs predate the build
buildOk = false;
assert.match(body(await run({ build: "release" })), /build \(release\): FAILED\n  compile failed/);
buildOk = true;

// 7. screenshots: images are passed through, a failing one is noted without failing the report
r = await run({ screenshot: true, ui: true });
assert.ok(r.content.some((c) => c.type === "image"));
assert.match(body(r), /ui-snapshot failed: Tool ui-snapshot is blocked/);

// 8. without a project folder there is still a report, only no snippet
r = await run({}, mk({ projectDir: undefined }));
assert.match(body(r), /file: Assets\/ECA\/a\.fcg:2/);
assert.ok(!/line2 broken/.test(body(r)));

// 9. unreadable console and bad arguments
const broken = mk({ callTool: async () => { throw new Error("upstream down"); } });
assert.match(body(await run({}, broken)), /console: could not be read \(upstream down\)/);
for (const bad of [{ build: "nope" }, { types: [] }, { types: ["info"] }, { since: "yesterday" }, { since: -3 }]) {
  assert.equal((await run(bad)).isError, true, JSON.stringify(bad));
}

// 10. limit on how many issues are listed
assert.match(body(await run({ maxIssues: 1 })), /\.\.\. 2 more issue\(s\)/);

fs.rmSync(proj, { recursive: true, force: true });
console.log("diagnose tests passed");
