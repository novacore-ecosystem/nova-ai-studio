"use client";

import { useState } from "react";
import { Activity, Coins, Hash, Sigma } from "lucide-react";
import {
  ContentPanel,
  ErrorState,
  LoadingState,
  PageHeader,
  StatCard,
  StatCardRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useUsageReportQuery } from "@/features/usage/api/usage.queries";
import { BreakdownList } from "@/features/usage/components/UsagePage/BreakdownList";
import {
  DailyChart,
  type UsageMetric,
} from "@/features/usage/components/UsagePage/DailyChart";
import { formatCompact, formatMoney } from "@/shared/lib/format";
import { SampleDataBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const METRICS: { value: UsageMetric; label: string }[] = [
  { value: "requests", label: "pages.requests" },
  { value: "tokens", label: "pages.tokens" },
  { value: "cost", label: "pages.cost" },
];

export function UsagePage() {
  const t = useT();
  const query = useUsageReportQuery();
  const [metric, setMetric] = useState<UsageMetric>("requests");

  const report = query.data;
  const totals = report
    ? {
        requests: report.days.reduce((s, d) => s + d.requests, 0),
        tokens: report.days.reduce(
          (s, d) => s + d.inputTokens + d.outputTokens,
          0),
        cost: report.days.reduce((s, d) => s + d.cost, 0),
      }
    : null;

  return (
    <>
      <PageHeader
        title={t("pages.usageTitle")}
        description={t("pages.usageDescription")}
        status={<SampleDataBadge label={t("pages.usageSample")} />}
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {report && totals ? (
        <>
          <StatCardRow>
            <StatCard
              label={t("pages.requests")}
              value={formatCompact(totals.requests)}
              icon={<Activity />}
              tone="brand"
            />
            <StatCard
              label={t("pages.tokens")}
              value={formatCompact(totals.tokens)}
              icon={<Hash />}
              tone="info"
            />
            <StatCard
              label={t("pages.estimatedCost")}
              value={formatMoney(totals.cost)}
              icon={<Coins />}
              tone="warning"
            />
            <StatCard
              label={t("pages.avgRequests")}
              value={formatCompact(totals.requests / report.days.length)}
              icon={<Sigma />}
            />
          </StatCardRow>
          <ContentPanel className="space-y-4">
            <div
              role="radiogroup"
              aria-label={t("pages.metric")}
              className="inline-flex gap-0.5 rounded-md border p-0.5"
            >
              {METRICS.map(m => (
                <button
                  key={m.value}
                  type="button"
                  role="radio"
                  aria-checked={metric === m.value}
                  onClick={() => setMetric(m.value)}
                  className={`rounded px-3 py-1 text-sm transition-colors ${metric === m.value ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {t(m.label)}
                </button>
              ))}
            </div>
            <DailyChart days={report.days} metric={metric} />
          </ContentPanel>
          <ContentPanel>
            <Tabs defaultValue="model" className="space-y-4">
              <TabsList>
                <TabsTrigger value="model">{t("pages.byModel")}</TabsTrigger>
                <TabsTrigger value="application">
                  {t("pages.byApplication")}
                </TabsTrigger>
                <TabsTrigger value="task">{t("pages.byTask")}</TabsTrigger>
              </TabsList>
              <TabsContent value="model">
                <BreakdownList rows={report.byModel} />
              </TabsContent>
              <TabsContent value="application">
                <BreakdownList rows={report.byApplication} />
              </TabsContent>
              <TabsContent value="task">
                <BreakdownList rows={report.byTask} />
              </TabsContent>
            </Tabs>
          </ContentPanel>
        </>
      ) : null}
    </>
  );
}
