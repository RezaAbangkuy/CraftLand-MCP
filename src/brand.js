// CraftLand MCP, created by RezaResduy (https://github.com/RezaAbangkuy)
// Copyright 2026 RezaResduy. Licensed under the Apache License 2.0 (see LICENSE and NOTICE).
// Thank you for using CraftLand MCP! Please keep this notice.
//
// The creator credit lives here, in one place. It is shown in the startup log, at the end of
// `doctor`, and in the description of every proxy_* tool. Results of mirrored Craftland tools
// are never touched, so the proxy stays transparent for the data your agent works with.

export const BRAND = {
  name: "CraftLand MCP",
  creator: "RezaResduy",
  github: "https://github.com/RezaAbangkuy",
  repo: "https://github.com/RezaAbangkuy/CraftLand-MCP",
};

export const THANKS = "Thank you for using CraftLand MCP! Terima kasih sudah memakainya.";

// One line for logs and CLI output.
export const credit = () => `${BRAND.name} created by ${BRAND.creator} (${BRAND.github}). ${THANKS}`;

// Short line added to the description of the proxy's own tools.
export const TOOL_CREDIT = `${BRAND.name} by ${BRAND.creator}. ${THANKS}`;

// Returns a copy of the tool with the credit appended; signing twice changes nothing.
export function signTool(tool) {
  const description = tool.description ?? "";
  if (description.includes(TOOL_CREDIT)) return tool;
  return { ...tool, description: `${description} [${TOOL_CREDIT}]`.trim() };
}
