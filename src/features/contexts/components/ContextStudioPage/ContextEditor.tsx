"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Archive, ArchiveRestore, Copy, TestTube2 } from "lucide-react";
import {
    Badge,
    Button,
    Input,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
    Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    useArchiveConfigurationMutation,
    useDuplicateConfigurationMutation,
    useUpdateConfigurationMutation,
} from "@/features/contexts/api/contexts.queries";
import { AssignmentsPanel } from "@/features/contexts/components/ContextStudioPage/AssignmentsPanel";
import { ComposedPreview } from "@/features/contexts/components/ContextStudioPage/ComposedPreview";
import { SelectorEditor } from "@/features/contexts/components/ContextStudioPage/SelectorEditor";
import type { ContextConfiguration } from "@/services/ai/ai.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

interface ContextEditorProps {
    configuration: ContextConfiguration;
    canManage: boolean;
    onSelect: (id: string) => void;
}

export function ContextEditor({
    configuration,
    canManage,
    onSelect,
}: ContextEditorProps) {
    const toast = useToast();
    const update = useUpdateConfigurationMutation();
    const archive = useArchiveConfigurationMutation();
    const duplicate = useDuplicateConfigurationMutation();
    const readOnly = !canManage || configuration.archived;

    const [description, setDescription] = useState(configuration.description);
    const [instructions, setInstructions] = useState(
        configuration.instructions,
    );
    const [selectors, setSelectors] = useState(configuration.selectors);
    const [budget, setBudget] = useState(
        configuration.maxTokens ? String(configuration.maxTokens) : "",
    );

    // Draft restarts whenever another context or a newer saved version is shown
    useEffect(() => {
        setDescription(configuration.description);
        setInstructions(configuration.instructions);
        setSelectors(configuration.selectors);
        setBudget(
            configuration.maxTokens ? String(configuration.maxTokens) : "",
        );
    }, [configuration]);

    const maxTokens = budget.trim() ? Number(budget) : null;
    const budgetInvalid =
        maxTokens !== null && (!Number.isInteger(maxTokens) || maxTokens < 100);

    const dirty = useMemo(
        () =>
            description !== configuration.description ||
            instructions !== configuration.instructions ||
            maxTokens !== configuration.maxTokens ||
            JSON.stringify(selectors) !==
                JSON.stringify(configuration.selectors),
        [description, instructions, maxTokens, selectors, configuration],
    );

    const draft = useMemo(
        () => ({
            instructions,
            selectors,
            maxTokens: budgetInvalid ? null : maxTokens,
        }),
        [instructions, selectors, maxTokens, budgetInvalid],
    );

    const run = async (action: () => Promise<unknown>, done: string) => {
        try {
            await action();
            toast.success(done);
        } catch (error) {
            toast.error("Something went wrong", errorMessage(error));
        }
    };

    const save = () =>
        run(
            () =>
                update.mutateAsync({
                    id: configuration.id,
                    request: {
                        name: configuration.name,
                        description,
                        instructions,
                        selectors,
                        maxTokens: draft.maxTokens,
                    },
                }),
            "Context saved as a new version",
        );

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold">{configuration.name}</h2>
                <Badge variant="outline">v{configuration.version}</Badge>
                {configuration.archived ? (
                    <Badge variant="secondary">Archived</Badge>
                ) : null}
                {configuration.sourcePackage ? (
                    <Badge variant="secondary">
                        From {configuration.sourcePackage}
                    </Badge>
                ) : null}
                <div className="ml-auto flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={`/playground?context=${configuration.id}`}>
                            <TestTube2 className="size-4" /> Test in Playground
                        </Link>
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={!canManage}
                        onClick={async () => {
                            try {
                                const copy = await duplicate.mutateAsync(
                                    configuration.id,
                                );
                                toast.success(`Created ${copy.name}`);
                                onSelect(copy.id);
                            } catch (error) {
                                toast.error(
                                    "Could not duplicate",
                                    errorMessage(error),
                                );
                            }
                        }}
                    >
                        <Copy className="size-4" /> Duplicate
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={!canManage}
                        onClick={() =>
                            run(
                                () =>
                                    archive.mutateAsync({
                                        id: configuration.id,
                                        archived: !configuration.archived,
                                    }),
                                configuration.archived
                                    ? "Context restored"
                                    : "Context archived",
                            )
                        }
                    >
                        {configuration.archived ? (
                            <>
                                <ArchiveRestore className="size-4" /> Restore
                            </>
                        ) : (
                            <>
                                <Archive className="size-4" /> Archive
                            </>
                        )}
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="instructions">
                <TabsList>
                    <TabsTrigger value="instructions">Instructions</TabsTrigger>
                    <TabsTrigger value="sources">Sources</TabsTrigger>
                    <TabsTrigger value="preview">Preview</TabsTrigger>
                    <TabsTrigger value="assignments">Assignments</TabsTrigger>
                </TabsList>

                <TabsContent value="instructions" className="space-y-3">
                    <label className="block space-y-1 text-sm">
                        <span className="font-medium">Description</span>
                        <Input
                            value={description}
                            disabled={readOnly}
                            onChange={event =>
                                setDescription(event.target.value)
                            }
                        />
                    </label>
                    <label className="block space-y-1 text-sm">
                        <span className="font-medium">Instructions</span>
                        <Textarea
                            rows={10}
                            value={instructions}
                            disabled={readOnly}
                            onChange={event =>
                                setInstructions(event.target.value)
                            }
                            placeholder="Tell the model how to use this context"
                        />
                    </label>
                    <label className="block space-y-1 text-sm">
                        <span className="font-medium">Token budget</span>
                        <Input
                            inputMode="numeric"
                            className="w-40"
                            placeholder="Default"
                            value={budget}
                            disabled={readOnly}
                            onChange={event => setBudget(event.target.value)}
                        />
                        {budgetInvalid ? (
                            <span className="text-xs text-destructive">
                                Enter a whole number of at least 100, or leave
                                empty
                            </span>
                        ) : null}
                    </label>
                </TabsContent>

                <TabsContent value="sources">
                    <SelectorEditor
                        value={selectors}
                        disabled={readOnly}
                        onChange={setSelectors}
                    />
                </TabsContent>

                <TabsContent value="preview">
                    <ComposedPreview input={draft} />
                </TabsContent>

                <TabsContent value="assignments">
                    <AssignmentsPanel
                        configuration={configuration}
                        canManage={canManage}
                    />
                </TabsContent>
            </Tabs>

            {!readOnly ? (
                <div className="sticky bottom-0 flex items-center gap-2 border-t border-border bg-background py-3">
                    <Button
                        onClick={save}
                        disabled={!dirty || budgetInvalid || update.isPending}
                    >
                        {update.isPending ? "Saving..." : "Save changes"}
                    </Button>
                    {dirty ? (
                        <Button
                            variant="ghost"
                            onClick={() => {
                                setDescription(configuration.description);
                                setInstructions(configuration.instructions);
                                setSelectors(configuration.selectors);
                                setBudget(
                                    configuration.maxTokens
                                        ? String(configuration.maxTokens)
                                        : "",
                                );
                            }}
                        >
                            Revert
                        </Button>
                    ) : null}
                    {dirty ? (
                        <span className="text-xs text-warning">
                            Unsaved changes
                        </span>
                    ) : null}
                </div>
            ) : configuration.archived ? (
                <p className="text-sm text-muted-foreground">
                    Archived contexts are read-only. Restore it to edit or
                    activate.
                </p>
            ) : null}
        </div>
    );
}
