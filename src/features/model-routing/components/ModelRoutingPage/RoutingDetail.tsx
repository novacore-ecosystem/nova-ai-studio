"use client";

import { Button, Badge } from "@novacore-ecosystem/frontend-next-shadcn";

import {
    CAPABILITY_LABEL,
    LEVEL_LABEL,
    ModelSelector,
    ResolutionSummary,
    type Resolution,
} from "@/features/ai-configuration";
import type { RoutingNode } from "@/features/model-routing/components/ModelRoutingPage/useModelRoutingPage";
import type { ModelSelection } from "@/services/ai/ai.types";
import type { ResolutionInput } from "@/features/ai-configuration";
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
    const shown = draft ? preview : node.resolution;
    const model = shown.model;

    return (
        <div className="space-y-5">
            <header>
                <h3 className="text-lg font-semibold">{node.label}</h3>
                <p className="text-sm text-muted-foreground">
                    {node.description}
                </p>
                {node.profileName ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                        Task profile: {node.profileName}
                        {node.resolution.profile
                            ? ` (${node.resolution.profile.tier} tier by default)`
                            : ""}
                    </p>
                ) : null}
            </header>

            <ResolutionSummary resolution={shown} />

            {model ? (
                <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border p-4 text-sm sm:grid-cols-4">
                    <div>
                        <dt className="text-xs text-muted-foreground">Tier</dt>
                        <dd>{model.tier}</dd>
                    </div>
                    <div>
                        <dt className="text-xs text-muted-foreground">
                            Context
                        </dt>
                        <dd>{formatCompact(model.contextWindow)} tok</dd>
                    </div>
                    <div>
                        <dt className="text-xs text-muted-foreground">
                            Price / 1M tok
                        </dt>
                        <dd>
                            {formatMoney(model.inputPricePerMillion)} in ·{" "}
                            {formatMoney(model.outputPricePerMillion)} out
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs text-muted-foreground">
                            Capabilities
                        </dt>
                        <dd className="flex flex-wrap gap-1">
                            {model.capabilities.map(c => (
                                <Badge key={c} variant="outline">
                                    {CAPABILITY_LABEL[c]}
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
                            {node.override ? "Override" : "New override"}
                        </h4>
                        {node.override ? (
                            <Badge variant="info">Explicit</Badge>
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
                    {canManage ? (
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                onClick={onSave}
                                loading={saving}
                                disabled={!dirty}
                            >
                                Save override
                            </Button>
                            <Button
                                variant="outline"
                                onClick={onRevert}
                                loading={removing}
                            >
                                {node.override
                                    ? "Remove override, inherit again"
                                    : "Cancel"}
                            </Button>
                        </div>
                    ) : null}
                </section>
            ) : (
                <section className="space-y-3 rounded-lg border border-dashed border-border p-4">
                    <p className="text-sm">
                        Inherits from{" "}
                        <span className="font-medium">
                            {LEVEL_LABEL[inheritedFrom.level].toLowerCase()}
                        </span>
                        {inheritedFrom.model
                            ? ` (${inheritedFrom.model.displayName})`
                            : ""}
                        . Nothing to configure unless this needs a different
                        model.
                    </p>
                    {canManage ? (
                        <Button variant="outline" onClick={onStartOverride}>
                            Override here
                        </Button>
                    ) : null}
                </section>
            )}
        </div>
    );
}
