"use client";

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
} from "@novacore-ecosystem/frontend-next-shadcn";

import type { ResourceFile } from "@/services/storage/storage.types";
import { EditorSurface } from "@/features/knowledge/components/EditorDrawer/EditorSurface";
import { useT } from "@/shared/i18n";
import { useEditorDrawer } from "./useEditorDrawer";

export interface EditorDrawerProps {
  file: ResourceFile | null;
  onClose: () => void;
}

export function EditorDrawer(props: EditorDrawerProps) {
  const t = useT();
  const { file, onClose } = props;
  const {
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
  } = useEditorDrawer(props);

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
              <EditorSurface
                name={file?.name ?? ""}
                value={text}
                onChange={setText}
                onSave={() => void submit()}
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
