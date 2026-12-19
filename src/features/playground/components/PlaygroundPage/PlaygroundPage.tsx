"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Play } from "lucide-react";
import {
    Badge,
    Button,
    ContentPanel,
    PageHeader,
    Select,
    Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";
import { useMutation } from "@tanstack/react-query";

import { useModelsQuery, useProvidersQuery } from "@/features/ai-configuration";
import { useConfigurationsQuery } from "@/features/contexts/api/contexts.queries";
import { ComposedPreview } from "@/features/contexts/components/ContextStudioPage/ComposedPreview";
import type { PlaygroundResult } from "@/services/ai/ai.types";
import { getServices } from "@/services/registry";
import { errorMessage } from "@/shared/lib/error-message";
import { formatMoney, formatTokens } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";
import { SampleDataBadge } from "@/shared/ui";

const NO_CONTEXT = "__none";

export function PlaygroundPage() {
    const toast = useToast();
    const params = useSearchParams();
    const models = (useModelsQuery().data ?? []).filter(m => m.enabled);
    const providers = useProvidersQuery().data ?? [];
    const configurations = (useConfigurationsQuery().data ?? []).filter(
        c => !c.archived,
    );

    const [modelKey, setModelKey] = useState("");
    const [contextId, setContextId] = useState(
        params.get("context") ?? NO_CONTEXT,
    );
    const [system, setSystem] = useState("");
    const [input, setInput] = useState("");
    const [result, setResult] = useState<PlaygroundResult | null>(null);

    useEffect(
        () => {
            if (!modelKey && models[0])
                setModelKey(`${models[0].provider}/${models[0].model}`);
        },
        [models, modelKey]);

    const model = models.find(m => `${m.provider}/${m.model}` === modelKey);
    const provider = providers.find(p => p.key === model?.provider);
    const config = configurations.find(c => c.id === contextId);

    const run = useMutation({
        mutationFn: () =>
            getServices().playground.run({
                provider: model!.provider,
                model: model!.model,
                configurationId: config?.id ?? null,
                systemInstructions: system,
                input,
            }),
        onSuccess: setResult,
        onError: error => toast.error("Run failed", errorMessage(error)),
    });

    const draft = useMemo(
        () =>
            config
                ? {
                      instructions: config.instructions,
                      selectors: config.selectors,
                      maxTokens: config.maxTokens,
                  }
                : null,
        [config]);

    return (
        <>
            <PageHeader
                title="Playground"
                description="Try a model with one of your contexts. Responses are simulated: no provider is called."
                status={<SampleDataBadge label="Simulated responses" />}
            />
            <div className="grid gap-4 lg:grid-cols-2">
                <ContentPanel className="space-y-3">
                    <h2 className="font-semibold">Request</h2>
                    <div className="space-y-3 text-sm">
                        <div className="space-y-1">
                            <span className="font-medium">Model</span>
                            <Select
                                value={modelKey}
                                placeholder="Choose a model"
                                onValueChange={setModelKey}
                                options={models.map(m => ({
                                    value: `${m.provider}/${m.model}`,
                                    label: `${m.displayName} (${m.provider})`,
                                }))}
                            />
                            {model ? (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    <Badge variant="secondary">
                                        {model.tier}
                                    </Badge>
                                    {model.capabilities.map(c => (
                                        <Badge key={c} variant="outline">
                                            {c}
                                        </Badge>
                                    ))}
                                    <span className="text-xs text-muted-foreground">
                                        {formatTokens(model.contextWindow)}{" "}
                                        context window
                                    </span>
                                </div>
                            ) : null}
                            {provider &&
                            provider.credential.status !== "Configured" ? (
                                <p className="text-xs text-warning">
                                    {provider.name} has no saved key. A real run
                                    would use the platform key when available.
                                </p>
                            ) : null}
                        </div>
                        <div className="space-y-1">
                            <span className="font-medium">Context</span>
                            <Select
                                value={contextId}
                                onValueChange={setContextId}
                                options={[
                                    { value: NO_CONTEXT, label: "No context" },
                                    ...configurations.map(c => ({
                                        value: c.id,
                                        label: c.name,
                                    })),
                                ]}
                            />
                        </div>
                        <label className="block space-y-1">
                            <span className="font-medium">
                                System instructions
                            </span>
                            <Textarea
                                rows={3}
                                value={system}
                                onChange={event =>
                                    setSystem(event.target.value)
                                }
                                placeholder="Optional, added after the context instructions"
                            />
                        </label>
                        <label className="block space-y-1">
                            <span className="font-medium">Message</span>
                            <Textarea
                                rows={5}
                                value={input}
                                onChange={event => setInput(event.target.value)}
                                onKeyDown={event => {
                                    if (
                                        (event.ctrlKey || event.metaKey) &&
                                        event.key === "Enter"
                                    )
                                        run.mutate();
                                }}
                            />
                        </label>
                        <Button
                            onClick={() => run.mutate()}
                            disabled={!model || !input.trim() || run.isPending}
                        >
                            <Play className="size-4" />
                            {run.isPending ? "Running..." : "Run (Ctrl+Enter)"}
                        </Button>
                    </div>
                </ContentPanel>

                <div className="space-y-4">
                    <ContentPanel className="space-y-3">
                        <h2 className="font-semibold">Response</h2>
                        {result ? (
                            <div className="space-y-3 text-sm">
                                <pre className="whitespace-pre-wrap rounded-md bg-muted p-3 text-xs">
                                    {result.text}
                                </pre>
                                <dl className="grid grid-cols-2 gap-y-1 text-xs sm:grid-cols-4">
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Input
                                        </dt>
                                        <dd>
                                            {formatTokens(result.inputTokens)}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Output
                                        </dt>
                                        <dd>
                                            {formatTokens(result.outputTokens)}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Context
                                        </dt>
                                        <dd>
                                            {formatTokens(result.contextTokens)}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted-foreground">
                                            Est. cost
                                        </dt>
                                        <dd>
                                            {formatMoney(result.estimatedCost)}
                                        </dd>
                                    </div>
                                </dl>
                                <p className="text-xs text-muted-foreground">
                                    Simulated in {result.latencyMs} ms. Numbers
                                    are placeholders.
                                </p>
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Run a request to see the simulated response.
                            </p>
                        )}
                    </ContentPanel>
                    <ContentPanel className="space-y-3">
                        <h2 className="font-semibold">Context preview</h2>
                        {draft ? (
                            <ComposedPreview input={draft} />
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Choose a context to see what the model would
                                receive.
                            </p>
                        )}
                    </ContentPanel>
                </div>
            </div>
        </>
    );
}
