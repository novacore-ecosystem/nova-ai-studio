import {
    AlertTriangle,
    ChevronRight,
    CornerDownRight,
    Pin,
} from "lucide-react";
import { Badge } from "@novacore-ecosystem/frontend-next-shadcn";

import type { RoutingNode } from "@/features/model-routing/components/ModelRoutingPage/useModelRoutingPage";

interface RoutingRowProps {
    node: RoutingNode;
    active: boolean;
    onSelect: () => void;
}

/** One application or feature with its effective model and inheritance state */
export function RoutingRow({ node, active, onSelect }: RoutingRowProps) {
    const { resolution, override } = node;
    const hasError = resolution.issues.some(i => i.severity === "error");
    const hasWarning = resolution.issues.length > 0;

    return (
        <button
            type="button"
            onClick={onSelect}
            aria-pressed={active}
            className={`flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-colors ${
                active
                    ? "border-primary bg-primary/5"
                    : "border-transparent hover:bg-accent"
            } ${node.depth === 1 ? "ml-6 w-[calc(100%-1.5rem)]" : ""}`}
        >
            {node.depth === 1 ? (
                <CornerDownRight className="size-4 shrink-0 text-muted-foreground" />
            ) : (
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            )}
            <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                    <span
                        className={
                            node.depth === 0 ? "font-semibold" : "font-medium"
                        }
                    >
                        {node.label}
                    </span>
                    {node.profileName ? (
                        <Badge variant="outline">{node.profileName}</Badge>
                    ) : null}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                    {resolution.model?.displayName ?? "No model"} ·{" "}
                    {resolution.credentialSource === "Tenant"
                        ? "your key"
                        : "platform key"}
                </span>
            </span>
            {hasWarning ? (
                <AlertTriangle
                    className={`size-4 shrink-0 ${hasError ? "text-destructive" : "text-warning"}`}
                    aria-label={hasError ? "Has errors" : "Has warnings"}
                />
            ) : null}
            {override ? (
                <Badge variant="info" className="shrink-0 gap-1">
                    <Pin className="size-3" /> Override
                </Badge>
            ) : (
                <Badge variant="secondary" className="shrink-0">
                    Inherited
                </Badge>
            )}
        </button>
    );
}
