import type {
    AccessRequest,
    ActivityEvent,
    ApplicationDefinition,
    ComposedContext,
    ConfigurationDraftInput,
    ContextAssignment,
    ContextConfiguration,
    DefaultConfiguration,
    MarketplacePackage,
    ModelDefinition,
    PackageCategory,
    PackageDraft,
    PackageImport,
    PlaygroundRequest,
    PlaygroundResult,
    ProviderInfo,
    PublishRequest,
    RoutingOverride,
    RoutingSnapshot,
    SaveAssignmentRequest,
    SaveConfigurationRequest,
    SaveCredentialRequest,
    SaveDraftRequest,
    SaveOverrideRequest,
    UsageReport,
} from "@/services/ai/ai.types";

/** Providers, model catalog, defaults and routing */
export interface AiConfigurationService {
    listProviders(): Promise<ProviderInfo[]>;
    setProviderEnabled(key: string, enabled: boolean): Promise<ProviderInfo>;
    saveCredential(request: SaveCredentialRequest): Promise<ProviderInfo>;
    removeCredential(provider: string): Promise<ProviderInfo>;
    verifyCredential(provider: string): Promise<ProviderInfo>;
    listModels(): Promise<ModelDefinition[]>;
    setModelEnabled(
        provider: string,
        model: string,
        enabled: boolean): Promise<ModelDefinition>;
    getDefaults(): Promise<DefaultConfiguration>;
    saveDefaults(value: DefaultConfiguration): Promise<DefaultConfiguration>;
    getRouting(): Promise<RoutingSnapshot>;
    saveOverride(request: SaveOverrideRequest): Promise<RoutingOverride>;
    removeOverride(id: string): Promise<void>;
}

/** Context configurations and their assignment to application features */
export interface ContextConfigurationService {
    list(): Promise<ContextConfiguration[]>;
    get(id: string): Promise<ContextConfiguration>;
    create(request: SaveConfigurationRequest): Promise<ContextConfiguration>;
    update(
        id: string,
        request: SaveConfigurationRequest): Promise<ContextConfiguration>;
    rename(id: string, name: string): Promise<ContextConfiguration>;
    duplicate(id: string): Promise<ContextConfiguration>;
    setArchived(id: string, archived: boolean): Promise<ContextConfiguration>;
    compose(input: ConfigurationDraftInput): Promise<ComposedContext>;
    listAssignments(): Promise<ContextAssignment[]>;
    saveAssignment(request: SaveAssignmentRequest): Promise<ContextAssignment>;
    setAssignmentActive(
        id: string,
        isActive: boolean): Promise<ContextAssignment>;
    removeAssignment(id: string): Promise<void>;
    listApplications(): Promise<ApplicationDefinition[]>;
}

/** Packages, publishing, access requests and imports */
export interface MarketplaceService {
    listCategories(): Promise<PackageCategory[]>;
    listPackages(): Promise<MarketplacePackage[]>;
    getPackage(id: string): Promise<MarketplacePackage>;
    listDrafts(): Promise<PackageDraft[]>;
    saveDraft(request: SaveDraftRequest): Promise<PackageDraft>;
    deleteDraft(id: string): Promise<void>;
    publish(request: PublishRequest): Promise<MarketplacePackage>;
    setWithdrawn(id: string, withdrawn: boolean): Promise<MarketplacePackage>;
    listRequests(): Promise<AccessRequest[]>;
    requestAccess(
        packageId: string,
        version: string,
        message: string): Promise<AccessRequest>;
    decide(
        id: string,
        approve: boolean,
        note: string): Promise<AccessRequest>;
    cancelRequest(id: string): Promise<AccessRequest>;
    /** Mock only: lets a developer play the publisher of an outgoing request */
    simulatePublisherDecision(
        id: string,
        approve: boolean): Promise<AccessRequest>;
    listImports(): Promise<PackageImport[]>;
    importPackage(packageId: string, version: string): Promise<PackageImport>;
}

export interface InsightsService {
    getUsage(): Promise<UsageReport>;
    listActivity(): Promise<ActivityEvent[]>;
}

export interface PlaygroundService {
    run(request: PlaygroundRequest): Promise<PlaygroundResult>;
}
