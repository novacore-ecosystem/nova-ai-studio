"use client";

import { useEffect, useRef, useState } from "react";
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

import { useUploadMutation } from "@/features/knowledge/api/knowledge.queries";
import {
    FolderPicker,
    folderPathLabel,
} from "@/features/knowledge/components/FolderPicker";
import type { FolderNode } from "@/services/storage/storage.types";
import { errorMessage } from "@/shared/lib/error-message";
import { formatBytes } from "@/shared/lib/format";

type ItemStatus = "queued" | "uploading" | "done" | "failed";

interface QueueItem {
    id: number;
    file: File;
    status: ItemStatus;
    percent: number;
    error: string;
}

interface UploadDialogProps {
    open: boolean;
    folders: FolderNode[];
    defaultFolderId: string | null;
    initialFiles: File[];
    onClose: () => void;
}

const TEXT_EXTENSIONS = /\.(md|txt|json|csv|yaml|yml|xml|html)$/i;
let counter = 0;

async function readText(file: File): Promise<string | null> {
    const isText =
        file.type.startsWith("text/") || TEXT_EXTENSIONS.test(file.name);
    if (!isText || file.size > 1_000_000) return null;
    return file.text();
}

export function UploadDialog({
    open,
    folders,
    defaultFolderId,
    initialFiles,
    onClose,
}: UploadDialogProps) {
    const upload = useUploadMutation();
    const input = useRef<HTMLInputElement>(null);
    const [folderId, setFolderId] = useState<string | null>(defaultFolderId);
    const [queue, setQueue] = useState<QueueItem[]>([]);
    const [dragging, setDragging] = useState(false);
    const [running, setRunning] = useState(false);

    const patch = (id: number, change: Partial<QueueItem>) =>
        setQueue(list =>
            list.map(i => (i.id === id ? { ...i, ...change } : i)),
        );

    const addFiles = (files: File[]) => {
        setQueue(list => [
            ...list,
            ...files.map(file => ({
                id: ++counter,
                file,
                status: "queued" as const,
                percent: 0,
                error: "",
            })),
        ]);
    };

    useEffect(
        () => {
            if (!open) return;
            setFolderId(defaultFolderId);
            setQueue([]);
            if (initialFiles.length) addFiles(initialFiles);
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [open],
    );

    const send = async (item: QueueItem) => {
        patch(item.id, { status: "uploading", percent: 0, error: "" });
        try {
            await upload.mutateAsync({
                request: {
                    folderId,
                    name: item.file.name,
                    sizeBytes: item.file.size,
                    contentType: item.file.type || "application/octet-stream",
                    content: await readText(item.file),
                },
                onProgress: ({ percent }) => patch(item.id, { percent }),
            });
            patch(item.id, { status: "done", percent: 100 });
        } catch (error) {
            patch(item.id, { status: "failed", error: errorMessage(error) });
        }
    };

    const start = async () => {
        setRunning(true);
        for (const item of queue.filter(
            i => i.status === "queued" || i.status === "failed",
        ))
            await send(item);
        setRunning(false);
    };

    const pending = queue.filter(
        i => i.status === "queued" || i.status === "failed",
    );
    const allDone = queue.length > 0 && queue.every(i => i.status === "done");

    return (
        <Dialog
            open={open}
            onOpenChange={value => !value && !running && onClose()}
        >
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>Upload files</DialogTitle>
                    <DialogDescription>
                        Uploading to {folderPathLabel(folders, folderId)}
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
                        dragging
                            ? "border-primary bg-primary/10"
                            : "border-border"
                    }`}
                >
                    <UploadCloud className="size-7 text-muted-foreground" />
                    <p>Drop files here or</p>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => input.current?.click()}
                    >
                        Choose files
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
                        Demo rules: names containing &quot;fail&quot; are
                        rejected by the scan, &quot;flaky&quot; fails once,
                        files over 25 MB are too large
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
                                No files yet
                            </li>
                        ) : null}
                        {queue.map(item => (
                            <li
                                key={item.id}
                                className="rounded-md border border-border p-2"
                            >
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
                                            aria-label={`Retry ${item.file.name}`}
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
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={running}
                    >
                        {allDone ? "Close" : "Cancel"}
                    </Button>
                    <Button
                        onClick={start}
                        disabled={running || pending.length === 0}
                    >
                        {running
                            ? "Uploading..."
                            : `Upload ${pending.length || ""}`.trim()}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
