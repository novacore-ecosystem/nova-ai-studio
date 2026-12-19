"use client";

import { useMemo, useState } from "react";
import {
    Badge,
    DataTable,
    FilterToolbar,
    SearchInput,
    Select,
    StatusBadge,
    Switch,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    CAPABILITY_LABEL,
    TIER_TONE,
} from "@/features/ai-configuration/ai-labels";
import {
    useModelEnabledMutation,
    useModelsQuery,
    useProvidersQuery,
} from "@/features/ai-configuration/api/ai-configuration.queries";
import type { ModelDefinition } from "@/services/ai/ai.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { formatCompact, formatMoney } from "@/shared/lib/format";

export function ModelsPanel() {
    const canManage = useCan()(Permissions.Model.Manage);
    const models = useModelsQuery();
    const providers = useProvidersQuery();
    const toggle = useModelEnabledMutation();
    const [search, setSearch] = useState("");
    const [provider, setProvider] = useState("all");

    const rows = useMemo(
        () => {
            const term = search.trim().toLowerCase();
            return (models.data ?? []).filter(
                m =>
                    (provider === "all" || m.provider === provider) &&
                (!term ||
                    m.displayName.toLowerCase().includes(term) ||
                    m.model.toLowerCase().includes(term)),
            );
        },
        [models.data, search, provider]);

    const providerName = (key: string) =>
        providers.data?.find(p => p.key === key)?.name ?? key;

    return (
        <div className="space-y-4">
            <FilterToolbar
                search={
                    <SearchInput
                        value={search}
                        onValueChange={setSearch}
                        placeholder="Search models"
                        className="w-64"
                    />
                }
                filters={
                    <Select
                        className="w-48"
                        value={provider}
                        onValueChange={setProvider}
                        options={[
                            { value: "all", label: "All providers" },
                            ...(providers.data ?? []).map(p => ({
                                value: p.key,
                                label: p.name,
                            })),
                        ]}
                    />
                }
                hasActiveFilters={search !== "" || provider !== "all"}
                onClearFilters={() => {
                    setSearch("");
                    setProvider("all");
                }}
            />
            <DataTable<ModelDefinition>
                data={rows}
                getRowId={m => `${m.provider}/${m.model}`}
                loading={models.isLoading}
                error={
                    models.isError
                        ? "Could not load the model catalog"
                        : undefined
                }
                onRetry={() => void models.refetch()}
                emptyMessage="No models match the filters."
                columns={[
                    {
                        id: "model",
                        header: "Model",
                        cell: m => (
                            <div>
                                <p className="font-medium">{m.displayName}</p>
                                <p className="text-xs text-muted-foreground">
                                    {providerName(m.provider)} · {m.model}
                                </p>
                            </div>
                        ),
                    },
                    {
                        id: "tier",
                        header: "Tier",
                        cell: m => (
                            <StatusBadge
                                label={m.tier}
                                tone={TIER_TONE[m.tier]}
                            />
                        ),
                    },
                    {
                        id: "capabilities",
                        header: "Capabilities",
                        cell: m => (
                            <div className="flex flex-wrap gap-1">
                                {m.capabilities.map(c => (
                                    <Badge key={c} variant="outline">
                                        {CAPABILITY_LABEL[c]}
                                    </Badge>
                                ))}
                            </div>
                        ),
                    },
                    {
                        id: "context",
                        header: "Context",
                        cell: m => `${formatCompact(m.contextWindow)} tok`,
                    },
                    {
                        id: "price",
                        header: "Price per 1M tok (in / out)",
                        cell: m =>
                            `${formatMoney(m.inputPricePerMillion)} / ${formatMoney(m.outputPricePerMillion)}`,
                    },
                    {
                        id: "enabled",
                        header: "Available",
                        cell: m => (
                            <Switch
                                checked={m.enabled}
                                disabled={!canManage || toggle.isPending}
                                aria-label={`Enable ${m.displayName}`}
                                onCheckedChange={enabled =>
                                    toggle.mutate({
                                        provider: m.provider,
                                        model: m.model,
                                        enabled,
                                    })
                                }
                            />
                        ),
                    },
                ]}
            />
            <p className="text-xs text-muted-foreground">
                The catalog is shared by the platform. Prices are listed by the
                catalog and are not a billing guarantee.
            </p>
        </div>
    );
}
