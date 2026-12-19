"use client";

import { useQuery } from "@tanstack/react-query";

import { keys } from "@/shared/lib/query/keys";
import { getServices } from "@/services/registry";

export function useOverviewFiles() {
    return useQuery({
        queryKey: keys.allFiles,
        queryFn: () => getServices().resources.listAllFiles(),
    });
}

export function useOverviewConfigurations() {
    return useQuery({
        queryKey: keys.configurations,
        queryFn: () => getServices().contexts.list(),
    });
}

export function useOverviewAssignments() {
    return useQuery({
        queryKey: keys.assignments,
        queryFn: () => getServices().contexts.listAssignments(),
    });
}
