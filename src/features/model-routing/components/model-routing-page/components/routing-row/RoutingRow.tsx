"use client";

import { AlertTriangle, ChevronRight, Pin } from "lucide-react";
import { Badge } from "@novacore-ecosystem/frontend-next-shadcn";

import type { RoutingNode } from "@/features/model-routing/components/model-routing-page/useModelRoutingPage";
import { useT } from "@/shared/i18n";

interface RoutingRowProps {
  node: RoutingNode;
  active: boolean;
  onSelect: () => void;
  /** Only an application row can fold its features */
  expandable?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
}

/** One application or feature with its effective model and inheritance state */
export function RoutingRow({
  node,
  active,
  onSelect,
  expandable = false,
  expanded = false,
  onToggle,
}: RoutingRowProps) {
  const t = useT();
  const { resolution, override } = node;
  const hasError = resolution.issues.some(i => i.severity === "error");
  const hasWarning = resolution.issues.length > 0;

  return (
    <div
      className={`flex items-stretch rounded-md border transition-colors ${
        active
          ? "border-primary bg-primary/5"
          : "border-transparent hover:bg-accent"
      }`}
    >
      {expandable ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={t(
expanded ? "routing.collapse" : "routing.expand",
{
            name: node.label,
          })}
          onClick={onToggle}
          className="flex w-8 shrink-0 items-center justify-center rounded-l-md text-muted-foreground hover:text-foreground"
        >
          <ChevronRight
            className={`size-4 transition-transform ${expanded ? "rotate-90" : ""}`}
          />
        </button>
      ) : (
        <span className="w-3 shrink-0" />
      )}
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-1 pr-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-2">
            <span
              className={`truncate ${node.depth === 0 ? "font-semibold" : "font-medium"}`}
            >
              {node.label}
            </span>
            {node.profileName ? (
              <Badge variant="outline" className="shrink-0">
                {node.profileName}
              </Badge>
            ) : null}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {resolution.model?.displayName ?? t("routing.noModel")} ·{" "}
            {resolution.credentialSource === "Tenant"
              ? t("routing.yourKey")
              : t("routing.platformKey")}
          </span>
        </span>
        {hasWarning ? (
          <AlertTriangle
            className={`size-4 shrink-0 ${hasError ? "text-destructive" : "text-warning"}`}
            aria-label={
              hasError ? t("routing.hasErrors") : t("routing.hasWarnings")
            }
          />
        ) : null}
        {override ? (
          <Badge variant="info" className="shrink-0 gap-1">
            <Pin className="size-3" /> {t("routing.override")}
          </Badge>
        ) : (
          <Badge variant="secondary" className="shrink-0">
            {t("routing.inherited")}
          </Badge>
        )}
      </button>
    </div>
  );
}
