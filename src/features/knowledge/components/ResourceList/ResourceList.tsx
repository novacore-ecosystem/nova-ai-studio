"use client";

import {
    useState,
    type DragEvent,
    type KeyboardEvent,
    type MouseEvent,
} from "react";
import {
    Badge,
    Checkbox,
    RelativeTime,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    EntryMenu,
    type EntryAction,
} from "@/features/knowledge/components/EntryMenu";
import { FileTypeIcon } from "@/features/knowledge/components/ResourceList/FileTypeIcon";
import {
    DRAG_MIME,
    entryKey,
    splitKeys,
    type Entry,
    type ViewMode,
} from "@/features/knowledge/knowledge.types";
import { formatBytes } from "@/shared/lib/format";
import { InlineRename } from "@/shared/ui";

export interface ResourceListProps {
    entries: Entry[];
    view: ViewMode;
    selection: Set<string>;
    activeKey: string | null;
    renamingKey: string | null;
    canManage: boolean;
    categoryName: (key: string) => string;
    onSelect: (key: string, event: { shift: boolean; toggle: boolean }) => void;
    onToggleAll: (checked: boolean) => void;
    onOpen: (entry: Entry) => void;
    onAction: (entry: Entry, action: EntryAction) => void;
    onRenamingChange: (key: string | null) => void;
    onRename: (entry: Entry, name: string) => Promise<unknown>;
    validateName: (entry: Entry, name: string) => string | null;
    onDropOnFolder: (folderId: string, event: DragEvent) => void;
}

function useRowBehavior(props: ResourceListProps) {
    const [menuKey, setMenuKey] = useState<string | null>(null);

    const dragStart = (entry: Entry, event: DragEvent) => {
        const key = entryKey(entry);
        const keys = props.selection.has(key) ? [...props.selection] : [key];
        event.dataTransfer.setData(DRAG_MIME, JSON.stringify(splitKeys(keys)));
        event.dataTransfer.effectAllowed = "move";
    };

    const click = (entry: Entry, event: MouseEvent) => {
        props.onSelect(
            entryKey(entry),
            {
                shift: event.shiftKey,
                toggle: event.ctrlKey || event.metaKey,
            });
    };

    const keyDown = (entry: Entry, event: KeyboardEvent) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter") {
            event.preventDefault();
            props.onOpen(entry);
        } else if (event.key === " ") {
            event.preventDefault();
            props.onSelect(entryKey(entry), { shift: false, toggle: true });
        }
    };

    const contextMenu = (entry: Entry, event: MouseEvent) => {
        event.preventDefault();
        const key = entryKey(entry);
        if (!props.selection.has(key))
            props.onSelect(key, { shift: false, toggle: false });
        setMenuKey(key);
    };

    return { menuKey, setMenuKey, dragStart, click, keyDown, contextMenu };
}

function NameCell({
    entry,
    props,
}: {
    entry: Entry;
    props: ResourceListProps;
}) {
    const key = entryKey(entry);
    return (
        <span className="flex min-w-0 items-center gap-2.5">
            <FileTypeIcon entry={entry} />
            <InlineRename
                value={entry.name}
                editing={props.renamingKey === key}
                onEditingChange={editing =>
                    props.onRenamingChange(editing ? key : null)
                }
                onCommit={name => props.onRename(entry, name)}
                validate={name => props.validateName(entry, name)}
                className="truncate font-medium"
            />
        </span>
    );
}

function TableView(props: ResourceListProps) {
    const row = useRowBehavior(props);
    const [overKey, setOverKey] = useState<string | null>(null);
    const all =
        props.entries.length > 0 &&
        props.entries.every(e => props.selection.has(entryKey(e)));
    const some = props.entries.some(e => props.selection.has(entryKey(e)));

    return (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[40rem] text-sm">
                <thead className="border-b border-border text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="w-10 px-3 py-2">
                            <Checkbox
                                aria-label="Select all"
                                checked={
                                    all ? true : some ? "indeterminate" : false
                                }
                                onCheckedChange={checked =>
                                    props.onToggleAll(checked === true)
                                }
                            />
                        </th>
                        <th className="px-3 py-2 font-medium">Name</th>
                        <th className="hidden px-3 py-2 font-medium md:table-cell">
                            Category
                        </th>
                        <th className="hidden px-3 py-2 font-medium lg:table-cell">
                            Tags
                        </th>
                        <th className="hidden px-3 py-2 font-medium sm:table-cell">
                            Size
                        </th>
                        <th className="px-3 py-2 font-medium">Modified</th>
                        <th className="w-10 px-3 py-2" />
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {props.entries.map(entry => {
                        const key = entryKey(entry);
                        const selected = props.selection.has(key);
                        return (
                            <tr
                                key={key}
                                tabIndex={0}
                                draggable={
                                    props.canManage && props.renamingKey !== key
                                }
                                aria-selected={selected}
                                data-entry-key={key}
                                onDragStart={event =>
                                    row.dragStart(entry, event)
                                }
                                onDragOver={event => {
                                    if (
                                        entry.type !== "folder" ||
                                        !event.dataTransfer.types.includes(
                                            DRAG_MIME,
                                        )
                                    )
                                        return;
                                    event.preventDefault();
                                    setOverKey(key);
                                }}
                                onDragLeave={() => setOverKey(null)}
                                onDrop={event => {
                                    setOverKey(null);
                                    if (
                                        entry.type !== "folder" ||
                                        !event.dataTransfer.types.includes(
                                            DRAG_MIME,
                                        )
                                    )
                                        return;
                                    event.preventDefault();
                                    props.onDropOnFolder(entry.id, event);
                                }}
                                onClick={event => row.click(entry, event)}
                                onDoubleClick={() => props.onOpen(entry)}
                                onKeyDown={event => row.keyDown(entry, event)}
                                onContextMenu={event =>
                                    row.contextMenu(entry, event)
                                }
                                className={`cursor-default outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                                    overKey === key
                                        ? "bg-primary/15"
                                        : selected
                                          ? "bg-primary/10"
                                          : props.activeKey === key
                                            ? "bg-accent/60"
                                            : "hover:bg-accent/40"
                                }`}
                            >
                                <td
                                    className="px-3 py-2"
                                    onClick={e => e.stopPropagation()}
                                >
                                    <Checkbox
                                        aria-label={`Select ${entry.name}`}
                                        checked={selected}
                                        onCheckedChange={() =>
                                            props.onSelect(
key,
{
                                                shift: false,
                                                toggle: true,
                                            })
                                        }
                                    />
                                </td>
                                <td className="max-w-0 px-3 py-2">
                                    <NameCell entry={entry} props={props} />
                                </td>
                                <td className="hidden px-3 py-2 md:table-cell">
                                    {entry.type === "file" &&
                                    entry.file.category ? (
                                        <Badge variant="secondary">
                                            {props.categoryName(
                                                entry.file.category,
                                            )}
                                        </Badge>
                                    ) : (
                                        <span className="text-muted-foreground">
                                            -
                                        </span>
                                    )}
                                </td>
                                <td className="hidden px-3 py-2 lg:table-cell">
                                    {entry.type === "file" ? (
                                        <span className="flex flex-wrap gap-1">
                                            {entry.file.tags
                                                .slice(0, 3)
                                                .map(tag => (
                                                    <Badge
                                                        key={tag}
                                                        variant="outline"
                                                    >
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            {entry.file.tags.length > 3 ? (
                                                <span className="text-xs text-muted-foreground">
                                                    +
                                                    {entry.file.tags.length - 3}
                                                </span>
                                            ) : null}
                                        </span>
                                    ) : null}
                                </td>
                                <td className="hidden px-3 py-2 text-muted-foreground sm:table-cell">
                                    {entry.type === "file"
                                        ? formatBytes(entry.file.sizeBytes)
                                        : "-"}
                                </td>
                                <td className="px-3 py-2 text-muted-foreground">
                                    <RelativeTime
                                        date={
                                            entry.type === "file"
                                                ? entry.file.updatedAt
                                                : entry.folder.updatedAt
                                        }
                                    />
                                </td>
                                <td className="px-3 py-2 text-right">
                                    <EntryMenu
                                        entry={entry}
                                        open={row.menuKey === key}
                                        onOpenChange={open =>
                                            row.setMenuKey(open ? key : null)
                                        }
                                        onAction={action =>
                                            props.onAction(entry, action)
                                        }
                                        canManage={props.canManage}
                                    />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function GridView(props: ResourceListProps) {
    const row = useRowBehavior(props);
    const [overKey, setOverKey] = useState<string | null>(null);

    return (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
            {props.entries.map(entry => {
                const key = entryKey(entry);
                const selected = props.selection.has(key);
                const isFolder = entry.type === "folder";
                return (
                    <div
                        key={key}
                        tabIndex={0}
                        draggable={props.canManage && props.renamingKey !== key}
                        data-entry-key={key}
                        aria-selected={selected}
                        onDragStart={event => row.dragStart(entry, event)}
                        onDragOver={event => {
                            if (
                                !isFolder ||
                                !event.dataTransfer.types.includes(DRAG_MIME)
                            )
                                return;
                            event.preventDefault();
                            setOverKey(key);
                        }}
                        onDragLeave={() => setOverKey(null)}
                        onDrop={event => {
                            setOverKey(null);
                            if (
                                !isFolder ||
                                !event.dataTransfer.types.includes(DRAG_MIME)
                            )
                                return;
                            event.preventDefault();
                            props.onDropOnFolder(entry.id, event);
                        }}
                        onClick={event => row.click(entry, event)}
                        onDoubleClick={() => props.onOpen(entry)}
                        onKeyDown={event => row.keyDown(entry, event)}
                        onContextMenu={event => row.contextMenu(entry, event)}
                        className={`group relative flex flex-col items-center gap-2 rounded-lg border p-3 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            overKey === key
                                ? "border-primary bg-primary/15"
                                : selected
                                  ? "border-primary bg-primary/10"
                                  : "border-border bg-card hover:bg-accent/40"
                        }`}
                    >
                        <span
                            className="absolute left-2 top-2"
                            onClick={e => e.stopPropagation()}
                        >
                            <Checkbox
                                aria-label={`Select ${entry.name}`}
                                checked={selected}
                                onCheckedChange={() =>
                                    props.onSelect(
key,
{
                                        shift: false,
                                        toggle: true,
                                    })
                                }
                            />
                        </span>
                        <span className="absolute right-1 top-1">
                            <EntryMenu
                                entry={entry}
                                open={row.menuKey === key}
                                onOpenChange={open =>
                                    row.setMenuKey(open ? key : null)
                                }
                                onAction={action =>
                                    props.onAction(entry, action)
                                }
                                canManage={props.canManage}
                            />
                        </span>
                        <span className="mt-4">
                            <FileTypeIcon entry={entry} className="size-10" />
                        </span>
                        <span className="flex w-full min-w-0 justify-center">
                            <NameCell entry={entry} props={props} />
                        </span>
                        <span className="text-xs text-muted-foreground">
                            {entry.type === "file"
                                ? formatBytes(entry.file.sizeBytes)
                                : "Folder"}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

export function ResourceList(props: ResourceListProps) {
    return props.view === "grid" ? (
        <GridView {...props} />
    ) : (
        <TableView {...props} />
    );
}
