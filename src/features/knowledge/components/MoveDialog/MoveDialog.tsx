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
} from "@novacore-ecosystem/frontend-next-shadcn";

import { FolderPicker } from "@/features/knowledge/components/FolderPicker";
import {
    entryKey,
    splitKeys,
    type Entry,
} from "@/features/knowledge/knowledge.types";
import type { FolderNode } from "@/services/storage/storage.types";
import { pluralize } from "@/shared/lib/format";

interface MoveDialogProps {
    entries: Entry[] | null;
    folders: FolderNode[];
    currentFolderId: string | null;
    onClose: () => void;
    onMove: (
        items: { fileIds: string[]; folderIds: string[] },
        target: string | null) => Promise<void>;
}

export function MoveDialog({
    entries,
    folders,
    currentFolderId,
    onClose,
    onMove,
}: MoveDialogProps) {
    const [target, setTarget] = useState<string | null>(currentFolderId);
    const [busy, setBusy] = useState(false);

    useEffect(
        () => {
            if (entries) setTarget(currentFolderId);
        },
        [entries, currentFolderId]);

    const items = entries ? splitKeys(entries.map(entryKey)) : null;
    const blocked =
        entries?.filter(e => e.type === "folder").map(e => e.id) ?? [];

    const submit = async () => {
        if (!items) return;
        setBusy(true);
        await onMove(items, target);
        setBusy(false);
        onClose();
    };

    return (
        <Dialog open={!!entries} onOpenChange={open => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Move to folder</DialogTitle>
                    <DialogDescription>
                        {entries
                            ? `Choose where ${pluralize(entries.length, "item")} should go`
                            : ""}
                    </DialogDescription>
                </DialogHeader>
                <div className="max-h-72 overflow-y-auto rounded-md border border-border p-1">
                    <FolderPicker
                        folders={folders}
                        value={target}
                        onChange={setTarget}
                        disabledIds={blocked}
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={submit} disabled={busy}>
                        {busy ? "Moving..." : "Move here"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
