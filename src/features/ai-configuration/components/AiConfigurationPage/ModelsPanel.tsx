"use client";

import {
  Badge,
  DataTable,
  FilterToolbar,
  SearchInput,
  Select,
  StatusBadge,
  Switch,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { TIER_TONE } from "@/features/ai-configuration/ai-labels";
import type { ModelDefinition } from "@/services/ai/ai.types";
import { formatCompact, formatMoney } from "@/shared/lib/format";
import { useT } from "@/shared/i18n";
import { useModelsPanel } from "./useModelsPanel";

export function ModelsPanel() {
  const t = useT();
  const {
    canManage,
    models,
    providers,
    toggle,
    search,
    setSearch,
    provider,
    setProvider,
    rows,
    providerName,
  } = useModelsPanel();

  return (
    <div className="space-y-4">
      <FilterToolbar
        search={
          <SearchInput
            value={search}
            onValueChange={setSearch}
            placeholder={t("aicfg.searchModels")}
            className="w-64"
          />
        }
        filters={
          <Select
            className="w-48"
            value={provider}
            onValueChange={setProvider}
            options={[
              { value: "all", label: t("aicfg.allProviders") },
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
        error={models.isError ? t("aicfg.catalogError") : undefined}
        onRetry={() => void models.refetch()}
        emptyMessage={t("aicfg.noModels")}
        columns={[
          {
            id: "model",
            header: t("aicfg.colModel"),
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
            header: t("aicfg.colTier"),
            cell: m => (
              <StatusBadge
                label={t(`aicfg.tier${m.tier}`)}
                tone={TIER_TONE[m.tier]}
              />
            ),
          },
          {
            id: "capabilities",
            header: t("aicfg.colCapabilities"),
            cell: m => (
              <div className="flex flex-wrap gap-1">
                {m.capabilities.map(c => (
                  <Badge key={c} variant="outline">
                    {t(`ai.capability.${c}`)}
                  </Badge>
                ))}
              </div>
            ),
          },
          {
            id: "context",
            header: t("aicfg.colContext"),
            cell: m =>
              t("aicfg.tokShort", { count: formatCompact(m.contextWindow) }),
          },
          {
            id: "price",
            header: t("aicfg.colPrice"),
            cell: m =>
              `${formatMoney(m.inputPricePerMillion)} / ${formatMoney(m.outputPricePerMillion)}`,
          },
          {
            id: "enabled",
            header: t("aicfg.colAvailable"),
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
      <p className="text-xs text-muted-foreground">{t("aicfg.catalogNote")}</p>
    </div>
  );
}
