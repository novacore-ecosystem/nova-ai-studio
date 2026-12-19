"use client";

import Link from "next/link";
import {
    ArrowRight,
    Brain,
    FileText,
    Layers,
    PlugZap,
    Store,
    TestTube2,
    Upload,
} from "lucide-react";
import {
    Badge,
    Button,
    ContentPanel,
    PageHeader,
    PageSection,
    RelativeTime,
    Skeleton,
    StatCard,
    StatCardRow,
    StatusBadge,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useActivityQuery } from "@/features/activity";
import {
    LEVEL_LABEL,
    resolveFeature,
    resolveTenantDefault,
    useResolutionInput,
} from "@/features/ai-configuration";
import {
    useOverviewAssignments,
    useOverviewConfigurations,
    useOverviewFiles,
} from "@/features/overview/api/overview.queries";
import { useUsageReportQuery } from "@/features/usage/api/usage.queries";
import { useSessionUser } from "@/shared/auth";
import { formatCompact } from "@/shared/lib/format";
import { SampleDataBadge } from "@/shared/ui";

const QUICK_ACTIONS = [
    { href: "/knowledge?upload=1", label: "Upload files", icon: Upload },
    { href: "/contexts?new=1", label: "New context", icon: Layers },
    { href: "/marketplace", label: "Browse marketplace", icon: Store },
    { href: "/playground", label: "Open playground", icon: TestTube2 },
];

export function OverviewPage() {
    const user = useSessionUser();
    const { input } = useResolutionInput();
    const files = useOverviewFiles();
    const configurations = useOverviewConfigurations();
    const assignments = useOverviewAssignments();
    const activity = useActivityQuery();
    const usage = useUsageReportQuery();

    const tenant = input ? resolveTenantDefault(input) : null;
    const providers = input?.providers ?? [];
    const connected = providers.filter(
        p =>
            p.enabled &&
            (p.credential.status === "Configured" || p.platformManaged),
    ).length;
    const recent = [...(files.data ?? [])]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 5);
    const marketplaceEvents = (activity.data ?? [])
        .filter(e => e.kind === "Marketplace")
        .slice(0, 4);
    const activeContexts = (configurations.data ?? []).filter(c => !c.archived);
    const requests30d = usage.data?.days.reduce((s, d) => s + d.requests, 0);

    return (
        <>
            <PageHeader
                title={`Welcome back, ${user.name.split(" ")[0]}`}
                description={`AI workspace of ${user.tenant.name}`}
                actions={
                    <>
                        {QUICK_ACTIONS.slice(0, 2).map(action => (
                            <Button key={action.href} asChild variant="outline">
                                <Link href={action.href}>
                                    <action.icon className="size-4" />
                                    {action.label}
                                </Link>
                            </Button>
                        ))}
                    </>
                }
            />

            <StatCardRow>
                <StatCard
                    label="Default model"
                    value={tenant?.model?.displayName ?? "-"}
                    icon={<Brain />}
                    tone={
                        tenant?.issues.some(i => i.severity === "error")
                            ? "destructive"
                            : "brand"
                    }
                />
                <StatCard
                    label="Connected providers"
                    value={`${connected} of ${providers.length}`}
                    icon={<PlugZap />}
                    tone="info"
                />
                <StatCard
                    label="Knowledge resources"
                    value={files.data?.length ?? "-"}
                    icon={<FileText />}
                    tone="success"
                />
                <StatCard
                    label="Context configurations"
                    value={
                        configurations.data
                            ? `${activeContexts.length} active`
                            : "-"
                    }
                    icon={<Layers />}
                    tone="warning"
                />
            </StatCardRow>

            <div className="grid gap-6 xl:grid-cols-3">
                <PageSection
                    title="Application context usage"
                    description="Which model and context each feature uses right now"
                    className="xl:col-span-2"
                    actions={
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/ai/routing">
                                Routing <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    }
                >
                    <ContentPanel className="p-0">
                        {!input ? (
                            <Skeleton className="m-4 h-40" />
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="border-b border-border text-left text-xs text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-2 font-medium">
                                            Feature
                                        </th>
                                        <th className="px-4 py-2 font-medium">
                                            Model
                                        </th>
                                        <th className="px-4 py-2 font-medium">
                                            Context
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {input.applications.flatMap(app =>
                                        app.features.map(feature => {
                                            const resolution = resolveFeature(
                                                input,
                                                app.key,
                                                feature.key);
                                            const assignment =
                                                assignments.data?.find(
                                                    a =>
                                                        a.application ===
                                                            app.key &&
                                                        a.feature ===
                                                            feature.key,
                                                );
                                            const config =
                                                configurations.data?.find(
                                                    c =>
                                                        c.id ===
                                                        assignment?.configurationId,
                                                );
                                            return (
                                                <tr
                                                    key={`${app.key}/${feature.key}`}
                                                >
                                                    <td className="px-4 py-2.5">
                                                        <p className="font-medium">
                                                            {feature.name}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {app.name}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        <p>
                                                            {resolution.model
                                                                ?.displayName ??
                                                                "None"}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {
                                                                LEVEL_LABEL[
                                                                    resolution
                                                                        .level
                                                                ]
                                                            }
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        {config ? (
                                                            <span className="flex items-center gap-2">
                                                                <Link
                                                                    href={`/contexts?id=${config.id}`}
                                                                    className="hover:underline"
                                                                >
                                                                    {
                                                                        config.name
                                                                    }
                                                                </Link>
                                                                <StatusBadge
                                                                    label={
                                                                        assignment?.isActive
                                                                            ? "Active"
                                                                            : "Inactive"
                                                                    }
                                                                    tone={
                                                                        assignment?.isActive
                                                                            ? "success"
                                                                            : "neutral"
                                                                    }
                                                                />
                                                            </span>
                                                        ) : (
                                                            <span className="text-muted-foreground">
                                                                No context
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        }),
                                    )}
                                </tbody>
                            </table>
                        )}
                    </ContentPanel>
                </PageSection>

                <PageSection
                    title="Quick actions"
                    description="Common starting points"
                >
                    <div className="grid gap-2">
                        {QUICK_ACTIONS.map(action => (
                            <Link
                                key={action.href}
                                href={action.href}
                                className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm transition-colors hover:bg-accent"
                            >
                                <action.icon className="size-4 text-primary" />
                                <span className="font-medium">
                                    {action.label}
                                </span>
                                <ArrowRight className="ml-auto size-4 text-muted-foreground" />
                            </Link>
                        ))}
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3 text-sm">
                        <span className="text-muted-foreground">
                            Requests, last 30 days
                        </span>
                        <span className="flex items-center gap-2 font-medium">
                            {requests30d ? formatCompact(requests30d) : "-"}
                            <SampleDataBadge />
                        </span>
                    </div>
                </PageSection>

                <PageSection
                    title="Recently modified resources"
                    actions={
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/knowledge">
                                Knowledge Hub <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    }
                    className="xl:col-span-2"
                >
                    <ContentPanel className="p-0">
                        <ul className="divide-y divide-border">
                            {files.isLoading ? (
                                <li className="p-4">
                                    <Skeleton className="h-24" />
                                </li>
                            ) : null}
                            {recent.map(file => (
                                <li
                                    key={file.id}
                                    className="flex items-center gap-3 px-4 py-2.5 text-sm"
                                >
                                    <FileText className="size-4 shrink-0 text-muted-foreground" />
                                    <span className="min-w-0 flex-1 truncate font-medium">
                                        {file.name}
                                    </span>
                                    <Badge variant="outline">
                                        {file.category || "unclassified"}
                                    </Badge>
                                    <span className="w-24 shrink-0 text-right text-xs text-muted-foreground">
                                        <RelativeTime date={file.updatedAt} />
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </ContentPanel>
                </PageSection>

                <PageSection
                    title="Marketplace activity"
                    actions={
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/marketplace/requests">
                                Requests <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    }
                >
                    <ContentPanel className="p-0">
                        <ul className="divide-y divide-border">
                            {marketplaceEvents.length === 0 ? (
                                <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                                    No marketplace activity yet
                                </li>
                            ) : null}
                            {marketplaceEvents.map(event => (
                                <li
                                    key={event.id}
                                    className="px-4 py-2.5 text-sm"
                                >
                                    <p>
                                        <span className="font-medium">
                                            {event.action}
                                        </span>{" "}
                                        <span className="text-muted-foreground">
                                            {event.target}
                                        </span>
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {event.actor} ·{" "}
                                        <RelativeTime date={event.at} />
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </ContentPanel>
                </PageSection>
            </div>
        </>
    );
}
