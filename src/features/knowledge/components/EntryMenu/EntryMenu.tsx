"use client";

import {
    Download,
    FolderInput,
    Info,
    MoreHorizontal,
    Pencil,
    PenLine,
    Trash2,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@novacore-ecosystem/frontend-next-shadcn";

import type { Entry } from "@/features/knowledge/knowledge.types";

export type EntryAction =
    "open" | "edit" | "rename" | "move" | "download" | "details" | "delete";

interface EntryMenuProps {
    entry: Entry;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAction: (action: EntryAction) => void;
    canManage: boolean;
}

/** Secondary actions of one row, also opened by right click */
export function EntryMenu({
    entry,
    open,
    onOpenChange,
    onAction,
    canManage,
}: EntryMenuProps) {
    const editable = entry.type === "file" && entry.file.kind === "text";
    return (
        <DropdownMenu open={open} onOpenChange={onOpenChange}>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label={`Actions for ${entry.name}`}
                    onClick={event => event.stopPropagation()}
                    className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                    <MoreHorizontal className="size-4" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                {entry.type === "folder" ? (
                    <DropdownMenuItem onSelect={() => onAction("open")}>
                        Open
                    </DropdownMenuItem>
                ) : (
                    <>
                        <DropdownMenuItem onSelect={() => onAction("details")}>
                            <Info className="mr-2 size-4" /> Details
                        </DropdownMenuItem>
                        {editable ? (
                            <DropdownMenuItem
                                disabled={!canManage}
                                onSelect={() => onAction("edit")}
                            >
                                <PenLine className="mr-2 size-4" /> Edit content
                            </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuItem onSelect={() => onAction("download")}>
                            <Download className="mr-2 size-4" /> Download
                        </DropdownMenuItem>
                    </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    disabled={!canManage}
                    onSelect={() => onAction("rename")}
                >
                    <Pencil className="mr-2 size-4" /> Rename
                    <span className="ml-auto text-xs text-muted-foreground">
                        F2
                    </span>
                </DropdownMenuItem>
                <DropdownMenuItem
                    disabled={!canManage}
                    onSelect={() => onAction("move")}
                >
                    <FolderInput className="mr-2 size-4" /> Move to…
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    disabled={!canManage}
                    destructive
                    onSelect={() => onAction("delete")}
                >
                    <Trash2 className="mr-2 size-4" /> Delete
                    <span className="ml-auto text-xs opacity-70">Del</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
