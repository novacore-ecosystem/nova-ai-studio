"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import {
    Button,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    FormField,
    Input,
    PasswordInput,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useSaveCredentialMutation } from "@/features/ai-configuration/api/ai-configuration.queries";
import type { ProviderInfo } from "@/services/ai/ai.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

interface CredentialDialogProps {
    provider: ProviderInfo | null;
    onClose: () => void;
}

export function CredentialDialog({ provider, onClose }: CredentialDialogProps) {
    const toast = useToast();
    const save = useSaveCredentialMutation();
    const [secret, setSecret] = useState("");
    const [baseUrl, setBaseUrl] = useState("");
    const replacing = provider?.credential.status === "Configured";

    const close = () => {
        setSecret("");
        setBaseUrl("");
        save.reset();
        onClose();
    };

    const submit = async () => {
        if (!provider) return;
        try {
            await save.mutateAsync({ provider: provider.key, secret, baseUrl });
            toast.success(
                `${provider.name} key saved`,
                "Run a check to confirm it works");
            close();
        } catch {
            // shown inline below
        }
    };

    return (
        <Dialog
            open={!!provider}
            onOpenChange={open => (open ? undefined : close())}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {replacing ? "Replace" : "Add"} {provider?.name} key
                    </DialogTitle>
                    <DialogDescription>
                        {replacing
                            ? `The saved key ending ${provider?.credential.hint} stays hidden. Saving replaces it.`
                            : "The key is write-only: once saved it can never be displayed again."}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <FormField label="API key" htmlFor="provider-secret">
                        <PasswordInput
                            id="provider-secret"
                            autoComplete="off"
                            value={secret}
                            onChange={e => setSecret(e.target.value)}
                            placeholder="Paste the key"
                        />
                    </FormField>
                    <FormField
                        label="Custom endpoint (optional)"
                        htmlFor="provider-base-url"
                    >
                        <Input
                            id="provider-base-url"
                            value={baseUrl}
                            onChange={e => setBaseUrl(e.target.value)}
                            placeholder="https://"
                        />
                    </FormField>
                    <p className="flex gap-2 rounded-md bg-muted p-3 text-xs text-muted-foreground">
                        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                        Prototype note: nothing is sent anywhere. Only the last
                        four characters are kept to recognise the key.
                    </p>
                    {save.error ? (
                        <p role="alert" className="text-sm text-destructive">
                            {errorMessage(save.error)}
                        </p>
                    ) : null}
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={close}
                        disabled={save.isPending}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={() => void submit()}
                        loading={save.isPending}
                        disabled={!secret.trim()}
                    >
                        Save key
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
