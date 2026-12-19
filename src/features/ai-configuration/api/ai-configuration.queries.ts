"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ResolutionInput } from "@/features/ai-configuration/routing-resolver";
import type {
    DefaultConfiguration,
    SaveCredentialRequest,
} from "@/services/ai/ai.types";
import { keys } from "@/shared/lib/query/keys";
import { getServices } from "@/services/registry";

export function useProvidersQuery() {
    return useQuery({
        queryKey: keys.providers,
        queryFn: () => getServices().aiConfiguration.listProviders(),
    });
}

export function useModelsQuery() {
    return useQuery({
        queryKey: keys.models,
        queryFn: () => getServices().aiConfiguration.listModels(),
    });
}

export function useDefaultsQuery() {
    return useQuery({
        queryKey: keys.defaults,
        queryFn: () => getServices().aiConfiguration.getDefaults(),
    });
}

export function useRoutingQuery() {
    return useQuery({
        queryKey: keys.routing,
        queryFn: () => getServices().aiConfiguration.getRouting(),
    });
}

/** Everything the resolver needs; `input` is null until all queries are in */
export function useResolutionInput() {
    const routing = useRoutingQuery();
    const defaults = useDefaultsQuery();
    const providers = useProvidersQuery();
    const models = useModelsQuery();

    const input = useMemo<ResolutionInput | null>(
        () => {
            if (!routing.data || !defaults.data || !providers.data || !models.data)
                return null;
            return {
                defaults: defaults.data,
                overrides: routing.data.overrides,
                providers: providers.data,
                models: models.data,
                profiles: routing.data.profiles,
                applications: routing.data.applications,
            };
        },
        [routing.data, defaults.data, providers.data, models.data]);

    return {
        input,
        isLoading:
            routing.isLoading ||
            defaults.isLoading ||
            providers.isLoading ||
            models.isLoading,
        isError:
            routing.isError ||
            defaults.isError ||
            providers.isError ||
            models.isError,
        refetch: () => {
            void routing.refetch();
            void defaults.refetch();
            void providers.refetch();
            void models.refetch();
        },
    };
}

function useConfigurationInvalidation() {
    const client = useQueryClient();
    return () => {
        for (const key of [
            keys.providers,
            keys.models,
            keys.defaults,
            keys.routing,
            keys.activity,
        ])
            void client.invalidateQueries({ queryKey: key });
    };
}

export function useProviderEnabledMutation() {
    const invalidate = useConfigurationInvalidation();
    return useMutation({
        mutationFn: (v: { key: string; enabled: boolean }) =>
            getServices().aiConfiguration.setProviderEnabled(v.key, v.enabled),
        onSuccess: invalidate,
    });
}

export function useSaveCredentialMutation() {
    const invalidate = useConfigurationInvalidation();
    return useMutation({
        mutationFn: (request: SaveCredentialRequest) =>
            getServices().aiConfiguration.saveCredential(request),
        onSuccess: invalidate,
    });
}

export function useRemoveCredentialMutation() {
    const invalidate = useConfigurationInvalidation();
    return useMutation({
        mutationFn: (provider: string) =>
            getServices().aiConfiguration.removeCredential(provider),
        onSuccess: invalidate,
    });
}

export function useVerifyCredentialMutation() {
    const invalidate = useConfigurationInvalidation();
    return useMutation({
        mutationFn: (provider: string) =>
            getServices().aiConfiguration.verifyCredential(provider),
        onSuccess: invalidate,
    });
}

export function useModelEnabledMutation() {
    const invalidate = useConfigurationInvalidation();
    return useMutation({
        mutationFn: (v: {
            provider: string;
            model: string;
            enabled: boolean;
        }) =>
            getServices().aiConfiguration.setModelEnabled(
                v.provider,
                v.model,
                v.enabled),
        onSuccess: invalidate,
    });
}

export function useSaveDefaultsMutation() {
    const invalidate = useConfigurationInvalidation();
    return useMutation({
        mutationFn: (value: DefaultConfiguration) =>
            getServices().aiConfiguration.saveDefaults(value),
        onSuccess: invalidate,
    });
}
