"use client";

import { useEffect, useRef, useState } from "react";

import { useUploadMutation } from "@/features/knowledge/api/knowledge.queries";
import { errorMessage } from "@/shared/lib/error-message";

import type { UploadDialogProps } from "./UploadDialog";

export function useUploadDialog({
  open,
  defaultFolderId,
  initialFiles,
}: UploadDialogProps) {
  const upload = useUploadMutation();
  const input = useRef<HTMLInputElement>(null);
  const [folderId, setFolderId] = useState<string | null>(defaultFolderId);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [running, setRunning] = useState(false);

  const patch = (id: number, change: Partial<QueueItem>) =>
    setQueue(list => list.map(i => (i.id === id ? { ...i, ...change } : i)));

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

  return {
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
  };
}

type ItemStatus = "queued" | "uploading" | "done" | "failed";

interface QueueItem {
  id: number;
  file: File;
  status: ItemStatus;
  percent: number;
  error: string;
}

const TEXT_EXTENSIONS = /\.(md|txt|json|csv|yaml|yml|xml|html)$/i;

let counter = 0;

async function readText(file: File): Promise<string | null> {
  const isText =
    file.type.startsWith("text/") || TEXT_EXTENSIONS.test(file.name);
  if (!isText || file.size > 1_000_000) return null;

  return file.text();
}
