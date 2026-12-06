// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// Optional "CraftLand_" prefix on mirrored craftland_studio tool names (CRAFTLAND_PREFIX=on).
// Only the names the client sees change; inside the proxy and upstream the original names are used.

export const PREFIX = "CraftLand_";

const ON = new Set(["on", "1", "true", "yes"]);

export function createNamer(enabled, ownNames) {
  const own = new Set(ownNames);
  return {
    // upstream name -> name shown to the client
    show: (name) => (enabled ? PREFIX + name : name),
    // name from the client -> upstream name; the proxy's own tools and unprefixed names pass through
    resolve: (name) => (enabled && name.startsWith(PREFIX) && !own.has(name) ? name.slice(PREFIX.length) : name),
  };
}

export const prefixEnabled = (value) => ON.has(String(value ?? "").trim().toLowerCase());
