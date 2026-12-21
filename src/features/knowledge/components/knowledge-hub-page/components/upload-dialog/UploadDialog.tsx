"use client";

import { CheckCircle2, RotateCw, UploadCloud, XCircle } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  FolderPicker,
  folderPathLabel,
} from "@/features/knowledge/shared/components/folder-picker";
import type { FolderNode } from "@/services/storage/storage.types";
import { useT } from "@/shared/i18n";
import { formatBytes } from "@/shared/lib/format";
import { useUploadDialog } from "./useUploadDialog";

export interface UploadDialogProps {
  open: boolean;
  folders: FolderNode[];
  defaultFolderId: string | null;
  initialFiles: File[];
  onClose: () => void;
}

export function UploadDialog(props: UploadDialogProps) {
  const t = useT();
  const { open, folders, onClose } = props;
  const {
    input,
    folderId,
    setFolderId,
    queue,
    dragging,
    setDragging,
    running,
    addFiles,
    send,
    start,
    pending,
    allDone,
  } = useUploadDialog(props);

  return (
    <Dialog open={open} onOpenChange={value => !value && !running && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("knowledge.dialogs.uploadTitle")}</DialogTitle>
          <DialogDescription>
            {t("knowledge.dialogs.uploadingTo", {
              path: folderPathLabel(folders, folderId, t),
            })}
          </DialogDescription>
        </DialogHeader>

        <div
          onDragOver={event => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={event => {
            event.preventDefault();
            setDragging(false);
            addFiles([...event.dataTransfer.files]);
          }}
          className={`flex flex-col items-center gap-2 rounded-lg border-2 border-dashed p-6 text-center text-sm ${
            dragging ? "border-primary bg-primary/10" : "border-border"
          }`}
        >
          <UploadCloud className="size-7 text-muted-foreground" />
          <p>{t("knowledge.dialogs.dropHere")}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => input.current?.click()}
          >
            {t("knowledge.dialogs.chooseFiles")}
          </Button>
          <input
            ref={input}
            type="file"
            multiple
            hidden
            onChange={event => {
              addFiles([...(event.target.files ?? [])]);
              event.target.value = "";
            }}
          />
          <p className="text-xs text-muted-foreground">
            {t("knowledge.dialogs.demoRules")}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="max-h-44 overflow-y-auto rounded-md border border-border p-1">
            <FolderPicker
              folders={folders}
              value={folderId}
              onChange={setFolderId}
            />
          </div>
          <ul className="max-h-44 space-y-1 overflow-y-auto text-sm">
            {queue.length === 0 ? (
              <li className="p-2 text-muted-foreground">
                {t("knowledge.dialogs.noFilesYet")}
              </li>
            ) : null}
            {queue.map(item => (
              <li key={item.id} className="rounded-md border border-border p-2">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate">
                    {item.file.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatBytes(item.file.size)}
                  </span>
                  {item.status === "done" ? (
                    <CheckCircle2 className="size-4 text-success" />
                  ) : null}
                  {item.status === "failed" ? (
                    <button
                      type="button"
                      aria-label={t("knowledge.dialogs.retry", {
                        name: item.file.name,
                      })}
                      onClick={() => send(item)}
                      disabled={running}
                    >
                      <RotateCw className="size-4" />
                    </button>
                  ) : null}
                </div>
                {item.status === "uploading" ? (
                  <div className="mt-1 h-1.5 overflow-hidden rounded bg-muted">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{
                        width: `${item.percent}%`,
                      }}
                    />
                  </div>
                ) : null}
                {item.status === "failed" ? (
                  <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                    <XCircle className="size-3.5" />
                    {item.error}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={running}>
            {allDone
              ? t("knowledge.dialogs.close")
              : t("knowledge.dialogs.cancel")}
          </Button>
          <Button onClick={start} disabled={running || pending.length === 0}>
            {running
              ? t("knowledge.dialogs.uploading")
              : `${t("knowledge.dialogs.upload")} ${pending.length || ""}`.trim()}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
