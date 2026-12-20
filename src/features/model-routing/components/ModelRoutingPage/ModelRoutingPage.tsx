"use client";

import { useEffect, useMemo, useState } from "react";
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
import type { RoutingNode } from "@/features/model-routing/components/ModelRoutingPage/useModelRoutingPage";
import { RoutingRow } from "@/features/model-routing/components/ModelRoutingPage/RoutingRow";
import { useModelRoutingPage } from "@/features/model-routing/components/ModelRoutingPage/useModelRoutingPage";
import { ANY_FEATURE } from "@/services/ai/ai.types";
import { useT } from "@/shared/i18n";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";

export function ModelRoutingPage() {
  const t = useT();
  const page = useModelRoutingPage();
  const canManage = useCan()(Permissions.Config.Manage);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const groups = useMemo(
    () => {
      const result: { app: RoutingNode; features: RoutingNode[] }[] = [];
      for (const node of page.nodes) {
        if (node.depth === 0) result.push({ app: node, features: [] });
        else result.at(-1)?.features.push(node);
      }
      return result;
    },
    [page.nodes]);

  const selectedApp = page.selected?.application;
  useEffect(
    () => {
      if (selectedApp) setExpanded(current => new Set(current).add(selectedApp));
    },
    [selectedApp]);

  const toggle = (application: string) =>
    setExpanded(current => {
      const next = new Set(current);
      if (next.has(application)) next.delete(application);
      else next.add(application);
      return next;
    });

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
        title={t("routing.title")}
        description={t("routing.description")}
        status={
          <Badge variant="secondary">
            {t("routing.overrides", { count: page.overrideCount })}
          </Badge>
        }
        actions={
          <Button asChild variant="outline">
            <Link href="/ai/configuration">
              <Settings2 className="size-4" /> {t("routing.providersLink")}
            </Link>
          </Button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <section className="space-y-2" aria-label={t("routing.hierarchy")}>
          <div className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-center gap-2 pb-2">
              <Building2 className="size-4 text-muted-foreground" />
              <h3 className="font-semibold">{t("routing.tenantDefault")}</h3>
              <Link
                href="/ai/configuration"
                className="ml-auto text-xs text-primary hover:underline"
              >
                {t("routing.edit")}
              </Link>
            </div>
            <ResolutionSummary resolution={resolveTenantDefault(input)} />
          </div>
          <div className="space-y-1 rounded-lg border border-border bg-card p-2">
            {groups.map(group => {
              const application = group.app.target.application;
              const open = expanded.has(application);
              const isActive = (node: RoutingNode) =>
                page.selected?.application === node.target.application &&
                page.selected.feature === node.target.feature;
              return (
                <div key={application}>
                  <RoutingRow
                    node={group.app}
                    active={isActive(group.app)}
                    expandable={group.features.length > 0}
                    expanded={open}
                    onToggle={() => toggle(application)}
                    onSelect={() => page.select(group.app.target)}
                  />
                  {open ? (
                    <div className="ml-4 mt-1 space-y-1 border-l border-border pl-2">
                      {group.features.map(node => (
                        <RoutingRow
                          key={node.target.feature}
                          node={node}
                          active={isActive(node)}
                          onSelect={() => page.select(node.target)}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className="px-1 text-xs text-muted-foreground">
            {t("routing.precedence")}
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
              preview={page.draft ? withDraft(page.draft) : current.resolution}
            />
          ) : (
            <EmptyState
              title={t("routing.selectTitle")}
              description={t("routing.selectHint")}
            />
          )}
        </section>
      </div>
    </>
  );
}
