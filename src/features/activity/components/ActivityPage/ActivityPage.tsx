"use client";

import {
    DataTable,
    FilterToolbar,
    PageHeader,
    RelativeTime,
    SearchInput,
    Select,
    StatusBadge,
    type StatusTone,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    ACTIVITY_KINDS,
    useActivityPage,
} from "@/features/activity/components/ActivityPage/useActivityPage";
import type { ActivityEvent, ActivityKind } from "@/services/ai/ai.types";

const KIND_TONE: Record<ActivityKind, StatusTone> = {
    Configuration: "info",
    Credential: "warning",
    Resource: "neutral",
    Context: "success",
    Marketplace: "info",
};

export function ActivityPage() {
    const page = useActivityPage();

    return (
        <>
            <PageHeader
                title="Activity"
                description="Configuration changes, context edits and marketplace events recorded in this workspace."
            />
            <FilterToolbar
                search={
                    <SearchInput
                        value={page.search}
                        onValueChange={page.setSearch}
                        placeholder="Search activity"
                        className="w-72"
                    />
                }
                filters={
                    <Select
                        className="w-44"
                        value={page.kind}
                        onValueChange={value =>
                            page.setKind(value as ActivityKind | "all")
                        }
                        options={[
                            { value: "all", label: "All types" },
                            ...ACTIVITY_KINDS.map(k => ({
                                value: k,
                                label: k,
                            })),
                        ]}
                    />
                }
                hasActiveFilters={page.hasFilters}
                onClearFilters={page.clear}
            />
            <DataTable<ActivityEvent>
                data={page.events}
                getRowId={e => e.id}
                loading={page.isLoading}
                error={page.error}
                onRetry={() => void page.refetch()}
                emptyMessage="No activity matches the filters."
                columns={[
                    {
                        id: "when",
                        header: "When",
                        cell: e => <RelativeTime date={e.at} />,
                    },
                    {
                        id: "type",
                        header: "Type",
                        cell: e => (
                            <StatusBadge
                                label={e.kind}
                                tone={KIND_TONE[e.kind]}
                            />
                        ),
                    },
                    {
                        id: "action",
                        header: "Action",
                        cell: e => (
                            <span className="font-medium">{e.action}</span>
                        ),
                    },
                    { id: "target", header: "Target", cell: e => e.target },
                    {
                        id: "detail",
                        header: "Detail",
                        cell: e => e.detail || "-",
                    },
                    { id: "actor", header: "By", cell: e => e.actor },
                ]}
            />
        </>
    );
}
