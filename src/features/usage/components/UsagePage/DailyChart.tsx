import type { UsagePoint } from "@/services/ai/ai.types";
import { formatCompact, formatMoney } from "@/shared/lib/format";

export type UsageMetric = "requests" | "tokens" | "cost";

const VALUE: Record<UsageMetric, (p: UsagePoint) => number> = {
    requests: p => p.requests,
    tokens: p => p.inputTokens + p.outputTokens,
    cost: p => p.cost,
};

const LABEL: Record<UsageMetric, string> = {
    requests: "Requests",
    tokens: "Tokens",
    cost: "Estimated cost",
};

function show(metric: UsageMetric, value: number): string {
    return metric === "cost" ? formatMoney(value) : formatCompact(value);
}

/** Bar per day; value labels appear on hover and the table below is the text alternative */
export function DailyChart({
    days,
    metric,
}: {
    days: UsagePoint[];
    metric: UsageMetric;
}) {
    const values = days.map(VALUE[metric]);
    const max = Math.max(...values, 1);
    const latest = values[values.length - 1] ?? 0;

    return (
        <figure className="space-y-3">
            <figcaption className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{LABEL[metric]} per day</span>
                <span className="text-muted-foreground">
                    Last day {show(metric, latest)}
                </span>
            </figcaption>
            <div
                role="img"
                aria-label={`${LABEL[metric]} per day for the last ${days.length} days`}
                className="flex h-48 items-end gap-1"
            >
                {days.map((day, i) => (
                    <div
                        key={day.date}
                        className="group relative flex h-full flex-1 items-end"
                    >
                        <div
                            className="w-full rounded-t bg-primary/80 transition-colors group-hover:bg-primary"
                            style={{
                                height: `${Math.max(2, (values[i]! / max) * 100)}%`,
                            }}
                        />
                        <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded border border-border bg-popover px-2 py-1 text-xs shadow group-hover:block">
                            {day.date}: {show(metric, values[i]!)}
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
                <span>{days[0]?.date}</span>
                <span>{days[days.length - 1]?.date}</span>
            </div>
            <table className="sr-only">
                <caption>{LABEL[metric]} per day</caption>
                <tbody>
                    {days.map((day, i) => (
                        <tr key={day.date}>
                            <th scope="row">{day.date}</th>
                            <td>{show(metric, values[i]!)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </figure>
    );
}
