"use client";

import { Badge } from "@novacore-ecosystem/frontend-next-shadcn";

import {
  ModelSelector,
  ResolutionSummary,
  type Resolution,
} from "@/features/ai-configuration";
import type { RoutingNode } from "@/features/model-routing/components/model-routing-page/useModelRoutingPage";
import type { ModelSelection } from "@/services/ai/ai.types";
import type { ResolutionInput } from "@/features/ai-configuration";
import { useT } from "@/shared/i18n";
import { GuardedButton } from "@/shared/ui";
import { formatCompact, formatMoney } from "@/shared/lib/format";

interface RoutingDetailProps {
  node: RoutingNode;
  input: ResolutionInput;
  inheritedFrom: Resolution;
  draft: ModelSelection | null;
  onDraft: (value: ModelSelection) => void;
  onStartOverride: () => void;
  onSave: () => void;
  onRevert: () => void;
  dirty: boolean;
  saving: boolean;
  removing: boolean;
  canManage: boolean;
  /** Preview of the draft, shown instead of the stored resolution while editing */
  preview: Resolution;
}

export function RoutingDetail({
  node,
  input,
  inheritedFrom,
  draft,
  onDraft,
  onStartOverride,
  onSave,
  onRevert,
  dirty,
  saving,
  removing,
  canManage,
  preview,
}: RoutingDetailProps) {
  const t = useT();
  const shown = draft ? preview : node.resolution;
  const model = shown.model;

  return (
    <div className="space-y-5">
      <header>
        <h3 className="text-lg font-semibold">{node.label}</h3>
        <p className="text-sm text-muted-foreground">{node.description}</p>
        {node.profileName ? (
          <p className="mt-1 text-xs text-muted-foreground">
            {t("routing.taskProfile", { name: node.profileName })}
            {node.resolution.profile
              ? ` (${t("routing.tierDefault", { tier: node.resolution.profile.tier })})`
              : ""}
          </p>
        ) : null}
      </header>

      <ResolutionSummary resolution={shown} />

      {model ? (
        <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border p-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-muted-foreground">
              {t("routing.tier")}
            </dt>
            <dd>{model.tier}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              {t("routing.context")}
            </dt>
            <dd>
              {formatCompact(model.contextWindow)} {t("routing.tokens")}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              {t("routing.price")}
            </dt>
            <dd>
              {t("routing.priceValue", {
                input: formatMoney(model.inputPricePerMillion),
                output: formatMoney(model.outputPricePerMillion),
              })}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">
              {t("routing.capabilities")}
            </dt>
            <dd className="flex flex-wrap gap-1">
              {model.capabilities.map(c => (
                <Badge key={c} variant="outline">
                  {t(`ai.capability.${c}`)}
                </Badge>
              ))}
            </dd>
          </div>
        </dl>
      ) : null}

      {draft ? (
        <section className="space-y-4 rounded-lg border border-primary/40 p-4">
          <header className="flex items-center justify-between">
            <h4 className="font-medium">
              {node.override ? t("routing.override") : t("routing.newOverride")}
            </h4>
            {node.override ? (
              <Badge variant="info">{t("routing.explicit")}</Badge>
            ) : null}
          </header>
          <ModelSelector
            idPrefix={`routing-${node.target.application}-${node.target.feature}`}
            value={draft}
            onChange={onDraft}
            providers={input.providers}
            models={input.models}
            disabled={!canManage}
          />
          <div className="flex flex-wrap items-center gap-2">
            <GuardedButton
              allowed={canManage}
              onClick={onSave}
              loading={saving}
              disabled={!dirty}
            >
              {t("routing.saveOverride")}
            </GuardedButton>
            <GuardedButton
              allowed={canManage}
              variant="outline"
              onClick={onRevert}
              loading={removing}
            >
              {node.override ? t("routing.removeOverride") : t("common.cancel")}
            </GuardedButton>
          </div>
        </section>
      ) : (
        <section className="space-y-3 rounded-lg border border-dashed border-border p-4">
          <p className="text-sm">
            {t("routing.inheritsFrom", {
              source: t(`ai.level.${inheritedFrom.level}`).toLowerCase(),
              model: inheritedFrom.model
                ? ` (${inheritedFrom.model.displayName})`
                : "",
            })}
          </p>
          <GuardedButton
            allowed={canManage}
            variant="outline"
            onClick={onStartOverride}
          >
            {t("routing.overrideHere")}
          </GuardedButton>
        </section>
      )}
    </div>
  );
}
