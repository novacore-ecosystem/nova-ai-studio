"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";

import { useModelsQuery, useProvidersQuery } from "@/features/ai-configuration";
import { useConfigurationsQuery } from "@/features/contexts/api/contexts.queries";
import type { PlaygroundResult } from "@/services/ai/ai.types";
import { getServices } from "@/services/registry";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function usePlaygroundPage() {
  const t = useT();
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

  useEffect(() => {
    if (!modelKey && models[0])
      setModelKey(`${models[0].provider}/${models[0].model}`);
  }, [models, modelKey]);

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
    onError: error =>
      toast.error(t("playground.runFailed"), errorMessage(error)),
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
    [config],
  );

  return {
    models,
    configurations,
    modelKey,
    setModelKey,
    contextId,
    setContextId,
    system,
    setSystem,
    input,
    setInput,
    result,
    model,
    provider,
    run,
    draft,
  };
}

export const NO_CONTEXT = "__none";
