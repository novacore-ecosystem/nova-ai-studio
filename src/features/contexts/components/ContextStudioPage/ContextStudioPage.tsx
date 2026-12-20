"use client";

import { Plus } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { ContextEditor } from "@/features/contexts/components/ContextStudioPage/ContextEditor";
import { InlineRename } from "@/shared/ui";
import { useT } from "@/shared/i18n";
import { useContextStudioPage } from "./useContextStudioPage";

export function ContextStudioPage() {
  const t = useT();
  const {
    canManage,
    query,
    create,
    rename,
    renamingId,
    setRenamingId,
    showArchived,
    setShowArchived,
    selected,
    select,
    createNew,
    visible,
  } = useContextStudioPage();

  return (
    <>
      <PageHeader
        title={t("contexts.title")}
        description={t("contexts.pageDescription")}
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
                onChange={event => setShowArchived(event.target.checked)}
              />
              {t("contexts.showArchived")}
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
                        canManage && setRenamingId(config.id)
                      }
                    >
                      <InlineRename
                        value={config.name}
                        editing={renamingId === config.id}
                        onEditingChange={editing =>
                          setRenamingId(editing ? config.id : null)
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
                        {config.description || t("contexts.noDescription")}
                      </span>
                    </button>
                    {config.archived ? (
                      <Badge variant="secondary">
                        {t("contexts.archivedBadge")}
                      </Badge>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            {visible.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("contexts.noContexts")}
              </p>
            ) : null}
            <p className="text-xs text-muted-foreground">
              {t("contexts.renameHint")}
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
                title={t("contexts.emptyTitle")}
                description={t("contexts.emptyDescription")}
              />
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
