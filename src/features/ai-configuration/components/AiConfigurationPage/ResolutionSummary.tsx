import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Badge, StatusBadge } from "@novacore-ecosystem/frontend-next-shadcn";

import type { Resolution } from "@/features/ai-configuration/routing-resolver";
import { useT } from "@/shared/i18n";

/** Effective model, who owns the key and every problem found */
export function ResolutionSummary({ resolution }: { resolution: Resolution }) {
  const t = useT();
  const { model, provider, issues } = resolution;
  const hasError = issues.some(i => i.severity === "error");

  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {t("ai.summary.effectiveModel")}
        </span>
        <span className="font-medium">
          {model ? `${model.displayName}` : t("ai.summary.noModel")}
        </span>
        {provider ? <Badge variant="outline">{provider.name}</Badge> : null}
        <Badge variant="secondary">{t(`ai.level.${resolution.level}`)}</Badge>
        <StatusBadge
          label={
            resolution.credentialSource === "Tenant"
              ? t("ai.summary.yourKey")
              : t("ai.summary.platformKey")
          }
          tone={resolution.credentialSource === "Tenant" ? "info" : "neutral"}
        />
        {resolution.modelFromTier ? (
          <span className="text-xs text-muted-foreground">
            {t(
"ai.summary.pickedFromTier",
{
              tier: resolution.selection.tier ?? resolution.profile?.tier ?? "",
            })}
          </span>
        ) : null}
      </div>
      {issues.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-success">
          <CheckCircle2 className="size-4" /> {t("ai.summary.ready")}
        </p>
      ) : (
        <ul className="space-y-1">
          {issues.map(issue => (
            <li
              key={t(`ai.issue.${issue.code}`, { name: issue.name ?? "" })}
              className={`flex items-center gap-2 text-sm ${issue.severity === "error" ? "text-destructive" : "text-warning"}`}
            >
              {issue.severity === "error" ? (
                <XCircle className="size-4 shrink-0" />
              ) : (
                <AlertTriangle className="size-4 shrink-0" />
              )}
              {issue.message}
            </li>
          ))}
        </ul>
      )}
      {hasError ? (
        <p className="text-xs text-muted-foreground">
          {t("ai.summary.wouldFail")}
        </p>
      ) : null}
    </div>
  );
}
