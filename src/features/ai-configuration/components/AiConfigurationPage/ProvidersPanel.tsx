"use client";

import { useState } from "react";
import { KeyRound, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import {
  Badge,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Skeleton,
  StatusBadge,
  Switch,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useProviderEnabledMutation,
  useProvidersQuery,
  useRemoveCredentialMutation,
  useVerifyCredentialMutation,
} from "@/features/ai-configuration/api/ai-configuration.queries";
import { CredentialDialog } from "@/features/ai-configuration/components/AiConfigurationPage/CredentialDialog";
import type { ProviderInfo } from "@/services/ai/ai.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { formatDateTime } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";
import { GuardedButton } from "@/shared/ui";
import { useT, type Translator } from "@/shared/i18n";

function verificationBadge(provider: ProviderInfo, t: Translator) {
  const { verification } = provider.credential;
  const tone =
    verification === "SimulatedOk"
      ? "success"
      : verification === "SimulatedFailed"
        ? "destructive"
        : "neutral";
  return <StatusBadge label={t(`aicfg.verif${verification}`)} tone={tone} />;
}

export function ProvidersPanel() {
  const t = useT();
  const toast = useToast();
  const canManage = useCan()(Permissions.Config.Manage);
  const query = useProvidersQuery();
  const toggle = useProviderEnabledMutation();
  const verify = useVerifyCredentialMutation();
  const remove = useRemoveCredentialMutation();
  const [editing, setEditing] = useState<ProviderInfo | null>(null);
  const [removing, setRemoving] = useState<ProviderInfo | null>(null);

  if (query.isLoading)
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map(i => (
          <Skeleton key={i} className="h-44 rounded-lg" />
        ))}
      </div>
    );
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;

  const providers = query.data ?? [];
  if (providers.length === 0)
    return <EmptyState title={t("aicfg.noProviders")} />;

  const runVerify = async (provider: ProviderInfo) => {
    try {
      const result = await verify.mutateAsync(provider.key);
      if (result.credential.verification === "SimulatedOk")
        toast.success(t("aicfg.checkPassed"), t("aicfg.checkPassedNote"));
      else toast.error(t("aicfg.checkFailed"), t("aicfg.checkFailedNote"));
    } catch (e) {
      toast.error(t("aicfg.checkError"), errorMessage(e));
    }
  };

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        {providers.map(provider => {
          const configured = provider.credential.status === "Configured";
          return (
            <section
              key={provider.key}
              className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4"
            >
              <header className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{provider.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {provider.description}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">
                    {provider.enabled
                      ? t("aicfg.enabled")
                      : t("aicfg.disabled")}
                  </span>
                  <Switch
                    checked={provider.enabled}
                    disabled={!canManage || toggle.isPending}
                    aria-label={t("aicfg.enable", { name: provider.name })}
                    onCheckedChange={enabled =>
                      toggle.mutate({
                        key: provider.key,
                        enabled,
                      })
                    }
                  />
                </label>
              </header>

              <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
                <dt className="text-muted-foreground">Platform key</dt>
                <dd>
                  {provider.platformManaged ? (
                    <Badge variant="info">{t("aicfg.available")}</Badge>
                  ) : (
                    <Badge variant="secondary">{t("aicfg.notOffered")}</Badge>
                  )}
                </dd>
                <dt className="text-muted-foreground">Your key</dt>
                <dd className="flex flex-wrap items-center gap-2">
                  {configured ? (
                    <>
                      <span className="font-mono text-xs">
                        ••••••••
                        {provider.credential.hint}
                      </span>
                      {verificationBadge(provider, t)}
                    </>
                  ) : (
                    <Badge variant="outline">{t("aicfg.notConfigured")}</Badge>
                  )}
                </dd>
                {configured && provider.credential.updatedAt ? (
                  <>
                    <dt className="text-muted-foreground">Saved</dt>
                    <dd>{formatDateTime(provider.credential.updatedAt)}</dd>
                  </>
                ) : null}
              </dl>

              <footer className="mt-auto flex flex-wrap gap-2">
                <GuardedButton
                  allowed={canManage}
                  size="sm"
                  variant={configured ? "outline" : "primary"}
                  onClick={() => setEditing(provider)}
                >
                  <KeyRound className="size-4" />
                  {configured ? t("aicfg.replaceKey") : t("aicfg.addKey")}
                </GuardedButton>
                {configured ? (
                  <>
                    <GuardedButton
                      allowed={canManage}
                      size="sm"
                      variant="outline"
                      loading={
                        verify.isPending && verify.variables === provider.key
                      }
                      onClick={() => void runVerify(provider)}
                    >
                      {provider.credential.verification ===
                      "SimulatedFailed" ? (
                        <ShieldAlert className="size-4" />
                      ) : (
                        <ShieldCheck className="size-4" />
                      )}
                      {t("aicfg.checkKey")}
                    </GuardedButton>
                    <GuardedButton
                      allowed={canManage}
                      size="sm"
                      variant="ghost"
                      onClick={() => setRemoving(provider)}
                    >
                      <Trash2 className="size-4" />
                      {t("aicfg.remove")}
                    </GuardedButton>
                  </>
                ) : null}
              </footer>
            </section>
          );
        })}
      </div>
      <CredentialDialog provider={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={open => (open ? undefined : setRemoving(null))}
        title={t("aicfg.removeTitle", { name: removing?.name ?? "" })}
        description={t("aicfg.removeDescription")}
        confirmLabel={t("aicfg.removeKey")}
        loading={remove.isPending}
        onConfirm={async () => {
          if (!removing) return;

          await remove.mutateAsync(removing.key);
          toast.success(t("aicfg.keyRemoved", { name: removing.name }));
          setRemoving(null);
        }}
      />
    </>
  );
}
