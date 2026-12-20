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
import { useT } from "@/shared/i18n";

const KIND_TONE: Record<ActivityKind, StatusTone> = {
  Configuration: "info",
  Credential: "warning",
  Resource: "neutral",
  Context: "success",
  Marketplace: "info",
};

export function ActivityPage() {
  const t = useT();
  const page = useActivityPage();

  return (
    <>
      <PageHeader
        title={t("pages.activityTitle")}
        description={t("pages.activityDescription")}
      />
      <FilterToolbar
        search={
          <SearchInput
            value={page.search}
            onValueChange={page.setSearch}
            placeholder={t("pages.activitySearch")}
            className="w-72"
          />
        }
        filters={
          <Select
            className="w-44"
            value={page.kind}
            onValueChange={value => page.setKind(value as ActivityKind | "all")}
            options={[
              { value: "all", label: t("pages.allTypes") },
              ...ACTIVITY_KINDS.map(k => ({
                value: k,
                label: t(`pages.kind${k}`),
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
        emptyMessage={t("pages.noActivity")}
        columns={[
          {
            id: "when",
            header: t("pages.colWhen"),
            cell: e => <RelativeTime date={e.at} />,
          },
          {
            id: "type",
            header: t("pages.colType"),
            cell: e => (
              <StatusBadge
                label={t(`pages.kind${e.kind}`)}
                tone={KIND_TONE[e.kind]}
              />
            ),
          },
          {
            id: "action",
            header: t("pages.colAction"),
            cell: e => <span className="font-medium">{e.action}</span>,
          },
          { id: "target", header: t("pages.colTarget"), cell: e => e.target },
          {
            id: "detail",
            header: t("pages.colDetail"),
            cell: e => e.detail || "-",
          },
          { id: "actor", header: t("pages.colBy"), cell: e => e.actor },
        ]}
      />
    </>
  );
}
