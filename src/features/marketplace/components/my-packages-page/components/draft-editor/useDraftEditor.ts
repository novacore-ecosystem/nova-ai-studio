"use client";

import { useEffect, useMemo, useState } from "react";

import { useAllFilesQuery } from "@/features/knowledge/api/knowledge.queries";
import {
  usePackageCategoriesQuery,
  usePublishMutation,
  useSaveDraftMutation,
} from "@/features/marketplace/api/marketplace.queries";
import type { PackageDraft } from "@/services/ai/ai.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useT } from "@/shared/i18n";
import { useToast } from "@/shared/toast";

const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

const EMPTY: never[] = [];

export function useDraftEditor(
  draft: PackageDraft | "new" | null,
  onClose: () => void) {
  const t = useT();
  const toast = useToast();
  const files = useAllFilesQuery().data ?? EMPTY;
  const categories = usePackageCategoriesQuery().data ?? EMPTY;
  const save = useSaveDraftMutation();
  const publish = usePublishMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [instructions, setInstructions] = useState("");
  const [fileIds, setFileIds] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [version, setVersion] = useState("1.0.0");
  const [notes, setNotes] = useState("");
  const [step, setStep] = useState<"edit" | "publish">("edit");

  const existing = draft && draft !== "new" ? draft : null;

  useEffect(
    () => {
      if (!draft) return;

      setStep("edit");
      setFilter("");
      setNotes("");
      setName(existing?.name ?? "");
      setDescription(existing?.description ?? "");
      setCategory(existing?.category ?? categories[0]?.key ?? "");
      setTags(existing?.tags ?? []);
      setInstructions(existing?.instructions ?? "");
      setFileIds(existing?.fileIds ?? []);
      setVersion(existing?.lastVersion ? bump(existing.lastVersion) : "1.0.0");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [draft]);

  const chosen = useMemo(
    () => files.filter(f => fileIds.includes(f.id)),
    [files, fileIds]);
  const visible = files.filter(
    f => !filter || f.name.toLowerCase().includes(filter.toLowerCase()),
  );
  const totalBytes = chosen.reduce((sum, f) => sum + f.sizeBytes, 0);
  const approxTokens = Math.ceil(totalBytes / 4);

  const toggle = (id: string) =>
    setFileIds(list =>
      list.includes(id) ? list.filter(x => x !== id) : [...list, id],
    );

  const persist = async () =>
    save.mutateAsync({
      id: existing?.id ?? null,
      name: name.trim(),
      description,
      category,
      tags,
      fileIds,
      instructions,
    });

  const saveDraft = async () => {
    try {
      await persist();
      toast.success(t("market.draftSaved"));
      onClose();
    } catch (error) {
      toast.error(t("market.draftSaveFailed"), errorMessage(error));
    }
  };

  const publishNow = async () => {
    try {
      const saved = await persist();
      await publish.mutateAsync({ draftId: saved.id, version, notes });
      toast.success(`Published v${version}`, t("market.frozen"));
      onClose();
    } catch (error) {
      toast.error(t("market.publishFailed"), errorMessage(error));
    }
  };

  const versionInvalid = !VERSION_PATTERN.test(version);
  const busy = save.isPending || publish.isPending;

  return {
    existing,
    categories,
    visible,
    totalBytes,
    approxTokens,
    busy,
    versionInvalid,
    step,
    setStep,
    name,
    setName,
    description,
    setDescription,
    category,
    setCategory,
    tags,
    setTags,
    instructions,
    setInstructions,
    fileIds,
    filter,
    setFilter,
    version,
    setVersion,
    notes,
    setNotes,
    toggle,
    saveDraft,
    publishNow,
  };
}

function bump(version: string): string {
  const parts = version.split(".").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return version;

  return `${parts[0]}.${(parts[1] ?? 0) + 1}.0`;
}
