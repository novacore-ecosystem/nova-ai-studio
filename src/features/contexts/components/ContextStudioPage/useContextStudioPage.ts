"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  useConfigurationsQuery,
  useCreateConfigurationMutation,
  useRenameConfigurationMutation,
} from "@/features/contexts/api/contexts.queries";
import { Permissions } from "@/shared/authorization/permissions";
import { useCan } from "@/shared/auth";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function useContextStudioPage() {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const toast = useToast();
  const canManage = useCan()(Permissions.Context.Manage);
  const query = useConfigurationsQuery();
  const create = useCreateConfigurationMutation();
  const rename = useRenameConfigurationMutation();
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const configurations = query.data ?? [];
  const selectedId = params.get("id");
  const selected =
    configurations.find(c => c.id === selectedId) ??
    (selectedId ? null : (configurations.find(c => !c.archived) ?? null));

  const select = (id: string | null) =>
    router.replace(id ? `${pathname}?id=${id}` : pathname);

  const createNew = async () => {
    try {
      const created = await create.mutateAsync({
        name: t("contexts.newContext"),
        description: "",
        instructions: "",
        selectors: [],
        maxTokens: null,
      });
      select(created.id);
      setRenamingId(created.id);
    } catch (error) {
      toast.error(t("contexts.createFailed"), errorMessage(error));
    }
  };

  useEffect(
    () => {
      if (params.get("new") !== "1" || !canManage) return;
      router.replace(pathname);
      void createNew();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params, canManage],
  );

  const visible = configurations.filter(c => showArchived || !c.archived);

  return {
    canManage,
    query,
    create,
    rename,
    renamingId,
    setRenamingId,
    showArchived,
    setShowArchived,
    selected,
    select,
    createNew,
    visible,
  };
}
