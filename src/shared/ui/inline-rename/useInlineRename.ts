"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { useT } from "@/shared/i18n";

interface UseInlineRenameOptions {
  value: string;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  onCommit: (name: string) => Promise<unknown>;
  validate?: (name: string) => string | null;
}

export function useInlineRename({
  value,
  editing,
  onEditingChange,
  onCommit,
  validate,
}: UseInlineRenameOptions) {
  const t = useT();
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editing) return;

    setDraft(value);
    setError(null);
    const handle = requestAnimationFrame(() => {
      inputRef.current?.focus();
      const dot = value.lastIndexOf(".");
      inputRef.current?.setSelectionRange(0, dot > 0 ? dot : value.length);
    });
    return () => cancelAnimationFrame(handle);
  }, [editing, value]);

  const commit = async () => {
    if (saving) return;

    const next = draft.trim();
    if (next === value) {
      onEditingChange(false);
      return;
    }

    const problem = !next ? t("common.nameEmpty") : (validate?.(next) ?? null);
    if (problem) {
      setError(problem);
      return;
    }

    setSaving(true);
    try {
      await onCommit(next);
      onEditingChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("common.renameFailed"));
    } finally {
      setSaving(false);
    }
  };

  const onDraftChange = (next: string) => {
    setDraft(next);
    setError(null);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Enter") void commit();
    if (e.key === "Escape") onEditingChange(false);
  };

  const onBlur = () => {
    if (!saving && !error) void commit();
  };

  return {
    inputRef,
    label: t("common.name"),
    draft,
    error,
    saving,
    onDraftChange,
    onKeyDown,
    onBlur,
  };
}
