"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useDeleteMutation } from "@/features/knowledge/api/knowledge.queries";
import {
  entryKey,
  splitKeys,
  type Entry,
} from "@/features/knowledge/knowledge.types";
import type { ResourceUsage } from "@/services/storage/storage.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useT } from "@/shared/i18n";
import { useToast } from "@/shared/toast";

interface DeleteDialogProps {
  entries: Entry[] | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteDialog({
  entries,
  onClose,
  onDeleted,
}: DeleteDialogProps) {
  const t = useT();
  const toast = useToast();
  const remove = useDeleteMutation();
  const [blocked, setBlocked] = useState<ResourceUsage[]>([]);

  useEffect(
    () => {
      setBlocked([]);
      remove.reset();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entries]);

  const itemsLabel = (count: number) =>
    count === 1
      ? t("knowledge.dialogs.itemOne")
      : t("knowledge.dialogs.itemMany", { count });

  const run = async (force: boolean) => {
    if (!entries) return;

    const items = splitKeys(entries.map(entryKey));
    try {
      const report = await remove.mutateAsync({ ...items, force });
      if (
        report.blocked.length &&
        !report.deletedFiles &&
        !report.deletedFolders
      ) {
        setBlocked(report.blocked);
        return;
      }
      toast.success(
        t(
          "knowledge.dialogs.deleted",
          {
            items: itemsLabel(report.deletedFiles + report.deletedFolders),
          }),
      );
      onDeleted();
      onClose();
    } catch (error) {
      toast.error(t("knowledge.dialogs.deleteFailed"), errorMessage(error));
    }
  };

  const names =
    entries
      ?.slice(0, 4)
      .map(e => e.name)
      .join(", ") ?? "";
  const extra = (entries?.length ?? 0) - 4;
  const configurations = [
    ...new Map(
      blocked.flatMap(b => b.configurations).map(c => [c.id, c.name]),
    ).values(),
  ];
  const packages = [
    ...new Map(
      blocked.flatMap(b => b.packages).map(p => [p.id, p.name]),
    ).values(),
  ];

  return (
    <Dialog open={!!entries} onOpenChange={open => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t(
"knowledge.dialogs.deleteTitle",
{
              items: entries ? itemsLabel(entries.length) : "",
            })}
          </DialogTitle>
          <DialogDescription>
            {t(
"knowledge.dialogs.deleteDescription",
{
              names,
              more:
                extra > 0
                  ? t("knowledge.dialogs.andMore", { count: extra })
                  : "",
            })}
          </DialogDescription>
        </DialogHeader>
        {blocked.length ? (
          <div className="space-y-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">
            <p className="flex items-center gap-2 font-medium">
              <AlertTriangle className="size-4 text-warning" />
              {t("knowledge.dialogs.inUse")}
            </p>
            {configurations.length ? (
              <p>
                {t("knowledge.dialogs.usedContexts")}
                <b>{configurations.join(", ")}</b>
              </p>
            ) : null}
            {packages.length ? (
              <p>
                {t("knowledge.dialogs.usedPackages")}
                <b>{packages.join(", ")}</b>
                {t("knowledge.dialogs.packagesNote")}
              </p>
            ) : null}
            <p className="text-muted-foreground">
              {t("knowledge.dialogs.deleteAnyNote")}
            </p>
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("knowledge.dialogs.cancel")}
          </Button>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => run(blocked.length > 0)}
          >
            {blocked.length
              ? t("knowledge.dialogs.deleteAnyway")
              : t("common.delete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
