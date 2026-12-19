// ---------- Models and providers ----------

export type CredentialSource = "Platform" | "Tenant";
export type ModelTier = "Economy" | "Standard" | "Advanced" | "Premium";
export type ModelCapability =
    "chat" | "vision" | "tools" | "json" | "reasoning";

export type CredentialStatus = "NotConfigured" | "Configured";
export type VerificationState =
    "Unverified" | "SimulatedOk" | "SimulatedFailed";

export interface ProviderCredentialState {
    status: CredentialStatus;
    /** Last characters of the saved secret; the secret itself is never kept */
    hint: string;
    baseUrl: string;
    verification: VerificationState;
    verifiedAt: string | null;
    updatedAt: string | null;
}

export interface ProviderInfo {
    key: string;
    name: string;
    description: string;
    /** The platform can serve this provider with its own key */
    platformManaged: boolean;
    enabled: boolean;
    credential: ProviderCredentialState;
}

export interface ModelDefinition {
    provider: string;
    model: string;
    displayName: string;
    tier: ModelTier;
    capabilities: ModelCapability[];
    contextWindow: number;
    maxOutputTokens: number;
    inputPricePerMillion: number;
    outputPricePerMillion: number;
    enabled: boolean;
}

export interface ModelSelection {
    provider: string | null;
    model: string | null;
    credentialSource: CredentialSource;
    tier: ModelTier | null;
}

export interface FallbackPolicy {
    enabled: boolean;
    provider: string | null;
    model: string | null;
}

export interface DefaultConfiguration {
    selection: ModelSelection;
    fallback: FallbackPolicy;
    updatedAt: string | null;
}

export interface SaveCredentialRequest {
    provider: string;
    secret: string;
    baseUrl: string;
}

// ---------- Routing ----------

export interface TaskProfile {
    key: string;
    name: string;
    description: string;
    tier: ModelTier;
}

export interface FeatureDefinition {
    key: string;
    name: string;
    description: string;
    profile: string;
}

export interface ApplicationDefinition {
    key: string;
    name: string;
    description: string;
    features: FeatureDefinition[];
}

/** Feature value of an override that applies to the whole application */
export const ANY_FEATURE = "*";

export interface RoutingOverride {
    id: string;
    application: string;
    feature: string;
    selection: ModelSelection;
    updatedAt: string;
}

export interface RoutingSnapshot {
    applications: ApplicationDefinition[];
    profiles: TaskProfile[];
    overrides: RoutingOverride[];
}

export interface SaveOverrideRequest {
    application: string;
    feature: string;
    selection: ModelSelection;
}

// ---------- Context configurations ----------

export type SelectorKind = "Folder" | "File" | "Category" | "Tag";

export interface ContextSelector {
    id: string;
    kind: SelectorKind;
    /** Folder id or file id for Folder and File, key for Category and Tag */
    target: string;
}

export interface ContextConfiguration {
    id: string;
    name: string;
    description: string;
    instructions: string;
    selectors: ContextSelector[];
    maxTokens: number | null;
    version: number;
    archived: boolean;
    /** Package and version this configuration was imported from */
    sourcePackage: string;
    createdAt: string;
    updatedAt: string;
}

export interface SaveConfigurationRequest {
    name: string;
    description: string;
    instructions: string;
    selectors: ContextSelector[];
    maxTokens: number | null;
}

export interface ContextAssignment {
    id: string;
    application: string;
    feature: string;
    configurationId: string;
    maxTokens: number | null;
    isActive: boolean;
    updatedAt: string;
}

export interface SaveAssignmentRequest {
    application: string;
    feature: string;
    configurationId: string;
    maxTokens: number | null;
    isActive: boolean;
}

export interface ComposedSegment {
    fileId: string;
    name: string;
    path: string;
    selectedBy: string;
    tokens: number;
    included: boolean;
}

export interface ComposedContext {
    segments: ComposedSegment[];
    instructionTokens: number;
    totalTokens: number;
    budget: number;
    truncated: boolean;
    text: string;
}

export interface ConfigurationDraftInput {
    instructions: string;
    selectors: ContextSelector[];
    maxTokens: number | null;
}

// ---------- Marketplace ----------

export type PackageStatus = "Active" | "Withdrawn";
export type AccessMode = "Open" | "Approval";
export type RequestStatus = "Pending" | "Approved" | "Rejected" | "Cancelled";

export interface ManifestFile {
    name: string;
    path: string;
    contentType: string;
    sizeBytes: number;
    tokens: number;
    /** Frozen text of the file at publish time, empty for binary files */
    snapshot: string;
}

export interface PackageManifest {
    files: ManifestFile[];
    totalBytes: number;
    totalTokens: number;
    instructions: string;
}

export interface PackageVersion {
    version: string;
    publishedAt: string;
    notes: string;
    manifest: PackageManifest;
}

export interface PackageCompatibility {
    minStudioVersion: string;
    applications: string[];
}

/** Placeholder only; no license behavior exists in the backend contracts */
export interface PackageLicense {
    name: string;
    summary: string;
    isMock: true;
}

export interface MarketplacePackage {
    id: string;
    publisherTenantId: string;
    publisherName: string;
    name: string;
    description: string;
    category: string;
    tags: string[];
    tone: number;
    status: PackageStatus;
    featured: boolean;
    accessMode: AccessMode;
    latestVersion: string;
    versions: PackageVersion[];
    compatibility: PackageCompatibility;
    license: PackageLicense;
    importCount: number;
    updatedAt: string;
}

export interface PackageDraft {
    id: string;
    name: string;
    description: string;
    category: string;
    tags: string[];
    publisherName: string;
    fileIds: string[];
    instructions: string;
    packageId: string | null;
    lastVersion: string;
    updatedAt: string;
}

export interface SaveDraftRequest {
    id: string | null;
    name: string;
    description: string;
    category: string;
    tags: string[];
    fileIds: string[];
    instructions: string;
}

export interface PublishRequest {
    draftId: string;
    version: string;
    notes: string;
}

export interface RequestDecision {
    at: string;
    by: string;
    action: "Requested" | "Approved" | "Rejected" | "Cancelled";
    note: string;
}

export interface AccessRequest {
    id: string;
    packageId: string;
    packageName: string;
    requestedVersion: string;
    publisherTenantId: string;
    publisherName: string;
    requesterTenantId: string;
    requesterName: string;
    message: string;
    status: RequestStatus;
    createdAt: string;
    decidedAt: string | null;
    decisionNote: string;
    history: RequestDecision[];
}

export interface PackageImport {
    id: string;
    packageId: string;
    packageName: string;
    version: string;
    folderId: string;
    fileCount: number;
    configurationId: string | null;
    importedAt: string;
    importedBy: string;
}

export interface PackageCategory {
    key: string;
    name: string;
}

// ---------- Insights and playground ----------

export interface UsagePoint {
    date: string;
    requests: number;
    inputTokens: number;
    outputTokens: number;
    cost: number;
}

export interface UsageBreakdownRow {
    key: string;
    label: string;
    requests: number;
    tokens: number;
    cost: number;
}

export interface UsageReport {
    isSample: true;
    days: UsagePoint[];
    byModel: UsageBreakdownRow[];
    byApplication: UsageBreakdownRow[];
    byTask: UsageBreakdownRow[];
}

export type ActivityKind =
    "Configuration" | "Context" | "Resource" | "Marketplace" | "Credential";

export interface ActivityEvent {
    id: string;
    at: string;
    actor: string;
    kind: ActivityKind;
    action: string;
    target: string;
    detail: string;
}

export interface PlaygroundRequest {
    provider: string;
    model: string;
    configurationId: string | null;
    systemInstructions: string;
    input: string;
}

export interface PlaygroundResult {
    isSimulated: true;
    text: string;
    inputTokens: number;
    outputTokens: number;
    contextTokens: number;
    latencyMs: number;
    estimatedCost: number;
}
