"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Button,
    Checkbox,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Input,
    Select,
    Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useAllFilesQuery } from "@/features/knowledge/api/knowledge.queries";
import {
    usePackageCategoriesQuery,
    usePublishMutation,
    useSaveDraftMutation,
} from "@/features/marketplace/api/marketplace.queries";
import type { PackageDraft } from "@/services/ai/ai.types";
import { errorMessage } from "@/shared/lib/error-message";
import { formatBytes, formatTokens } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";
import { TagInput } from "@/shared/ui";

interface DraftEditorProps {
    /** `null` closes, `"new"` starts an empty draft */
    draft: PackageDraft | "new" | null;
    onClose: () => void;
}

const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

export function DraftEditor({ draft, onClose }: DraftEditorProps) {
    const toast = useToast();
    const files = useAllFilesQuery().data ?? [];
    const categories = usePackageCategoriesQuery().data ?? [];
    const save = useSaveDraftMutation();
    const publish = usePublishMutation();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [tags, setTags] = useState<string[]>([]);
    const [instructions, setInstructions] = useState("");
    const [fileIds, setFileIds] = useState<string[]>([]);
    const [filter, setFilter] = useState("");
    const [version, setVersion] = useState("1.0.0");
    const [notes, setNotes] = useState("");
    const [step, setStep] = useState<"edit" | "publish">("edit");

    const existing = draft && draft !== "new" ? draft : null;

    useEffect(
        () => {
            if (!draft) return;
            setStep("edit");
            setFilter("");
            setNotes("");
            setName(existing?.name ?? "");
            setDescription(existing?.description ?? "");
            setCategory(existing?.category ?? categories[0]?.key ?? "");
            setTags(existing?.tags ?? []);
            setInstructions(existing?.instructions ?? "");
            setFileIds(existing?.fileIds ?? []);
            setVersion(
                existing?.lastVersion ? bump(existing.lastVersion) : "1.0.0",
            );
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [draft],
    );

    const chosen = useMemo(
        () => files.filter(f => fileIds.includes(f.id)),
        [files, fileIds],
    );
    const visible = files.filter(
        f => !filter || f.name.toLowerCase().includes(filter.toLowerCase()),
    );
    const totalBytes = chosen.reduce((sum, f) => sum + f.sizeBytes, 0);
    const approxTokens = Math.ceil(totalBytes / 4);

    const toggle = (id: string) =>
        setFileIds(list =>
            list.includes(id) ? list.filter(x => x !== id) : [...list, id],
        );

    const persist = async () =>
        save.mutateAsync({
            id: existing?.id ?? null,
            name: name.trim(),
            description,
            category,
            tags,
            fileIds,
            instructions,
        });

    const saveDraft = async () => {
        try {
            await persist();
            toast.success("Draft saved");
            onClose();
        } catch (error) {
            toast.error("Could not save the draft", errorMessage(error));
        }
    };

    const publishNow = async () => {
        try {
            const saved = await persist();
            await publish.mutateAsync({ draftId: saved.id, version, notes });
            toast.success(`Published v${version}`, "The snapshot is frozen");
            onClose();
        } catch (error) {
            toast.error("Could not publish", errorMessage(error));
        }
    };

    const versionInvalid = !VERSION_PATTERN.test(version);
    const busy = save.isPending || publish.isPending;

    return (
        <Dialog
            open={!!draft}
            onOpenChange={open => !open && !busy && onClose()}
        >
            <DialogContent className="max-w-2xl">
                {step === "edit" ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>
                                {existing ? "Edit draft" : "New package draft"}
                            </DialogTitle>
                            <DialogDescription>
                                Choose files and describe the package. Nothing
                                is shared until you publish.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid max-h-[60vh] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                            <label className="space-y-1 text-sm">
                                <span className="font-medium">Name</span>
                                <Input
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                />
                            </label>
                            <div className="space-y-1 text-sm">
                                <span className="font-medium">Category</span>
                                <Select
                                    value={category}
                                    onValueChange={setCategory}
                                    options={categories.map(c => ({
                                        value: c.key,
                                        label: c.name,
                                    }))}
                                />
                            </div>
                            <label className="space-y-1 text-sm sm:col-span-2">
                                <span className="font-medium">Description</span>
                                <Textarea
                                    rows={2}
                                    value={description}
                                    onChange={e =>
                                        setDescription(e.target.value)
                                    }
                                />
                            </label>
                            <div className="space-y-1 text-sm sm:col-span-2">
                                <span className="font-medium">Tags</span>
                                <TagInput value={tags} onChange={setTags} />
                            </div>
                            <label className="space-y-1 text-sm sm:col-span-2">
                                <span className="font-medium">
                                    Instructions
                                </span>
                                <Textarea
                                    rows={3}
                                    value={instructions}
                                    onChange={e =>
                                        setInstructions(e.target.value)
                                    }
                                />
                            </label>
                            <div className="space-y-1 text-sm sm:col-span-2">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium">
                                        Files ({fileIds.length})
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {formatBytes(totalBytes)}, about{" "}
                                        {formatTokens(approxTokens)} tokens
                                    </span>
                                </div>
                                <Input
                                    placeholder="Filter files"
                                    value={filter}
                                    onChange={e => setFilter(e.target.value)}
                                />
                                <ul className="max-h-40 space-y-0.5 overflow-y-auto rounded-md border border-border p-1">
                                    {visible.map(file => (
                                        <li key={file.id}>
                                            <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-accent/40">
                                                <Checkbox
                                                    checked={fileIds.includes(
                                                        file.id,
                                                    )}
                                                    onCheckedChange={() =>
                                                        toggle(file.id)
                                                    }
                                                />
                                                <span className="min-w-0 flex-1 truncate">
                                                    {file.name}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatBytes(
                                                        file.sizeBytes,
                                                    )}
                                                </span>
                                            </label>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button
                                variant="outline"
                                onClick={saveDraft}
                                disabled={!name.trim() || busy}
                            >
                                Save draft
                            </Button>
                            <Button
                                onClick={() => setStep("publish")}
                                disabled={
                                    !name.trim() ||
                                    !description.trim() ||
                                    fileIds.length === 0
                                }
                            >
                                Publish...
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle>Publish {name}</DialogTitle>
                            <DialogDescription>
                                Publishing freezes a snapshot of{" "}
                                {fileIds.length} files. Later edits to the files
                                do not change this version.
                            </DialogDescription>
                        </DialogHeader>
                        <label className="space-y-1 text-sm">
                            <span className="font-medium">Version</span>
                            <Input
                                className="w-40"
                                value={version}
                                onChange={e => setVersion(e.target.value)}
                            />
                            {versionInvalid ? (
                                <span className="block text-xs text-destructive">
                                    Use a version like 1.0.0
                                </span>
                            ) : null}
                        </label>
                        <label className="space-y-1 text-sm">
                            <span className="font-medium">Release notes</span>
                            <Textarea
                                rows={3}
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                            />
                        </label>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setStep("edit")}
                                disabled={busy}
                            >
                                Back
                            </Button>
                            <Button
                                onClick={publishNow}
                                disabled={versionInvalid || busy}
                            >
                                {busy ? "Publishing..." : `Publish v${version}`}
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}

function bump(version: string): string {
    const parts = version.split(".").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return version;
    return `${parts[0]}.${(parts[1] ?? 0) + 1}.0`;
}
