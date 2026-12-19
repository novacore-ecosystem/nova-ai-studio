/** Permission keys of the AI service */
export const Permissions = {
    Model: { View: "ai-model:view", Manage: "ai-model:manage" },
    Config: { View: "ai-config:view", Manage: "ai-config:manage" },
    Execute: "ai:execute",
    Context: { View: "ai-context:view", Manage: "ai-context:manage" },
    Package: { View: "ai-package:view", Manage: "ai-package:manage" },
    Marketplace: {
        Browse: "ai-marketplace:browse",
        Share: "ai-marketplace:share",
    },
} as const;

export const ALL_PERMISSIONS: string[] = [
    Permissions.Model.View,
    Permissions.Model.Manage,
    Permissions.Config.View,
    Permissions.Config.Manage,
    Permissions.Execute,
    Permissions.Context.View,
    Permissions.Context.Manage,
    Permissions.Package.View,
    Permissions.Package.Manage,
    Permissions.Marketplace.Browse,
    Permissions.Marketplace.Share,
];
