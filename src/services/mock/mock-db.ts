import type {
    AccessRequest,
    ActivityEvent,
    ApplicationDefinition,
    ContextAssignment,
    ContextConfiguration,
    DefaultConfiguration,
    MarketplacePackage,
    ModelDefinition,
    PackageCategory,
    PackageDraft,
    PackageImport,
    ProviderInfo,
    RoutingOverride,
    TaskProfile,
} from "@/services/ai/ai.types";
import type {
    AuditEntry,
    CategoryDefinition,
    FileVersion,
    FolderNode,
    ResourceFile,
} from "@/services/storage/storage.types";
import type { TenantInfo } from "@/services/shared.types";
import { createSeed } from "@/services/mock/seed";

export interface StoredVersion {
    meta: FileVersion;
    content: string;
}

/** Whole state of the mock backend; sample data only, never a secure store */
export interface MockDb {
    schema: number;
    seq: number;
    tenant: TenantInfo;
    actor: string;
    folders: FolderNode[];
    files: ResourceFile[];
    versions: Record<string, StoredVersion[]>;
    audit: AuditEntry[];
    categories: CategoryDefinition[];
    configurations: ContextConfiguration[];
    assignments: ContextAssignment[];
    providers: ProviderInfo[];
    models: ModelDefinition[];
    defaults: DefaultConfiguration;
    overrides: RoutingOverride[];
    applications: ApplicationDefinition[];
    profiles: TaskProfile[];
    packages: MarketplacePackage[];
    packageCategories: PackageCategory[];
    drafts: PackageDraft[];
    requests: AccessRequest[];
    imports: PackageImport[];
    activity: ActivityEvent[];
}

export const MOCK_DB_STORAGE_KEY = "nova-ai-studio.mock-db";
const SCHEMA_VERSION = 1;

let current: MockDb | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function readStored(): MockDb | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = window.localStorage.getItem(MOCK_DB_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as MockDb;
        return parsed.schema === SCHEMA_VERSION ? parsed : null;
    } catch {
        return null;
    }
}

function persist(db: MockDb): void {
    if (typeof window === "undefined") return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(
        () => {
            try {
                window.localStorage.setItem(
                    MOCK_DB_STORAGE_KEY,
                    JSON.stringify(db));
            } catch {
            // Storage full or blocked: state still lives for this page view
            }
        },
        150);
}

export function getDb(): MockDb {
    if (current) return current;
    current = readStored() ?? { ...createSeed(), schema: SCHEMA_VERSION };
    return current;
}

/** Applies a change and schedules persistence */
export function mutateDb<T>(change: (db: MockDb) => T): T {
    const db = getDb();
    const result = change(db);
    persist(db);
    return result;
}

export function resetDb(): void {
    current = { ...createSeed(), schema: SCHEMA_VERSION };
    if (typeof window !== "undefined")
        window.localStorage.removeItem(MOCK_DB_STORAGE_KEY);
    persist(current);
}

export function nextId(db: MockDb, prefix: string): string {
    db.seq += 1;
    return `${prefix}-${db.seq.toString(36).padStart(4, "0")}`;
}
