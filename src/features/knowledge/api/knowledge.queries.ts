"use client";

import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import type {
    BrowseQuery,
    MoveRequest,
    UploadProgress,
    UploadRequest,
} from "@/services/storage/storage.types";
import { keys } from "@/shared/lib/query/keys";
import { getServices } from "@/services/registry";

const resources = () => getServices().resources;

export function useFoldersQuery() {
    return useQuery({
        queryKey: keys.folders,
        queryFn: () => resources().listFolders(),
        staleTime: 60_000,
    });
}

export function useBrowseQuery(query: BrowseQuery) {
    return useQuery({
        queryKey: keys.browse(query),
        queryFn: () => resources().browse(query),
        placeholderData: keepPreviousData,
    });
}

export function useCategoriesQuery() {
    return useQuery({
        queryKey: keys.categories,
        queryFn: () => resources().listCategories(),
        staleTime: 5 * 60_000,
    });
}

export function useTagsQuery() {
    return useQuery({
        queryKey: keys.tags,
        queryFn: () => resources().listTags(),
    });
}

export function useAllFilesQuery() {
    return useQuery({
        queryKey: keys.allFiles,
        queryFn: () => resources().listAllFiles(),
    });
}

export function useContentQuery(id: string | null) {
    return useQuery({
        queryKey: keys.content(id ?? ""),
        queryFn: () => resources().getContent(id!),
        enabled: !!id,
        staleTime: 0,
    });
}

export function useVersionsQuery(id: string | null) {
    return useQuery({
        queryKey: keys.versions(id ?? ""),
        queryFn: () => resources().listVersions(id!),
        enabled: !!id,
    });
}

export function useAuditQuery(id: string | null) {
    return useQuery({
        queryKey: keys.audit(id),
        queryFn: () => resources().listAudit(id ?? undefined),
        enabled: !!id,
    });
}

export function useUsageQuery(ids: string[]) {
    return useQuery({
        queryKey: keys.usage(ids),
        queryFn: () => resources().getUsage(ids),
        enabled: ids.length > 0,
    });
}

/** File changes refresh the listings; the folder tree is left alone */
function useFileInvalidation() {
    const client = useQueryClient();
    return (fileId?: string) => {
        void client.invalidateQueries({ queryKey: keys.browseAll });
        void client.invalidateQueries({ queryKey: keys.allFiles });
        void client.invalidateQueries({ queryKey: keys.tags });
        void client.invalidateQueries({ queryKey: keys.activity });
        if (fileId) {
            void client.invalidateQueries({ queryKey: keys.versions(fileId) });
            void client.invalidateQueries({ queryKey: keys.audit(fileId) });
            void client.invalidateQueries({ queryKey: keys.content(fileId) });
        }
    };
}

function useStructureInvalidation() {
    const client = useQueryClient();
    const invalidateFiles = useFileInvalidation();
    return () => {
        void client.invalidateQueries({ queryKey: keys.folders });
        void client.invalidateQueries({ queryKey: keys.configurations });
        invalidateFiles();
    };
}

export function useRenameFileMutation() {
    const invalidate = useFileInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; name: string }) =>
            resources().renameFile(v.id, v.name),
        onSuccess: (_, v) => invalidate(v.id),
    });
}

export function useRenameFolderMutation() {
    const invalidate = useStructureInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; name: string }) =>
            resources().renameFolder(v.id, v.name),
        onSuccess: invalidate,
    });
}

export function useCreateFolderMutation() {
    const invalidate = useStructureInvalidation();
    return useMutation({
        mutationFn: (v: { parentId: string | null; name: string }) =>
            resources().createFolder(v.parentId, v.name),
        onSuccess: invalidate,
    });
}

export function useMoveMutation() {
    const invalidate = useStructureInvalidation();
    return useMutation({
        mutationFn: (request: MoveRequest) => resources().move(request),
        onSuccess: invalidate,
    });
}

export function useDeleteMutation() {
    const invalidate = useStructureInvalidation();
    return useMutation({
        mutationFn: (v: {
            fileIds: string[];
            folderIds: string[];
            force: boolean;
        }) => resources().delete(v.fileIds, v.folderIds, v.force),
        onSuccess: report => {
            if (report.deletedFiles || report.deletedFolders) invalidate();
        },
    });
}

export function useSaveContentMutation() {
    const invalidate = useFileInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; content: string; note: string }) =>
            resources().saveContent(v.id, v.content, v.note),
        onSuccess: (_, v) => invalidate(v.id),
    });
}

export function useClassifyMutation() {
    const invalidate = useFileInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; category: string; tags: string[] }) =>
            resources().classify(v.id, v.category, v.tags),
        onSuccess: (_, v) => invalidate(v.id),
    });
}

export function useUploadMutation() {
    const invalidate = useFileInvalidation();
    return useMutation({
        mutationFn: (v: {
            request: UploadRequest;
            onProgress: (progress: UploadProgress) => void;
        }) => resources().upload(v.request, v.onProgress),
        onSuccess: () => invalidate(),
    });
}

export function folderUsage(folderId: string) {
    return resources().getFolderUsage(folderId);
}

export function fileUsage(ids: string[]) {
    return resources().getUsage(ids);
}

export function downloadUrl(id: string) {
    return resources().createDownloadUrl(id);
}
