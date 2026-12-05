// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Guards the creator credit: every source file keeps its header, LICENSE and NOTICE exist,
// the proxy's own tools carry the credit, and users can switch the runtime credit off.
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { BRAND, TOOL_CREDIT, credit, creditEnabled, showCredit, signTool } from "../src/brand.js";

const root = fileURLToPath(new URL("../", import.meta.url));

// 1. source headers, LICENSE and NOTICE stay in the repository whatever the runtime setting is
const srcDir = root + "src/";
for (const f of fs.readdirSync(srcDir).filter((n) => n.endsWith(".js"))) {
  const head = fs.readFileSync(srcDir + f, "utf8").split("\n").slice(0, 6).join("\n");
  assert.ok(head.includes(BRAND.creator), `src/${f} is missing the creator header`);
}
for (const f of ["LICENSE", "NOTICE"]) assert.ok(fs.existsSync(root + f), `${f} is missing`);
assert.match(fs.readFileSync(root + "NOTICE", "utf8"), /RezaResduy/);
assert.match(fs.readFileSync(root + "LICENSE", "utf8"), /Apache License/);

// 2. credit on tool descriptions
const signed = signTool({ name: "x", description: "Does a thing." }, true);
assert.ok(signed.description.startsWith("Does a thing."));
assert.ok(signed.description.includes(TOOL_CREDIT));
assert.equal(signTool(signed, true).description, signed.description); // signing twice changes nothing
assert.ok(signTool({ name: "y" }, true).description.includes(BRAND.creator)); // tool without a description
assert.match(credit(), /RezaResduy/);

// 3. the user can choose: CRAFTLAND_CREDIT=off hides the runtime credit
assert.equal(creditEnabled({}), true);
assert.equal(creditEnabled({ CRAFTLAND_CREDIT: "on" }), true);
for (const v of ["off", "OFF", "0", "false", "no", "hide", " off "]) assert.equal(creditEnabled({ CRAFTLAND_CREDIT: v }), false, v);
const plain = { name: "x", description: "Does a thing." };
assert.equal(signTool(plain, false), plain);
const shown = [];
showCredit((l) => shown.push(l), {});
assert.equal(shown.length, 1);
showCredit((l) => shown.push(l), { CRAFTLAND_CREDIT: "off" });
assert.equal(shown.length, 1);

console.log("brand tests passed");
