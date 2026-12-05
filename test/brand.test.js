// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Guards the creator credit: every source file keeps its header, LICENSE and NOTICE exist,
// and the proxy's own tools carry the credit.
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { BRAND, TOOL_CREDIT, credit, signTool } from "../src/brand.js";

const root = fileURLToPath(new URL("../", import.meta.url));

const srcDir = root + "src/";
for (const f of fs.readdirSync(srcDir).filter((n) => n.endsWith(".js"))) {
  const head = fs.readFileSync(srcDir + f, "utf8").split("\n").slice(0, 6).join("\n");
  assert.ok(head.includes(BRAND.creator), `src/${f} is missing the creator header`);
}

for (const f of ["LICENSE", "NOTICE"]) assert.ok(fs.existsSync(root + f), `${f} is missing`);
assert.match(fs.readFileSync(root + "NOTICE", "utf8"), /RezaResduy/);
assert.match(fs.readFileSync(root + "LICENSE", "utf8"), /Apache License/);

const signed = signTool({ name: "x", description: "Does a thing." });
assert.ok(signed.description.startsWith("Does a thing."));
assert.ok(signed.description.includes(TOOL_CREDIT));
assert.equal(signTool(signed).description, signed.description); // signing twice changes nothing
assert.ok(signTool({ name: "y" }).description.includes(BRAND.creator)); // tool without a description
assert.match(credit(), /RezaResduy/);

console.log("brand tests passed");
