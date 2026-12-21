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
  Tooltip,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  EntryMenu,
  type EntryAction,
} from "@/features/knowledge/components/knowledge-hub-page/shared/components/entry-menu";
import { FileTypeIcon } from "./components/file-type-icon";
import {
  DRAG_MIME,
  entryKey,
  splitKeys,
  type Entry,
  type ViewMode,
} from "@/features/knowledge/knowledge.types";
import { useT } from "@/shared/i18n";
import { formatBytes, formatDateTime } from "@/shared/lib/format";
import { InlineRename } from "@/shared/ui";

export interface ResourceListProps {
  entries: Entry[];
  view: ViewMode;
  /** Checkboxes and bulk actions show only while this is on */
  selectMode: boolean;
  selection: Set<string>;
  activeKey: string | null;
  renamingKey: string | null;
  canManage: boolean;
  categoryName: (key: string) => string;
  /** Moves the focus to one row without touching the selection */
  onFocus: (key: string) => void;
  /** Called by the checkbox of a row */
  onSelect: (key: string, event: { shift: boolean; toggle: boolean }) => void;
  onToggleAll: (checked: boolean) => void;
  /** Double click or Enter */
  onOpenRow: (entry: Entry) => void;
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

  const click = (entry: Entry) => props.onFocus(entryKey(entry));

  const keyDown = (entry: Entry, event: KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter") {
      event.preventDefault();
      props.onOpenRow(entry);
    } else if (event.key === " " && props.selectMode) {
      event.preventDefault();
      props.onSelect(entryKey(entry), { shift: false, toggle: true });
    }
  };

  const contextMenu = (entry: Entry, event: MouseEvent) => {
    event.preventDefault();
    const key = entryKey(entry);
    props.onFocus(key);
    setMenuKey(key);
  };

  return { menuKey, setMenuKey, dragStart, click, keyDown, contextMenu };
}

const VISIBLE_TAGS = 2;

/** Fixed width cell: two tags at most, the rest collapse into a counter */
function TagCell({ tags }: { tags: string[] }) {
  const rest = tags.slice(VISIBLE_TAGS);
  return (
    <span className="flex w-full flex-nowrap items-center gap-1 overflow-hidden">
      {tags.slice(0, VISIBLE_TAGS).map(tag => (
        <Badge
          key={tag}
          variant="outline"
          title={tag}
          className="block max-w-[4.5rem] shrink truncate"
        >
          {tag}
        </Badge>
      ))}
      {rest.length > 0 ? (
        <Badge variant="secondary" title={rest.join(", ")} className="shrink-0">
          +{rest.length}
        </Badge>
      ) : null}
    </span>
  );
}

function NameCell({
  entry,
  props,
  showIcon = true,
}: {
  entry: Entry;
  props: ResourceListProps;
  showIcon?: boolean;
}) {
  const key = entryKey(entry);
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {showIcon ? <FileTypeIcon entry={entry} /> : null}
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
  const t = useT();
  const row = useRowBehavior(props);
  const [overKey, setOverKey] = useState<string | null>(null);
  const all =
    props.entries.length > 0 &&
    props.entries.every(e => props.selection.has(entryKey(e)));
  const some = props.entries.some(e => props.selection.has(entryKey(e)));

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full min-w-[40rem] table-fixed text-sm">
        <thead className="border-b border-border text-left text-xs text-muted-foreground">
          <tr>
            {props.selectMode ? (
              <th className="w-10 px-3 py-2">
                <Checkbox
                  aria-label={t("knowledge.list.selectAll")}
                  checked={all ? true : some ? "indeterminate" : false}
                  onCheckedChange={checked =>
                    props.onToggleAll(checked === true)
                  }
                />
              </th>
            ) : null}
            <th className="px-3 py-2 font-medium">
              {t("knowledge.list.name")}
            </th>
            <th className="hidden w-32 px-3 py-2 font-medium md:table-cell">
              {t("knowledge.list.category")}
            </th>
            <th className="hidden w-[13rem] px-3 py-2 font-medium lg:table-cell">
              {t("knowledge.list.tags")}
            </th>
            <th className="hidden w-20 px-3 py-2 font-medium sm:table-cell">
              {t("knowledge.list.size")}
            </th>
            <th className="w-28 px-3 py-2 font-medium">
              {t("knowledge.list.modified")}
            </th>
            <th className="w-10 px-1 py-2" />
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
                draggable={props.canManage && props.renamingKey !== key}
                aria-selected={selected}
                data-entry-key={key}
                onDragStart={event => row.dragStart(entry, event)}
                onDragOver={event => {
                  if (
                    entry.type !== "folder" ||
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
                    entry.type !== "folder" ||
                    !event.dataTransfer.types.includes(DRAG_MIME)
                  )
                    return;
                  event.preventDefault();
                  props.onDropOnFolder(entry.id, event);
                }}
                onClick={() => row.click(entry)}
                onDoubleClick={() => props.onOpenRow(entry)}
                onKeyDown={event => row.keyDown(entry, event)}
                onContextMenu={event => row.contextMenu(entry, event)}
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
                {props.selectMode ? (
                  <td
                    className="px-3 py-2"
                    onClick={event => {
                      event.stopPropagation();
                      props.onSelect(key, {
                        shift: event.shiftKey,
                        toggle: true,
                      });
                    }}
                  >
                    <Checkbox
                      aria-label={t("knowledge.list.selectRow", {
                        name: entry.name,
                      })}
                      checked={selected}
                      onCheckedChange={() => undefined}
                    />
                  </td>
                ) : null}
                <td className="px-3 py-2">
                  <NameCell entry={entry} props={props} />
                </td>
                <td className="hidden px-3 py-2 md:table-cell">
                  {entry.type === "file" && entry.file.category ? (
                    <Badge variant="secondary">
                      {props.categoryName(entry.file.category)}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="hidden px-3 py-2 lg:table-cell">
                  {entry.type === "file" ? (
                    <TagCell tags={entry.file.tags} />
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
                <td className="px-1 py-2 text-right">
                  <EntryMenu
                    entry={entry}
                    open={row.menuKey === key}
                    onOpenChange={open => row.setMenuKey(open ? key : null)}
                    onAction={action => props.onAction(entry, action)}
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

/** Details that the grid hides, shown on hover like a file manager */
function EntryInfo({
  entry,
  props,
}: {
  entry: Entry;
  props: ResourceListProps;
}) {
  const t = useT();
  const updatedAt =
    entry.type === "file" ? entry.file.updatedAt : entry.folder.updatedAt;
  const rows: [string, string][] = [
    [t("knowledge.list.modified"), formatDateTime(updatedAt)],
  ];
  if (entry.type === "file") {
    const { file } = entry;
    rows.unshift(
      [t("knowledge.details.type"), file.contentType],
      [t("knowledge.list.size"), formatBytes(file.sizeBytes)],
    );
    if (file.category)
      rows.push([
        t("knowledge.list.category"),
        props.categoryName(file.category),
      ]);
    if (file.tags.length)
      rows.push([t("knowledge.list.tags"), file.tags.join(", ")]);
  }

  return (
    <dl className="grid max-w-64 grid-cols-[auto_1fr] gap-x-3 gap-y-1">
      <dt className="col-span-2 break-all font-medium">{entry.name}</dt>
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function GridView(props: ResourceListProps) {
  const t = useT();
  const row = useRowBehavior(props);
  const [overKey, setOverKey] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
      {props.entries.map(entry => {
        const key = entryKey(entry);
        const selected = props.selection.has(key);
        const isFolder = entry.type === "folder";
        return (
          <Tooltip
            key={key}
            delayDuration={500}
            content={<EntryInfo entry={entry} props={props} />}
          >
            <div
              tabIndex={0}
              draggable={props.canManage && props.renamingKey !== key}
              data-entry-key={key}
              aria-selected={selected}
              onDragStart={event => row.dragStart(entry, event)}
              onDragOver={event => {
                if (!isFolder || !event.dataTransfer.types.includes(DRAG_MIME))
                  return;

                event.preventDefault();
                setOverKey(key);
              }}
              onDragLeave={() => setOverKey(null)}
              onDrop={event => {
                setOverKey(null);
                if (!isFolder || !event.dataTransfer.types.includes(DRAG_MIME))
                  return;

                event.preventDefault();
                props.onDropOnFolder(entry.id, event);
              }}
              onClick={() => row.click(entry)}
              onDoubleClick={() => props.onOpenRow(entry)}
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
              {props.selectMode ? (
                <span
                  className="absolute left-2 top-2"
                  onClick={event => {
                    event.stopPropagation();
                    props.onSelect(key, {
                      shift: event.shiftKey,
                      toggle: true,
                    });
                  }}
                >
                  <Checkbox
                    aria-label={t("knowledge.list.selectRow", {
                      name: entry.name,
                    })}
                    checked={selected}
                    onCheckedChange={() => undefined}
                  />
                </span>
              ) : null}
              <span className="absolute right-1 top-1">
                <EntryMenu
                  entry={entry}
                  open={row.menuKey === key}
                  onOpenChange={open => row.setMenuKey(open ? key : null)}
                  onAction={action => props.onAction(entry, action)}
                  canManage={props.canManage}
                />
              </span>
              <span className="mt-4">
                <FileTypeIcon entry={entry} className="size-10" />
              </span>
              <span className="flex w-full min-w-0 justify-center">
                <NameCell entry={entry} props={props} showIcon={false} />
              </span>
              <span className="text-xs text-muted-foreground">
                {entry.type === "file"
                  ? formatBytes(entry.file.sizeBytes)
                  : t("knowledge.list.folder")}
              </span>
            </div>
          </Tooltip>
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
