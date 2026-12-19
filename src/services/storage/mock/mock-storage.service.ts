import type { ContextResourceService } from "@/services/storage/storage.service";
import type {
    BrowseQuery,
    DeleteReport,
    FolderNode,
    MoveRequest,
    ResourceFile,
    ResourceUsage,
    UploadProgress,
    UploadRequest,
} from "@/services/storage/storage.types";
import {
    clone,
    delay,
    fileKindOf,
    MockError,
    nowIso,
} from "@/services/mock/helpers";
import { getDb, mutateDb, nextId, type MockDb } from "@/services/mock/mock-db";
import { logActivity, logAudit } from "@/services/mock/mock-log";

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const flakyAttempts = new Set<string>();

const INVALID_NAME = /[\\/:*?"<>|]/;

function validateName(name: string): string {
    const trimmed = name.trim();
    if (!trimmed) throw new MockError("NameEmpty", "Name cannot be empty");
    if (INVALID_NAME.test(trimmed))
        throw new MockError(
            "NameInvalid",
            'Name cannot contain \\ / : * ? " < > |');
    if (trimmed.length > 120)
        throw new MockError(
            "NameTooLong",
            "Name is longer than 120 characters");
    return trimmed;
}

function sameName(a: string, b: string): boolean {
    return a.toLowerCase() === b.toLowerCase();
}

function assertFileNameFree(
    db: MockDb,
    folderId: string | null,
    name: string,
    exceptId?: string): void {
    const clash = db.files.some(
        f =>
            f.folderId === folderId &&
            f.id !== exceptId &&
            sameName(f.name, name),
    );
    if (clash)
        throw new MockError("NameConflict", `"${name}" already exists here`);
}

function assertFolderNameFree(
    db: MockDb,
    parentId: string | null,
    name: string,
    exceptId?: string): void {
    const clash = db.folders.some(
        f =>
            f.parentId === parentId &&
            f.id !== exceptId &&
            sameName(f.name, name),
    );
    if (clash)
        throw new MockError(
            "NameConflict",
            `Folder "${name}" already exists here`);
}

function pathOfFolder(db: MockDb, folderId: string | null): string {
    if (!folderId) return "";
    return db.folders.find(f => f.id === folderId)?.path ?? "";
}

function descendantFolderIds(db: MockDb, folderId: string): string[] {
    const out = [folderId];
    for (const child of db.folders.filter(f => f.parentId === folderId))
        out.push(...descendantFolderIds(db, child.id));
    return out;
}

function recomputePaths(db: MockDb, folderId: string): void {
    const folder = db.folders.find(f => f.id === folderId);
    if (!folder) return;
    folder.path = `${pathOfFolder(db, folder.parentId)}/${folder.name}`;
    for (const child of db.folders.filter(f => f.parentId === folderId))
        recomputePaths(db, child.id);
}

function uniqueFileName(
    db: MockDb,
    folderId: string | null,
    name: string): string {
    if (!db.files.some(f => f.folderId === folderId && sameName(f.name, name)))
        return name;
    const dot = name.lastIndexOf(".");
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : "";
    for (let i = 2; i < 500; i += 1) {
        const candidate = `${stem} (${i})${ext}`;
        if (
            !db.files.some(
                f => f.folderId === folderId && sameName(f.name, candidate),
            )
        )
            return candidate;
    }
    return `${stem}-${Date.now()}${ext}`;
}

function findFile(db: MockDb, id: string): ResourceFile {
    const file = db.files.find(f => f.id === id);
    if (!file) throw new MockError("NotFound", "File not found");
    return file;
}

function currentContent(db: MockDb, id: string): string {
    const list = db.versions[id] ?? [];
    return list[list.length - 1]?.content ?? "";
}

function usageOf(db: MockDb, file: ResourceFile): ResourceUsage {
    const folderPath = pathOfFolder(db, file.folderId);
    const configurations = db.configurations
        .filter(c =>
            c.selectors.some(s => {
                if (s.kind === "File") return s.target === file.id;
                if (s.kind === "Category") return s.target === file.category;
                if (s.kind === "Tag") return file.tags.includes(s.target);
                const selectedPath = pathOfFolder(db, s.target);
                return (
                    !!file.folderId &&
                    (folderPath === selectedPath ||
                        folderPath.startsWith(`${selectedPath}/`))
                );
            }),
        )
        .map(c => ({ id: c.id, name: c.name }));
    const packages = db.drafts
        .filter(d => d.fileIds.includes(file.id))
        .map(d => ({ id: d.id, name: d.name }));
    return { fileId: file.id, configurations, packages };
}

function compareFiles(query: BrowseQuery) {
    const key = query.sortKey ?? "name";
    const factor = query.sortDirection === "desc" ? -1 : 1;
    return (a: ResourceFile, b: ResourceFile) => {
        switch (key) {
            case "updatedAt":
                return factor * a.updatedAt.localeCompare(b.updatedAt);
            case "sizeBytes":
                return factor * (a.sizeBytes - b.sizeBytes);
            case "kind":
                return (
                    factor * a.kind.localeCompare(b.kind) ||
                    a.name.localeCompare(b.name)
                );
            default:
                return (
                    factor *
                    a.name.localeCompare(b.name, undefined, { numeric: true })
                );
        }
    };
}

function removeSelectors(db: MockDb, targets: Set<string>): number {
    let touched = 0;
    for (const config of db.configurations) {
        const before = config.selectors.length;
        config.selectors = config.selectors.filter(
            s =>
                !(
                    (s.kind === "File" || s.kind === "Folder") &&
                    targets.has(s.target)
                ),
        );
        if (config.selectors.length !== before) {
            config.version += 1;
            config.updatedAt = nowIso();
            touched += 1;
        }
    }
    for (const draft of db.drafts)
        draft.fileIds = draft.fileIds.filter(id => !targets.has(id));
    return touched;
}

async function simulateUpload(
    request: UploadRequest,
    onProgress: (progress: UploadProgress) => void): Promise<void> {
    if (request.sizeBytes > MAX_UPLOAD_BYTES)
        throw new MockError("FileTooLarge", "File is larger than 25 MB");
    const steps = 6;
    for (let i = 1; i <= steps; i += 1) {
        await delay(120, 260);
        onProgress({ percent: Math.round((i / steps) * 90) });
        const lower = request.name.toLowerCase();
        if (i === 4 && lower.includes("fail"))
            throw new MockError(
                "ScanFailed",
                "Upload rejected by the (simulated) file scan");
        if (i === 3 && lower.includes("flaky") && !flakyAttempts.has(lower)) {
            flakyAttempts.add(lower);
            throw new MockError(
                "NetworkError",
                "Connection lost (simulated), retry should work");
        }
    }
}

export const mockStorageService: ContextResourceService = {
    async listFolders() {
        await delay();
        return clone(getDb().folders).sort((a, b) =>
            a.path.localeCompare(b.path),
        );
    },

    async browse(query) {
        await delay();
        const db = getDb();
        const search = query.search?.trim().toLowerCase() ?? "";
        const inScope = (f: ResourceFile) =>
            query.global && search ? true : f.folderId === query.folderId;
        const matches = (f: ResourceFile) => {
            if (!inScope(f)) return false;
            if (search) {
                const hit =
                    f.name.toLowerCase().includes(search) ||
                    f.tags.some(t => t.includes(search)) ||
                    f.category.includes(search);
                if (!hit) return false;
            }
            if (query.category && f.category !== query.category) return false;
            if (query.kind && f.kind !== query.kind) return false;
            if (
                query.tags?.length &&
                !query.tags.every(t => f.tags.includes(t))
            )
                return false;
            return true;
        };
        const files = db.files.filter(matches).sort(compareFiles(query));
        const hasFileFilters = !!(
            query.category ||
            query.kind ||
            query.tags?.length
        );
        const folders =
            query.global && search
                ? db.folders.filter(f => f.name.toLowerCase().includes(search))
                : hasFileFilters
                  ? []
                  : db.folders.filter(
                        f =>
                            f.parentId === query.folderId &&
                            (!search || f.name.toLowerCase().includes(search)),
                    );
        const breadcrumb: FolderNode[] = [];
        let cursor = query.folderId
            ? db.folders.find(f => f.id === query.folderId)
            : undefined;
        while (cursor) {
            breadcrumb.unshift(cursor);
            cursor = cursor.parentId
                ? db.folders.find(f => f.id === cursor!.parentId)
                : undefined;
        }
        return clone({
            folders: folders.sort((a, b) => a.name.localeCompare(b.name)),
            files,
            breadcrumb,
        });
    },

    async listCategories() {
        await delay(40, 100);
        return clone(getDb().categories);
    },

    async listTags() {
        await delay(40, 100);
        const tags = new Set<string>();
        for (const file of getDb().files) file.tags.forEach(t => tags.add(t));
        return [...tags].sort();
    },

    async getFile(id) {
        await delay(40, 120);
        return clone(findFile(getDb(), id));
    },

    async listAllFiles() {
        await delay();
        return clone(getDb().files);
    },

    async createFolder(parentId, name) {
        await delay();
        return mutateDb(db => {
            const clean = validateName(name);
            assertFolderNameFree(db, parentId, clean);
            const now = nowIso();
            const folder: FolderNode = {
                id: nextId(db, "fld"),
                parentId,
                name: clean,
                path: `${pathOfFolder(db, parentId)}/${clean}`,
                createdAt: now,
                updatedAt: now,
            };
            db.folders.push(folder);
            logAudit(
                db,
                "CreateFolder",
                clean,
                `Created in ${folder.path}`);
            return clone(folder);
        });
    },

    async renameFolder(id, name) {
        await delay();
        return mutateDb(db => {
            const folder = db.folders.find(f => f.id === id);
            if (!folder) throw new MockError("NotFound", "Folder not found");
            const clean = validateName(name);
            assertFolderNameFree(db, folder.parentId, clean, id);
            const previous = folder.name;
            folder.name = clean;
            folder.updatedAt = nowIso();
            recomputePaths(db, id);
            logAudit(
                db,
                "Rename",
                previous,
                `Folder renamed to ${clean}`);
            logActivity(
                db,
                "Resource",
                "Renamed folder",
                previous,
                `Now ${clean}`);
            return clone(folder);
        });
    },

    async renameFile(id, name) {
        await delay();
        return mutateDb(db => {
            const file = findFile(db, id);
            const clean = validateName(name);
            assertFileNameFree(db, file.folderId, clean, id);
            const previous = file.name;
            file.name = clean;
            file.kind = fileKindOf(file.contentType, clean);
            file.updatedAt = nowIso();
            file.updatedBy = db.actor;
            logAudit(
                db,
                "Rename",
                previous,
                `Renamed to ${clean}`,
                id);
            logActivity(
                db,
                "Resource",
                "Renamed file",
                previous,
                `Now ${clean}`);
            return clone(file);
        });
    },

    async move(request: MoveRequest) {
        await delay();
        mutateDb(db => {
            const target = request.targetFolderId;
            if (target && !db.folders.some(f => f.id === target))
                throw new MockError("NotFound", "Destination folder not found");
            for (const folderId of request.folderIds) {
                const folder = db.folders.find(f => f.id === folderId);
                if (!folder) continue;
                if (
                    target &&
                    descendantFolderIds(db, folderId).includes(target)
                )
                    throw new MockError(
                        "InvalidMove",
                        `Cannot move "${folder.name}" into itself`);
                assertFolderNameFree(db, target, folder.name, folderId);
            }
            for (const fileId of request.fileIds) {
                const file = findFile(db, fileId);
                assertFileNameFree(db, target, file.name, fileId);
            }
            const destination = target ? pathOfFolder(db, target) : "/";
            for (const folderId of request.folderIds) {
                const folder = db.folders.find(f => f.id === folderId)!;
                folder.parentId = target;
                folder.updatedAt = nowIso();
                recomputePaths(db, folderId);
                logAudit(
                    db,
                    "Move",
                    folder.name,
                    `Folder moved to ${destination}`);
            }
            for (const fileId of request.fileIds) {
                const file = findFile(db, fileId);
                file.folderId = target;
                file.updatedAt = nowIso();
                file.updatedBy = db.actor;
                logAudit(
                    db,
                    "Move",
                    file.name,
                    `Moved to ${destination}`,
                    fileId);
            }
            const count = request.fileIds.length + request.folderIds.length;
            logActivity(
                db,
                "Resource",
                "Moved items",
                `${count} item(s)`,
                `To ${destination}`);
        });
    },

    async upload(request, onProgress) {
        await simulateUpload(request, onProgress);
        return mutateDb(db => {
            const name = uniqueFileName(
                db,
                request.folderId,
                validateName(request.name));
            const kind = fileKindOf(request.contentType, name);
            const now = nowIso();
            const file: ResourceFile = {
                id: nextId(db, "fil"),
                folderId: request.folderId,
                name,
                contentType: request.contentType || "application/octet-stream",
                kind,
                sizeBytes: request.sizeBytes,
                currentVersion: 1,
                category: "reference",
                tags: [],
                sourcePackage: "",
                createdAt: now,
                updatedAt: now,
                updatedBy: db.actor,
            };
            db.files.push(file);
            db.versions[file.id] = [
                {
                    meta: {
                        versionNo: 1,
                        sizeBytes: request.sizeBytes,
                        committedAt: now,
                        createdBy: db.actor,
                        note: "Initial upload",
                    },
                    content: kind === "text" ? (request.content ?? "") : "",
                },
            ];
            logAudit(
                db,
                "Upload",
                name,
                `Uploaded to ${pathOfFolder(db, request.folderId) || "/"}`,
                file.id);
            logActivity(
                db,
                "Resource",
                "Uploaded file",
                name,
                `${request.sizeBytes} bytes`);
            onProgress({ percent: 100 });
            return clone(file);
        });
    },

    async getContent(id) {
        await delay(60, 160);
        const db = getDb();
        const file = findFile(db, id);
        if (file.kind !== "text")
            throw new MockError(
                "NotText",
                "This file type cannot be edited as text");
        return currentContent(db, id);
    },

    async saveContent(id, content, note) {
        await delay(150, 320);
        return mutateDb(db => {
            const file = findFile(db, id);
            if (file.kind !== "text")
                throw new MockError(
                    "NotText",
                    "This file type cannot be edited as text");
            const now = nowIso();
            const sizeBytes = new TextEncoder().encode(content).length;
            file.currentVersion += 1;
            file.sizeBytes = sizeBytes;
            file.updatedAt = now;
            file.updatedBy = db.actor;
            db.versions[id] = [
                ...(db.versions[id] ?? []),
                {
                    meta: {
                        versionNo: file.currentVersion,
                        sizeBytes,
                        committedAt: now,
                        createdBy: db.actor,
                        note: note.trim() || `Revision ${file.currentVersion}`,
                    },
                    content,
                },
            ];
            logAudit(
                db,
                "Edit",
                file.name,
                `Version ${file.currentVersion} saved`,
                id);
            logActivity(
                db,
                "Resource",
                "Edited file",
                file.name,
                `Version ${file.currentVersion} saved`);
            return clone(file);
        });
    },

    async classify(id, category, tags) {
        await delay(60, 160);
        return mutateDb(db => {
            const file = findFile(db, id);
            file.category = category;
            file.tags = [
                ...new Set(
                    tags.map(t => t.trim().toLowerCase()).filter(Boolean),
                ),
            ];
            file.updatedAt = nowIso();
            file.updatedBy = db.actor;
            logAudit(
                db,
                "Classify",
                file.name,
                `Category ${category || "none"}, tags ${file.tags.join(", ") || "none"}`,
                id);
            return clone(file);
        });
    },

    async listVersions(id) {
        await delay(60, 160);
        const list = getDb().versions[id] ?? [];
        return clone(list.map(v => v.meta)).reverse();
    },

    async getUsage(fileIds) {
        await delay(40, 120);
        const db = getDb();
        return fileIds
            .map(id => db.files.find(f => f.id === id))
            .filter((f): f is ResourceFile => !!f)
            .map(f => usageOf(db, f));
    },

    async getFolderUsage(folderId) {
        await delay(40, 120);
        const db = getDb();
        const ids = new Set(descendantFolderIds(db, folderId));
        const out = db.files
            .filter(f => f.folderId && ids.has(f.folderId))
            .map(f => usageOf(db, f))
            .filter(u => u.configurations.length || u.packages.length);
        const direct = db.configurations
            .filter(c =>
                c.selectors.some(s => s.kind === "Folder" && ids.has(s.target)),
            )
            .map(c => ({ id: c.id, name: c.name }));
        if (direct.length)
            out.push({
                fileId: folderId,
                configurations: direct,
                packages: [],
            });
        return out;
    },

    async delete(fileIds, folderIds, force) {
        await delay();
        return mutateDb<DeleteReport>(db => {
            const folderSet = new Set(
                folderIds.flatMap(id => descendantFolderIds(db, id)),
            );
            const fileSet = new Set(fileIds);
            for (const file of db.files)
                if (file.folderId && folderSet.has(file.folderId))
                    fileSet.add(file.id);

            const blocked = [...fileSet]
                .map(id => usageOf(db, findFile(db, id)))
                .filter(u => u.configurations.length || u.packages.length);
            const directBlocked = db.configurations
                .filter(c =>
                    c.selectors.some(
                        s => s.kind === "Folder" && folderSet.has(s.target),
                    ),
                )
                .map(c => ({ id: c.id, name: c.name }));
            if (directBlocked.length)
                blocked.push({
                    fileId: [...folderSet][0]!,
                    configurations: directBlocked,
                    packages: [],
                });
            if (blocked.length && !force)
                return { deletedFiles: 0, deletedFolders: 0, blocked };

            const names = db.files
                .filter(f => fileSet.has(f.id))
                .map(f => f.name);
            removeSelectors(db, new Set([...fileSet, ...folderSet]));
            db.files = db.files.filter(f => !fileSet.has(f.id));
            for (const id of fileSet) delete db.versions[id];
            db.folders = db.folders.filter(f => !folderSet.has(f.id));
            for (const name of names)
                logAudit(
                    db,
                    "Delete",
                    name,
                    "Moved out of the hub");
            logActivity(
                db,
                "Resource",
                "Deleted items",
                `${fileSet.size} file(s), ${folderSet.size} folder(s)`,
                force ? "Forced, selectors detached" : "No dependencies");
            return {
                deletedFiles: fileSet.size,
                deletedFolders: folderSet.size,
                blocked: [],
            };
        });
    },

    async listAudit(fileId) {
        await delay(40, 120);
        const list = getDb().audit;
        return clone(fileId ? list.filter(a => a.fileId === fileId) : list);
    },

    async createDownloadUrl(id) {
        await delay(60, 140);
        const db = getDb();
        const file = findFile(db, id);
        const body =
            file.kind === "text"
                ? currentContent(db, id)
                : `Sample binary placeholder for ${file.name}`;
        const url = URL.createObjectURL(
            new Blob([body], { type: file.contentType }),
        );
        return { url, name: file.name };
    },
};
