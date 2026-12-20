"use client";

import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Select,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import type { PackageDraft } from "@/services/ai/ai.types";
import { formatBytes, formatTokens } from "@/shared/lib/format";
import { useT } from "@/shared/i18n";
import { TagInput } from "@/shared/ui";

import { useDraftEditor } from "./useDraftEditor";

interface DraftEditorProps {
  /** `null` closes, `"new"` starts an empty draft */
  draft: PackageDraft | "new" | null;
  onClose: () => void;
}

export function DraftEditor({ draft, onClose }: DraftEditorProps) {
  const t = useT();
  const {
    existing,
    categories,
    visible,
    totalBytes,
    approxTokens,
    busy,
    versionInvalid,
    step,
    setStep,
    name,
    setName,
    description,
    setDescription,
    category,
    setCategory,
    tags,
    setTags,
    instructions,
    setInstructions,
    fileIds,
    filter,
    setFilter,
    version,
    setVersion,
    notes,
    setNotes,
    toggle,
    saveDraft,
    publishNow,
  } = useDraftEditor(draft, onClose);

  return (
    <Dialog open={!!draft} onOpenChange={open => !open && !busy && onClose()}>
      <DialogContent className="max-w-2xl">
        {step === "edit" ? (
          <>
            <DialogHeader>
              <DialogTitle>
                {existing ? t("market.editDraft") : t("market.newDraft")}
              </DialogTitle>
              <DialogDescription>{t("market.draftHint")}</DialogDescription>
            </DialogHeader>
            <div className="grid max-h-[60vh] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span className="font-medium">{t("market.name")}</span>
                <Input value={name} onChange={e => setName(e.target.value)} />
              </label>
              <div className="space-y-1 text-sm">
                <span className="font-medium">{t("market.category")}</span>
                <Select
                  value={category}
                  onValueChange={setCategory}
                  options={categories.map(c => ({
                    value: c.key,
                    label: c.name,
                  }))}
                />
              </div>
              <label className="space-y-1 text-sm sm:col-span-2">
                <span className="font-medium">
                  {t("market.descriptionLabel")}
                </span>
                <Textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </label>
              <div className="space-y-1 text-sm sm:col-span-2">
                <span className="font-medium">{t("market.tags")}</span>
                <TagInput value={tags} onChange={setTags} />
              </div>
              <label className="space-y-1 text-sm sm:col-span-2">
                <span className="font-medium">Instructions</span>
                <Textarea
                  rows={3}
                  value={instructions}
                  onChange={e => setInstructions(e.target.value)}
                />
              </label>
              <div className="space-y-1 text-sm sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {t("market.filesCount", { count: fileIds.length })}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t(
"market.sizeTokens",
{
                      size: formatBytes(totalBytes),
                      tokens: formatTokens(approxTokens),
                    })}
                  </span>
                </div>
                <Input
                  placeholder={t("market.filterFiles")}
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                />
                <ul className="max-h-40 space-y-0.5 overflow-y-auto rounded-md border border-border p-1">
                  {visible.map(file => (
                    <li key={file.id}>
                      <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-accent/40">
                        <Checkbox
                          checked={fileIds.includes(file.id)}
                          onCheckedChange={() => toggle(file.id)}
                        />
                        <span className="min-w-0 flex-1 truncate">
                          {file.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatBytes(file.sizeBytes)}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                {t("market.cancel")}
              </Button>
              <Button
                variant="outline"
                onClick={saveDraft}
                disabled={!name.trim() || busy}
              >
                {t("market.saveDraft")}
              </Button>
              <Button
                onClick={() => setStep("publish")}
                disabled={
                  !name.trim() || !description.trim() || fileIds.length === 0
                }
              >
                {t("market.publishDots")}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{t("market.publishTitle", { name })}</DialogTitle>
              <DialogDescription>
                {t("market.publishHint", { count: fileIds.length })}
              </DialogDescription>
            </DialogHeader>
            <label className="space-y-1 text-sm">
              <span className="font-medium">{t("market.version")}</span>
              <Input
                className="w-40"
                value={version}
                onChange={e => setVersion(e.target.value)}
              />
              {versionInvalid ? (
                <span className="block text-xs text-destructive">
                  {t("market.versionInvalid")}
                </span>
              ) : null}
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">{t("market.releaseNotes")}</span>
              <Textarea
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </label>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setStep("edit")}
                disabled={busy}
              >
                {t("market.back")}
              </Button>
              <Button onClick={publishNow} disabled={versionInvalid || busy}>
                {busy
                  ? t("market.publishing")
                  : t("market.publishVersion", { version })}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

