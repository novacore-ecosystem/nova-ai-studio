"use client";

import { useQuery } from "@tanstack/react-query";

import { keys } from "@/shared/lib/query/keys";
import { getServices } from "@/services/registry";

export function useUsageReportQuery() {
    return useQuery({
        queryKey: keys.usageReport,
        queryFn: () => getServices().insights.getUsage(),
    });
}
