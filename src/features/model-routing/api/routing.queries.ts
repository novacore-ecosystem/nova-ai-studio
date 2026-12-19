"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { SaveOverrideRequest } from "@/services/ai/ai.types";
import { keys } from "@/shared/lib/query/keys";
import { getServices } from "@/services/registry";

function useInvalidate() {
    const client = useQueryClient();
    return () => {
        void client.invalidateQueries({ queryKey: keys.routing });
        void client.invalidateQueries({ queryKey: keys.activity });
    };
}

export function useSaveOverrideMutation() {
    const invalidate = useInvalidate();
    return useMutation({
        mutationFn: (request: SaveOverrideRequest) =>
            getServices().aiConfiguration.saveOverride(request),
        onSuccess: invalidate,
    });
}

export function useRemoveOverrideMutation() {
    const invalidate = useInvalidate();
    return useMutation({
        mutationFn: (id: string) =>
            getServices().aiConfiguration.removeOverride(id),
        onSuccess: invalidate,
    });
}
