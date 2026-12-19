"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, FileText } from "lucide-react";
import { Badge, Skeleton } from "@novacore-ecosystem/frontend-next-shadcn";

import { useComposeQuery } from "@/features/contexts/api/contexts.queries";
import type { ConfigurationDraftInput } from "@/services/ai/ai.types";
import { formatTokens } from "@/shared/lib/format";

interface ComposedPreviewProps {
    input: ConfigurationDraftInput;
}

/** Preview recomputes after the draft stops changing for a moment */
function useDebounced<T>(value: T, ms: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(
        () => {
            const handle = setTimeout(() => setDebounced(value), ms);
            return () => clearTimeout(handle);
        },
        [value, ms]);
    return debounced;
}

export function ComposedPreview({ input }: ComposedPreviewProps) {
    const debounced = useDebounced(input, 400);
    const query = useComposeQuery(debounced);
    const composed = query.data;

    if (!composed) return <Skeleton className="h-40 w-full" />;

    const ratio = composed.budget
        ? Math.min(
              100,
              Math.round((composed.totalTokens / composed.budget) * 100))
        : 0;

    return (
        <div className="space-y-4">
            <div>
                <div className="mb-1 flex justify-between text-sm">
                    <span>
                        {formatTokens(composed.totalTokens)} of{" "}
                        {formatTokens(composed.budget)} tokens
                    </span>
                    <span className="text-muted-foreground">
                        Estimate, about 4 characters per token
                    </span>
                </div>
                <div className="h-2 overflow-hidden rounded bg-muted">
                    <div
                        className={`h-full ${composed.truncated ? "bg-warning" : "bg-primary"}`}
                        style={{ width: `${ratio}%` }}
                    />
                </div>
                {composed.truncated ? (
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-warning">
                        <AlertTriangle className="size-4" /> Some sources do not
                        fit the budget and are left out
                    </p>
                ) : null}
            </div>

            <ul className="space-y-1.5">
                {composed.segments.length === 0 ? (
                    <li className="text-sm text-muted-foreground">
                        The sources match no files yet.
                    </li>
                ) : null}
                {composed.segments.map(segment => (
                    <li
                        key={segment.fileId}
                        className={`flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm ${
                            segment.included ? "" : "opacity-50"
                        }`}
                    >
                        <FileText className="size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1 truncate">
                            {segment.path}
                        </span>
                        <Badge variant="outline">{segment.selectedBy}</Badge>
                        <span className="w-16 text-right text-xs text-muted-foreground">
                            {formatTokens(segment.tokens)}
                        </span>
                        {segment.included ? null : (
                            <Badge variant="secondary">Cut</Badge>
                        )}
                    </li>
                ))}
            </ul>

            <details className="rounded-md border border-border">
                <summary className="cursor-pointer px-3 py-2 text-sm font-medium">
                    Composed text
                </summary>
                <pre className="max-h-80 overflow-auto whitespace-pre-wrap border-t border-border p-3 text-xs">
                    {composed.text || "Nothing composed yet"}
                </pre>
            </details>
        </div>
    );
}
