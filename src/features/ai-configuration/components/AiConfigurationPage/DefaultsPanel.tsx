"use client";

import { useEffect, useState } from "react";
import {
  ErrorState,
  FormField,
  LoadingState,
  Select,
  Switch,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useResolutionInput,
  useSaveDefaultsMutation,
} from "@/features/ai-configuration/api/ai-configuration.queries";
import { ModelSelector } from "@/features/ai-configuration/components/ModelSelector";
import { ResolutionSummary } from "@/features/ai-configuration/components/AiConfigurationPage/ResolutionSummary";
import { resolveTenantDefault } from "@/features/ai-configuration/routing-resolver";
import type { DefaultConfiguration } from "@/services/ai/ai.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { formatDateTime } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";
import { GuardedButton } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const NONE = "__none";

export function DefaultsPanel() {
  const t = useT();
  const toast = useToast();
  const canManage = useCan()(Permissions.Config.Manage);
  const { input, isLoading, isError, refetch } = useResolutionInput();
  const save = useSaveDefaultsMutation();
  const [draft, setDraft] = useState<DefaultConfiguration | null>(null);

  useEffect(
    () => {
      if (input && !draft) setDraft(structuredClone(input.defaults));
    },
    [input, draft]);

  if (isLoading || (!draft && !isError)) return <LoadingState />;

  if (isError || !input || !draft) return <ErrorState onRetry={refetch} />;

  const dirty = JSON.stringify(draft) !== JSON.stringify(input.defaults);
  const preview = resolveTenantDefault({ ...input, defaults: draft });
  const fallbackModels = input.models.filter(
    m => m.provider === draft.fallback.provider,
  );

  const submit = async () => {
    try {
      const saved = await save.mutateAsync(draft);
      setDraft(structuredClone(saved));
      toast.success(t("aicfg.saved"));
    } catch (e) {
      toast.error(t("aicfg.saveFailed"), errorMessage(e));
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="space-y-6">
        <section className="space-y-4 rounded-lg border border-border bg-card p-4">
          <header>
            <h3 className="font-semibold">{t("aicfg.tenantDefault")}</h3>
            <p className="text-sm text-muted-foreground">
              {t("aicfg.tenantDefaultNote")}
            </p>
          </header>
          <ModelSelector
            idPrefix="default"
            value={draft.selection}
            onChange={selection => setDraft({ ...draft, selection })}
            providers={input.providers}
            models={input.models}
            disabled={!canManage}
          />
        </section>
        <section className="space-y-4 rounded-lg border border-border bg-card p-4">
          <header className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">{t("aicfg.fallback")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("aicfg.fallbackNote")}
              </p>
            </div>
            <Switch
              checked={draft.fallback.enabled}
              disabled={!canManage}
              aria-label={t("aicfg.enableFallback")}
              onCheckedChange={enabled =>
                setDraft({
                  ...draft,
                  fallback: { ...draft.fallback, enabled },
                })
              }
            />
          </header>
          {draft.fallback.enabled ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label={t("aicfg.fallbackProvider")}
                htmlFor="fallback-provider"
              >
                <Select
                  id="fallback-provider"
                  disabled={!canManage}
                  value={draft.fallback.provider ?? NONE}
                  onValueChange={provider =>
                    setDraft({
                      ...draft,
                      fallback: {
                        ...draft.fallback,
                        provider: provider === NONE ? null : provider,
                        model: null,
                      },
                    })
                  }
                  options={[
                    {
                      value: NONE,
                      label: t("aicfg.chooseProvider"),
                    },
                    ...input.providers.map(p => ({
                      value: p.key,
                      label: p.name,
                    })),
                  ]}
                />
              </FormField>
              <FormField
                label={t("aicfg.fallbackModel")}
                htmlFor="fallback-model"
              >
                <Select
                  id="fallback-model"
                  disabled={!canManage || !draft.fallback.provider}
                  value={draft.fallback.model ?? NONE}
                  onValueChange={model =>
                    setDraft({
                      ...draft,
                      fallback: {
                        ...draft.fallback,
                        model: model === NONE ? null : model,
                      },
                    })
                  }
                  options={[
                    { value: NONE, label: t("aicfg.chooseModel") },
                    ...fallbackModels.map(m => ({
                      value: m.model,
                      label: m.displayName,
                    })),
                  ]}
                />
              </FormField>
            </div>
          ) : null}
        </section>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <GuardedButton
              allowed={canManage}
              onClick={() => void submit()}
              loading={save.isPending}
              disabled={!dirty}
            >
              {t("aicfg.saveChanges")}
            </GuardedButton>
            <GuardedButton
              allowed={canManage}
              variant="ghost"
              disabled={!dirty || save.isPending}
              onClick={() => setDraft(structuredClone(input.defaults))}
            >
              {t("aicfg.discard")}
            </GuardedButton>
            {dirty ? (
              <span className="text-xs text-muted-foreground">
                {t("aicfg.unsaved")}
              </span>
            ) : input.defaults.updatedAt ? (
              <span className="text-xs text-muted-foreground">
                {t(
"aicfg.savedAt",
{
                  date: formatDateTime(input.defaults.updatedAt),
                })}
              </span>
            ) : null}
          </div>
          {!canManage ? (
            <p className="text-sm text-muted-foreground">
              {t("aicfg.viewOnly")}
            </p>
          ) : null}
        </div>
      </div>
      <aside className="space-y-3">
        <h3 className="font-semibold">{t("aicfg.status")}</h3>
        <ResolutionSummary resolution={preview} />
        <p className="text-xs text-muted-foreground">
          {t("aicfg.previewNote")}
        </p>
      </aside>
    </div>
  );
}
