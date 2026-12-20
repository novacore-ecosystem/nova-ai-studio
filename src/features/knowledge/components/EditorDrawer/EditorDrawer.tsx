"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useContentQuery,
  useSaveContentMutation,
} from "@/features/knowledge/api/knowledge.queries";
import type { ResourceFile } from "@/services/storage/storage.types";
import { useT } from "@/shared/i18n";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

interface EditorDrawerProps {
  file: ResourceFile | null;
  onClose: () => void;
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

export function EditorDrawer({ file, onClose }: EditorDrawerProps) {
  const t = useT();
  const toast = useToast();
  const content = useContentQuery(file?.id ?? null);
  const save = useSaveContentMutation();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const original = content.data ?? "";
  const dirty = !!file && content.isSuccess && text !== original;

  useEffect(
    () => {
      if (content.isSuccess) setText(content.data);
      setNote("");
    },
    [content.isSuccess, content.data, file?.id]);

  useEffect(
    () => {
      if (!dirty) return;

      const guard = (event: BeforeUnloadEvent) => event.preventDefault();
      window.addEventListener("beforeunload", guard);
      return () => window.removeEventListener("beforeunload", guard);
    },
    [dirty]);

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

  return (
    <>
      <Sheet open={!!file} onOpenChange={open => !open && requestClose()}>
        <SheetContent size="wide">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              {file?.name}
              {dirty ? (
                <span className="text-xs font-normal text-warning">
                  {t("knowledge.dialogs.unsaved")}
                </span>
              ) : null}
            </SheetTitle>
            <SheetDescription>
              {t("knowledge.dialogs.savingCreates", {
                version: (file?.currentVersion ?? 0) + 1,
              })}
            </SheetDescription>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
            {content.isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <Textarea
                aria-label={t("knowledge.dialogs.fileContent")}
                value={text}
                spellCheck={false}
                onChange={event => setText(event.target.value)}
                onKeyDown={event => {
                  if ((event.ctrlKey || event.metaKey) && event.key === "s") {
                    event.preventDefault();
                    void submit();
                  }
                }}
                className="min-h-0 flex-1 resize-none font-mono text-sm"
              />
            )}
            {hint ? <p className="text-xs text-warning">{hint}</p> : null}
            <div className="flex gap-2">
              <Input
                placeholder={t("knowledge.dialogs.versionNote")}
                value={note}
                onChange={event => setNote(event.target.value)}
              />
              <Button onClick={submit} disabled={!dirty || save.isPending}>
                {save.isPending
                  ? t("knowledge.dialogs.saving")
                  : t("knowledge.dialogs.save")}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      <Dialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("knowledge.dialogs.discardTitle")}</DialogTitle>
            <DialogDescription>
              {t("knowledge.dialogs.discardDescription", {
                name: file?.name ?? "",
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDiscard(false)}>
              {t("knowledge.dialogs.keepEditing")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmDiscard(false);
                setText(original);
                onClose();
              }}
            >
              {t("knowledge.dialogs.discard")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
