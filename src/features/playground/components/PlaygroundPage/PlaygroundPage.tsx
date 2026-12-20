"use client";

import { Play } from "lucide-react";
import {
  Badge,
  Button,
  ContentPanel,
  PageHeader,
  Select,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { ComposedPreview } from "@/features/contexts/components/ContextStudioPage/ComposedPreview";
import { formatMoney, formatTokens } from "@/shared/lib/format";
import { SampleDataBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";
import { usePlaygroundPage, NO_CONTEXT } from "./usePlaygroundPage";

export function PlaygroundPage() {
  const t = useT();
  const {
    models,
    configurations,
    modelKey,
    setModelKey,
    contextId,
    setContextId,
    system,
    setSystem,
    input,
    setInput,
    result,
    model,
    provider,
    run,
    draft,
  } = usePlaygroundPage();

  return (
    <>
      <PageHeader
        title={t("playground.title")}
        description={t("playground.description")}
        status={<SampleDataBadge label={t("playground.simulated")} />}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <ContentPanel className="space-y-3">
          <h2 className="font-semibold">{t("playground.request")}</h2>
          <div className="space-y-3 text-sm">
            <div className="space-y-1">
              <span className="font-medium">{t("playground.model")}</span>
              <Select
                value={modelKey}
                placeholder={t("playground.chooseModel")}
                onValueChange={setModelKey}
                options={models.map(m => ({
                  value: `${m.provider}/${m.model}`,
                  label: `${m.displayName} (${m.provider})`,
                }))}
              />
              {model ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Badge variant="secondary">{model.tier}</Badge>
                  {model.capabilities.map(c => (
                    <Badge key={c} variant="outline">
                      {c}
                    </Badge>
                  ))}
                  <span className="text-xs text-muted-foreground">
                    {t("playground.window", {
                      size: formatTokens(model.contextWindow),
                    })}
                  </span>
                </div>
              ) : null}
              {provider && provider.credential.status !== "Configured" ? (
                <p className="text-xs text-warning">
                  {t("playground.noKey", { name: provider.name })}
                </p>
              ) : null}
            </div>
            <div className="space-y-1">
              <span className="font-medium">{t("playground.context")}</span>
              <Select
                value={contextId}
                onValueChange={setContextId}
                options={[
                  { value: NO_CONTEXT, label: t("playground.noContext") },
                  ...configurations.map(c => ({
                    value: c.id,
                    label: c.name,
                  })),
                ]}
              />
            </div>
            <label className="block space-y-1">
              <span className="font-medium">{t("playground.system")}</span>
              <Textarea
                rows={3}
                value={system}
                onChange={event => setSystem(event.target.value)}
                placeholder={t("playground.systemPlaceholder")}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">{t("playground.message")}</span>
              <Textarea
                rows={5}
                value={input}
                onChange={event => setInput(event.target.value)}
                onKeyDown={event => {
                  if ((event.ctrlKey || event.metaKey) && event.key === "Enter")
                    run.mutate();
                }}
              />
            </label>
            <Button
              onClick={() => run.mutate()}
              disabled={!model || !input.trim() || run.isPending}
            >
              <Play className="size-4" />
              {run.isPending ? t("playground.running") : t("playground.run")}
            </Button>
          </div>
        </ContentPanel>

        <div className="space-y-4">
          <ContentPanel className="space-y-3">
            <h2 className="font-semibold">{t("playground.response")}</h2>
            {result ? (
              <div className="space-y-3 text-sm">
                <pre className="whitespace-pre-wrap rounded-md bg-muted p-3 text-xs">
                  {result.text}
                </pre>
                <dl className="grid grid-cols-2 gap-y-1 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-muted-foreground">
                      {t("playground.input")}
                    </dt>
                    <dd>{formatTokens(result.inputTokens)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">
                      {t("playground.output")}
                    </dt>
                    <dd>{formatTokens(result.outputTokens)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">
                      {t("playground.context")}
                    </dt>
                    <dd>{formatTokens(result.contextTokens)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">
                      {t("playground.estCost")}
                    </dt>
                    <dd>{formatMoney(result.estimatedCost)}</dd>
                  </div>
                </dl>
                <p className="text-xs text-muted-foreground">
                  {t("playground.latency", { ms: result.latencyMs })}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("playground.runHint")}
              </p>
            )}
          </ContentPanel>
          <ContentPanel className="space-y-3">
            <h2 className="font-semibold">{t("playground.contextPreview")}</h2>
            {draft ? (
              <ComposedPreview input={draft} />
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("playground.chooseContext")}
              </p>
            )}
          </ContentPanel>
        </div>
      </div>
    </>
  );
}
