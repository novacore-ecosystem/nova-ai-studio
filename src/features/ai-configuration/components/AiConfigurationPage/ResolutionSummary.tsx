import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Badge, StatusBadge } from "@novacore-ecosystem/frontend-next-shadcn";

import {
    LEVEL_LABEL,
    type Resolution,
} from "@/features/ai-configuration/routing-resolver";

/** Effective model, who owns the key and every problem found */
export function ResolutionSummary({ resolution }: { resolution: Resolution }) {
    const { model, provider, issues } = resolution;
    const hasError = issues.some(i => i.severity === "error");

    return (
        <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">
                    Effective model
                </span>
                <span className="font-medium">
                    {model ? `${model.displayName}` : "None available"}
                </span>
                {provider ? (
                    <Badge variant="outline">{provider.name}</Badge>
                ) : null}
                <Badge variant="secondary">
                    {LEVEL_LABEL[resolution.level]}
                </Badge>
                <StatusBadge
                    label={
                        resolution.credentialSource === "Tenant"
                            ? "Your key"
                            : "Platform key"
                    }
                    tone={
                        resolution.credentialSource === "Tenant"
                            ? "info"
                            : "neutral"
                    }
                />
                {resolution.modelFromTier ? (
                    <span className="text-xs text-muted-foreground">
                        picked from the{" "}
                        {resolution.selection.tier ?? resolution.profile?.tier}{" "}
                        tier
                    </span>
                ) : null}
            </div>
            {issues.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-success">
                    <CheckCircle2 className="size-4" /> Ready to use
                </p>
            ) : (
                <ul className="space-y-1">
                    {issues.map(issue => (
                        <li
                            key={issue.message}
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
                    Requests using this configuration would fail until the
                    problems above are fixed.
                </p>
            ) : null}
        </div>
    );
}
