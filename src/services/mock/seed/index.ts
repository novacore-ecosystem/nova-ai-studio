import type { MockDb, StoredVersion } from "@/services/mock/mock-db";
import type {
    FolderNode,
    ResourceFile,
} from "@/services/storage/storage.types";
import { estimateTokens, fileKindOf } from "@/services/mock/helpers";
import { buildConfigurations } from "@/services/mock/seed/configurations.seed";
import {
    seedApplications,
    seedCategories,
    seedModels,
    seedPackageCategories,
    seedProfiles,
    seedProviders,
} from "@/services/mock/seed/catalog.seed";
import { SEED_CONTENT } from "@/services/mock/seed/file-content.seed";
import { buildPackages } from "@/services/mock/seed/packages.seed";
import { buildRequests } from "@/services/mock/seed/requests.seed";
import { ago, TENANT_ID, TENANT_NAME } from "@/services/mock/seed/time";

interface FolderSeed {
    id: string;
    parent: string | null;
    name: string;
}

const FOLDERS: FolderSeed[] = [
    { id: "fld-care", parent: null, name: "Customer Care" },
    { id: "fld-policy", parent: null, name: "Policies" },
    { id: "fld-policy-archive", parent: "fld-policy", name: "Archive" },
    { id: "fld-product", parent: null, name: "Product" },
    { id: "fld-product-images", parent: "fld-product", name: "Images" },
    { id: "fld-ops", parent: null, name: "Operations" },
    { id: "fld-brand", parent: null, name: "Brand" },
];

interface FileSeed {
    id: string;
    folder: string | null;
    name: string;
    type: string;
    content: string | null;
    size?: number;
    category: string;
    tags: string[];
    hours: number;
}

const MD = "text/markdown";

const FILES: FileSeed[] = [
    {
        id: "fil-care-guidelines",
        folder: "fld-care",
        name: "Customer Care Guidelines.md",
        type: MD,
        content: "careGuidelines",
        category: "guideline",
        tags: ["support", "tone"],
        hours: 30,
    },
    {
        id: "fil-care-style",
        folder: "fld-care",
        name: "Communication Style.md",
        type: MD,
        content: "careStyle",
        category: "guideline",
        tags: ["tone", "writing"],
        hours: 52,
    },
    {
        id: "fil-care-escalation",
        folder: "fld-care",
        name: "Escalation Matrix.md",
        type: MD,
        content: "careEscalation",
        category: "operations",
        tags: ["support", "sla"],
        hours: 80,
    },
    {
        id: "fil-care-canned",
        folder: "fld-care",
        name: "Canned Replies.txt",
        type: "text/plain",
        content: "careCanned",
        category: "reference",
        tags: ["support"],
        hours: 120,
    },
    {
        id: "fil-policy-refund",
        folder: "fld-policy",
        name: "Refund Policy.md",
        type: MD,
        content: "policyRefund",
        category: "policy",
        tags: ["refund", "returns"],
        hours: 6,
    },
    {
        id: "fil-policy-shipping",
        folder: "fld-policy",
        name: "Shipping Policy.md",
        type: MD,
        content: "policyShipping",
        category: "policy",
        tags: ["shipping"],
        hours: 40,
    },
    {
        id: "fil-policy-privacy",
        folder: "fld-policy",
        name: "Privacy Summary.md",
        type: MD,
        content: "policyPrivacy",
        category: "policy",
        tags: ["privacy"],
        hours: 200,
    },
    {
        id: "fil-policy-warranty",
        folder: "fld-policy",
        name: "Warranty Terms.pdf",
        type: "application/pdf",
        content: null,
        size: 482113,
        category: "policy",
        tags: ["warranty"],
        hours: 300,
    },
    {
        id: "fil-policy-refund-old",
        folder: "fld-policy-archive",
        name: "Refund Policy 2024.md",
        type: MD,
        content: "policyRefundOld",
        category: "policy",
        tags: ["refund", "archive"],
        hours: 4000,
    },
    {
        id: "fil-product-knowledge",
        folder: "fld-product",
        name: "Product Knowledge.md",
        type: MD,
        content: "productKnowledge",
        category: "product",
        tags: ["catalog"],
        hours: 20,
    },
    {
        id: "fil-product-catalog",
        folder: "fld-product",
        name: "Catalog.json",
        type: "application/json",
        content: "productCatalog",
        category: "reference",
        tags: ["catalog", "data"],
        hours: 70,
    },
    {
        id: "fil-product-sizes",
        folder: "fld-product",
        name: "Size Guide.csv",
        type: "text/csv",
        content: "productSizes",
        category: "reference",
        tags: ["sizing"],
        hours: 90,
    },
    {
        id: "fil-product-hero",
        folder: "fld-product-images",
        name: "hero-banner.png",
        type: "image/png",
        content: null,
        size: 1284400,
        category: "brand",
        tags: ["campaign"],
        hours: 150,
    },
    {
        id: "fil-ops-address",
        folder: "fld-ops",
        name: "Address Matching Rules.md",
        type: MD,
        content: "opsAddress",
        category: "operations",
        tags: ["address", "logistics"],
        hours: 14,
    },
    {
        id: "fil-ops-carriers",
        folder: "fld-ops",
        name: "Carrier Codes.csv",
        type: "text/csv",
        content: "opsCarriers",
        category: "reference",
        tags: ["logistics"],
        hours: 260,
    },
    {
        id: "fil-brand-voice",
        folder: "fld-brand",
        name: "Brand Voice.md",
        type: MD,
        content: "brandVoice",
        category: "brand",
        tags: ["tone", "writing"],
        hours: 100,
    },
    {
        id: "fil-brand-glossary",
        folder: "fld-brand",
        name: "Glossary.md",
        type: MD,
        content: "brandGlossary",
        category: "brand",
        tags: ["vocabulary"],
        hours: 110,
    },
    {
        id: "fil-welcome",
        folder: null,
        name: "Welcome.md",
        type: MD,
        content: "welcome",
        category: "reference",
        tags: [],
        hours: 500,
    },
];

const sizeOf = (text: string) => new TextEncoder().encode(text).length;

function textOf(seed: FileSeed): string {
    return seed.content ? (SEED_CONTENT[seed.content] ?? "") : "";
}

function buildFolders(): FolderNode[] {
    const byId = new Map(FOLDERS.map(f => [f.id, f]));
    const pathOf = (f: FolderSeed): string =>
        f.parent ? `${pathOf(byId.get(f.parent)!)}/${f.name}` : `/${f.name}`;
    return FOLDERS.map(f => ({
        id: f.id,
        parentId: f.parent,
        name: f.name,
        path: pathOf(f),
        createdAt: ago(900),
        updatedAt: ago(200),
    }));
}

function buildFiles(): ResourceFile[] {
    return FILES.map(seed => ({
        id: seed.id,
        folderId: seed.folder,
        name: seed.name,
        contentType: seed.type,
        kind: fileKindOf(seed.type, seed.name),
        sizeBytes: seed.size ?? sizeOf(textOf(seed)),
        currentVersion: seed.id === "fil-policy-refund" ? 3 : 1,
        category: seed.category,
        tags: seed.tags,
        sourcePackage: "",
        createdAt: ago(seed.hours + 200),
        updatedAt: ago(seed.hours),
        updatedBy: "Mina Tran",
    }));
}

function buildVersions(): Record<string, StoredVersion[]> {
    const out: Record<string, StoredVersion[]> = {};
    for (const seed of FILES) {
        const text = textOf(seed);
        const size = seed.size ?? sizeOf(text);
        const count = seed.id === "fil-policy-refund" ? 3 : 1;
        out[seed.id] = Array.from(
            { length: count },
            (_, i) => ({
                meta: {
                    versionNo: i + 1,
                    sizeBytes: Math.max(1, size - (count - 1 - i) * 40),
                    committedAt: ago(seed.hours + (count - 1 - i) * 72),
                    createdBy: i === 0 ? "Mina Tran" : "Leo Nguyen",
                    note: i === 0 ? "Initial upload" : `Revision ${i + 1}`,
                },
                content:
                i === count - 1
                    ? text
                    : text.replace("30 days", i === 0 ? "14 days" : "21 days"),
            }));
    }
    return out;
}

export function createSeed(): Omit<MockDb, "schema"> {
    const folders = buildFolders();
    const files = buildFiles();
    const versions = buildVersions();
    return {
        seq: 100,
        tenant: { id: TENANT_ID, name: TENANT_NAME },
        actor: "Mina Tran",
        folders,
        files,
        versions,
        audit: [
            {
                id: "aud-1",
                at: ago(6),
                actor: "Mina Tran",
                action: "Edit",
                target: "Refund Policy.md",
                detail: "Version 3 saved",
            },
            {
                id: "aud-2",
                at: ago(14),
                actor: "Leo Nguyen",
                action: "Upload",
                target: "Address Matching Rules.md",
                detail: "Uploaded to /Operations",
            },
            {
                id: "aud-3",
                at: ago(30),
                actor: "Mina Tran",
                action: "Classify",
                target: "Customer Care Guidelines.md",
                detail: "Category guideline, tags support, tone",
            },
        ],
        categories: seedCategories(),
        configurations: buildConfigurations(),
        assignments: [
            {
                id: "asg-1",
                application: "customer-portal",
                feature: "support-chat",
                configurationId: "ctx-care",
                maxTokens: 6000,
                isActive: true,
                updatedAt: ago(12),
            },
            {
                id: "asg-2",
                application: "order-management",
                feature: "address-match",
                configurationId: "ctx-address",
                maxTokens: 3000,
                isActive: true,
                updatedAt: ago(60),
            },
            {
                id: "asg-3",
                application: "content-studio",
                feature: "copy-polish",
                configurationId: "ctx-brand",
                maxTokens: null,
                isActive: false,
                updatedAt: ago(200),
            },
        ],
        providers: seedProviders(),
        models: seedModels(),
        defaults: {
            selection: {
                provider: "anthropic",
                model: "claude-sonnet",
                credentialSource: "Tenant",
                tier: "Advanced",
            },
            fallback: { enabled: true, provider: "openai", model: "gpt-mini" },
            updatedAt: ago(100),
        },
        overrides: [
            {
                id: "ovr-1",
                application: "order-management",
                feature: "address-match",
                selection: {
                    provider: "openai",
                    model: "gpt-mini",
                    credentialSource: "Platform",
                    tier: "Economy",
                },
                updatedAt: ago(60),
            },
            {
                id: "ovr-2",
                application: "customer-portal",
                feature: "*",
                selection: {
                    provider: "anthropic",
                    model: "claude-haiku",
                    credentialSource: "Tenant",
                    tier: "Economy",
                },
                updatedAt: ago(90),
            },
        ],
        applications: seedApplications(),
        profiles: seedProfiles(),
        packages: buildPackages(
            files,
            folders,
            versions,
            estimateTokens),
        packageCategories: seedPackageCategories(),
        drafts: [
            {
                id: "drf-1",
                name: "Acme Shipping FAQ",
                description:
                    "Shipping policy and carrier codes for support teams.",
                category: "operations",
                tags: ["shipping", "logistics"],
                publisherName: TENANT_NAME,
                fileIds: ["fil-policy-shipping", "fil-ops-carriers"],
                instructions: "Answer shipping questions from the policy only.",
                packageId: null,
                lastVersion: "",
                updatedAt: ago(10),
            },
        ],
        requests: buildRequests(),
        imports: [],
        activity: [
            {
                id: "act-1",
                at: ago(6),
                actor: "Mina Tran",
                kind: "Resource",
                action: "Edited file",
                target: "Refund Policy.md",
                detail: "Version 3 saved",
            },
            {
                id: "act-2",
                at: ago(12),
                actor: "Mina Tran",
                kind: "Context",
                action: "Updated configuration",
                target: "Customer Care Assistant",
                detail: "Version 4, 4 selectors",
            },
            {
                id: "act-3",
                at: ago(60),
                actor: "Leo Nguyen",
                kind: "Configuration",
                action: "Changed routing override",
                target: "Order Management / Address match",
                detail: "gpt-mini via Platform key",
            },
            {
                id: "act-4",
                at: ago(72),
                actor: "Mina Tran",
                kind: "Marketplace",
                action: "Published package",
                target: "Acme Customer Care Pack",
                detail: "Version 1.1.0",
            },
            {
                id: "act-5",
                at: ago(100),
                actor: "Mina Tran",
                kind: "Configuration",
                action: "Changed tenant default",
                target: "Default model",
                detail: "claude-sonnet via Tenant key",
            },
            {
                id: "act-6",
                at: ago(140),
                actor: "Brightside Support Co",
                kind: "Marketplace",
                action: "Approved request",
                target: "Refund & Returns Policy Pack",
                detail: "Access granted",
            },
            {
                id: "act-7",
                at: ago(300),
                actor: "Mina Tran",
                kind: "Marketplace",
                action: "Approved request",
                target: "Acme Customer Care Pack",
                detail: "Brightside Support Co",
            },
            {
                id: "act-8",
                at: ago(310),
                actor: "Mina Tran",
                kind: "Credential",
                action: "Saved provider key",
                target: "Anthropic",
                detail: "Hint ending x7Qa",
            },
        ],
    };
}
