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
import { useT } from "@/shared/i18n";

interface CredentialDialogProps {
  provider: ProviderInfo | null;
  onClose: () => void;
}

export function CredentialDialog({ provider, onClose }: CredentialDialogProps) {
  const t = useT();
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
        t("aicfg.keySaved", { name: provider.name }),
        t("aicfg.keySaveNote"),
      );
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
            {replacing
              ? t("aicfg.replaceTitle", { name: provider?.name ?? "" })
              : t("aicfg.addTitle", { name: provider?.name ?? "" })}
          </DialogTitle>
          <DialogDescription>
            {replacing
              ? t("aicfg.replaceNote", { hint: provider?.credential.hint ?? "" })
              : t("aicfg.writeOnly")}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <FormField label={t("aicfg.apiKey")} htmlFor="provider-secret">
            <PasswordInput
              id="provider-secret"
              autoComplete="off"
              value={secret}
              onChange={e => setSecret(e.target.value)}
              placeholder={t("aicfg.pasteKey")}
            />
          </FormField>
          <FormField
            label={t("aicfg.endpoint")}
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
            {t("aicfg.prototypeNote")}
          </p>
          {save.error ? (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage(save.error)}
            </p>
          ) : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={save.isPending}>
            {t("aicfg.cancel")}
          </Button>
          <Button
            onClick={() => void submit()}
            loading={save.isPending}
            disabled={!secret.trim()}
          >
            {t("aicfg.saveKey")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
