"use client";

import { memo, useMemo, useState, type DragEvent } from "react";
import { ChevronRight, Folder, FolderOpen, Home } from "lucide-react";
import { usePersistentState } from "@novacore-ecosystem/frontend-next-shadcn";

import { DRAG_MIME } from "@/features/knowledge/knowledge.types";
import type { FolderNode } from "@/services/storage/storage.types";

interface FolderTreeProps {
    folders: FolderNode[];
    currentId: string | null;
    onNavigate: (folderId: string | null) => void;
    onDropEntries: (targetId: string | null, event: DragEvent) => void;
    onRenameFolder: (folder: FolderNode) => void;
}

interface NodeProps extends FolderTreeProps {
    folder: FolderNode;
    childMap: Map<string | null, FolderNode[]>;
    expanded: Record<string, boolean>;
    toggle: (id: string) => void;
    depth: number;
}

function acceptsDrop(event: DragEvent): boolean {
    return event.dataTransfer.types.includes(DRAG_MIME);
}

/** Row of one folder; children render only while expanded (lazy by expansion) */
const TreeNode = memo(function TreeNode(props: NodeProps) {
    const {
        folder,
        childMap,
        expanded,
        toggle,
        depth,
        currentId,
        onNavigate,
        onDropEntries,
    } = props;
    const [over, setOver] = useState(false);
    const kids = childMap.get(folder.id) ?? [];
    const isOpen = !!expanded[folder.id];
    const active = currentId === folder.id;
    const Icon = isOpen ? FolderOpen : Folder;

    return (
        <li
            role="treeitem"
            aria-expanded={kids.length ? isOpen : undefined}
            aria-selected={active}
        >
            <div
                onDragOver={event => {
                    if (!acceptsDrop(event)) return;
                    event.preventDefault();
                    setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={event => {
                    setOver(false);
                    if (!acceptsDrop(event)) return;
                    event.preventDefault();
                    onDropEntries(folder.id, event);
                }}
                onDoubleClick={() => props.onRenameFolder(folder)}
                style={{ paddingLeft: 4 + depth * 14 }}
                className={`group flex items-center gap-1 rounded-md py-1 pr-2 text-sm ${
                    over
                        ? "bg-primary/15 ring-1 ring-primary"
                        : active
                          ? "bg-primary/10 font-medium"
                          : "hover:bg-accent"
                }`}
            >
                <button
                    type="button"
                    aria-label={
                        isOpen
                            ? `Collapse ${folder.name}`
                            : `Expand ${folder.name}`
                    }
                    onClick={() => toggle(folder.id)}
                    className={`flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-background ${kids.length ? "" : "invisible"}`}
                >
                    <ChevronRight
                        className={`size-3.5 transition-transform ${isOpen ? "rotate-90" : ""}`}
                    />
                </button>
                <button
                    type="button"
                    onClick={() => onNavigate(folder.id)}
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                >
                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{folder.name}</span>
                </button>
            </div>
            {isOpen && kids.length ? (
                <ul role="group">
                    {kids.map(child => (
                        <TreeNode
                            key={child.id}
                            {...props}
                            folder={child}
                            depth={depth + 1}
                        />
                    ))}
                </ul>
            ) : null}
        </li>
    );
});

/** Folder navigation; expanded state persists and survives structure changes */
export function FolderTree(props: FolderTreeProps) {
    const { folders, currentId, onNavigate, onDropEntries } = props;
    const [expanded, setExpanded] = usePersistentState<Record<string, boolean>>(
        "nova-ai-studio.knowledge.expanded",
        {});
    const [rootOver, setRootOver] = useState(false);

    const children = useMemo(
        () => {
            const map = new Map<string | null, FolderNode[]>();
            for (const folder of folders) {
                const list = map.get(folder.parentId) ?? [];
                list.push(folder);
                map.set(folder.parentId, list);
            }
            for (const list of map.values())
                list.sort((a, b) => a.name.localeCompare(b.name));
            return map;
        },
        [folders]);

    const toggle = (id: string) =>
        setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

    // A selected folder is always visible: its ancestors open when it becomes current
    const ancestorsOpen = useMemo(
        () => {
            const open: Record<string, boolean> = {};
            let cursor = folders.find(f => f.id === currentId);
            while (cursor?.parentId) {
                open[cursor.parentId] = true;
                cursor = folders.find(f => f.id === cursor!.parentId);
            }
            return open;
        },
        [folders, currentId]);
    const effective = {
        ...ancestorsOpen,
        ...expanded,
        ...Object.fromEntries(
            Object.keys(ancestorsOpen).map(k => [k, expanded[k] ?? true]),
        ),
    };

    return (
        <nav aria-label="Folders" className="space-y-1">
            <div
                onDragOver={event => {
                    if (!acceptsDrop(event)) return;
                    event.preventDefault();
                    setRootOver(true);
                }}
                onDragLeave={() => setRootOver(false)}
                onDrop={event => {
                    setRootOver(false);
                    if (!acceptsDrop(event)) return;
                    event.preventDefault();
                    onDropEntries(null, event);
                }}
            >
                <button
                    type="button"
                    onClick={() => onNavigate(null)}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
                        rootOver
                            ? "bg-primary/15 ring-1 ring-primary"
                            : currentId === null
                              ? "bg-primary/10 font-medium"
                              : "hover:bg-accent"
                    }`}
                >
                    <Home className="size-4 text-muted-foreground" /> All files
                </button>
            </div>
            <ul role="tree">
                {(children.get(null) ?? []).map(folder => (
                    <TreeNode
                        key={folder.id}
                        {...props}
                        folder={folder}
                        childMap={children}
                        expanded={effective}
                        toggle={toggle}
                        depth={0}
                    />
                ))}
            </ul>
        </nav>
    );
}
