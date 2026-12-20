"use client";

import { useMemo, useState } from "react";

import {
  useModelEnabledMutation,
  useModelsQuery,
  useProvidersQuery,
} from "@/features/ai-configuration/api/ai-configuration.queries";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";

export function useModelsPanel() {
  const canManage = useCan()(Permissions.Model.Manage);
  const models = useModelsQuery();
  const providers = useProvidersQuery();
  const toggle = useModelEnabledMutation();
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("all");

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (models.data ?? []).filter(
      m =>
        (provider === "all" || m.provider === provider) &&
        (!term ||
          m.displayName.toLowerCase().includes(term) ||
          m.model.toLowerCase().includes(term)),
    );
  }, [models.data, search, provider]);

  const providerName = (key: string) =>
    providers.data?.find(p => p.key === key)?.name ?? key;

  return {
    canManage,
    models,
    providers,
    toggle,
    search,
    setSearch,
    provider,
    setProvider,
    rows,
    providerName,
  };
}
