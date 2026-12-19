"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { PublishRequest, SaveDraftRequest } from "@/services/ai/ai.types";
import { getServices } from "@/services/registry";
import { keys } from "@/shared/lib/query/keys";

const market = () => getServices().marketplace;

export function usePackagesQuery() {
    return useQuery({
        queryKey: keys.packages,
        queryFn: () => market().listPackages(),
    });
}

export function usePackageCategoriesQuery() {
    return useQuery({
        queryKey: keys.packageCategories,
        queryFn: () => market().listCategories(),
        staleTime: 5 * 60_000,
    });
}

export function useDraftsQuery() {
    return useQuery({
        queryKey: keys.drafts,
        queryFn: () => market().listDrafts(),
    });
}

export function useRequestsQuery() {
    return useQuery({
        queryKey: keys.requests,
        queryFn: () => market().listRequests(),
    });
}

export function useImportsQuery() {
    return useQuery({
        queryKey: keys.imports,
        queryFn: () => market().listImports(),
    });
}

function useMarketInvalidation() {
    const client = useQueryClient();
    return () => {
        void client.invalidateQueries({ queryKey: keys.packages });
        void client.invalidateQueries({ queryKey: keys.drafts });
        void client.invalidateQueries({ queryKey: keys.requests });
        void client.invalidateQueries({ queryKey: keys.imports });
        void client.invalidateQueries({ queryKey: keys.activity });
    };
}

/** Importing also creates folders, files and a configuration */
function useImportInvalidation() {
    const client = useQueryClient();
    const invalidate = useMarketInvalidation();
    return () => {
        invalidate();
        for (const key of [
            keys.folders,
            keys.browseAll,
            keys.allFiles,
            keys.configurations,
            keys.tags,
        ])
            void client.invalidateQueries({ queryKey: key });
    };
}

export function useSaveDraftMutation() {
    const invalidate = useMarketInvalidation();
    return useMutation({
        mutationFn: (request: SaveDraftRequest) => market().saveDraft(request),
        onSuccess: invalidate,
    });
}

export function useDeleteDraftMutation() {
    const invalidate = useMarketInvalidation();
    return useMutation({
        mutationFn: (id: string) => market().deleteDraft(id),
        onSuccess: invalidate,
    });
}

export function usePublishMutation() {
    const invalidate = useMarketInvalidation();
    return useMutation({
        mutationFn: (request: PublishRequest) => market().publish(request),
        onSuccess: invalidate,
    });
}

export function useWithdrawMutation() {
    const invalidate = useMarketInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; withdrawn: boolean }) =>
            market().setWithdrawn(v.id, v.withdrawn),
        onSuccess: invalidate,
    });
}

export function useRequestAccessMutation() {
    const invalidate = useMarketInvalidation();
    return useMutation({
        mutationFn: (v: {
            packageId: string;
            version: string;
            message: string;
        }) => market().requestAccess(v.packageId, v.version, v.message),
        onSuccess: invalidate,
    });
}

export function useDecideMutation() {
    const invalidate = useMarketInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; approve: boolean; note: string }) =>
            market().decide(v.id, v.approve, v.note),
        onSuccess: invalidate,
    });
}

export function useCancelRequestMutation() {
    const invalidate = useMarketInvalidation();
    return useMutation({
        mutationFn: (id: string) => market().cancelRequest(id),
        onSuccess: invalidate,
    });
}

export function useSimulateDecisionMutation() {
    const invalidate = useMarketInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; approve: boolean }) =>
            market().simulatePublisherDecision(v.id, v.approve),
        onSuccess: invalidate,
    });
}

export function useImportMutation() {
    const invalidate = useImportInvalidation();
    return useMutation({
        mutationFn: (v: { packageId: string; version: string }) =>
            market().importPackage(v.packageId, v.version),
        onSuccess: invalidate,
    });
}
