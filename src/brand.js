// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// The creator credit lives here, in one place. At runtime it is shown in the startup log, at the end
// of `doctor`, and in the description of every CraftLand_* tool. Anyone can hide those runtime lines with
// CRAFTLAND_CREDIT=off. The notices in the source files, LICENSE and NOTICE are not affected: they
// stay with every copy. Results of mirrored Craftland tools are never touched, so the proxy stays
// transparent for the data your agent works with.

export const BRAND = {
  name: "CraftLand MCP",
  creator: "RezaResduy",
  github: "https://github.com/RezaAbangkuy",
  repo: "https://github.com/RezaAbangkuy/CraftLand-MCP",
};

export const THANKS = "Thank you for using CraftLand MCP! Terima kasih sudah memakainya.";

const OFF_VALUES = new Set(["off", "0", "false", "no", "hide"]);

// The runtime credit is on unless CRAFTLAND_CREDIT is set to off (or 0, false, no, hide).
export const creditEnabled = (env = process.env) => !OFF_VALUES.has(String(env.CRAFTLAND_CREDIT ?? "").trim().toLowerCase());

// One line for logs and CLI output.
export const credit = () => `${BRAND.name} created by ${BRAND.creator} (${BRAND.github}). ${THANKS}`;

// Print the credit line with the given function, unless the user turned it off.
export function showCredit(print, env = process.env) {
  if (creditEnabled(env)) print(credit());
}

// Short line added to the description of the proxy's own tools.
export const TOOL_CREDIT = `${BRAND.name} by ${BRAND.creator}. ${THANKS}`;

// Returns a copy of the tool with the credit appended; signing twice changes nothing.
// With `enabled` false the tool is returned as it is.
export function signTool(tool, enabled = creditEnabled()) {
  if (!enabled) return tool;
  const description = tool.description ?? "";
  if (description.includes(TOOL_CREDIT)) return tool;
  return { ...tool, description: `${description} [${TOOL_CREDIT}]`.trim() };
}
