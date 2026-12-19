"use client";

import { useMemo } from "react";
import { Folder, FolderOpen, Home } from "lucide-react";

import type { FolderNode } from "@/services/storage/storage.types";

interface FolderPickerProps {
    folders: FolderNode[];
    value: string | null;
    onChange: (folderId: string | null) => void;
    /** Folders that cannot be chosen, with their subtree */
    disabledIds?: string[];
}

interface Row {
    folder: FolderNode;
    depth: number;
    disabled: boolean;
}

function flatten(folders: FolderNode[], blocked: Set<string>): Row[] {
    const children = new Map<string | null, FolderNode[]>();
    for (const f of folders) {
        const list = children.get(f.parentId) ?? [];
        list.push(f);
        children.set(f.parentId, list);
    }
    const rows: Row[] = [];
    const walk = (
        parent: string | null,
        depth: number,
        disabled: boolean) => {
        const list = (children.get(parent) ?? []).sort((a, b) =>
            a.name.localeCompare(b.name),
        );
        for (const folder of list) {
            const off = disabled || blocked.has(folder.id);
            rows.push({ folder, depth, disabled: off });
            walk(folder.id, depth + 1, off);
        }
    };
    walk(null, 0, false);
    return rows;
}

/** Radio-style folder list with indentation; used to choose a destination */
export function FolderPicker({
    folders,
    value,
    onChange,
    disabledIds = [],
}: FolderPickerProps) {
    const rows = useMemo(
        () => flatten(folders, new Set(disabledIds)),
        [folders, disabledIds]);

    return (
        <div
            role="listbox"
            aria-label="Destination folder"
            className="max-h-64 overflow-y-auto rounded-md border border-border p-1"
        >
            <button
                type="button"
                role="option"
                aria-selected={value === null}
                onClick={() => onChange(null)}
                className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm ${value === null ? "bg-primary/10 font-medium" : "hover:bg-accent"}`}
            >
                <Home className="size-4 text-muted-foreground" /> Top level
            </button>
            {rows.map(({ folder, depth, disabled }) => {
                const selected = value === folder.id;
                const Icon = selected ? FolderOpen : Folder;
                return (
                    <button
                        key={folder.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        disabled={disabled}
                        onClick={() => onChange(folder.id)}
                        style={{ paddingLeft: 8 + (depth + 1) * 16 }}
                        className={`flex w-full items-center gap-2 rounded py-1.5 pr-2 text-left text-sm disabled:cursor-not-allowed disabled:opacity-40 ${selected ? "bg-primary/10 font-medium" : "hover:bg-accent"}`}
                    >
                        <Icon className="size-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{folder.name}</span>
                    </button>
                );
            })}
        </div>
    );
}

export function folderPathLabel(
    folders: FolderNode[],
    id: string | null): string {
    if (!id) return "Top level";
    return folders.find(f => f.id === id)?.path ?? "Unknown folder";
}
