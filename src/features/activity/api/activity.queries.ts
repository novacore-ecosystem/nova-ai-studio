"use client";

import { useQuery } from "@tanstack/react-query";

import { keys } from "@/shared/lib/query/keys";
import { getServices } from "@/services/registry";

export function useActivityQuery() {
    return useQuery({
        queryKey: keys.activity,
        queryFn: () => getServices().insights.listActivity(),
    });
}
