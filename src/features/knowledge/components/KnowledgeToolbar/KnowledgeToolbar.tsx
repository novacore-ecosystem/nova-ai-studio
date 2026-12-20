"use client";

import { Fragment, type DragEvent } from "react";
import {
  ArrowDownAZ,
  ArrowUpAZ,
  ChevronRight,
  CheckSquare,
  FolderPlus,
  Home,
  LayoutGrid,
  List,
  Search,
  Upload,
} from "lucide-react";
import {
  Button,
  Input,
  Select,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { DRAG_MIME, type ViewMode } from "@/features/knowledge/knowledge.types";
import { useT } from "@/shared/i18n";
import type {
  CategoryDefinition,
  FolderNode,
  ResourceKind,
  ResourceSortKey,
} from "@/services/storage/storage.types";

export interface KnowledgeToolbarProps {
  breadcrumb: FolderNode[];
  onNavigate: (id: string | null) => void;
  onDropEntries: (target: string | null, event: DragEvent) => void;
  canManage: boolean;
  selectMode: boolean;
  onSelectMode: (on: boolean) => void;
  search: string;
  onSearch: (value: string) => void;
  category: string;
  onCategory: (value: string) => void;
  categories: CategoryDefinition[];
  tag: string;
  onTag: (value: string) => void;
  tags: string[];
  kind: ResourceKind | "";
  onKind: (value: ResourceKind | "") => void;
  sortKey: ResourceSortKey;
  onSortKey: (value: ResourceSortKey) => void;
  sortDirection: "asc" | "desc";
  onSortDirection: (value: "asc" | "desc") => void;
  view: ViewMode;
  onView: (value: ViewMode) => void;
  filtering: boolean;
  onClearFilters: () => void;
  onUpload: () => void;
  onNewFolder: () => void;
}

function Crumb({
  label,
  current,
  icon,
  onClick,
  onDrop,
}: {
  label: string;
  current: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
  onDrop: (event: DragEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      onDragOver={event => {
        if (event.dataTransfer.types.includes(DRAG_MIME))
          event.preventDefault();
      }}
      onDrop={onDrop}
      className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-sm hover:bg-accent ${
        current ? "font-semibold" : "text-muted-foreground"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

export function KnowledgeToolbar(props: KnowledgeToolbarProps) {
  const t = useT();
  const kindOptions = [
    { value: "all", label: t("knowledge.toolbar.anyType") },
    { value: "text", label: t("knowledge.toolbar.typeText") },
    { value: "image", label: t("knowledge.toolbar.typeImage") },
    { value: "pdf", label: t("knowledge.toolbar.typePdf") },
    { value: "binary", label: t("knowledge.toolbar.typeOther") },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav
          aria-label={t("knowledge.toolbar.path")}
          className="flex flex-wrap items-center"
        >
          {props.filtering ? (
            <span className="text-sm text-muted-foreground">
              {t("knowledge.toolbar.searchResults")}
            </span>
          ) : (
            <>
              <Crumb
                label={t("knowledge.toolbar.rootName")}
                icon={<Home className="size-3.5" />}
                current={props.breadcrumb.length === 0}
                onClick={() => props.onNavigate(null)}
                onDrop={event => props.onDropEntries(null, event)}
              />
              {props.breadcrumb.map((folder, index) => (
                <Fragment key={folder.id}>
                  <ChevronRight className="size-3.5 text-muted-foreground" />
                  <Crumb
                    label={folder.name}
                    current={index === props.breadcrumb.length - 1}
                    onClick={() => props.onNavigate(folder.id)}
                    onDrop={event => props.onDropEntries(folder.id, event)}
                  />
                </Fragment>
              ))}
            </>
          )}
        </nav>
        <div className="flex items-center gap-2">
          <Button
            variant={props.selectMode ? "secondary" : "outline"}
            size="sm"
            aria-pressed={props.selectMode}
            onClick={() => props.onSelectMode(!props.selectMode)}
          >
            <CheckSquare className="size-4" />
            {props.selectMode
              ? t("knowledge.toolbar.selectDone")
              : t("knowledge.toolbar.select")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={props.onNewFolder}
            disabled={!props.canManage || props.filtering}
          >
            <FolderPlus className="size-4" /> {t("knowledge.toolbar.newFolder")}
          </Button>
          <Button
            size="sm"
            onClick={props.onUpload}
            disabled={!props.canManage}
          >
            <Upload className="size-4" /> {t("knowledge.toolbar.upload")}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            aria-label={t("knowledge.toolbar.searchLabel")}
            placeholder={t("knowledge.toolbar.searchPlaceholder")}
            className="pl-8"
            value={props.search}
            onChange={event => props.onSearch(event.target.value)}
          />
        </div>
        <Select
          className="w-36"
          value={props.category || "all"}
          onValueChange={value =>
            props.onCategory(value === "all" ? "" : value)
          }
          options={[
            { value: "all", label: t("knowledge.toolbar.anyCategory") },
            ...props.categories.map(c => ({
              value: c.key,
              label: c.name,
            })),
          ]}
        />
        <Select
          className="w-32"
          value={props.tag || "all"}
          onValueChange={value => props.onTag(value === "all" ? "" : value)}
          options={[
            { value: "all", label: t("knowledge.toolbar.anyTag") },
            ...props.tags.map(t => ({ value: t, label: t })),
          ]}
        />
        <Select
          className="w-28"
          value={props.kind || "all"}
          onValueChange={value =>
            props.onKind(value === "all" ? "" : (value as ResourceKind))
          }
          options={kindOptions}
        />
        {props.filtering ? (
          <Button variant="ghost" size="sm" onClick={props.onClearFilters}>
            {t("common.clear")}
          </Button>
        ) : null}
        <div className="ml-auto flex items-center gap-1">
          <Select
            className="w-32"
            value={props.sortKey}
            onValueChange={value => props.onSortKey(value as ResourceSortKey)}
            options={[
              { value: "name", label: t("knowledge.toolbar.sortName") },
              {
                value: "updatedAt",
                label: t("knowledge.toolbar.sortModified"),
              },
              { value: "sizeBytes", label: t("knowledge.toolbar.sortSize") },
              { value: "kind", label: t("knowledge.toolbar.sortType") },
            ]}
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("knowledge.toolbar.sortDirection")}
            onClick={() =>
              props.onSortDirection(
                props.sortDirection === "asc" ? "desc" : "asc",
              )
            }
          >
            {props.sortDirection === "asc" ? (
              <ArrowDownAZ className="size-4" />
            ) : (
              <ArrowUpAZ className="size-4" />
            )}
          </Button>
          <Button
            variant={props.view === "table" ? "secondary" : "ghost"}
            size="icon"
            aria-label={t("knowledge.toolbar.listView")}
            onClick={() => props.onView("table")}
          >
            <List className="size-4" />
          </Button>
          <Button
            variant={props.view === "grid" ? "secondary" : "ghost"}
            size="icon"
            aria-label={t("knowledge.toolbar.gridView")}
            onClick={() => props.onView("grid")}
          >
            <LayoutGrid className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
