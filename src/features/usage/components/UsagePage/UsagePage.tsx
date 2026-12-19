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

const METRICS: { value: UsageMetric; label: string }[] = [
    { value: "requests", label: "Requests" },
    { value: "tokens", label: "Tokens" },
    { value: "cost", label: "Cost" },
];

export function UsagePage() {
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
                title="Usage"
                description="Model usage over the last 30 days by model, application and task category."
                status={
                    <SampleDataBadge label="Sample data, not a billing record" />
                }
            />
            {query.isLoading ? <LoadingState /> : null}
            {query.isError ? (
                <ErrorState onRetry={() => void query.refetch()} />
            ) : null}
            {report && totals ? (
                <>
                    <StatCardRow>
                        <StatCard
                            label="Requests"
                            value={formatCompact(totals.requests)}
                            icon={<Activity />}
                            tone="brand"
                        />
                        <StatCard
                            label="Tokens"
                            value={formatCompact(totals.tokens)}
                            icon={<Hash />}
                            tone="info"
                        />
                        <StatCard
                            label="Estimated cost"
                            value={formatMoney(totals.cost)}
                            icon={<Coins />}
                            tone="warning"
                        />
                        <StatCard
                            label="Avg requests per day"
                            value={formatCompact(
                                totals.requests / report.days.length,
                            )}
                            icon={<Sigma />}
                        />
                    </StatCardRow>
                    <ContentPanel className="space-y-4">
                        <div
                            role="radiogroup"
                            aria-label="Metric"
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
                                    {m.label}
                                </button>
                            ))}
                        </div>
                        <DailyChart days={report.days} metric={metric} />
                    </ContentPanel>
                    <ContentPanel>
                        <Tabs defaultValue="model" className="space-y-4">
                            <TabsList>
                                <TabsTrigger value="model">
                                    By model
                                </TabsTrigger>
                                <TabsTrigger value="application">
                                    By application
                                </TabsTrigger>
                                <TabsTrigger value="task">
                                    By task category
                                </TabsTrigger>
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
