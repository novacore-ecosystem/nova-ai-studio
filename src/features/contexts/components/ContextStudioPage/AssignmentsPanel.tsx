"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
    Badge,
    Button,
    Select,
    Switch,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    useApplicationsQuery,
    useAssignmentActiveMutation,
    useAssignmentsQuery,
    useConfigurationsQuery,
    useRemoveAssignmentMutation,
    useSaveAssignmentMutation,
} from "@/features/contexts/api/contexts.queries";
import { ANY_FEATURE, type ContextConfiguration } from "@/services/ai/ai.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

interface AssignmentsPanelProps {
    configuration: ContextConfiguration;
    canManage: boolean;
}

export function AssignmentsPanel({
    configuration,
    canManage,
}: AssignmentsPanelProps) {
    const toast = useToast();
    const applications = useApplicationsQuery().data ?? [];
    const assignments = useAssignmentsQuery().data ?? [];
    const configurations = useConfigurationsQuery().data ?? [];
    const save = useSaveAssignmentMutation();
    const toggle = useAssignmentActiveMutation();
    const remove = useRemoveAssignmentMutation();
    const [application, setApplication] = useState("");
    const [feature, setFeature] = useState(ANY_FEATURE);

    const mine = assignments.filter(
        a => a.configurationId === configuration.id,
    );
    const app = applications.find(a => a.key === application);
    const existing = assignments.find(
        a => a.application === application && a.feature === feature,
    );
    const replaced =
        existing && existing.configurationId !== configuration.id
            ? configurations.find(c => c.id === existing.configurationId)
            : null;

    const nameOf = (appKey: string, featureKey: string) => {
        const a = applications.find(x => x.key === appKey);
        const f = a?.features.find(x => x.key === featureKey);
        return `${a?.name ?? appKey} / ${featureKey === ANY_FEATURE ? "all features" : (f?.name ?? featureKey)}`;
    };

    const run = async (action: () => Promise<unknown>, done: string) => {
        try {
            await action();
            toast.success(done);
        } catch (error) {
            toast.error("Could not update", errorMessage(error));
        }
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                A context only reaches an application once it is assigned and
                switched on. New assignments start off so you can review them
                first.
            </p>
            <ul className="space-y-1.5">
                {mine.length === 0 ? (
                    <li className="rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
                        Not assigned to any application.
                    </li>
                ) : null}
                {mine.map(a => (
                    <li
                        key={a.id}
                        className="flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2 text-sm"
                    >
                        <span className="min-w-0 flex-1 truncate">
                            {nameOf(a.application, a.feature)}
                        </span>
                        <Badge variant={a.isActive ? "default" : "outline"}>
                            {a.isActive ? "Active" : "Off"}
                        </Badge>
                        <Switch
                            aria-label="Active"
                            checked={a.isActive}
                            disabled={
                                !canManage ||
                                (configuration.archived && !a.isActive)
                            }
                            onCheckedChange={isActive =>
                                run(
                                    () =>
                                        toggle.mutateAsync({
                                            id: a.id,
                                            isActive,
                                        }),
                                    isActive
                                        ? "Assignment switched on"
                                        : "Assignment switched off",
                                )
                            }
                        />
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Remove assignment"
                            disabled={!canManage}
                            onClick={() =>
                                run(
                                    () => remove.mutateAsync(a.id),
                                    "Assignment removed",
                                )
                            }
                        >
                            <Trash2 className="size-4" />
                        </Button>
                    </li>
                ))}
            </ul>

            {canManage ? (
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <Select
                            className="w-48"
                            value={application}
                            placeholder="Application"
                            onValueChange={value => {
                                setApplication(value);
                                setFeature(ANY_FEATURE);
                            }}
                            options={applications.map(a => ({
                                value: a.key,
                                label: a.name,
                            }))}
                        />
                        <Select
                            className="w-48"
                            value={feature}
                            disabled={!app}
                            onValueChange={setFeature}
                            options={[
                                { value: ANY_FEATURE, label: "All features" },
                                ...(app?.features ?? []).map(f => ({
                                    value: f.key,
                                    label: f.name,
                                })),
                            ]}
                        />
                        <Button
                            size="sm"
                            disabled={!application || save.isPending}
                            onClick={() =>
                                run(
                                    () =>
                                        save.mutateAsync({
                                            application,
                                            feature,
                                            configurationId: configuration.id,
                                            maxTokens: null,
                                            isActive: false,
                                        }),
                                    "Assigned, switched off until you turn it on",
                                )
                            }
                        >
                            <Plus className="size-4" /> Assign
                        </Button>
                    </div>
                    {replaced ? (
                        <p className="text-xs text-warning">
                            This replaces &quot;{replaced.name}&quot; for that
                            feature.
                        </p>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}
