import type { MarketplaceService } from "@/services/ai/ai.service";
import type {
    AccessRequest,
    MarketplacePackage,
    PackageDraft,
    PackageManifest,
} from "@/services/ai/ai.types";
import {
    clone,
    delay,
    estimateTokens,
    fileKindOf,
    MockError,
    nowIso,
} from "@/services/mock/helpers";
import { getDb, mutateDb, nextId, type MockDb } from "@/services/mock/mock-db";
import { logActivity, logAudit } from "@/services/mock/mock-log";

const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

function compareVersions(a: string, b: string): number {
    const pa = a.split(".").map(Number);
    const pb = b.split(".").map(Number);
    for (let i = 0; i < 3; i += 1) {
        const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
        if (diff) return diff;
    }
    return 0;
}

function findPackage(db: MockDb, id: string): MarketplacePackage {
    const found = db.packages.find(p => p.id === id);
    if (!found) throw new MockError("NotFound", "Package not found");
    return found;
}

function findRequest(db: MockDb, id: string): AccessRequest {
    const found = db.requests.find(r => r.id === id);
    if (!found) throw new MockError("NotFound", "Request not found");
    return found;
}

function manifestFromFiles(
    db: MockDb,
    ids: string[],
    instructions: string): PackageManifest {
    const files = ids.map(id => {
        const file = db.files.find(f => f.id === id);
        if (!file)
            throw new MockError("NotFound", "A selected file no longer exists");
        const versions = db.versions[id] ?? [];
        const snapshot =
            file.kind === "text"
                ? (versions[versions.length - 1]?.content ?? "")
                : "";
        const folder = db.folders.find(f => f.id === file.folderId);
        return {
            name: file.name,
            path: `${folder?.path ?? ""}/${file.name}`,
            contentType: file.contentType,
            sizeBytes: file.sizeBytes,
            tokens: estimateTokens(snapshot),
            snapshot,
        };
    });
    return {
        files,
        totalBytes: files.reduce((s, f) => s + f.sizeBytes, 0),
        totalTokens: files.reduce((s, f) => s + f.tokens, 0),
        instructions,
    };
}

function hasAccess(db: MockDb, pkg: MarketplacePackage): boolean {
    if (pkg.publisherTenantId === db.tenant.id) return true;
    if (pkg.accessMode === "Open") return true;
    return db.requests.some(
        r =>
            r.packageId === pkg.id &&
            r.requesterTenantId === db.tenant.id &&
            r.status === "Approved",
    );
}

function decide(
    db: MockDb,
    request: AccessRequest,
    approve: boolean,
    by: string,
    note: string) {
    if (request.status !== "Pending")
        throw new MockError(
            "NotPending",
            "This request already has a decision");
    request.status = approve ? "Approved" : "Rejected";
    request.decidedAt = nowIso();
    request.decisionNote = note;
    request.history.push({
        at: request.decidedAt,
        by,
        action: approve ? "Approved" : "Rejected",
        note,
    });
    logActivity(
        db,
        "Marketplace",
        approve ? "Approved request" : "Rejected request",
        request.packageName,
        approve
            ? `Access for ${request.requesterName}`
            : note || "No reason given");
}

export const mockMarketplaceService: MarketplaceService = {
    async listCategories() {
        await delay(40, 100);
        return clone(getDb().packageCategories);
    },

    async listPackages() {
        await delay();
        return clone(getDb().packages);
    },

    async getPackage(id) {
        await delay(60, 160);
        return clone(findPackage(getDb(), id));
    },

    async listDrafts() {
        await delay();
        return clone(getDb().drafts);
    },

    async saveDraft(request) {
        await delay(150, 300);
        return mutateDb(db => {
            const name = request.name.trim();
            if (!name)
                throw new MockError("NameEmpty", "Package name is required");
            const existing = request.id
                ? db.drafts.find(d => d.id === request.id)
                : undefined;
            const draft: PackageDraft = existing ?? {
                id: nextId(db, "drf"),
                name,
                description: "",
                category: request.category,
                tags: [],
                publisherName: db.tenant.name,
                fileIds: [],
                instructions: "",
                packageId: null,
                lastVersion: "",
                updatedAt: nowIso(),
            };
            Object.assign(
                draft,
                {
                    name,
                    description: request.description,
                    category: request.category,
                    tags: [
                        ...new Set(
                            request.tags
                                .map(t => t.trim().toLowerCase())
                                .filter(Boolean),
                        ),
                    ],
                    fileIds: request.fileIds,
                    instructions: request.instructions,
                    updatedAt: nowIso(),
                });
            if (!existing) db.drafts.unshift(draft);
            logActivity(
                db,
                "Marketplace",
                "Saved package draft",
                name,
                `${draft.fileIds.length} files`);
            return clone(draft);
        });
    },

    async deleteDraft(id) {
        await delay(80, 180);
        mutateDb(db => {
            const found = db.drafts.find(d => d.id === id);
            db.drafts = db.drafts.filter(d => d.id !== id);
            if (found)
                logActivity(
                    db,
                    "Marketplace",
                    "Deleted package draft",
                    found.name,
                    "");
        });
    },

    async publish(request) {
        await delay(400, 800);
        return mutateDb(db => {
            const draft = db.drafts.find(d => d.id === request.draftId);
            if (!draft) throw new MockError("NotFound", "Draft not found");
            if (!VERSION_PATTERN.test(request.version))
                throw new MockError(
                    "VersionInvalid",
                    "Use a version like 1.0.0");
            if (draft.fileIds.length === 0)
                throw new MockError(
                    "EmptyPackage",
                    "Add at least one file before publishing");
            if (!draft.description.trim())
                throw new MockError(
                    "DescriptionMissing",
                    "Add a description before publishing");
            const existing = draft.packageId
                ? findPackage(db, draft.packageId)
                : undefined;
            if (existing) {
                const latest =
                    existing.versions[existing.versions.length - 1]!.version;
                if (compareVersions(request.version, latest) <= 0)
                    throw new MockError(
                        "VersionNotNewer",
                        `Version must be higher than ${latest}`);
            }
            // Immutable snapshot: content is copied now and never read from the files again
            const version = {
                version: request.version,
                publishedAt: nowIso(),
                notes: request.notes,
                manifest: manifestFromFiles(
                    db,
                    draft.fileIds,
                    draft.instructions),
            };
            const pkg: MarketplacePackage = existing ?? {
                id: nextId(db, "pkg"),
                publisherTenantId: db.tenant.id,
                publisherName: db.tenant.name,
                name: draft.name,
                description: draft.description,
                category: draft.category,
                tags: draft.tags,
                tone: 0,
                status: "Active",
                featured: false,
                accessMode: "Approval",
                latestVersion: request.version,
                versions: [],
                compatibility: { minStudioVersion: "0.1.0", applications: [] },
                license: {
                    name: "Sample usage terms",
                    summary:
                        "Placeholder text. Licensing is not part of the backend contracts yet.",
                    isMock: true,
                },
                importCount: 0,
                updatedAt: nowIso(),
            };
            pkg.name = draft.name;
            pkg.description = draft.description;
            pkg.category = draft.category;
            pkg.tags = draft.tags;
            pkg.status = "Active";
            pkg.versions.push(version);
            pkg.latestVersion = request.version;
            pkg.updatedAt = nowIso();
            if (!existing) db.packages.unshift(pkg);
            draft.packageId = pkg.id;
            draft.lastVersion = request.version;
            logActivity(
                db,
                "Marketplace",
                "Published package",
                pkg.name,
                `Version ${request.version}`);
            return clone(pkg);
        });
    },

    async setWithdrawn(id, withdrawn) {
        await delay(80, 200);
        return mutateDb(db => {
            const pkg = findPackage(db, id);
            if (pkg.publisherTenantId !== db.tenant.id)
                throw new MockError(
                    "Forbidden",
                    "Only the publisher can change visibility");
            pkg.status = withdrawn ? "Withdrawn" : "Active";
            logActivity(
                db,
                "Marketplace",
                withdrawn ? "Unpublished package" : "Relisted package",
                pkg.name,
                "Existing imports are untouched");
            return clone(pkg);
        });
    },

    async listRequests() {
        await delay();
        return clone(getDb().requests).sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt),
        );
    },

    async requestAccess(packageId, version, message) {
        await delay(150, 300);
        return mutateDb(db => {
            const pkg = findPackage(db, packageId);
            if (pkg.publisherTenantId === db.tenant.id)
                throw new MockError("OwnPackage", "You published this package");
            const duplicate = db.requests.some(
                r =>
                    r.packageId === packageId &&
                    r.requesterTenantId === db.tenant.id &&
                    (r.status === "Pending" || r.status === "Approved"),
            );
            if (duplicate)
                throw new MockError(
                    "DuplicateRequest",
                    "A pending or approved request already exists");
            const now = nowIso();
            const request: AccessRequest = {
                id: nextId(db, "req"),
                packageId,
                packageName: pkg.name,
                requestedVersion: version,
                publisherTenantId: pkg.publisherTenantId,
                publisherName: pkg.publisherName,
                requesterTenantId: db.tenant.id,
                requesterName: db.tenant.name,
                message,
                status: "Pending",
                createdAt: now,
                decidedAt: null,
                decisionNote: "",
                history: [
                    {
                        at: now,
                        by: db.tenant.name,
                        action: "Requested",
                        note: message,
                    },
                ],
            };
            db.requests.unshift(request);
            logActivity(
                db,
                "Marketplace",
                "Requested access",
                pkg.name,
                `Version ${version}`);
            return clone(request);
        });
    },

    async decide(id, approve, note) {
        await delay(120, 260);
        return mutateDb(db => {
            const request = findRequest(db, id);
            if (request.publisherTenantId !== db.tenant.id)
                throw new MockError(
                    "Forbidden",
                    "Only the publisher can decide");
            decide(db, request, approve, db.actor, note);
            return clone(request);
        });
    },

    async cancelRequest(id) {
        await delay(100, 220);
        return mutateDb(db => {
            const request = findRequest(db, id);
            if (request.status !== "Pending")
                throw new MockError(
                    "NotPending",
                    "Only pending requests can be cancelled");
            request.status = "Cancelled";
            request.decidedAt = nowIso();
            request.history.push({
                at: request.decidedAt,
                by: db.tenant.name,
                action: "Cancelled",
                note: "",
            });
            logActivity(
                db,
                "Marketplace",
                "Cancelled request",
                request.packageName,
                "");
            return clone(request);
        });
    },

    async simulatePublisherDecision(id, approve) {
        await delay(300, 600);
        return mutateDb(db => {
            const request = findRequest(db, id);
            decide(
                db,
                request,
                approve,
                request.publisherName,
                approve
                    ? "Approved (simulated publisher)"
                    : "Rejected (simulated publisher)");
            return clone(request);
        });
    },

    async listImports() {
        await delay();
        return clone(getDb().imports);
    },

    async importPackage(packageId, version) {
        await delay(800, 1400);
        return mutateDb(db => {
            const pkg = findPackage(db, packageId);
            if (pkg.status === "Withdrawn")
                throw new MockError(
                    "Withdrawn",
                    "This package was unpublished");
            if (!hasAccess(db, pkg))
                throw new MockError(
                    "AccessDenied",
                    "Request access and wait for approval first");
            const snapshot = pkg.versions.find(v => v.version === version);
            if (!snapshot) throw new MockError("NotFound", "Version not found");
            if (
                db.imports.some(
                    i => i.packageId === packageId && i.version === version,
                )
            )
                throw new MockError(
                    "AlreadyImported",
                    "This version was already imported");

            const now = nowIso();
            const importsRoot =
                db.folders.find(
                    f => f.parentId === null && f.name === "Imported",
                ) ??
                (() => {
                    const folder = {
                        id: nextId(db, "fld"),
                        parentId: null,
                        name: "Imported",
                        path: "/Imported",
                        createdAt: now,
                        updatedAt: now,
                    };
                    db.folders.push(folder);
                    return folder;
                })();
            const folderName = `${pkg.name} ${version}`;
            const folder = {
                id: nextId(db, "fld"),
                parentId: importsRoot.id,
                name: folderName,
                path: `${importsRoot.path}/${folderName}`,
                createdAt: now,
                updatedAt: now,
            };
            db.folders.push(folder);

            // Independent copies: new ids, own versions, no link back except the label
            for (const item of snapshot.manifest.files) {
                const id = nextId(db, "fil");
                const kind = fileKindOf(item.contentType, item.name);
                db.files.push({
                    id,
                    folderId: folder.id,
                    name: item.name,
                    contentType: item.contentType,
                    kind,
                    sizeBytes: item.sizeBytes,
                    currentVersion: 1,
                    category: "reference",
                    tags: [pkg.category],
                    sourcePackage: `${pkg.name}@${version}`,
                    createdAt: now,
                    updatedAt: now,
                    updatedBy: db.actor,
                });
                db.versions[id] = [
                    {
                        meta: {
                            versionNo: 1,
                            sizeBytes: item.sizeBytes,
                            committedAt: now,
                            createdBy: db.actor,
                            note: `Imported from ${pkg.name} ${version}`,
                        },
                        content: kind === "text" ? item.snapshot : "",
                    },
                ];
                logAudit(
                    db,
                    "Import",
                    item.name,
                    `From ${pkg.name} ${version}`,
                    id);
            }

            // Not assigned to any feature: activation stays an explicit step
            const configurationId = nextId(db, "ctx");
            db.configurations.unshift({
                id: configurationId,
                name: `${pkg.name} (imported)`,
                description: `Imported from ${pkg.publisherName}, version ${version}`,
                instructions: snapshot.manifest.instructions,
                selectors: [
                    {
                        id: nextId(db, "sel"),
                        kind: "Folder",
                        target: folder.id,
                    },
                ],
                maxTokens: null,
                version: 1,
                archived: false,
                sourcePackage: `${pkg.name}@${version}`,
                createdAt: now,
                updatedAt: now,
            });

            const record = {
                id: nextId(db, "imp"),
                packageId,
                packageName: pkg.name,
                version,
                folderId: folder.id,
                fileCount: snapshot.manifest.files.length,
                configurationId,
                importedAt: now,
                importedBy: db.actor,
            };
            db.imports.unshift(record);
            pkg.importCount += 1;
            logActivity(
                db,
                "Marketplace",
                "Imported package",
                pkg.name,
                `Version ${version}, ${record.fileCount} files, not assigned`);
            return clone(record);
        });
    },
};
