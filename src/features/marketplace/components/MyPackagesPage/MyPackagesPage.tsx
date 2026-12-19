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

export function MyPackagesPage() {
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
                title="My packages"
                description="Bundle files into packages other teams can import. Published versions are frozen snapshots."
                actions={
                    <Button
                        size="sm"
                        disabled={!canShare}
                        onClick={() => setEditing("new")}
                    >
                        <Plus className="size-4" /> New package
                    </Button>
                }
            />
            {packages.isLoading || drafts.isLoading ? <LoadingState /> : null}
            {packages.isError ? (
                <ErrorState onRetry={() => void packages.refetch()} />
            ) : null}

            <section className="mb-8 space-y-2">
                <h2 className="font-semibold">Drafts</h2>
                {openDrafts.length === 0 && drafts.data ? (
                    <EmptyState
                        title="No drafts"
                        description="Start a package from files in your Knowledge Hub."
                    />
                ) : null}
                <ul className="space-y-1.5">
                    {openDrafts.map(draft => (
                        <li
                            key={draft.id}
                            className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card px-3 py-2 text-sm"
                        >
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">
                                    {draft.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {draft.fileIds.length} files · edited{" "}
                                    <RelativeTime date={draft.updatedAt} />
                                    {draft.lastVersion
                                        ? ` · last published v${draft.lastVersion}`
                                        : ""}
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!canShare}
                                onClick={() => setEditing(draft)}
                            >
                                <Pencil className="size-4" /> Edit
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Delete draft ${draft.name}`}
                                disabled={!canShare}
                                onClick={() =>
                                    run(
                                        () => deleteDraft.mutateAsync(draft.id),
                                        "Draft deleted",
                                    )
                                }
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="space-y-2">
                <h2 className="font-semibold">Published</h2>
                {mine.length === 0 && packages.data ? (
                    <EmptyState title="Nothing published yet" />
                ) : null}
                <ul className="space-y-1.5">
                    {mine.map(pkg => {
                        const pending = requests.filter(
                            r =>
                                r.packageId === pkg.id &&
                                r.status === "Pending",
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
                                        {pkg.versions.length} versions ·{" "}
                                        {pkg.importCount} imports
                                    </p>
                                </div>
                                <Badge
                                    variant={
                                        withdrawn ? "secondary" : "success"
                                    }
                                >
                                    {withdrawn ? "Unpublished" : "Listed"}
                                </Badge>
                                {pending > 0 ? (
                                    <Link
                                        href="/marketplace/requests"
                                        className="text-xs underline"
                                    >
                                        {pending} pending{" "}
                                        {pending === 1 ? "request" : "requests"}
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
                                            withdrawn
                                                ? "Package listed again"
                                                : "Package unpublished",
                                        )
                                    }
                                >
                                    {withdrawn ? (
                                        <>
                                            <Eye className="size-4" /> Relist
                                        </>
                                    ) : (
                                        <>
                                            <EyeOff className="size-4" />{" "}
                                            Unpublish
                                        </>
                                    )}
                                </Button>
                            </li>
                        );
                    })}
                </ul>
                <p className="text-xs text-muted-foreground">
                    Unpublishing hides the package from the marketplace. Teams
                    that already imported it keep their copy.
                </p>
            </section>

            <DraftEditor draft={editing} onClose={() => setEditing(null)} />
        </>
    );
}
