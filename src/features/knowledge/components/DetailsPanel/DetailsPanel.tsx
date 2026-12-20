"use client";

import { PenLine } from "lucide-react";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  RelativeTime,
  Select,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useAuditQuery,
  useClassifyMutation,
  useUsageQuery,
  useVersionsQuery,
} from "@/features/knowledge/api/knowledge.queries";
import type {
  CategoryDefinition,
  ResourceFile,
} from "@/services/storage/storage.types";
import { useT } from "@/shared/i18n";
import { errorMessage } from "@/shared/lib/error-message";
import { formatBytes, formatDateTime } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";
import { DialogBody, SCROLL_DIALOG, TagInput } from "@/shared/ui";

interface DetailsPanelProps {
  file: ResourceFile | null;
  categories: CategoryDefinition[];
  tagSuggestions: string[];
  canManage: boolean;
  onClose: () => void;
  onEdit: (file: ResourceFile) => void;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Body({
  file,
  categories,
  tagSuggestions,
  canManage,
  onEdit,
}: Omit<DetailsPanelProps, "file" | "onClose"> & { file: ResourceFile }) {
  const t = useT();
  const toast = useToast();
  const classify = useClassifyMutation();
  const versions = useVersionsQuery(file.id);
  const audit = useAuditQuery(file.id);
  const usage = useUsageQuery([file.id]);
  const used = usage.data?.[0];

  const update = async (category: string, tags: string[]) => {
    try {
      await classify.mutateAsync({ id: file.id, category, tags });
    } catch (error) {
      toast.error(t("knowledge.details.updateFailed"), errorMessage(error));
    }
  };

  return (
    <div className="space-y-5 p-4 text-sm">
      <dl className="grid grid-cols-[6rem_1fr] gap-y-1.5">
        <dt className="text-muted-foreground">{t("knowledge.details.path")}</dt>
        <dd className="break-all">{file.name}</dd>
        <dt className="text-muted-foreground">{t("knowledge.details.type")}</dt>
        <dd>{file.contentType}</dd>
        <dt className="text-muted-foreground">{t("knowledge.details.size")}</dt>
        <dd>{formatBytes(file.sizeBytes)}</dd>
        <dt className="text-muted-foreground">
          {t("knowledge.details.version")}
        </dt>
        <dd>v{file.currentVersion}</dd>
        <dt className="text-muted-foreground">
          {t("knowledge.details.updated")}
        </dt>
        <dd>
          {t("knowledge.details.updatedBy", {
            when: formatDateTime(file.updatedAt),
            who: file.updatedBy,
          })}
        </dd>
        {file.sourcePackage ? (
          <>
            <dt className="text-muted-foreground">
              {t("knowledge.details.importedFrom")}
            </dt>
            <dd>{file.sourcePackage}</dd>
          </>
        ) : null}
      </dl>

      {file.kind === "text" ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(file)}
          disabled={!canManage}
        >
          <PenLine className="size-4" /> {t("knowledge.details.editContent")}
        </Button>
      ) : null}

      <Section title={t("knowledge.details.classification")}>
        <Select
          value={file.category || "none"}
          disabled={!canManage}
          onValueChange={value =>
            update(value === "none" ? "" : value, file.tags)
          }
          options={[
            { value: "none", label: t("knowledge.details.noCategory") },
            ...categories.map(c => ({
              value: c.key,
              label: c.name,
            })),
          ]}
        />
        <TagInput
          value={file.tags}
          suggestions={tagSuggestions}
          disabled={!canManage}
          onChange={tags => update(file.category, tags)}
        />
      </Section>

      <Section title={t("knowledge.details.usedBy")}>
        {used && (used.configurations.length || used.packages.length) ? (
          <div className="flex flex-wrap gap-1.5">
            {used.configurations.map(c => (
              <Badge key={c.id} variant="secondary">
                {c.name}
              </Badge>
            ))}
            {used.packages.map(p => (
              <Badge key={p.id} variant="outline">
                {t("knowledge.details.package", { name: p.name })}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">
            {t("knowledge.details.notUsed")}
          </p>
        )}
      </Section>

      <Section title={t("knowledge.details.versions")}>
        <ul className="space-y-1">
          {(versions.data ?? []).map(v => (
            <li key={v.versionNo} className="flex justify-between gap-2">
              <span>
                v{v.versionNo}{" "}
                <span className="text-muted-foreground">{v.note}</span>
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatDateTime(v.committedAt)}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("knowledge.details.history")}>
        <ul className="space-y-1">
          {(audit.data ?? []).slice(0, 8).map(a => (
            <li key={a.id} className="text-xs">
              <b>{a.action}</b> {t("knowledge.details.by", { actor: a.actor })}{" "}
              <span className="text-muted-foreground">
                <RelativeTime date={a.at} />
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

/** Popup with everything about one file */
export function DetailsPanel(props: DetailsPanelProps) {
  const t = useT();
  const { file, onClose } = props;

  return (
    <Dialog open={!!file} onOpenChange={open => !open && onClose()}>
      <DialogContent className={`${SCROLL_DIALOG} max-w-2xl`}>
        <DialogHeader className="shrink-0 border-b border-border p-4 pr-10">
          <DialogTitle className="truncate">{file?.name}</DialogTitle>
          <DialogDescription>{t("knowledge.details.title")}</DialogDescription>
        </DialogHeader>
        <DialogBody>{file ? <Body {...props} file={file} /> : null}</DialogBody>
      </DialogContent>
    </Dialog>
  );
}
