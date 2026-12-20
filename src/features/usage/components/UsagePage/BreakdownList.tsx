import type { UsageBreakdownRow } from "@/services/ai/ai.types";
import { useT } from "@/shared/i18n";
import { formatCompact, formatMoney } from "@/shared/lib/format";

/** Horizontal bars ranked by requests with exact figures beside them */
export function BreakdownList({ rows }: { rows: UsageBreakdownRow[] }) {
  const t = useT();
  const sorted = [...rows].sort((a, b) => b.requests - a.requests);
  const max = Math.max(...sorted.map(r => r.requests), 1);

  return (
    <ul className="space-y-3">
      {sorted.map(row => (
        <li key={row.key} className="space-y-1">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium">{row.label}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {t(
"pages.reqShort",
{
                requests: formatCompact(row.requests),
                tokens: formatCompact(row.tokens),
                cost: formatMoney(row.cost),
              })}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary/80"
              style={{ width: `${(row.requests / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
