"use client";

import { useMemo, useState } from "react";

import {
    ANY_FEATURE,
    type ModelSelection,
    type RoutingOverride,
} from "@/services/ai/ai.types";
import {
    resolveApplication,
    resolveFeature,
    resolveTenantDefault,
    useResolutionInput,
    type Resolution,
} from "@/features/ai-configuration";
import {
    useRemoveOverrideMutation,
    useSaveOverrideMutation,
} from "@/features/model-routing/api/routing.queries";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

export interface RoutingTarget {
    application: string;
    /** `*` targets the whole application */
    feature: string;
}

export interface RoutingNode {
    target: RoutingTarget;
    label: string;
    description: string;
    profileName: string | null;
    resolution: Resolution;
    override: RoutingOverride | undefined;
    depth: 0 | 1;
}

const sameTarget = (a: RoutingTarget | null, b: RoutingTarget) =>
    !!a && a.application === b.application && a.feature === b.feature;

export function useModelRoutingPage() {
    const toast = useToast();
    const { input, isLoading, isError, refetch } = useResolutionInput();
    const save = useSaveOverrideMutation();
    const remove = useRemoveOverrideMutation();
    const [selected, setSelected] = useState<RoutingTarget | null>(null);
    const [draft, setDraft] = useState<ModelSelection | null>(null);

    const tenant = useMemo(
        () => (input ? resolveTenantDefault(input) : null),
        [input]);

    const nodes = useMemo<RoutingNode[]>(
        () => {
            if (!input) return [];
            return input.applications.flatMap(app => {
                const appTarget = { application: app.key, feature: ANY_FEATURE };
                const appNode: RoutingNode = {
                    target: appTarget,
                    label: app.name,
                    description: app.description,
                    profileName: null,
                    resolution: resolveApplication(input, app.key),
                    override: input.overrides.find(
                        o => o.application === app.key && o.feature === ANY_FEATURE,
                    ),
                    depth: 0,
                };
                const features = app.features.map<RoutingNode>(feature => ({
                    target: { application: app.key, feature: feature.key },
                    label: feature.name,
                    description: feature.description,
                    profileName:
                    input.profiles.find(p => p.key === feature.profile)?.name ??
                    null,
                    resolution: resolveFeature(input, app.key, feature.key),
                    override: input.overrides.find(
                        o => o.application === app.key && o.feature === feature.key,
                    ),
                    depth: 1,
                }));
                return [appNode, ...features];
            });
        },
        [input]);

    const current =
        nodes.find(n => selected && sameTarget(selected, n.target)) ?? null;

    const select = (target: RoutingTarget | null) => {
        setSelected(target);
        const node = nodes.find(n => target && sameTarget(target, n.target));
        setDraft(
            node?.override ? structuredClone(node.override.selection) : null,
        );
    };

    const startOverride = () => {
        if (!current) return;
        setDraft(structuredClone(current.resolution.selection));
    };

    const saveOverride = async () => {
        if (!current || !draft) return;
        try {
            await save.mutateAsync({ ...current.target, selection: draft });
            toast.success(
                "Override saved",
                `${current.label} now uses its own model`);
        } catch (e) {
            toast.error("Could not save", errorMessage(e));
        }
    };

    const revert = async () => {
        if (!current?.override) {
            setDraft(null);
            return;
        }
        try {
            await remove.mutateAsync(current.override.id);
            setDraft(null);
            toast.success(
                "Override removed",
                `${current.label} inherits again`);
        } catch (e) {
            toast.error("Could not remove", errorMessage(e));
        }
    };

    const dirty =
        !!current &&
        !!draft &&
        JSON.stringify(draft) !==
            JSON.stringify(current.override?.selection ?? null);

    return {
        input,
        tenant,
        nodes,
        current,
        selected,
        select,
        draft,
        setDraft,
        startOverride,
        saveOverride,
        revert,
        dirty,
        isLoading,
        isError,
        refetch,
        saving: save.isPending,
        removing: remove.isPending,
        overrideCount: input?.overrides.length ?? 0,
    };
}
