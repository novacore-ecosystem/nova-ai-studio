import { describe, expect, it } from "vitest";

import {
    resolveApplication,
    resolveFeature,
    resolveTenantDefault,
    type ResolutionInput,
} from "@/features/ai-configuration/routing-resolver";
import {
    ANY_FEATURE,
    type ModelDefinition,
    type ProviderInfo,
} from "@/services/ai/ai.types";

const provider = (
    key: string,
    over: Partial<ProviderInfo> = {}): ProviderInfo => ({
    key,
    name: key,
    description: "",
    platformManaged: true,
    enabled: true,
    credential: {
        status: "NotConfigured",
        hint: "",
        baseUrl: "",
        verification: "Unverified",
        verifiedAt: null,
        updatedAt: null,
    },
    ...over,
});

const model = (
    providerKey: string,
    name: string,
    tier: ModelDefinition["tier"]): ModelDefinition => ({
    provider: providerKey,
    model: name,
    displayName: name,
    tier,
    capabilities: ["chat"],
    contextWindow: 1000,
    maxOutputTokens: 100,
    inputPricePerMillion: 1,
    outputPricePerMillion: 2,
    enabled: true,
});

const base = (): ResolutionInput => ({
    defaults: {
        selection: {
            provider: null,
            model: null,
            credentialSource: "Platform",
            tier: null,
        },
        fallback: { enabled: false, provider: null, model: null },
        updatedAt: null,
    },
    overrides: [],
    providers: [provider("alpha"), provider("beta")],
    models: [
        model("alpha", "alpha-small", "Economy"),
        model("alpha", "alpha-std", "Standard"),
        model("beta", "beta-pro", "Advanced"),
    ],
    profiles: [
        {
            key: "reasoning",
            name: "Reasoning",
            description: "",
            tier: "Advanced",
        },
    ],
    applications: [
        {
            key: "app",
            name: "App",
            description: "",
            features: [
                {
                    key: "chat",
                    name: "Chat",
                    description: "",
                    profile: "reasoning",
                },
            ],
        },
    ],
});

describe(
    "resolveTenantDefault",
    () => {
        it(
            "falls back to the platform default when nothing is configured",
            () => {
                const result = resolveTenantDefault(base());
                expect(result.level).toBe("platform");
                expect(result.model?.tier).toBe("Standard");
                expect(result.modelFromTier).toBe(true);
            });

        it(
            "uses the tenant default when a provider is chosen",
            () => {
                const input = base();
                input.defaults.selection = {
                    provider: "beta",
                    model: "beta-pro",
                    credentialSource: "Platform",
                    tier: "Advanced",
                };
                const result = resolveTenantDefault(input);
                expect(result.level).toBe("tenant");
                expect(result.model?.model).toBe("beta-pro");
            });

        it(
            "reports a missing tenant key as an error",
            () => {
                const input = base();
                input.defaults.selection = {
                    provider: "alpha",
                    model: "alpha-std",
                    credentialSource: "Tenant",
                    tier: null,
                };
                const result = resolveTenantDefault(input);
                expect(result.issues.some(i => i.severity === "error")).toBe(true);
            });
    });

describe(
    "resolveFeature",
    () => {
        const override = (feature: string, model: string) => ({
            id: `ov-${feature}`,
            application: "app",
            feature,
            selection: {
                provider: "alpha",
                model,
                credentialSource: "Platform" as const,
                tier: null,
            },
            updatedAt: "2026-01-01T00:00:00.000Z",
        });

        it(
            "prefers the function override over the application override",
            () => {
                const input = base();
                input.overrides = [
                    override(ANY_FEATURE, "alpha-small"),
                    override("chat", "alpha-std"),
                ];
                const result = resolveFeature(input, "app", "chat");
                expect(result.level).toBe("function");
                expect(result.model?.model).toBe("alpha-std");
            });

        it(
            "uses the application override when the function has none",
            () => {
                const input = base();
                input.overrides = [override(ANY_FEATURE, "alpha-small")];
                const result = resolveFeature(input, "app", "chat");
                expect(result.level).toBe("application");
                expect(resolveApplication(input, "app").model?.model).toBe(
                    "alpha-small",
                );
            });

        it(
            "picks the model from the task profile tier when nothing is named",
            () => {
                const result = resolveFeature(base(), "app", "chat");
                expect(result.model?.tier).toBe("Standard");
                expect(result.profile?.key).toBe("reasoning");
            });
    });
