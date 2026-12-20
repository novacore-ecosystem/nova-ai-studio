"use client";

import { useState } from "react";
import Link from "next/link";
import { EyeOff, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  RelativeTime,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useDeleteDraftMutation,
  useDraftsQuery,
  usePackagesQuery,
  useRequestsQuery,
  useWithdrawMutation,
} from "@/features/marketplace/api/marketplace.queries";
import { DraftEditor } from "@/features/marketplace/components/MyPackagesPage/DraftEditor";
import type { PackageDraft } from "@/services/ai/ai.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function MyPackagesPage() {
  const t = useT();
  const toast = useToast();
  const user = useSessionUser();
  const canShare = useCan()(Permissions.Marketplace.Share);
  const packages = usePackagesQuery();
  const drafts = useDraftsQuery();
  const requests = useRequestsQuery().data ?? [];
  const withdraw = useWithdrawMutation();
  const deleteDraft = useDeleteDraftMutation();
  const [editing, setEditing] = useState<PackageDraft | "new" | null>(null);

  const mine = (packages.data ?? []).filter(
    p => p.publisherTenantId === user.tenant.id,
  );
  const openDrafts = drafts.data ?? [];

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (error) {
      toast.error("Could not complete", errorMessage(error));
    }
  };

  return (
    <>
      <PageHeader
        title={t("market.myTitle")}
        description={t("market.myDescription")}
        actions={
          <Button
            size="sm"
            disabled={!canShare}
            onClick={() => setEditing("new")}
          >
            <Plus className="size-4" /> {t("market.newPackage")}
          </Button>
        }
      />
      {packages.isLoading || drafts.isLoading ? <LoadingState /> : null}
      {packages.isError ? (
        <ErrorState onRetry={() => void packages.refetch()} />
      ) : null}

      <section className="mb-8 space-y-2">
        <h2 className="font-semibold">{t("market.drafts")}</h2>
        {openDrafts.length === 0 && drafts.data ? (
          <EmptyState
            title={t("market.noDrafts")}
            description={t("market.noDraftsHint")}
          />
        ) : null}
        <ul className="space-y-1.5">
          {openDrafts.map(draft => (
            <li
              key={draft.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{draft.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t("market.draftMeta", { count: draft.fileIds.length })}{" "}
                  <RelativeTime date={draft.updatedAt} />
                  {draft.lastVersion
                    ? t("market.lastPublished", { version: draft.lastVersion })
                    : ""}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={!canShare}
                onClick={() => setEditing(draft)}
              >
                <Pencil className="size-4" /> {t("market.edit")}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("market.deleteDraft", { name: draft.name })}
                disabled={!canShare}
                onClick={() =>
                  run(
                    () => deleteDraft.mutateAsync(draft.id),
                    t("market.draftDeleted"))
                }
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">{t("market.published")}</h2>
        {mine.length === 0 && packages.data ? (
          <EmptyState title={t("market.nothingPublished")} />
        ) : null}
        <ul className="space-y-1.5">
          {mine.map(pkg => {
            const pending = requests.filter(
              r => r.packageId === pkg.id && r.status === "Pending",
            ).length;
            const withdrawn = pkg.status === "Withdrawn";
            return (
              <li
                key={pkg.id}
                className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card px-3 py-2 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {pkg.name}{" "}
                    <span className="text-muted-foreground">
                      v{pkg.latestVersion}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t(
"market.versionsImports",
{
                      versions: pkg.versions.length,
                      imports: pkg.importCount,
                    })}
                  </p>
                </div>
                <Badge variant={withdrawn ? "secondary" : "success"}>
                  {withdrawn ? "Unpublished" : t("market.listed")}
                </Badge>
                {pending > 0 ? (
                  <Link
                    href="/marketplace/requests"
                    className="text-xs underline"
                  >
                    {pending === 1
                      ? t("market.pendingOne", { count: pending })
                      : t("market.pendingMany", { count: pending })}
                  </Link>
                ) : null}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!canShare}
                  onClick={() =>
                    run(
                      () =>
                        withdraw.mutateAsync({
                          id: pkg.id,
                          withdrawn: !withdrawn,
                        }),
                      withdrawn ? t("market.relisted") : t("market.withdrawn"))
                  }
                >
                  {withdrawn ? (
                    <>
                      <Eye className="size-4" /> {t("market.relist")}
                    </>
                  ) : (
                    <>
                      <EyeOff className="size-4" /> {t("market.unpublish")}
                    </>
                  )}
                </Button>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted-foreground">
          {t("market.unpublishNote")}
        </p>
      </section>

      <DraftEditor draft={editing} onClose={() => setEditing(null)} />
    </>
  );
}
