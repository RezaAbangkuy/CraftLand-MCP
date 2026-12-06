// Tests for `doctor`, run against the mock upstream server.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const entry = fileURLToPath(new URL("../src/index.js", import.meta.url));
const fake = fileURLToPath(new URL("./fake-upstream.js", import.meta.url));

const doctor = (extra) => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("CRAFTLAND_")));
  return spawnSync(process.execPath, [entry, "doctor"], { env: { CRAFTLAND_UPDATE_CHECK: "off", ...env, ...extra }, encoding: "utf8", timeout: 30000 });
};

const good = doctor({ CRAFTLAND_MCP_COMMAND: process.execPath, CRAFTLAND_MCP_ARGS: JSON.stringify([fake]) });
assert.equal(good.status, 0, good.stdout + good.stderr);
assert.match(good.stdout, /tools found/);

const none = doctor({});
assert.equal(none.status, 1);
assert.match(none.stdout, /no connection set/);

const badDir = doctor({ CRAFTLAND_PROJECT_DIR: "/does/not/exist" });
assert.match(badDir.stdout, /no Assets folder/);

const badHeaders = doctor({ CRAFTLAND_MCP_HEADERS: "secret-token" });
assert.equal(badHeaders.status, 1);
assert.doesNotMatch(badHeaders.stdout, /secret-token/);

console.log("doctor tests passed");
