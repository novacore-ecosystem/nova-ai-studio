"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import {
    Badge,
    Button,
    EmptyState,
    ErrorState,
    LoadingState,
    PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    useConfigurationsQuery,
    useCreateConfigurationMutation,
    useRenameConfigurationMutation,
} from "@/features/contexts/api/contexts.queries";
import { ContextEditor } from "@/features/contexts/components/ContextStudioPage/ContextEditor";
import { Permissions } from "@/shared/authorization/permissions";
import { useCan } from "@/shared/auth";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { InlineRename } from "@/shared/ui";

export function ContextStudioPage() {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const toast = useToast();
    const canManage = useCan()(Permissions.Context.Manage);
    const query = useConfigurationsQuery();
    const create = useCreateConfigurationMutation();
    const rename = useRenameConfigurationMutation();
    const [renamingId, setRenamingId] = useState<string | null>(null);
    const [showArchived, setShowArchived] = useState(false);

    const configurations = query.data ?? [];
    const selectedId = params.get("id");
    const selected =
        configurations.find(c => c.id === selectedId) ??
        (selectedId ? null : (configurations.find(c => !c.archived) ?? null));

    const select = (id: string | null) =>
        router.replace(id ? `${pathname}?id=${id}` : pathname);

    const createNew = async () => {
        try {
            const created = await create.mutateAsync({
                name: "New context",
                description: "",
                instructions: "",
                selectors: [],
                maxTokens: null,
            });
            select(created.id);
            setRenamingId(created.id);
        } catch (error) {
            toast.error("Could not create the context", errorMessage(error));
        }
    };

    useEffect(
        () => {
            if (params.get("new") !== "1" || !canManage) return;
            router.replace(pathname);
            void createNew();
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [params, canManage],
    );

    const visible = configurations.filter(c => showArchived || !c.archived);

    return (
        <>
            <PageHeader
                title="Context Studio"
                description="Combine files and instructions into contexts, preview what the model receives, then assign them to applications."
                actions={
                    <Button
                        size="sm"
                        onClick={createNew}
                        disabled={!canManage || create.isPending}
                    >
                        <Plus className="size-4" /> New context
                    </Button>
                }
            />
            {query.isLoading ? <LoadingState /> : null}
            {query.isError ? (
                <ErrorState onRetry={() => void query.refetch()} />
            ) : null}
            {query.data ? (
                <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
                    <aside className="space-y-2">
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                            <input
                                type="checkbox"
                                checked={showArchived}
                                onChange={event =>
                                    setShowArchived(event.target.checked)
                                }
                            />
                            Show archived
                        </label>
                        <ul className="space-y-1.5">
                            {visible.map(config => (
                                <li key={config.id}>
                                    <div
                                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                                            selected?.id === config.id
                                                ? "border-primary bg-primary/10"
                                                : "border-border bg-card hover:bg-accent/40"
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            className="min-w-0 flex-1 text-left"
                                            onClick={() => select(config.id)}
                                            onDoubleClick={() =>
                                                canManage &&
                                                setRenamingId(config.id)
                                            }
                                        >
                                            <InlineRename
                                                value={config.name}
                                                editing={
                                                    renamingId === config.id
                                                }
                                                onEditingChange={editing =>
                                                    setRenamingId(
                                                        editing
                                                            ? config.id
                                                            : null,
                                                    )
                                                }
                                                onCommit={name =>
                                                    rename.mutateAsync({
                                                        id: config.id,
                                                        name,
                                                    })
                                                }
                                                className="block truncate font-medium"
                                            />
                                            <span className="block truncate text-xs text-muted-foreground">
                                                {config.description ||
                                                    "No description"}
                                            </span>
                                        </button>
                                        {config.archived ? (
                                            <Badge variant="secondary">
                                                Archived
                                            </Badge>
                                        ) : null}
                                    </div>
                                </li>
                            ))}
                        </ul>
                        {visible.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No contexts yet
                            </p>
                        ) : null}
                        <p className="text-xs text-muted-foreground">
                            Double-click a name to rename it.
                        </p>
                    </aside>
                    <section className="min-w-0">
                        {selected ? (
                            <ContextEditor
                                key={selected.id}
                                configuration={selected}
                                canManage={canManage}
                                onSelect={select}
                            />
                        ) : (
                            <EmptyState
                                title="Select or create a context"
                                description="A context is a named set of instructions and sources the AI can use."
                            />
                        )}
                    </section>
                </div>
            ) : null}
        </>
    );
}
