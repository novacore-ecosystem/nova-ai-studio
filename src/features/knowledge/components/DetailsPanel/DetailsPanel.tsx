"use client";

import { PenLine, X } from "lucide-react";
import {
    Badge,
    Button,
    RelativeTime,
    Select,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    useAuditQuery,
    useClassifyMutation,
    useUsageQuery,
    useVersionsQuery,
} from "@/features/knowledge/api/knowledge.queries";
import type {
    CategoryDefinition,
    ResourceFile,
} from "@/services/storage/storage.types";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { errorMessage } from "@/shared/lib/error-message";
import { formatBytes, formatDateTime } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";
import { TagInput } from "@/shared/ui";

interface DetailsPanelProps {
    file: ResourceFile | null;
    categories: CategoryDefinition[];
    tagSuggestions: string[];
    canManage: boolean;
    onClose: () => void;
    onEdit: (file: ResourceFile) => void;
}

function Section({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {title}
            </h3>
            {children}
        </section>
    );
}

function Body({
    file,
    categories,
    tagSuggestions,
    canManage,
    onEdit,
}: Omit<DetailsPanelProps, "file" | "onClose"> & { file: ResourceFile }) {
    const toast = useToast();
    const classify = useClassifyMutation();
    const versions = useVersionsQuery(file.id);
    const audit = useAuditQuery(file.id);
    const usage = useUsageQuery([file.id]);
    const used = usage.data?.[0];

    const update = async (category: string, tags: string[]) => {
        try {
            await classify.mutateAsync({ id: file.id, category, tags });
        } catch (error) {
            toast.error("Could not update", errorMessage(error));
        }
    };

    return (
        <div className="space-y-5 p-4 text-sm">
            <dl className="grid grid-cols-[6rem_1fr] gap-y-1.5">
                <dt className="text-muted-foreground">Path</dt>
                <dd className="break-all">{file.name}</dd>
                <dt className="text-muted-foreground">Type</dt>
                <dd>{file.contentType}</dd>
                <dt className="text-muted-foreground">Size</dt>
                <dd>{formatBytes(file.sizeBytes)}</dd>
                <dt className="text-muted-foreground">Version</dt>
                <dd>v{file.currentVersion}</dd>
                <dt className="text-muted-foreground">Updated</dt>
                <dd>
                    <RelativeTime date={file.updatedAt} /> by {file.updatedBy}
                </dd>
                {file.sourcePackage ? (
                    <>
                        <dt className="text-muted-foreground">Imported from</dt>
                        <dd>{file.sourcePackage}</dd>
                    </>
                ) : null}
            </dl>

            {file.kind === "text" ? (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(file)}
                    disabled={!canManage}
                >
                    <PenLine className="size-4" /> Edit content
                </Button>
            ) : null}

            <Section title="Classification">
                <Select
                    value={file.category || "none"}
                    disabled={!canManage}
                    onValueChange={value =>
                        update(value === "none" ? "" : value, file.tags)
                    }
                    options={[
                        { value: "none", label: "No category" },
                        ...categories.map(c => ({
                            value: c.key,
                            label: c.name,
                        })),
                    ]}
                />
                <TagInput
                    value={file.tags}
                    suggestions={tagSuggestions}
                    disabled={!canManage}
                    onChange={tags => update(file.category, tags)}
                />
            </Section>

            <Section title="Used by">
                {used &&
                (used.configurations.length || used.packages.length) ? (
                    <div className="flex flex-wrap gap-1.5">
                        {used.configurations.map(c => (
                            <Badge key={c.id} variant="secondary">
                                {c.name}
                            </Badge>
                        ))}
                        {used.packages.map(p => (
                            <Badge key={p.id} variant="outline">
                                Package: {p.name}
                            </Badge>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground">
                        Not used by any context or package
                    </p>
                )}
            </Section>

            <Section title="Versions">
                <ul className="space-y-1">
                    {(versions.data ?? []).map(v => (
                        <li
                            key={v.versionNo}
                            className="flex justify-between gap-2"
                        >
                            <span>
                                v{v.versionNo}{" "}
                                <span className="text-muted-foreground">
                                    {v.note}
                                </span>
                            </span>
                            <span className="shrink-0 text-xs text-muted-foreground">
                                {formatDateTime(v.committedAt)}
                            </span>
                        </li>
                    ))}
                </ul>
            </Section>

            <Section title="History">
                <ul className="space-y-1">
                    {(audit.data ?? []).slice(0, 8).map(a => (
                        <li key={a.id} className="text-xs">
                            <b>{a.action}</b> by {a.actor}{" "}
                            <span className="text-muted-foreground">
                                <RelativeTime date={a.at} />
                            </span>
                        </li>
                    ))}
                </ul>
            </Section>
        </div>
    );
}

/** Side panel on wide screens, sheet below */
export function DetailsPanel(props: DetailsPanelProps) {
    const wide = useMediaQuery("(min-width: 1280px)");
    const { file, onClose } = props;

    if (wide) {
        if (!file) return null;
        return (
            <aside className="w-80 shrink-0 overflow-y-auto rounded-lg border border-border bg-card">
                <div className="flex items-center justify-between border-b border-border p-3">
                    <h2 className="truncate font-semibold">{file.name}</h2>
                    <button
                        type="button"
                        aria-label="Close details"
                        onClick={onClose}
                    >
                        <X className="size-4" />
                    </button>
                </div>
                <Body {...props} file={file} />
            </aside>
        );
    }

    return (
        <Sheet open={!!file} onOpenChange={open => !open && onClose()}>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>{file?.name}</SheetTitle>
                    <SheetDescription>File details</SheetDescription>
                </SheetHeader>
                <div className="overflow-y-auto">
                    {file ? <Body {...props} file={file} /> : null}
                </div>
            </SheetContent>
        </Sheet>
    );
}
