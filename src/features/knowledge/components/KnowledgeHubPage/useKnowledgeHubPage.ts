"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type DragEvent,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { usePersistentState } from "@novacore-ecosystem/frontend-next-shadcn";

import type { EntryAction } from "@/features/knowledge/components/EntryMenu";
import {
    downloadUrl,
    useBrowseQuery,
    useCategoriesQuery,
    useCreateFolderMutation,
    useFoldersQuery,
    useMoveMutation,
    useRenameFileMutation,
    useRenameFolderMutation,
    useTagsQuery,
} from "@/features/knowledge/api/knowledge.queries";
import {
    DRAG_MIME,
    entryKey,
    splitKeys,
    type Entry,
    type ViewMode,
} from "@/features/knowledge/knowledge.types";
import { Permissions } from "@/shared/authorization/permissions";
import { useCan } from "@/shared/auth";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import type {
    ResourceKind,
    ResourceSortKey,
} from "@/services/storage/storage.types";

const FORBIDDEN_NAME = /[\\/]/;

export function useKnowledgeHubPage() {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const toast = useToast();
    const can = useCan();
    const canManage = can(Permissions.Context.Manage);

    // Location
    const folderId = params.get("folder");
    const navigate = useCallback(
        (id: string | null) => {
            router.replace(id ? `${pathname}?folder=${id}` : pathname);
        },
        [router, pathname]);

    // Filters
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [tag, setTag] = useState("");
    const [kind, setKind] = useState<ResourceKind | "">("");
    const [sortKey, setSortKey] = useState<ResourceSortKey>("name");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
    const [view, setView] = usePersistentState<ViewMode>(
        "nova-ai-studio.knowledge-view",
        "table");
    const filtering = !!(search || category || tag || kind);

    const foldersQuery = useFoldersQuery();
    const categoriesQuery = useCategoriesQuery();
    const tagsQuery = useTagsQuery();
    const browse = useBrowseQuery({
        folderId,
        search: search || undefined,
        category: category || undefined,
        tags: tag ? [tag] : undefined,
        kind: kind || undefined,
        sortKey,
        sortDirection,
        global: filtering,
    });
    const folders = foldersQuery.data ?? [];
    const categories = useMemo(
        () => categoriesQuery.data ?? [],
        [categoriesQuery.data]);

    const entries = useMemo<Entry[]>(
        () => {
            const data = browse.data;
            if (!data) return [];
            const folderEntries: Entry[] = filtering
                ? []
                : data.folders.map(folder => ({
                  type: "folder",
                  id: folder.id,
                  name: folder.name,
                  folder,
              }));
            const fileEntries: Entry[] = data.files.map(file => ({
                type: "file",
                id: file.id,
                name: file.name,
                file,
            }));
            return [...folderEntries, ...fileEntries];
        },
        [browse.data, filtering]);

    // Selection
    const [selection, setSelection] = useState<Set<string>>(new Set());
    const [activeKey, setActiveKey] = useState<string | null>(null);
    const anchor = useRef<string | null>(null);

    useEffect(
        () => {
            setSelection(new Set());
            setActiveKey(null);
            anchor.current = null;
        },
        [folderId, search, category, tag, kind]);

    const select = useCallback(
        (key: string, mode: { shift: boolean; toggle: boolean }) => {
            const keys = entries.map(entryKey);
            setActiveKey(key);
            if (mode.shift && anchor.current) {
                const from = keys.indexOf(anchor.current);
                const to = keys.indexOf(key);
                if (from >= 0 && to >= 0) {
                    const [a, b] = from < to ? [from, to] : [to, from];
                    setSelection(new Set(keys.slice(a, b + 1)));
                    return;
                }
            }
            anchor.current = key;
            setSelection(current => {
                if (!mode.toggle) return new Set([key]);
                const next = new Set(current);
                if (next.has(key)) next.delete(key);
                else next.add(key);
                return next;
            });
        },
        [entries]);

    const toggleAll = useCallback(
        (checked: boolean) => {
            setSelection(checked ? new Set(entries.map(entryKey)) : new Set());
        },
        [entries]);

    const selectedEntries = useMemo(
        () => entries.filter(e => selection.has(entryKey(e))),
        [entries, selection]);

    // Dialogs and panels
    const [detailsId, setDetailsId] = useState<string | null>(null);
    const [editorId, setEditorId] = useState<string | null>(null);
    const [uploadOpen, setUploadOpen] = useState(params.get("upload") === "1");
    const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
    const [moveEntries, setMoveEntries] = useState<Entry[] | null>(null);
    const [deleteEntries, setDeleteEntries] = useState<Entry[] | null>(null);
    const [renamingKey, setRenamingKey] = useState<string | null>(null);

    useEffect(
        () => {
            if (params.get("upload") !== "1") return;
            setUploadOpen(true);
            router.replace(folderId ? `${pathname}?folder=${folderId}` : pathname);
        },
        [params, router, pathname, folderId]);

    // Mutations
    const renameFile = useRenameFileMutation();
    const renameFolder = useRenameFolderMutation();
    const createFolder = useCreateFolderMutation();
    const moveMutation = useMoveMutation();

    const siblingNames = useCallback(
        (entry: Entry) =>
            entries
                .filter(e => e.type === entry.type && e.id !== entry.id)
                .map(e => e.name.toLowerCase()),
        [entries]);

    const validateName = useCallback(
        (entry: Entry, name: string) => {
            const trimmed = name.trim();
            if (!trimmed) return "Name is required";
            if (FORBIDDEN_NAME.test(trimmed))
                return "Name cannot contain / or \\";
            if (siblingNames(entry).includes(trimmed.toLowerCase()))
                return "An item with this name already exists here";
            return null;
        },
        [siblingNames]);

    const rename = useCallback(
        async (entry: Entry, name: string) => {
            const trimmed = name.trim();
            if (trimmed === entry.name) return;
            const request = { id: entry.id, name: trimmed };
            if (entry.type === "folder")
                await renameFolder.mutateAsync(request);
            else await renameFile.mutateAsync(request);
            toast.success(`Renamed to ${trimmed}`);
        },
        [renameFile, renameFolder, toast]);

    const newFolder = useCallback(
        async () => {
            const existing = new Set(
                entries.filter(e => e.type === "folder").map(e => e.name),
            );
            let name = "New folder";
            for (let i = 2; existing.has(name); i++) name = `New folder ${i}`;
            try {
                const folder = await createFolder.mutateAsync({
                    parentId: folderId,
                    name,
                });
                setRenamingKey(`folder:${folder.id}`);
            } catch (error) {
                toast.error("Could not create the folder", errorMessage(error));
            }
        },
        [entries, createFolder, folderId, toast]);

    const move = useCallback(
        async (
            items: { fileIds: string[]; folderIds: string[] },
            target: string | null) => {
            try {
                await moveMutation.mutateAsync({
                    ...items,
                    targetFolderId: target,
                });
                const count = items.fileIds.length + items.folderIds.length;
                toast.success(
                    `Moved ${count} ${count === 1 ? "item" : "items"}`,
                );
                setSelection(new Set());
            } catch (error) {
                toast.error("Could not move", errorMessage(error));
            }
        },
        [moveMutation, toast]);

    const dropEntries = useCallback(
        (target: string | null, event: DragEvent) => {
            const raw = event.dataTransfer.getData(DRAG_MIME);
            if (!raw || !canManage) return;
            event.preventDefault();
            void move(
                JSON.parse(raw) as { fileIds: string[]; folderIds: string[] },
                target);
        },
        [canManage, move]);

    const dropExternalFiles = useCallback(
        (event: DragEvent) => {
            if (event.dataTransfer.types.includes(DRAG_MIME)) return;
            if (!event.dataTransfer.files.length || !canManage) return;
            event.preventDefault();
            setDroppedFiles([...event.dataTransfer.files]);
            setUploadOpen(true);
        },
        [canManage]);

    // Actions
    const open = useCallback(
        (entry: Entry) => {
            if (entry.type === "folder") navigate(entry.id);
            else setDetailsId(entry.id);
        },
        [navigate]);

    const act = useCallback(
        async (entry: Entry, action: EntryAction) => {
            const targets = selection.has(entryKey(entry))
                ? selectedEntries
                : [entry];
            switch (action) {
                case "open":
                    open(entry);
                    break;
                case "details":
                    if (entry.type === "file") setDetailsId(entry.id);
                    break;
                case "edit":
                    if (entry.type === "file") setEditorId(entry.id);
                    break;
                case "rename":
                    setRenamingKey(entryKey(entry));
                    break;
                case "move":
                    setMoveEntries(targets);
                    break;
                case "delete":
                    setDeleteEntries(targets);
                    break;
                case "download":
                    if (entry.type === "file") {
                        const link = await downloadUrl(entry.id);
                        toast.info(
                            `Download ready: ${link.name}`,
                            "Mock download link");
                    }
                    break;
            }
        },
        [selection, selectedEntries, open, toast]);

    // Keyboard shortcuts
    useEffect(
        () => {
            const onKey = (event: KeyboardEvent) => {
                const target = event.target as HTMLElement;
                const typing = target.closest("input, textarea, [role=dialog]");
                if (typing) return;
                const first = selectedEntries[0];
                if (event.key === "F2" && first && canManage) {
                    event.preventDefault();
                    setRenamingKey(entryKey(first));
                } else if (
                    event.key === "Delete" &&
                selectedEntries.length &&
                canManage
                ) {
                    setDeleteEntries(selectedEntries);
                } else if ((event.ctrlKey || event.metaKey) && event.key === "a") {
                    event.preventDefault();
                    toggleAll(true);
                } else if (event.key === "Escape") {
                    setSelection(new Set());
                }
            };
            window.addEventListener("keydown", onKey);
            return () => window.removeEventListener("keydown", onKey);
        },
        [selectedEntries, canManage, toggleAll]);

    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setTag("");
        setKind("");
    };

    const categoryName = useCallback(
        (key: string) => categories.find(c => c.key === key)?.name ?? key,
        [categories]);

    return {
        canManage,
        folderId,
        navigate,
        folders,
        foldersLoading: foldersQuery.isLoading,
        categories,
        categoryName,
        tags: tagsQuery.data ?? [],
        browse,
        entries,
        breadcrumb: filtering ? [] : (browse.data?.breadcrumb ?? []),
        filtering,
        filters: { search, category, tag, kind, sortKey, sortDirection },
        setSearch,
        setCategory,
        setTag,
        setKind,
        setSortKey,
        setSortDirection,
        clearFilters,
        view,
        setView,
        selection,
        activeKey,
        selectedEntries,
        select,
        toggleAll,
        clearSelection: () => setSelection(new Set()),
        renamingKey,
        setRenamingKey,
        rename,
        validateName,
        newFolder,
        move,
        moveKeys: (items: Entry[]) => splitKeys(items.map(entryKey)),
        dropEntries,
        dropExternalFiles,
        open,
        act,
        detailsId,
        setDetailsId,
        editorId,
        setEditorId,
        uploadOpen,
        setUploadOpen,
        droppedFiles,
        clearDropped: () => setDroppedFiles([]),
        moveEntries,
        setMoveEntries,
        deleteEntries,
        setDeleteEntries,
    };
}
