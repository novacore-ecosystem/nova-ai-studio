"use client";

import { useState } from "react";
import { KeyRound, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import {
    Badge,
    Button,
    ConfirmDialog,
    EmptyState,
    ErrorState,
    Skeleton,
    StatusBadge,
    Switch,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
    useProviderEnabledMutation,
    useProvidersQuery,
    useRemoveCredentialMutation,
    useVerifyCredentialMutation,
} from "@/features/ai-configuration/api/ai-configuration.queries";
import { VERIFICATION_LABEL } from "@/features/ai-configuration/ai-labels";
import { CredentialDialog } from "@/features/ai-configuration/components/AiConfigurationPage/CredentialDialog";
import type { ProviderInfo } from "@/services/ai/ai.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { formatDateTime } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";

function verificationBadge(provider: ProviderInfo) {
    const { verification } = provider.credential;
    const tone =
        verification === "SimulatedOk"
            ? "success"
            : verification === "SimulatedFailed"
              ? "destructive"
              : "neutral";
    return <StatusBadge label={VERIFICATION_LABEL[verification]} tone={tone} />;
}

export function ProvidersPanel() {
    const toast = useToast();
    const canManage = useCan()(Permissions.Config.Manage);
    const query = useProvidersQuery();
    const toggle = useProviderEnabledMutation();
    const verify = useVerifyCredentialMutation();
    const remove = useRemoveCredentialMutation();
    const [editing, setEditing] = useState<ProviderInfo | null>(null);
    const [removing, setRemoving] = useState<ProviderInfo | null>(null);

    if (query.isLoading)
        return (
            <div className="grid gap-4 md:grid-cols-2">
                {[0, 1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-44 rounded-lg" />
                ))}
            </div>
        );
    if (query.isError)
        return <ErrorState onRetry={() => void query.refetch()} />;
    const providers = query.data ?? [];
    if (providers.length === 0)
        return <EmptyState title="No providers in the catalog" />;

    const runVerify = async (provider: ProviderInfo) => {
        try {
            const result = await verify.mutateAsync(provider.key);
            if (result.credential.verification === "SimulatedOk")
                toast.success(
                    "Check passed",
                    "Simulated: no request reached the provider");
            else
                toast.error(
                    "Check failed",
                    "Simulated result for the demo key ending 0000");
        } catch (e) {
            toast.error("Could not run the check", errorMessage(e));
        }
    };

    return (
        <>
            <div className="grid gap-4 lg:grid-cols-2">
                {providers.map(provider => {
                    const configured =
                        provider.credential.status === "Configured";
                    return (
                        <section
                            key={provider.key}
                            className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4"
                        >
                            <header className="flex items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-semibold">
                                        {provider.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        {provider.description}
                                    </p>
                                </div>
                                <label className="flex items-center gap-2 text-sm">
                                    <span className="text-muted-foreground">
                                        {provider.enabled
                                            ? "Enabled"
                                            : "Disabled"}
                                    </span>
                                    <Switch
                                        checked={provider.enabled}
                                        disabled={
                                            !canManage || toggle.isPending
                                        }
                                        aria-label={`Enable ${provider.name}`}
                                        onCheckedChange={enabled =>
                                            toggle.mutate({
                                                key: provider.key,
                                                enabled,
                                            })
                                        }
                                    />
                                </label>
                            </header>

                            <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
                                <dt className="text-muted-foreground">
                                    Platform key
                                </dt>
                                <dd>
                                    {provider.platformManaged ? (
                                        <Badge variant="info">Available</Badge>
                                    ) : (
                                        <Badge variant="secondary">
                                            Not offered
                                        </Badge>
                                    )}
                                </dd>
                                <dt className="text-muted-foreground">
                                    Your key
                                </dt>
                                <dd className="flex flex-wrap items-center gap-2">
                                    {configured ? (
                                        <>
                                            <span className="font-mono text-xs">
                                                ••••••••
                                                {provider.credential.hint}
                                            </span>
                                            {verificationBadge(provider)}
                                        </>
                                    ) : (
                                        <Badge variant="outline">
                                            Not configured
                                        </Badge>
                                    )}
                                </dd>
                                {configured && provider.credential.updatedAt ? (
                                    <>
                                        <dt className="text-muted-foreground">
                                            Saved
                                        </dt>
                                        <dd>
                                            {formatDateTime(
                                                provider.credential.updatedAt,
                                            )}
                                        </dd>
                                    </>
                                ) : null}
                            </dl>

                            {canManage ? (
                                <footer className="mt-auto flex flex-wrap gap-2">
                                    <Button
                                        size="sm"
                                        variant={
                                            configured ? "outline" : "primary"
                                        }
                                        onClick={() => setEditing(provider)}
                                    >
                                        <KeyRound className="size-4" />
                                        {configured ? "Replace key" : "Add key"}
                                    </Button>
                                    {configured ? (
                                        <>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                loading={
                                                    verify.isPending &&
                                                    verify.variables ===
                                                        provider.key
                                                }
                                                onClick={() =>
                                                    void runVerify(provider)
                                                }
                                            >
                                                {provider.credential
                                                    .verification ===
                                                "SimulatedFailed" ? (
                                                    <ShieldAlert className="size-4" />
                                                ) : (
                                                    <ShieldCheck className="size-4" />
                                                )}
                                                Check key (simulated)
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() =>
                                                    setRemoving(provider)
                                                }
                                            >
                                                <Trash2 className="size-4" />
                                                Remove
                                            </Button>
                                        </>
                                    ) : null}
                                </footer>
                            ) : null}
                        </section>
                    );
                })}
            </div>
            <CredentialDialog
                provider={editing}
                onClose={() => setEditing(null)}
            />
            <ConfirmDialog
                open={!!removing}
                onOpenChange={open => (open ? undefined : setRemoving(null))}
                title={`Remove the ${removing?.name} key?`}
                description="Features routed to this provider with your own key will stop working until another key is saved."
                confirmLabel="Remove key"
                loading={remove.isPending}
                onConfirm={async () => {
                    if (!removing) return;
                    await remove.mutateAsync(removing.key);
                    toast.success(`${removing.name} key removed`);
                    setRemoving(null);
                }}
            />
        </>
    );
}
