// Regression tests for bugs found in review: UTF-8 safety, lost console reads, retry of changing tools,
// paths with spaces, a wrong project folder, and two projects with the same folder name.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { assertInside, readText } from "../src/files.js";
import { handleDiag } from "../src/diagnose.js";
import { isWrite } from "../src/extras.js";
import { searchAssets } from "../src/search.js";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cl-bugs-"));
const mkProject = (...parts) => { const d = path.join(tmp, ...parts); fs.mkdirSync(path.join(d, "Assets"), { recursive: true }); return d; };

// 1. a file that is not valid UTF-8 is refused; a UTF-8 BOM is kept
const bad = path.join(tmp, "latin1.txt");
fs.writeFileSync(bad, Buffer.from([0x68, 0xe9, 0x6c, 0x6c, 0x6f]));
await assert.rejects(readText(bad), /not a UTF-8 text file/);
const bom = path.join(tmp, "bom.txt");
fs.writeFileSync(bom, Buffer.from("\ufeffhi", "utf8"));
assert.equal(await readText(bom), "\ufeffhi");
assert.equal(await readText(path.join(tmp, "missing.txt")), null);

// 2. a failed console read must not move the "since last call" mark
const proj = mkProject("diag");
fs.mkdirSync(path.join(proj, "Assets/My Scripts"), { recursive: true });
fs.writeFileSync(path.join(proj, "Assets/My Scripts/a.fcg"), "one\ntwo broken\nthree\n");
const entry = { type: "error", category: "client", content: "boom at Assets/My Scripts/a.fcg:2", date: new Date().toISOString() };
let consoleDown = true;
const callTool = async ({ name }) => {
  if (name !== "game-console-get-logs") return { isError: true, content: [{ type: "text", text: "unknown" }] };
  return consoleDown
    ? { isError: true, content: [{ type: "text", text: "console busy" }] }
    : { content: [{ type: "text", text: JSON.stringify([entry]) }] };
};
const state = { lastRun: Date.now() - 60000 };
const ctx = { callTool, projectDir: proj, logDelayMs: 0, state };
const before = state.lastRun;
const first = (await handleDiag("CraftLand_diagnose", {}, ctx)).content[0].text;
assert.match(first, /could not be read/);
assert.equal(state.lastRun, before, "failed read must not move the mark");
consoleDown = false;
const second = (await handleDiag("CraftLand_diagnose", {}, ctx)).content[0].text;
assert.match(second, /boom at/, "the entry must still be there on the next call");
assert.ok(state.lastRun > before);

// 4. folder names with spaces still give file and line, with the source around it
assert.match(second, /file: Assets\/My Scripts\/a\.fcg:2/);
assert.match(second, /> 2 \| two broken/);

// 3. tools that change something are never repeated after a lost link
for (const n of ["requirement-intake-report", "log-clear", "game-reset", "event-subscribe"]) assert.equal(isWrite(n), true, n);
assert.equal(isWrite("scene-map-list"), false);

// 5. a wrong CRAFTLAND_PROJECT_DIR says so instead of "no matching files"
const noAssets = path.join(tmp, "not-a-project");
fs.mkdirSync(noAssets);
const r5 = await searchAssets({ ext: "fcg" }, { projectDir: noAssets, searchDirs: [] }, assertInside);
assert.equal(r5.isError, true);
assert.match(r5.content[0].text, /no Assets folder/);

// 6. two projects with the same folder name: the full path picks one
const a = mkProject("a", "Game");
const b = mkProject("b", "Game");
fs.writeFileSync(path.join(a, "Assets/one.fcg"), "x");
fs.writeFileSync(path.join(b, "Assets/two.fcg"), "x");
const sctx = { projectDir: a, searchDirs: [b] };
const both = (await searchAssets({ ext: "fcg" }, sctx, assertInside)).content[0].text;
assert.match(both, /one\.fcg/);
assert.match(both, /two\.fcg/);
const onlyB = (await searchAssets({ ext: "fcg", project: b }, sctx, assertInside)).content[0].text;
assert.match(onlyB, /two\.fcg/);
assert.doesNotMatch(onlyB, /one\.fcg/);

console.log("bug tests passed");
