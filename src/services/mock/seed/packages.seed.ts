import type {
    MarketplacePackage,
    PackageManifest,
    PackageVersion,
} from "@/services/ai/ai.types";
import type {
    FolderNode,
    ResourceFile,
} from "@/services/storage/storage.types";
import type { StoredVersion } from "@/services/mock/mock-db";
import { ago, TENANT_ID, TENANT_NAME } from "@/services/mock/seed/time";

type Tokenizer = (text: string) => number;

interface TextItem {
    name: string;
    text: string;
}

function fromFiles(
    ids: string[],
    instructions: string,
    files: ResourceFile[],
    folders: FolderNode[],
    versions: Record<string, StoredVersion[]>,
    tokens: Tokenizer): PackageManifest {
    const items = ids.map(id => {
        const file = files.find(f => f.id === id)!;
        const folder = folders.find(f => f.id === file.folderId);
        const list = versions[id] ?? [];
        const snapshot =
            file.kind === "text" ? (list[list.length - 1]?.content ?? "") : "";
        return {
            name: file.name,
            path: `${folder?.path ?? ""}/${file.name}`,
            contentType: file.contentType,
            sizeBytes: file.sizeBytes,
            tokens: tokens(snapshot),
            snapshot,
        };
    });
    return {
        files: items,
        totalBytes: items.reduce((sum, f) => sum + f.sizeBytes, 0),
        totalTokens: items.reduce((sum, f) => sum + f.tokens, 0),
        instructions,
    };
}

function fromText(
    items: TextItem[],
    instructions: string,
    tokens: Tokenizer): PackageManifest {
    const list = items.map(i => ({
        name: i.name,
        path: `/${i.name}`,
        contentType: "text/markdown",
        sizeBytes: new TextEncoder().encode(i.text).length,
        tokens: tokens(i.text),
        snapshot: i.text,
    }));
    return {
        files: list,
        totalBytes: list.reduce((s, f) => s + f.sizeBytes, 0),
        totalTokens: list.reduce((s, f) => s + f.tokens, 0),
        instructions,
    };
}

const LICENSE = {
    name: "Sample usage terms",
    summary:
        "Placeholder text. Licensing is not part of the backend contracts yet.",
    isMock: true as const,
};

type PackageSeed = Omit<
    MarketplacePackage,
    "license" | "status" | "latestVersion"
>;

function pkg(seed: PackageSeed): MarketplacePackage {
    return {
        ...seed,
        license: LICENSE,
        status: "Active",
        latestVersion: seed.versions[seed.versions.length - 1]!.version,
    };
}

function ver(
    version: string,
    hours: number,
    notes: string,
    manifest: PackageManifest): PackageVersion {
    return { version, publishedAt: ago(hours), notes, manifest };
}

const compat = (applications: string[]) => ({
    minStudioVersion: "0.1.0",
    applications,
});

export function buildPackages(
    files: ResourceFile[],
    folders: FolderNode[],
    versions: Record<string, StoredVersion[]>,
    tokens: Tokenizer): MarketplacePackage[] {
    const own = (ids: string[], instructions: string) =>
        fromFiles(
            ids,
            instructions,
            files,
            folders,
            versions,
            tokens);
    const text = (items: TextItem[], instructions: string) =>
        fromText(items, instructions, tokens);

    return [
        pkg({
            id: "pkg-care-starter",
            publisherTenantId: "tenant-nova",
            publisherName: "NovaCore Library",
            name: "E-commerce Customer Care Starter",
            description:
                "Tone guide, escalation matrix and reply patterns for online retail support teams.",
            category: "customer-care",
            tags: ["support", "retail", "tone"],
            tone: 1,
            featured: true,
            accessMode: "Open",
            importCount: 412,
            updatedAt: ago(48),
            compatibility: compat(["customer-portal"]),
            versions: [
                ver(
                    "1.0.0",
                    900,
                    "First release",
                    text(
                        [
                            {
                                name: "Support Tone.md",
                                text: "# Support Tone\nWarm, concise, specific.\n",
                            },
                            {
                                name: "Escalation Rules.md",
                                text: "# Escalation\nL1 agent, L2 senior, L3 lead.\n",
                            },
                        ],
                        "Act as a retail support agent.")),
                ver(
                    "1.2.0",
                    48,
                    "Adds escalation rules and reply patterns",
                    text(
                        [
                            {
                                name: "Support Tone.md",
                                text: "# Support Tone\nWarm, concise, specific.\nAvoid jargon.\n",
                            },
                            {
                                name: "Escalation Rules.md",
                                text: "# Escalation\nL1 agent, L2 senior, L3 lead.\nSLA per level.\n",
                            },
                            {
                                name: "Reply Patterns.md",
                                text: "# Reply Patterns\nAcknowledge, explain, next step.\n",
                            },
                        ],
                        "Act as a retail support agent.")),
            ],
        }),
        pkg({
            id: "pkg-refund-pack",
            publisherTenantId: "tenant-brightside",
            publisherName: "Brightside Support Co",
            name: "Refund & Returns Policy Pack",
            description:
                "A configurable refund policy with eligibility checks and customer-ready explanations.",
            category: "customer-care",
            tags: ["refund", "returns", "policy"],
            tone: 4,
            featured: true,
            accessMode: "Approval",
            importCount: 187,
            updatedAt: ago(120),
            compatibility: compat(["customer-portal", "order-management"]),
            versions: [
                ver(
                    "2.0.0",
                    120,
                    "Rewrite for marketplace sellers",
                    text(
                        [
                            {
                                name: "Refund Policy.md",
                                text: "# Refund Policy\nReturns within 30 days when unused.\n",
                            },
                            {
                                name: "Eligibility Checks.md",
                                text: "# Eligibility\nProof of purchase, original packaging.\n",
                            },
                        ],
                        "Explain refund decisions politely.")),
            ],
        }),
        pkg({
            id: "pkg-address",
            publisherTenantId: "tenant-helios",
            publisherName: "Helios Logistics",
            name: "Address Normalization Rules",
            description:
                "Normalisation and matching rules for international delivery addresses.",
            category: "operations",
            tags: ["address", "logistics"],
            tone: 2,
            featured: false,
            accessMode: "Approval",
            importCount: 96,
            updatedAt: ago(200),
            compatibility: compat(["order-management"]),
            versions: [
                ver(
                    "0.9.0",
                    300,
                    "Beta",
                    text(
                        [
                            {
                                name: "Normalization.md",
                                text: "# Normalization\nStrip punctuation, expand abbreviations.\n",
                            },
                        ],
                        "Return JSON only.")),
                ver(
                    "1.0.0",
                    200,
                    "Stable",
                    text(
                        [
                            {
                                name: "Normalization.md",
                                text: "# Normalization\nStrip punctuation, expand abbreviations.\nPostal code first.\n",
                            },
                            {
                                name: "Country Formats.md",
                                text: "# Country Formats\nUS, UK, DE, VN samples.\n",
                            },
                        ],
                        "Return JSON only.")),
            ],
        }),
        pkg({
            id: "pkg-brand-toolkit",
            publisherTenantId: "tenant-lumen",
            publisherName: "Lumen Studio",
            name: "Brand Voice Toolkit",
            description:
                "Templates to define voice, vocabulary and banned phrases for any AI writer.",
            category: "writing",
            tags: ["brand", "tone", "writing"],
            tone: 5,
            featured: true,
            accessMode: "Open",
            importCount: 254,
            updatedAt: ago(500),
            compatibility: compat(["content-studio"]),
            versions: [
                ver(
                    "1.1.0",
                    500,
                    "Adds banned phrases list",
                    text(
                        [
                            {
                                name: "Voice Template.md",
                                text: "# Voice\nDescribe personality in three words.\n",
                            },
                            {
                                name: "Banned Phrases.md",
                                text: "# Banned\nbest-in-class, synergy.\n",
                            },
                        ],
                        "Edit copy to match the voice template.")),
            ],
        }),
        pkg({
            id: "pkg-product-template",
            publisherTenantId: "tenant-nova",
            publisherName: "NovaCore Library",
            name: "Retail Product Knowledge Template",
            description:
                "Structure to describe products, variants and care instructions for assistants.",
            category: "product",
            tags: ["catalog", "retail"],
            tone: 3,
            featured: false,
            accessMode: "Open",
            importCount: 133,
            updatedAt: ago(700),
            compatibility: compat(["customer-portal", "content-studio"]),
            versions: [
                ver(
                    "1.0.0",
                    700,
                    "First release",
                    text(
                        [
                            {
                                name: "Product Template.md",
                                text: "# Product\nName, SKU, variants, care.\n",
                            },
                        ],
                        "Answer from the product sheet only.")),
            ],
        }),
        pkg({
            id: "pkg-health-intake",
            publisherTenantId: "tenant-meridian",
            publisherName: "Meridian Health Labs",
            name: "Healthcare Intake Assistant",
            description:
                "Compliance-aware intake questions and redaction rules for clinics.",
            category: "compliance",
            tags: ["healthcare", "privacy"],
            tone: 6,
            featured: false,
            accessMode: "Approval",
            importCount: 41,
            updatedAt: ago(900),
            compatibility: compat(["customer-portal"]),
            versions: [
                ver(
                    "0.4.0",
                    900,
                    "Preview",
                    text(
                        [
                            {
                                name: "Intake Questions.md",
                                text: "# Intake\nReason for visit, allergies.\n",
                            },
                            {
                                name: "Redaction.md",
                                text: "# Redaction\nMask identifiers.\n",
                            },
                        ],
                        "Never give medical advice.")),
            ],
        }),
        pkg({
            id: "pkg-sales-playbook",
            publisherTenantId: "tenant-lumen",
            publisherName: "Lumen Studio",
            name: "Consultative Sales Playbook",
            description:
                "Discovery questions and objection handling for B2B sales.",
            category: "sales",
            tags: ["sales", "b2b"],
            tone: 7,
            featured: false,
            accessMode: "Open",
            importCount: 77,
            updatedAt: ago(1200),
            compatibility: compat(["content-studio"]),
            versions: [
                ver(
                    "1.0.0",
                    1200,
                    "First release",
                    text(
                        [
                            {
                                name: "Discovery.md",
                                text: "# Discovery\nAsk about goals, budget, timeline.\n",
                            },
                        ],
                        "Coach the seller.")),
            ],
        }),
        pkg({
            id: "pkg-acme-care",
            publisherTenantId: TENANT_ID,
            publisherName: TENANT_NAME,
            name: "Acme Customer Care Pack",
            description:
                "Guidelines, tone and escalation matrix used by the Acme support team.",
            category: "customer-care",
            tags: ["support", "retail", "tone"],
            tone: 0,
            featured: false,
            accessMode: "Approval",
            importCount: 12,
            updatedAt: ago(72),
            compatibility: compat(["customer-portal"]),
            versions: [
                ver(
                    "1.0.0",
                    400,
                    "Initial publication",
                    own(
                        ["fil-care-guidelines", "fil-care-style"],
                        "You are the Acme Retail support assistant.")),
                ver(
                    "1.1.0",
                    72,
                    "Adds escalation matrix",
                    own(
                        [
                            "fil-care-guidelines",
                            "fil-care-style",
                            "fil-care-escalation",
                        ],
                        "You are the Acme Retail support assistant.")),
            ],
        }),
    ];
}
