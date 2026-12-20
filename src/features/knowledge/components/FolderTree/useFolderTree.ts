"use client";

import { useMemo, useState } from "react";
import { usePersistentState } from "@novacore-ecosystem/frontend-next-shadcn";

import type { FolderNode } from "@/services/storage/storage.types";

import type { FolderTreeProps } from "./FolderTree";

export function useFolderTree(props: FolderTreeProps) {
  const { folders, currentId, onNavigate, onDropEntries } = props;
  const [expanded, setExpanded] = usePersistentState<Record<string, boolean>>(
    "nova-ai-studio.knowledge.expanded",
    {},
  );
  const [rootOver, setRootOver] = useState(false);

  const children = useMemo(() => {
    const map = new Map<string | null, FolderNode[]>();
    for (const folder of folders) {
      const list = map.get(folder.parentId) ?? [];
      list.push(folder);
      map.set(folder.parentId, list);
    }
    for (const list of map.values())
      list.sort((a, b) => a.name.localeCompare(b.name));
    return map;
  }, [folders]);

  const toggle = (id: string) =>
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  // A selected folder is always visible: its ancestors open when it becomes current
  const ancestorsOpen = useMemo(() => {
    const open: Record<string, boolean> = {};
    let cursor = folders.find(f => f.id === currentId);
    while (cursor?.parentId) {
      open[cursor.parentId] = true;
      cursor = folders.find(f => f.id === cursor!.parentId);
    }
    return open;
  }, [folders, currentId]);
  const effective = {
    ...ancestorsOpen,
    ...expanded,
    ...Object.fromEntries(
      Object.keys(ancestorsOpen).map(k => [k, expanded[k] ?? true]),
    ),
  };

  return {
    currentId,
    onNavigate,
    onDropEntries,
    rootOver,
    setRootOver,
    children,
    toggle,
    effective,
  };
}
