"use client";

import { useEffect, useState } from "react";

import {
  useContentQuery,
  useSaveContentMutation,
} from "@/features/knowledge/api/knowledge.queries";
import { useT } from "@/shared/i18n";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

import type { EditorDrawerProps } from "./EditorDrawer";

export function useEditorDrawer({ file, onClose }: EditorDrawerProps) {
  const t = useT();
  const toast = useToast();
  const content = useContentQuery(file?.id ?? null);
  const save = useSaveContentMutation();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const original = content.data ?? "";
  const dirty = !!file && content.isSuccess && text !== original;

  useEffect(() => {
    if (content.isSuccess) setText(content.data);
    setNote("");
  }, [content.isSuccess, content.data, file?.id]);

  useEffect(() => {
    if (!dirty) return;

    const guard = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);

  const submit = async () => {
    if (!file || !dirty) return;

    try {
      const saved = await save.mutateAsync({
        id: file.id,
        content: text,
        note: note.trim() || t("knowledge.dialogs.editedNote"),
      });
      toast.success(
        t("knowledge.dialogs.saved", { name: file.name }),
        t("knowledge.dialogs.version", { version: saved.currentVersion }),
      );
      setNote("");
    } catch (error) {
      toast.error(t("knowledge.dialogs.saveFailed"), errorMessage(error));
    }
  };

  const requestClose = () => {
    if (dirty) setConfirmDiscard(true);
    else onClose();
  };

  const hint = file ? jsonHint(file.name, text) : null;

  return {
    content,
    save,
    text,
    setText,
    note,
    setNote,
    confirmDiscard,
    setConfirmDiscard,
    original,
    dirty,
    submit,
    requestClose,
    hint,
  };
}

function jsonHint(name: string, text: string): string | null {
  if (!name.toLowerCase().endsWith(".json")) return null;

  try {
    JSON.parse(text);
    return null;
  } catch (error) {
    return `Not valid JSON: ${(error as Error).message}`;
  }
}
