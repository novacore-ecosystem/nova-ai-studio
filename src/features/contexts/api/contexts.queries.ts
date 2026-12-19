"use client";

import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import type {
    ConfigurationDraftInput,
    SaveAssignmentRequest,
    SaveConfigurationRequest,
} from "@/services/ai/ai.types";
import { getServices } from "@/services/registry";
import { keys } from "@/shared/lib/query/keys";

const contexts = () => getServices().contexts;

export function useConfigurationsQuery() {
    return useQuery({
        queryKey: keys.configurations,
        queryFn: () => contexts().list(),
    });
}

export function useAssignmentsQuery() {
    return useQuery({
        queryKey: keys.assignments,
        queryFn: () => contexts().listAssignments(),
    });
}

export function useApplicationsQuery() {
    return useQuery({
        queryKey: keys.applications,
        queryFn: () => contexts().listApplications(),
        staleTime: 5 * 60_000,
    });
}

export function useComposeQuery(input: ConfigurationDraftInput | null) {
    return useQuery({
        queryKey: keys.compose(input),
        queryFn: () => contexts().compose(input!),
        enabled: !!input,
        placeholderData: keepPreviousData,
    });
}

function useConfigInvalidation() {
    const client = useQueryClient();
    return () => {
        void client.invalidateQueries({ queryKey: keys.configurations });
        void client.invalidateQueries({ queryKey: keys.assignments });
        void client.invalidateQueries({ queryKey: keys.activity });
    };
}

export function useCreateConfigurationMutation() {
    const invalidate = useConfigInvalidation();
    return useMutation({
        mutationFn: (request: SaveConfigurationRequest) =>
            contexts().create(request),
        onSuccess: invalidate,
    });
}

export function useUpdateConfigurationMutation() {
    const invalidate = useConfigInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; request: SaveConfigurationRequest }) =>
            contexts().update(v.id, v.request),
        onSuccess: invalidate,
    });
}

export function useRenameConfigurationMutation() {
    const invalidate = useConfigInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; name: string }) =>
            contexts().rename(v.id, v.name),
        onSuccess: invalidate,
    });
}

export function useDuplicateConfigurationMutation() {
    const invalidate = useConfigInvalidation();
    return useMutation({
        mutationFn: (id: string) => contexts().duplicate(id),
        onSuccess: invalidate,
    });
}

export function useArchiveConfigurationMutation() {
    const invalidate = useConfigInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; archived: boolean }) =>
            contexts().setArchived(v.id, v.archived),
        onSuccess: invalidate,
    });
}

export function useSaveAssignmentMutation() {
    const invalidate = useConfigInvalidation();
    return useMutation({
        mutationFn: (request: SaveAssignmentRequest) =>
            contexts().saveAssignment(request),
        onSuccess: invalidate,
    });
}

export function useAssignmentActiveMutation() {
    const invalidate = useConfigInvalidation();
    return useMutation({
        mutationFn: (v: { id: string; isActive: boolean }) =>
            contexts().setAssignmentActive(v.id, v.isActive),
        onSuccess: invalidate,
    });
}

export function useRemoveAssignmentMutation() {
    const invalidate = useConfigInvalidation();
    return useMutation({
        mutationFn: (id: string) => contexts().removeAssignment(id),
        onSuccess: invalidate,
    });
}
