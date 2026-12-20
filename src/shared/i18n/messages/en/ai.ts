export const ai = {
  level: {
    function: "Function override",
    application: "Application override",
    tenant: "Tenant default",
    platform: "Platform default",
  },
  capability: {
    chat: "Chat",
    vision: "Vision",
    tools: "Tools",
    json: "JSON",
    reasoning: "Reasoning",
  },
  summary: {
    effectiveModel: "Effective model",
    noModel: "None available",
    yourKey: "Your key",
    platformKey: "Platform key",
    pickedFromTier: "picked from the {{tier}} tier",
    ready: "Ready to use",
    wouldFail:
      "Requests using this configuration would fail until the problems above are fixed.",
  },
} as const;
