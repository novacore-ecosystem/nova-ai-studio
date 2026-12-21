"use client";

import { useEffect, useMemo, useState } from "react";

import {
  useArchiveConfigurationMutation,
  useDuplicateConfigurationMutation,
  useUpdateConfigurationMutation,
} from "@/features/contexts/api/contexts.queries";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

import type { ContextEditorProps } from "./ContextEditor";

export function useContextEditor({
  configuration,
  canManage,
}: ContextEditorProps) {
  const t = useT();
  const toast = useToast();
  const update = useUpdateConfigurationMutation();
  const archive = useArchiveConfigurationMutation();
  const duplicate = useDuplicateConfigurationMutation();
  const readOnly = !canManage || configuration.archived;

  const [description, setDescription] = useState(configuration.description);
  const [instructions, setInstructions] = useState(configuration.instructions);
  const [selectors, setSelectors] = useState(configuration.selectors);
  const [budget, setBudget] = useState(
    configuration.maxTokens ? String(configuration.maxTokens) : "",
  );

  // Draft restarts whenever another context or a newer saved version is shown
  useEffect(() => {
    setDescription(configuration.description);
    setInstructions(configuration.instructions);
    setSelectors(configuration.selectors);
    setBudget(configuration.maxTokens ? String(configuration.maxTokens) : "");
  }, [configuration]);

  const maxTokens = budget.trim() ? Number(budget) : null;
  const budgetInvalid =
    maxTokens !== null && (!Number.isInteger(maxTokens) || maxTokens < 100);

  const dirty = useMemo(
    () =>
      description !== configuration.description ||
      instructions !== configuration.instructions ||
      maxTokens !== configuration.maxTokens ||
      JSON.stringify(selectors) !== JSON.stringify(configuration.selectors),
    [description, instructions, maxTokens, selectors, configuration],
  );

  const draft = useMemo(
    () => ({
      instructions,
      selectors,
      maxTokens: budgetInvalid ? null : maxTokens,
    }),
    [instructions, selectors, maxTokens, budgetInvalid],
  );

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (error) {
      toast.error(t("contexts.error"), errorMessage(error));
    }
  };

  const save = () =>
    run(
      () =>
        update.mutateAsync({
          id: configuration.id,
          request: {
            name: configuration.name,
            description,
            instructions,
            selectors,
            maxTokens: draft.maxTokens,
          },
        }),
      t("contexts.savedVersion"),
    );

  return {
    toast,
    update,
    archive,
    duplicate,
    readOnly,
    description,
    setDescription,
    instructions,
    setInstructions,
    selectors,
    setSelectors,
    budget,
    setBudget,
    budgetInvalid,
    dirty,
    draft,
    run,
    save,
  };
}
