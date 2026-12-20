"use client";

import { useQuotaQuery } from "@/features/knowledge/api/knowledge.queries";
import type { QuotaItem } from "@/services/storage/storage.types";
import { useT } from "@/shared/i18n";
import { formatBytes } from "@/shared/lib/format";

const NEAR_LIMIT = 0.85;

function UsageBar({ item }: { item: QuotaItem }) {
  const t = useT();
  const ratio = item.limitBytes > 0 ? item.usedBytes / item.limitBytes : 0;
  const percent = Math.min(100, Math.round(ratio * 100));
  const near = ratio >= NEAR_LIMIT;

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium">
          {t(`knowledge.storage.${item.group}`)}
        </span>
        <span className="text-muted-foreground">
          {t("knowledge.storage.usage", {
            used: formatBytes(item.usedBytes),
            limit: formatBytes(item.limitBytes),
          })}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t("knowledge.storage.percent", { percent })}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={`h-full rounded-full ${near ? "bg-warning" : "bg-primary"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {near ? (
        <p className="text-xs text-warning">
          {t("knowledge.storage.nearLimit")}
        </p>
      ) : null}
    </div>
  );
}

/** Used space per group against its limit, like a drive's storage meter */
export function StorageUsage() {
  const t = useT();
  const quota = useQuotaQuery();
  if (!quota.data) return null;

  return (
    <section
      aria-label={t("knowledge.storage.title")}
      className="mt-3 space-y-3 border-t border-border px-1 pt-3"
    >
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t("knowledge.storage.title")}
      </h3>
      {quota.data.items.map(item => (
        <UsageBar key={item.group} item={item} />
      ))}
      <p className="text-xs text-muted-foreground">
        {t("knowledge.storage.hint")}
      </p>
    </section>
  );
}
