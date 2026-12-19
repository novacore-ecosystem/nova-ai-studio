"use client";

import { useState } from "react";
import { FolderTree as TreeIcon, FolderInput, Trash2, X } from "lucide-react";
import {
    Button,
    EmptyState,
    ErrorState,
    LoadingState,
    PageHeader,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useAllFilesQuery } from "@/features/knowledge/api/knowledge.queries";
import { DeleteDialog } from "@/features/knowledge/components/DeleteDialog";
import { DetailsPanel } from "@/features/knowledge/components/DetailsPanel";
import { EditorDrawer } from "@/features/knowledge/components/EditorDrawer";
import { FolderTree } from "@/features/knowledge/components/FolderTree";
import { KnowledgeToolbar } from "@/features/knowledge/components/KnowledgeToolbar";
import { MoveDialog } from "@/features/knowledge/components/MoveDialog";
import { ResourceList } from "@/features/knowledge/components/ResourceList";
import { UploadDialog } from "@/features/knowledge/components/UploadDialog";
import { useKnowledgeHubPage } from "@/features/knowledge/components/KnowledgeHubPage/useKnowledgeHubPage";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";

export function KnowledgeHubPage() {
    const page = useKnowledgeHubPage();
    const allFiles = useAllFilesQuery();
    const wide = useMediaQuery("(min-width: 1024px)");
    const [treeOpen, setTreeOpen] = useState(false);

    const fileById = (id: string | null) =>
        id ? (allFiles.data?.find(f => f.id === id) ?? null) : null;
    const { browse } = page;

    const tree = (
        <FolderTree
            folders={page.folders}
            currentId={page.folderId}
            onNavigate={id => {
                page.navigate(id);
                setTreeOpen(false);
            }}
            onDropEntries={page.dropEntries}
            onRenameFolder={folder =>
                page.setRenamingKey(`folder:${folder.id}`)
            }
        />
    );

    return (
        <>
            <PageHeader
                title="Knowledge Hub"
                description="Organise the files your AI contexts are built from. Folders here are logical, not storage paths."
                actions={
                    wide ? null : (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setTreeOpen(true)}
                        >
                            <TreeIcon className="size-4" /> Folders
                        </Button>
                    )
                }
            />
            <div className="flex gap-4">
                {wide ? (
                    <nav
                        aria-label="Folders"
                        className="w-60 shrink-0 self-start overflow-y-auto rounded-lg border border-border bg-card p-2"
                    >
                        {tree}
                    </nav>
                ) : null}

                <div
                    className="min-w-0 flex-1 space-y-3"
                    onDragOver={event => {
                        if (event.dataTransfer.types.includes("Files"))
                            event.preventDefault();
                    }}
                    onDrop={page.dropExternalFiles}
                >
                    <KnowledgeToolbar
                        breadcrumb={page.breadcrumb}
                        onNavigate={page.navigate}
                        onDropEntries={page.dropEntries}
                        canManage={page.canManage}
                        search={page.filters.search}
                        onSearch={page.setSearch}
                        category={page.filters.category}
                        onCategory={page.setCategory}
                        categories={page.categories}
                        tag={page.filters.tag}
                        onTag={page.setTag}
                        tags={page.tags}
                        kind={page.filters.kind}
                        onKind={page.setKind}
                        sortKey={page.filters.sortKey}
                        onSortKey={page.setSortKey}
                        sortDirection={page.filters.sortDirection}
                        onSortDirection={page.setSortDirection}
                        view={page.view}
                        onView={page.setView}
                        filtering={page.filtering}
                        onClearFilters={page.clearFilters}
                        onUpload={() => page.setUploadOpen(true)}
                        onNewFolder={page.newFolder}
                    />

                    {page.selection.size > 0 ? (
                        <div
                            role="status"
                            className="flex flex-wrap items-center gap-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm"
                        >
                            <span className="font-medium">
                                {page.selection.size} selected
                            </span>
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={!page.canManage}
                                onClick={() =>
                                    page.setMoveEntries(page.selectedEntries)
                                }
                            >
                                <FolderInput className="size-4" /> Move
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={!page.canManage}
                                onClick={() =>
                                    page.setDeleteEntries(page.selectedEntries)
                                }
                            >
                                <Trash2 className="size-4" /> Delete
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={page.clearSelection}
                            >
                                <X className="size-4" /> Clear
                            </Button>
                        </div>
                    ) : null}

                    <div className="flex gap-4">
                        <div className="min-w-0 flex-1">
                            {browse.isLoading ? <LoadingState /> : null}
                            {browse.isError ? (
                                <ErrorState
                                    onRetry={() => void browse.refetch()}
                                />
                            ) : null}
                            {browse.data && page.entries.length === 0 ? (
                                <EmptyState
                                    title={
                                        page.filtering
                                            ? "No files match"
                                            : "This folder is empty"
                                    }
                                    description={
                                        page.filtering
                                            ? "Try a different search or clear the filters."
                                            : "Upload files or drop them here to get started."
                                    }
                                />
                            ) : null}
                            {page.entries.length > 0 ? (
                                <ResourceList
                                    entries={page.entries}
                                    view={page.view}
                                    selection={page.selection}
                                    activeKey={page.activeKey}
                                    renamingKey={page.renamingKey}
                                    canManage={page.canManage}
                                    categoryName={page.categoryName}
                                    onSelect={page.select}
                                    onToggleAll={page.toggleAll}
                                    onOpen={page.open}
                                    onAction={page.act}
                                    onRenamingChange={page.setRenamingKey}
                                    onRename={page.rename}
                                    validateName={page.validateName}
                                    onDropOnFolder={(id, event) =>
                                        page.dropEntries(id, event)
                                    }
                                />
                            ) : null}
                        </div>
                        <DetailsPanel
                            file={fileById(page.detailsId)}
                            categories={page.categories}
                            tagSuggestions={page.tags}
                            canManage={page.canManage}
                            onClose={() => page.setDetailsId(null)}
                            onEdit={file => page.setEditorId(file.id)}
                        />
                    </div>
                </div>
            </div>

            <Sheet open={treeOpen} onOpenChange={setTreeOpen}>
                <SheetContent side="left">
                    <SheetHeader>
                        <SheetTitle>Folders</SheetTitle>
                        <SheetDescription>
                            Choose a folder to browse
                        </SheetDescription>
                    </SheetHeader>
                    <div className="overflow-y-auto p-2">{tree}</div>
                </SheetContent>
            </Sheet>

            <UploadDialog
                open={page.uploadOpen}
                folders={page.folders}
                defaultFolderId={page.folderId}
                initialFiles={page.droppedFiles}
                onClose={() => {
                    page.setUploadOpen(false);
                    page.clearDropped();
                }}
            />
            <EditorDrawer
                file={fileById(page.editorId)}
                onClose={() => page.setEditorId(null)}
            />
            <MoveDialog
                entries={page.moveEntries}
                folders={page.folders}
                currentFolderId={page.folderId}
                onClose={() => page.setMoveEntries(null)}
                onMove={page.move}
            />
            <DeleteDialog
                entries={page.deleteEntries}
                onClose={() => page.setDeleteEntries(null)}
                onDeleted={page.clearSelection}
            />
        </>
    );
}
