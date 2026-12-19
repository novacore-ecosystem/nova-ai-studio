import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetDb } from "@/services/mock/mock-db";
import { mockContextService } from "@/services/ai/mock/mock-context.service";
import { mockMarketplaceService } from "@/services/ai/mock/mock-marketplace.service";
import { mockStorageService as storage } from "@/services/storage/mock/mock-storage.service";

vi.mock(
    "@/services/mock/helpers",
    async importOriginal => ({
        ...(await importOriginal<typeof import("@/services/mock/helpers")>()),
        delay: () => Promise.resolve(),
    }));

const market = mockMarketplaceService;
const noProgress = () => {};

async function rejects(promise: Promise<unknown>) {
    return promise.then(
        () => null,
        (error: { code?: string }) => error.code ?? "error");
}

beforeEach(() => resetDb());

describe(
    "storage mock",
    () => {
        it(
            "rejects uploads that fail the scan rule",
            async () => {
                const code = await rejects(
                    storage.upload(
                        {
                            folderId: null,
                            name: "fail-me.md",
                            sizeBytes: 10,
                            contentType: "text/markdown",
                            content: "x",
                        },
                        noProgress),
                );
                expect(code).not.toBeNull();
            },
            20_000);

        it(
            "uploads a file that then shows in the folder",
            async () => {
                const file = await storage.upload(
                    {
                        folderId: null,
                        name: "notes-test.md",
                        sizeBytes: 5,
                        contentType: "text/markdown",
                        content: "hello",
                    },
                    noProgress);
                const browsed = await storage.browse({ folderId: null });
                expect(browsed.files.some(f => f.id === file.id)).toBe(true);
                expect(await storage.getContent(file.id)).toBe("hello");
            },
            20_000);

        it(
            "blocks deleting a file that a context uses unless forced",
            async () => {
                const files = await storage.listAllFiles();
                const usages = await storage.getUsage(files.map(f => f.id));
                const used = usages.find(u => u.configurations.length > 0)!;
                expect(used).toBeDefined();

                const blocked = await storage.delete([used.fileId], [], false);
                expect(blocked.deletedFiles).toBe(0);
                expect(blocked.blocked.length).toBeGreaterThan(0);
                expect(
                    (await storage.listAllFiles()).some(f => f.id === used.fileId),
                ).toBe(true);

                const forced = await storage.delete([used.fileId], [], true);
                expect(forced.deletedFiles).toBe(1);
                const configs = await mockContextService.list();
                const stillSelected = configs.some(c =>
                    c.selectors.some(
                        s => s.kind === "File" && s.target === used.fileId,
                    ),
                );
                expect(stillSelected).toBe(false);
            });

        it(
            "refuses to move a folder into its own subtree",
            async () => {
                const folders = await storage.listFolders();
                const child = folders.find(f => f.parentId)!;
                const code = await rejects(
                    storage.move({
                        fileIds: [],
                        folderIds: [child.parentId!],
                        targetFolderId: child.id,
                    }),
                );
                expect(code).toBe("InvalidMove");
            });

        it(
            "keeps sibling names unique on rename",
            async () => {
                const { files } = await storage.browse({
                    folderId: (await storage.listFolders()).find(
                        f => f.parentId === null,
                    )!.id,
                });
                const [first, second] = files;
                if (!first || !second) return;
                expect(
                    await rejects(storage.renameFile(first.id, second.name)),
                ).not.toBeNull();
            });
    });

describe(
    "marketplace mock",
    () => {
        it(
            "publishes an immutable snapshot",
            async () => {
                const [file] = (await storage.listAllFiles()).filter(
                    f => f.kind === "text",
                );
                const draft = await market.saveDraft({
                    id: null,
                    name: "Snapshot test",
                    description: "d",
                    category: "operations",
                    tags: [],
                    fileIds: [file!.id],
                    instructions: "",
                });
                const pkg = await market.publish({
                    draftId: draft.id,
                    version: "1.0.0",
                    notes: "",
                });
                const frozen = pkg.versions[0]!.manifest.files[0]!.snapshot;

                await storage.saveContent(
                    file!.id,
                    "changed after publish",
                    "edit");
                const after = await market.getPackage(pkg.id);
                expect(after.versions[0]!.manifest.files[0]!.snapshot).toBe(frozen);
                expect(frozen).not.toBe("changed after publish");
            });

        it(
            "requires a higher version for a republish",
            async () => {
                const [file] = await storage.listAllFiles();
                const draft = await market.saveDraft({
                    id: null,
                    name: "Version test",
                    description: "d",
                    category: "operations",
                    tags: [],
                    fileIds: [file!.id],
                    instructions: "",
                });
                await market.publish({
                    draftId: draft.id,
                    version: "1.0.0",
                    notes: "",
                });
                const again = (await market.listDrafts()).find(d => d.packageId)!;
                expect(
                    await rejects(
                        market.publish({
                            draftId: again.id,
                            version: "1.0.0",
                            notes: "",
                        }),
                    ),
                ).toBe("VersionNotNewer");
            });

        it(
            "imports an open package as an independent, unassigned copy",
            async () => {
                const mine = (await market.listPackages()).find(
                    p => p.accessMode === "Open" && p.status === "Active",
                )!;
                const own = (await mockContextService.listAssignments()).length;
                const before = (await storage.listAllFiles()).length;

                const imported = await market.importPackage(
                    mine.id,
                    mine.latestVersion);
                const files = await storage.listAllFiles();
                expect(files.length).toBeGreaterThan(before);
                expect(imported.configurationId).not.toBeNull();
                expect((await mockContextService.listAssignments()).length).toBe(own);

                const copy = files.find(f => f.folderId === imported.folderId)!;
                await storage.saveContent(copy.id, "local edit", "edit");
                const pkg = await market.getPackage(mine.id);
                const snapshot = pkg.versions.find(
                    v => v.version === imported.version,
                )!;
                expect(
                    snapshot.manifest.files.every(f => f.snapshot !== "local edit"),
                ).toBe(true);

                expect(
                    await rejects(market.importPackage(mine.id, mine.latestVersion)),
                ).toBe("AlreadyImported");
            });

        it(
            "follows the request workflow before an approval package can be imported",
            async () => {
                const target = (await market.listPackages()).find(
                    p => p.accessMode === "Approval" && p.status === "Active",
                )!;
                const requests = await market.listRequests();
                const blockedByExisting = requests.some(
                    r =>
                        r.packageId === target.id &&
                r.status !== "Rejected" &&
                r.status !== "Cancelled",
                );
                if (blockedByExisting) return;

                expect(
                    await rejects(
                        market.importPackage(target.id, target.latestVersion),
                    ),
                ).toBe("AccessDenied");

                const request = await market.requestAccess(
                    target.id,
                    target.latestVersion,
                    "please");
                expect(request.status).toBe("Pending");
                expect(
                    await rejects(
                        market.requestAccess(
                            target.id,
                            target.latestVersion,
                            "again"),
                    ),
                ).toBe("DuplicateRequest");

                const approved = await market.simulatePublisherDecision(
                    request.id,
                    true);
                expect(approved.status).toBe("Approved");
                const imported = await market.importPackage(
                    target.id,
                    target.latestVersion);
                expect(imported.fileCount).toBeGreaterThan(0);
            });
    });
