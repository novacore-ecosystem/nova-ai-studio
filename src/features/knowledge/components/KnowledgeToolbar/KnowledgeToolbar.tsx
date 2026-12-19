"use client";

import { Fragment, type DragEvent } from "react";
import {
    ArrowDownAZ,
    ArrowUpAZ,
    ChevronRight,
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
    const kindOptions = [
        { value: "all", label: "Any type" },
        { value: "text", label: "Text" },
        { value: "image", label: "Image" },
        { value: "pdf", label: "PDF" },
        { value: "binary", label: "Other" },
    ];

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <nav
                    aria-label="Folder path"
                    className="flex flex-wrap items-center"
                >
                    {props.filtering ? (
                        <span className="text-sm text-muted-foreground">
                            Search results across all folders
                        </span>
                    ) : (
                        <>
                            <Crumb
                                label="Knowledge"
                                icon={<Home className="size-3.5" />}
                                current={props.breadcrumb.length === 0}
                                onClick={() => props.onNavigate(null)}
                                onDrop={event =>
                                    props.onDropEntries(null, event)
                                }
                            />
                            {props.breadcrumb.map((folder, index) => (
                                <Fragment key={folder.id}>
                                    <ChevronRight className="size-3.5 text-muted-foreground" />
                                    <Crumb
                                        label={folder.name}
                                        current={
                                            index ===
                                            props.breadcrumb.length - 1
                                        }
                                        onClick={() =>
                                            props.onNavigate(folder.id)
                                        }
                                        onDrop={event =>
                                            props.onDropEntries(
                                                folder.id,
                                                event,
                                            )
                                        }
                                    />
                                </Fragment>
                            ))}
                        </>
                    )}
                </nav>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={props.onNewFolder}
                        disabled={!props.canManage || props.filtering}
                    >
                        <FolderPlus className="size-4" /> New folder
                    </Button>
                    <Button
                        size="sm"
                        onClick={props.onUpload}
                        disabled={!props.canManage}
                    >
                        <Upload className="size-4" /> Upload
                    </Button>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                    <Input
                        aria-label="Search files"
                        placeholder="Search all files"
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
                        { value: "all", label: "Any category" },
                        ...props.categories.map(c => ({
                            value: c.key,
                            label: c.name,
                        })),
                    ]}
                />
                <Select
                    className="w-32"
                    value={props.tag || "all"}
                    onValueChange={value =>
                        props.onTag(value === "all" ? "" : value)
                    }
                    options={[
                        { value: "all", label: "Any tag" },
                        ...props.tags.map(t => ({ value: t, label: t })),
                    ]}
                />
                <Select
                    className="w-28"
                    value={props.kind || "all"}
                    onValueChange={value =>
                        props.onKind(
                            value === "all" ? "" : (value as ResourceKind),
                        )
                    }
                    options={kindOptions}
                />
                {props.filtering ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={props.onClearFilters}
                    >
                        Clear
                    </Button>
                ) : null}
                <div className="ml-auto flex items-center gap-1">
                    <Select
                        className="w-32"
                        value={props.sortKey}
                        onValueChange={value =>
                            props.onSortKey(value as ResourceSortKey)
                        }
                        options={[
                            { value: "name", label: "Name" },
                            { value: "updatedAt", label: "Modified" },
                            { value: "sizeBytes", label: "Size" },
                            { value: "kind", label: "Type" },
                        ]}
                    />
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Toggle sort direction"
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
                        aria-label="List view"
                        onClick={() => props.onView("table")}
                    >
                        <List className="size-4" />
                    </Button>
                    <Button
                        variant={props.view === "grid" ? "secondary" : "ghost"}
                        size="icon"
                        aria-label="Grid view"
                        onClick={() => props.onView("grid")}
                    >
                        <LayoutGrid className="size-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
