"use client";

import { useMemo, useState } from "react";

import { useActivityQuery } from "@/features/activity/api/activity.queries";
import type { ActivityKind } from "@/services/ai/ai.types";

export const ACTIVITY_KINDS: ActivityKind[] = [
    "Configuration",
    "Credential",
    "Resource",
    "Context",
    "Marketplace",
];

export function useActivityPage() {
    const query = useActivityQuery();
    const [search, setSearch] = useState("");
    const [kind, setKind] = useState<ActivityKind | "all">("all");

    const events = useMemo(
        () => {
            const term = search.trim().toLowerCase();
            return (query.data ?? []).filter(e => {
                if (kind !== "all" && e.kind !== kind) return false;
                if (!term) return true;
                return [e.action, e.target, e.actor, e.detail].some(v =>
                    v.toLowerCase().includes(term),
                );
            });
        },
        [query.data, search, kind]);

    return {
        events,
        isLoading: query.isLoading,
        error: query.error ? "Could not load activity" : undefined,
        refetch: query.refetch,
        search,
        setSearch,
        kind,
        setKind,
        hasFilters: search !== "" || kind !== "all",
        clear: () => {
            setSearch("");
            setKind("all");
        },
    };
}
