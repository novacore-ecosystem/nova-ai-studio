"use client";

import Link from "next/link";
import { Building2, Settings2 } from "lucide-react";
import {
    Badge,
    Button,
    EmptyState,
    ErrorState,
    LoadingState,
    PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    resolveApplication,
    resolveFeature,
    resolveTenantDefault,
    ResolutionSummary,
} from "@/features/ai-configuration";
import { RoutingDetail } from "@/features/model-routing/components/ModelRoutingPage/RoutingDetail";
import { RoutingRow } from "@/features/model-routing/components/ModelRoutingPage/RoutingRow";
import { useModelRoutingPage } from "@/features/model-routing/components/ModelRoutingPage/useModelRoutingPage";
import { ANY_FEATURE } from "@/services/ai/ai.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";

export function ModelRoutingPage() {
    const page = useModelRoutingPage();
    const canManage = useCan()(Permissions.Config.Manage);

    if (page.isLoading) return <LoadingState />;
    if (page.isError || !page.input || !page.tenant)
        return <ErrorState onRetry={page.refetch} />;
    const { input, tenant, current } = page;

    const inheritedFrom = current
        ? current.target.feature === ANY_FEATURE
            ? tenant
            : resolveApplication(input, current.target.application)
        : tenant;

    const withDraft = (draft: NonNullable<typeof page.draft>) => {
        const overrides = input.overrides.filter(
            o =>
                !(
                    o.application === current!.target.application &&
                    o.feature === current!.target.feature
                ),
        );
        const next = {
            ...input,
            overrides: [
                ...overrides,
                {
                    id: "preview",
                    ...current!.target,
                    selection: draft,
                    updatedAt: "",
                },
            ],
        };
        return current!.target.feature === ANY_FEATURE
            ? resolveApplication(next, current!.target.application)
            : resolveFeature(
                  next,
                  current!.target.application,
                  current!.target.feature);
    };

    return (
        <>
            <PageHeader
                title="Model routing"
                description="Every feature inherits the tenant default. Override only where a different model is really needed."
                status={
                    <Badge variant="secondary">
                        {page.overrideCount} overrides
                    </Badge>
                }
                actions={
                    <Button asChild variant="outline">
                        <Link href="/ai/configuration">
                            <Settings2 className="size-4" /> Providers & models
                        </Link>
                    </Button>
                }
            />
            <div className="grid gap-6 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
                <section className="space-y-2" aria-label="Routing hierarchy">
                    <div className="rounded-lg border border-border bg-card p-3">
                        <div className="flex items-center gap-2 pb-2">
                            <Building2 className="size-4 text-muted-foreground" />
                            <h3 className="font-semibold">Tenant default</h3>
                            <Link
                                href="/ai/configuration"
                                className="ml-auto text-xs text-primary hover:underline"
                            >
                                Edit
                            </Link>
                        </div>
                        <ResolutionSummary
                            resolution={resolveTenantDefault(input)}
                        />
                    </div>
                    <div className="space-y-1 rounded-lg border border-border bg-card p-2">
                        {page.nodes.map(node => (
                            <RoutingRow
                                key={`${node.target.application}/${node.target.feature}`}
                                node={node}
                                active={
                                    page.selected?.application ===
                                        node.target.application &&
                                    page.selected.feature ===
                                        node.target.feature
                                }
                                onSelect={() => page.select(node.target)}
                            />
                        ))}
                    </div>
                    <p className="px-1 text-xs text-muted-foreground">
                        Precedence: function override, application override,
                        tenant default, platform default.
                    </p>
                </section>
                <section className="rounded-lg border border-border bg-card p-5">
                    {current ? (
                        <RoutingDetail
                            node={current}
                            input={input}
                            inheritedFrom={inheritedFrom}
                            draft={page.draft}
                            onDraft={page.setDraft}
                            onStartOverride={page.startOverride}
                            onSave={() => void page.saveOverride()}
                            onRevert={() => void page.revert()}
                            dirty={page.dirty}
                            saving={page.saving}
                            removing={page.removing}
                            canManage={canManage}
                            preview={
                                page.draft
                                    ? withDraft(page.draft)
                                    : current.resolution
                            }
                        />
                    ) : (
                        <EmptyState
                            title="Select an application or feature"
                            description="See which model it uses, where that choice comes from and override it when needed."
                        />
                    )}
                </section>
            </div>
        </>
    );
}
