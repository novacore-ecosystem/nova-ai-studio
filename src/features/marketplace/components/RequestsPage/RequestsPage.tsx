"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Download, FlaskConical, X } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  RelativeTime,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useCancelRequestMutation,
  useDecideMutation,
  useImportMutation,
  useImportsQuery,
  useRequestsQuery,
  useSimulateDecisionMutation,
} from "@/features/marketplace/api/marketplace.queries";
import type { AccessRequest, RequestStatus } from "@/services/ai/ai.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

const STATUS_VARIANT: Record<
  RequestStatus,
  "warning" | "success" | "destructive" | "secondary"
> = {
  Pending: "warning",
  Approved: "success",
  Rejected: "destructive",
  Cancelled: "secondary",
};

function RequestCard({
  request,
  direction,
}: {
  request: AccessRequest;
  direction: "incoming" | "outgoing";
}) {
  const t = useT();
  const toast = useToast();
  const canShare = useCan()(Permissions.Marketplace.Share);
  const canImport = useCan()(Permissions.Context.Manage);
  const imports = useImportsQuery().data ?? [];
  const decide = useDecideMutation();
  const cancel = useCancelRequestMutation();
  const simulate = useSimulateDecisionMutation();
  const importPackage = useImportMutation();
  const [note, setNote] = useState("");
  const pending = request.status === "Pending";
  const imported = imports.some(
    i =>
      i.packageId === request.packageId &&
      i.version === request.requestedVersion,
  );

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (error) {
      toast.error("Could not complete", errorMessage(error));
    }
  };

  return (
    <li className="space-y-3 rounded-lg border border-border bg-card p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/marketplace?package=${request.packageId}`}
          className="font-medium underline-offset-2 hover:underline"
        >
          {request.packageName}
        </Link>
        <span className="text-muted-foreground">
          v{request.requestedVersion}
        </span>
        <Badge variant={STATUS_VARIANT[request.status]}>
          {t(`market.status${request.status}`)}
        </Badge>
        <span className="ml-auto text-xs text-muted-foreground">
          <RelativeTime date={request.createdAt} />
        </span>
      </div>
      <p className="text-muted-foreground">
        {direction === "incoming"
          ? t("market.from", { name: request.requesterName })
          : t("market.to", { name: request.publisherName })}
        {request.message ? `: "${request.message}"` : ""}
      </p>

      <ol className="space-y-0.5 border-l border-border pl-3 text-xs">
        {request.history.map(entry => (
          <li key={`${entry.at}-${entry.action}`}>
            <b>{entry.action}</b> {t("market.byActor", { actor: entry.by })}
            {entry.note ? ` · ${entry.note}` : ""}{" "}
            <span className="text-muted-foreground">
              <RelativeTime date={entry.at} />
            </span>
          </li>
        ))}
      </ol>

      {pending && direction === "incoming" ? (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            className="min-w-[10rem] flex-1"
            placeholder={t("market.noteToRequester")}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
          <Button
            size="sm"
            disabled={!canShare}
            onClick={() =>
              run(
                () =>
                  decide.mutateAsync({
                    id: request.id,
                    approve: true,
                    note,
                  }),
                t("market.approved"))
            }
          >
            <Check className="size-4" /> {t("market.approve")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!canShare}
            onClick={() =>
              run(
                () =>
                  decide.mutateAsync({
                    id: request.id,
                    approve: false,
                    note,
                  }),
                t("market.rejected"))
            }
          >
            <X className="size-4" /> Reject
          </Button>
        </div>
      ) : null}

      {pending && direction === "outgoing" ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={!canShare}
            onClick={() =>
              run(() => cancel.mutateAsync(request.id), t("market.cancelled"))
            }
          >
            {t("market.cancelRequest")}
          </Button>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <FlaskConical className="size-3.5" /> {t("market.demoOnly")}
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              run(
                () =>
                  simulate.mutateAsync({
                    id: request.id,
                    approve: true,
                  }),
                t("market.simApproved"))
            }
          >
            {t("market.simApprove")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              run(
                () =>
                  simulate.mutateAsync({
                    id: request.id,
                    approve: false,
                  }),
                t("market.simRejected"))
            }
          >
            {t("market.simReject")}
          </Button>
        </div>
      ) : null}

      {request.status === "Approved" && direction === "outgoing" ? (
        <Button
          size="sm"
          disabled={imported || !canImport || importPackage.isPending}
          onClick={() =>
            run(
              () =>
                importPackage.mutateAsync({
                  packageId: request.packageId,
                  version: request.requestedVersion,
                }),
              t("market.importedInto"))
          }
        >
          <Download className="size-4" />{" "}
          {imported ? t("market.alreadyImported") : t("market.importLabel")}
        </Button>
      ) : null}
    </li>
  );
}

export function RequestsPage() {
  const t = useT();
  const user = useSessionUser();
  const query = useRequestsQuery();
  const requests = query.data ?? [];
  const incoming = requests.filter(r => r.publisherTenantId === user.tenant.id);
  const outgoing = requests.filter(r => r.requesterTenantId === user.tenant.id);

  const list = (items: AccessRequest[], direction: "incoming" | "outgoing") =>
    items.length === 0 ? (
      <EmptyState title={t("market.noRequests")} />
    ) : (
      <ul className="space-y-3">
        {items.map(r => (
          <RequestCard key={r.id} request={r} direction={direction} />
        ))}
      </ul>
    );

  return (
    <>
      <PageHeader
        title={t("market.requestsTitle")}
        description={t("market.requestsDescription")}
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {query.data ? (
        <Tabs defaultValue="incoming">
          <TabsList>
            <TabsTrigger value="incoming">
              {t(
"market.incoming",
{
                count: incoming.filter(r => r.status === "Pending").length,
              })}
            </TabsTrigger>
            <TabsTrigger value="outgoing">
              {t("market.outgoing", { count: outgoing.length })}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="incoming">
            {list(incoming, "incoming")}
          </TabsContent>
          <TabsContent value="outgoing">
            {list(outgoing, "outgoing")}
          </TabsContent>
        </Tabs>
      ) : null}
    </>
  );
}
