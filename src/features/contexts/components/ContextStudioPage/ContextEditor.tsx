"use client";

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

import { AssignmentsPanel } from "@/features/contexts/components/ContextStudioPage/AssignmentsPanel";
import { ComposedPreview } from "@/features/contexts/components/ContextStudioPage/ComposedPreview";
import { SelectorEditor } from "@/features/contexts/components/ContextStudioPage/SelectorEditor";
import type { ContextConfiguration } from "@/services/ai/ai.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useT } from "@/shared/i18n";
import { useContextEditor } from "./useContextEditor";

export interface ContextEditorProps {
  configuration: ContextConfiguration;
  canManage: boolean;
  onSelect: (id: string) => void;
}

export function ContextEditor(props: ContextEditorProps) {
  const t = useT();
  const { configuration, canManage, onSelect } = props;
  const {
    toast,
    update,
    archive,
    duplicate,
    readOnly,
    description,
    setDescription,
    instructions,
    setInstructions,
    selectors,
    setSelectors,
    budget,
    setBudget,
    budgetInvalid,
    dirty,
    draft,
    run,
    save,
  } = useContextEditor(props);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">{configuration.name}</h2>
        <Badge variant="outline">v{configuration.version}</Badge>
        {configuration.archived ? (
          <Badge variant="secondary">{t("contexts.archivedBadge")}</Badge>
        ) : null}
        {configuration.sourcePackage ? (
          <Badge variant="secondary">
            {t("contexts.from", { name: configuration.sourcePackage })}
          </Badge>
        ) : null}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/playground?context=${configuration.id}`}>
              <TestTube2 className="size-4" /> {t("contexts.playground")}
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!canManage}
            onClick={async () => {
              try {
                const copy = await duplicate.mutateAsync(configuration.id);
                toast.success(t("contexts.created", { name: copy.name }));
                onSelect(copy.id);
              } catch (error) {
                toast.error(t("contexts.duplicateFailed"), errorMessage(error));
              }
            }}
          >
            <Copy className="size-4" /> {t("contexts.duplicate")}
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
                  ? t("contexts.restored")
                  : t("contexts.archived"),
              )
            }
          >
            {configuration.archived ? (
              <>
                <ArchiveRestore className="size-4" /> {t("contexts.restore")}
              </>
            ) : (
              <>
                <Archive className="size-4" /> {t("contexts.archive")}
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="instructions">
        <TabsList>
          <TabsTrigger value="instructions">
            {t("contexts.tabInstructions")}
          </TabsTrigger>
          <TabsTrigger value="sources">{t("contexts.tabSources")}</TabsTrigger>
          <TabsTrigger value="preview">{t("contexts.tabPreview")}</TabsTrigger>
          <TabsTrigger value="assignments">
            {t("contexts.tabAssignments")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="instructions" className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">{t("contexts.description")}</span>
            <Input
              value={description}
              disabled={readOnly}
              onChange={event => setDescription(event.target.value)}
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">{t("contexts.tabInstructions")}</span>
            <Textarea
              rows={10}
              value={instructions}
              disabled={readOnly}
              onChange={event => setInstructions(event.target.value)}
              placeholder={t("contexts.instructionsPlaceholder")}
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">{t("contexts.tokenBudget")}</span>
            <Input
              inputMode="numeric"
              className="w-40"
              placeholder={t("contexts.default")}
              value={budget}
              disabled={readOnly}
              onChange={event => setBudget(event.target.value)}
            />
            {budgetInvalid ? (
              <span className="text-xs text-destructive">
                {t("contexts.budgetInvalid")}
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
            {update.isPending ? t("contexts.saving") : t("contexts.save")}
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
              {t("contexts.revert")}
            </Button>
          ) : null}
          {dirty ? (
            <span className="text-xs text-warning">
              {t("contexts.unsaved")}
            </span>
          ) : null}
        </div>
      ) : configuration.archived ? (
        <p className="text-sm text-muted-foreground">
          {t("contexts.archivedReadOnly")}
        </p>
      ) : null}
    </div>
  );
}
