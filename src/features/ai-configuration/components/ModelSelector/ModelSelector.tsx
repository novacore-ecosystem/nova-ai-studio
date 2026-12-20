"use client";

import { FormField, Select } from "@novacore-ecosystem/frontend-next-shadcn";

import { TIERS } from "@/features/ai-configuration/ai-labels";
import type {
  CredentialSource,
  ModelDefinition,
  ModelSelection,
  ModelTier,
  ProviderInfo,
} from "@/services/ai/ai.types";
import { useT } from "@/shared/i18n";

const NONE = "__none";

interface ModelSelectorProps {
  value: ModelSelection;
  onChange: (value: ModelSelection) => void;
  providers: ProviderInfo[];
  models: ModelDefinition[];
  disabled?: boolean;
  idPrefix: string;
}

/** Credential source, provider, model and tier of one selection */
export function ModelSelector({
  value,
  onChange,
  providers,
  models,
  disabled,
  idPrefix,
}: ModelSelectorProps) {
  const t = useT();
  const providerModels = models.filter(m => m.provider === value.provider);

  const setSource = (source: string) =>
    onChange({ ...value, credentialSource: source as CredentialSource });
  const setProvider = (provider: string) =>
    onChange({
      ...value,
      provider: provider === NONE ? null : provider,
      model: null,
    });
  const setModel = (model: string) => {
    const found = providerModels.find(m => m.model === model);
    onChange({
      ...value,
      model: model === NONE ? null : model,
      tier: found?.tier ?? value.tier,
    });
  };
  const setTier = (tier: string) =>
    onChange({
      ...value,
      tier: tier === NONE ? null : (tier as ModelTier),
    });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField
        label={t("aicfg.credentialSource")}
        htmlFor={`${idPrefix}-source`}
      >
        <Select
          id={`${idPrefix}-source`}
          disabled={disabled}
          value={value.credentialSource}
          onValueChange={setSource}
          options={[
            {
              value: "Platform",
              label: t("aicfg.platformKey"),
            },
            { value: "Tenant", label: t("aicfg.ownKey") },
          ]}
        />
      </FormField>
      <FormField label={t("aicfg.provider")} htmlFor={`${idPrefix}-provider`}>
        <Select
          id={`${idPrefix}-provider`}
          disabled={disabled}
          value={value.provider ?? NONE}
          onValueChange={setProvider}
          options={[
            { value: NONE, label: t("aicfg.anyProvider") },
            ...providers.map(p => ({
              value: p.key,
              label: p.enabled
                ? p.name
                : t("aicfg.disabledSuffix", { name: p.name }),
            })),
          ]}
        />
      </FormField>
      <FormField label={t("aicfg.model")} htmlFor={`${idPrefix}-model`}>
        <Select
          id={`${idPrefix}-model`}
          disabled={disabled || !value.provider}
          value={value.model ?? NONE}
          onValueChange={setModel}
          options={[
            { value: NONE, label: t("aicfg.fromTier") },
            ...providerModels.map(m => ({
              value: m.model,
              label: m.enabled
                ? m.displayName
                : t("aicfg.disabledSuffix", { name: m.displayName }),
            })),
          ]}
        />
      </FormField>
      <FormField label={t("aicfg.tier")} htmlFor={`${idPrefix}-tier`}>
        <Select
          id={`${idPrefix}-tier`}
          disabled={disabled}
          value={value.tier ?? NONE}
          onValueChange={setTier}
          options={[
            { value: NONE, label: t("aicfg.followProfile") },
            ...TIERS.map(tier => ({
              value: tier,
              label: t(`aicfg.tier${tier}`),
            })),
          ]}
        />
      </FormField>
    </div>
  );
}
