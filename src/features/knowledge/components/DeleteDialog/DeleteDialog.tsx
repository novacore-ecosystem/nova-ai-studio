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
import { pluralize } from "@/shared/lib/format";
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
    const toast = useToast();
    const remove = useDeleteMutation();
    const [blocked, setBlocked] = useState<ResourceUsage[]>([]);

    useEffect(
        () => {
            setBlocked([]);
            remove.reset();
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [entries],
    );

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
                `Deleted ${pluralize(report.deletedFiles + report.deletedFolders, "item")}`,
            );
            onDeleted();
            onClose();
        } catch (error) {
            toast.error("Could not delete", errorMessage(error));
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
                        Delete{" "}
                        {entries ? pluralize(entries.length, "item") : ""}?
                    </DialogTitle>
                    <DialogDescription>
                        {names}
                        {extra > 0 ? ` and ${extra} more` : ""}. Folders are
                        deleted with everything inside.
                    </DialogDescription>
                </DialogHeader>
                {blocked.length ? (
                    <div className="space-y-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">
                        <p className="flex items-center gap-2 font-medium">
                            <AlertTriangle className="size-4 text-warning" />
                            Still in use
                        </p>
                        {configurations.length ? (
                            <p>
                                Contexts: <b>{configurations.join(", ")}</b>
                            </p>
                        ) : null}
                        {packages.length ? (
                            <p>
                                Packages: <b>{packages.join(", ")}</b>{" "}
                                (published snapshots stay unchanged)
                            </p>
                        ) : null}
                        <p className="text-muted-foreground">
                            Deleting anyway removes the files from these
                            contexts.
                        </p>
                    </div>
                ) : null}
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        disabled={remove.isPending}
                        onClick={() => run(blocked.length > 0)}
                    >
                        {blocked.length ? "Delete anyway" : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
