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
                note: note.trim() || "Edited in Knowledge Hub",
            });
            toast.success(
                `Saved ${file.name}`,
                `Version ${saved.currentVersion}`);
            setNote("");
        } catch (error) {
            toast.error("Could not save", errorMessage(error));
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
                                    Unsaved changes
                                </span>
                            ) : null}
                        </SheetTitle>
                        <SheetDescription>
                            Saving creates version{" "}
                            {(file?.currentVersion ?? 0) + 1}
                        </SheetDescription>
                    </SheetHeader>
                    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
                        {content.isLoading ? (
                            <Skeleton className="h-full w-full" />
                        ) : (
                            <Textarea
                                aria-label="File content"
                                value={text}
                                spellCheck={false}
                                onChange={event => setText(event.target.value)}
                                onKeyDown={event => {
                                    if (
                                        (event.ctrlKey || event.metaKey) &&
                                        event.key === "s"
                                    ) {
                                        event.preventDefault();
                                        void submit();
                                    }
                                }}
                                className="min-h-0 flex-1 resize-none font-mono text-sm"
                            />
                        )}
                        {hint ? (
                            <p className="text-xs text-warning">{hint}</p>
                        ) : null}
                        <div className="flex gap-2">
                            <Input
                                placeholder="Version note (optional)"
                                value={note}
                                onChange={event => setNote(event.target.value)}
                            />
                            <Button
                                onClick={submit}
                                disabled={!dirty || save.isPending}
                            >
                                {save.isPending ? "Saving..." : "Save"}
                            </Button>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
            <Dialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Discard changes?</DialogTitle>
                        <DialogDescription>
                            Your edits to {file?.name} have not been saved.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setConfirmDiscard(false)}
                        >
                            Keep editing
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                setConfirmDiscard(false);
                                setText(original);
                                onClose();
                            }}
                        >
                            Discard
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
