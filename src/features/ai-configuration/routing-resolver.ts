import {
    ANY_FEATURE,
    type ApplicationDefinition,
    type CredentialSource,
    type DefaultConfiguration,
    type ModelDefinition,
    type ModelSelection,
    type ModelTier,
    type ProviderInfo,
    type RoutingOverride,
    type TaskProfile,
} from "@/services/ai/ai.types";

export type ResolutionLevel =
    "function" | "application" | "tenant" | "platform";

export interface ResolutionIssue {
    severity: "error" | "warning";
    message: string;
}

export interface Resolution {
    level: ResolutionLevel;
    selection: ModelSelection;
    provider: ProviderInfo | undefined;
    model: ModelDefinition | undefined;
    credentialSource: CredentialSource;
    /** True when the model was chosen from a tier because none was named */
    modelFromTier: boolean;
    profile: TaskProfile | undefined;
    issues: ResolutionIssue[];
}

export interface ResolutionInput {
    defaults: DefaultConfiguration;
    overrides: RoutingOverride[];
    providers: ProviderInfo[];
    models: ModelDefinition[];
    profiles: TaskProfile[];
    applications: ApplicationDefinition[];
}

const PLATFORM_TIER: ModelTier = "Standard";

const TIER_ORDER: ModelTier[] = ["Economy", "Standard", "Advanced", "Premium"];

function canServe(provider: ProviderInfo, source: CredentialSource): boolean {
    return source === "Platform"
        ? provider.platformManaged
        : provider.credential.status === "Configured";
}

function pickByTier(
    input: ResolutionInput,
    tier: ModelTier,
    source: CredentialSource,
    preferredProvider: string | null): ModelDefinition | undefined {
    const usable = input.models.filter(m => {
        const provider = input.providers.find(p => p.key === m.provider);
        return m.enabled && provider?.enabled && canServe(provider, source);
    });
    const exact = usable.filter(m => m.tier === tier);
    const pool = exact.length
        ? exact
        : [...usable].sort(
              (a, b) =>
                  Math.abs(
                      TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(tier),
                  ) -
                  Math.abs(
                      TIER_ORDER.indexOf(b.tier) - TIER_ORDER.indexOf(tier),
                  ),
          );
    return pool.find(m => m.provider === preferredProvider) ?? pool[0];
}

function inspect(
    input: ResolutionInput,
    selection: ModelSelection,
    model: ModelDefinition | undefined): ResolutionIssue[] {
    const issues: ResolutionIssue[] = [];
    const provider = input.providers.find(
        p => p.key === (model?.provider ?? selection.provider),
    );

    if (!model) {
        issues.push({
            severity: "error",
            message: "No enabled model matches this configuration",
        });
        return issues;
    }
    if (!model.enabled)
        issues.push({
            severity: "error",
            message: `${model.displayName} is disabled`,
        });
    if (provider && !provider.enabled)
        issues.push({
            severity: "error",
            message: `${provider.name} is disabled`,
        });
    if (provider && selection.credentialSource === "Tenant") {
        if (provider.credential.status !== "Configured")
            issues.push({
                severity: "error",
                message: `No tenant key saved for ${provider.name}`,
            });
        else if (provider.credential.verification === "SimulatedFailed")
            issues.push({
                severity: "warning",
                message: `The last key check for ${provider.name} failed`,
            });
        else if (provider.credential.verification === "Unverified")
            issues.push({
                severity: "warning",
                message: `The ${provider.name} key was never checked`,
            });
    }
    if (
        provider &&
        selection.credentialSource === "Platform" &&
        !provider.platformManaged
    )
        issues.push({
            severity: "error",
            message: `${provider.name} is not served with a platform key`,
        });
    return issues;
}

function resolveSelection(
    input: ResolutionInput,
    selection: ModelSelection,
    level: ResolutionLevel,
    profile: TaskProfile | undefined): Resolution {
    const named = selection.model
        ? input.models.find(
              m =>
                  m.model === selection.model &&
                  m.provider === selection.provider,
          )
        : undefined;
    const tier = selection.tier ?? profile?.tier ?? PLATFORM_TIER;
    const model =
        named ??
        (selection.model
            ? undefined
            : pickByTier(
                  input,
                  tier,
                  selection.credentialSource,
                  selection.provider));

    return {
        level,
        selection,
        provider: input.providers.find(
            p => p.key === (model?.provider ?? selection.provider),
        ),
        model,
        credentialSource: selection.credentialSource,
        modelFromTier: !selection.model && !!model,
        profile,
        issues: inspect(input, selection, model),
    };
}

/** Effective configuration of the tenant when no application asks for more */
export function resolveTenantDefault(input: ResolutionInput): Resolution {
    const hasDefault =
        !!input.defaults.selection.provider || !!input.defaults.selection.tier;
    const selection: ModelSelection = hasDefault
        ? input.defaults.selection
        : {
              provider: null,
              model: null,
              credentialSource: "Platform",
              tier: PLATFORM_TIER,
          };
    return resolveSelection(
        input,
        selection,
        hasDefault ? "tenant" : "platform",
        undefined);
}

export function profileOf(
    input: ResolutionInput,
    application: string,
    feature: string): TaskProfile | undefined {
    const key = input.applications
        .find(a => a.key === application)
        ?.features.find(f => f.key === feature)?.profile;
    return input.profiles.find(p => p.key === key);
}

/** Order of precedence: function override, application override, tenant default, platform */
export function resolveFeature(
    input: ResolutionInput,
    application: string,
    feature: string): Resolution {
    const profile = profileOf(input, application, feature);
    const own = input.overrides.find(
        o => o.application === application && o.feature === feature,
    );
    if (own) return resolveSelection(
        input,
        own.selection,
        "function",
        profile);

    const app = input.overrides.find(
        o => o.application === application && o.feature === ANY_FEATURE,
    );
    if (app)
        return resolveSelection(
            input,
            app.selection,
            "application",
            profile);

    const tenant = resolveTenantDefault(input);
    return resolveSelection(
        input,
        tenant.selection,
        tenant.level,
        profile);
}

/** Effective configuration of an application when no feature is named */
export function resolveApplication(
    input: ResolutionInput,
    application: string): Resolution {
    const app = input.overrides.find(
        o => o.application === application && o.feature === ANY_FEATURE,
    );
    if (app)
        return resolveSelection(
            input,
            app.selection,
            "application",
            undefined);
    return resolveTenantDefault(input);
}

export const LEVEL_LABEL: Record<ResolutionLevel, string> = {
    function: "Function override",
    application: "Application override",
    tenant: "Tenant default",
    platform: "Platform default",
};
