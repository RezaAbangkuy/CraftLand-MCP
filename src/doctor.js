// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// `craftland-mcp doctor`: check the setup without starting the proxy.
import fs from "node:fs";
import path from "node:path";
import { showCredit } from "./brand.js";
import { createNamer } from "./prefix.js";
import { checkForUpdate, updateCheckEnabled, updateHint } from "./update.js";

// readConfig and connect come from index.js; passing them in avoids a circular import.
export async function runDoctor({ readConfig, connect, print = console.log }) {
  let failed = 0;
  const ok = (m) => print(`[ok]   ${m}`);
  const warn = (m) => print(`[warn] ${m}`);
  const fail = (m) => { failed++; print(`[fail] ${m}`); };

  const major = Number(process.versions.node.split(".")[0]);
  (major >= 20 ? ok : fail)(`Node.js ${process.versions.node} (needs 20 or newer)`);

  let cfg;
  try {
    cfg = readConfig();
  } catch (err) {
    fail(`config could not be read, check that CRAFTLAND_MCP_HEADERS is valid JSON: ${err.name}`);
    return 1;
  }

  if (!cfg.command && !cfg.url) {
    fail("no connection set: use CRAFTLAND_MCP_URL or CRAFTLAND_MCP_COMMAND");
  } else {
    let upstream;
    try {
      upstream = await connect(cfg);
      const names = [];
      let cursor;
      do {
        const res = await upstream.listTools(cursor ? { cursor } : undefined);
        names.push(...res.tools.map((t) => t.name));
        cursor = res.nextCursor;
      } while (cursor);
      ok(`connected via ${cfg.command ? "command" : "URL"}, ${names.length} tools found`);
      // with CRAFTLAND_PREFIX=on a deny entry may be written with the CraftLand_ prefix
      const namer = createNamer(cfg.prefix, []);
      const unknown = [...cfg.deny].filter((n) => !names.includes(namer.resolve(n)));
      if (unknown.length) warn(`CRAFTLAND_DENY lists unknown tools: ${unknown.join(", ")}`);
    } catch (err) {
      fail(`cannot reach the Craftland MCP server: ${err.message}`);
    } finally {
      await upstream?.close().catch(() => {});
    }
  }

  if (cfg.prefix) ok("CRAFTLAND_PREFIX is on: mirrored tools are listed as CraftLand_<name>");

  if (!cfg.projectDir) {
    warn("CRAFTLAND_PROJECT_DIR is not set, file tools are off (optional)");
  } else if (!fs.existsSync(path.join(cfg.projectDir, "Assets"))) {
    fail(`no Assets folder in ${cfg.projectDir}`);
  } else {
    ok("project folder has Assets/");
    const ignore = path.join(cfg.projectDir, ".gitignore");
    if (!fs.existsSync(ignore) || !fs.readFileSync(ignore, "utf8").includes(".craftland-mcp")) {
      warn("add .craftland-mcp/ to the project .gitignore");
    }
  }

  if (updateCheckEnabled()) {
    const u = await checkForUpdate({ force: true });
    if (u.error) warn(`could not check for a new version: ${u.error}`);
    else if (u.newer) warn(updateHint(u));
    else ok(`version ${u.current} is the newest`);
  }

  print(failed ? `${failed} problem(s) found` : "all checks passed");
  showCredit(print); // hidden when CRAFTLAND_CREDIT=off
  return failed ? 1 : 0;
}
