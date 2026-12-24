"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Select,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useAllFilesQuery,
  useCategoriesQuery,
  useFoldersQuery,
  useTagsQuery,
} from "@/features/knowledge/api/knowledge.queries";
import type { ContextSelector, SelectorKind } from "@/services/ai/ai.types";
import { useT } from "@/shared/i18n";

interface SelectorEditorProps {
  value: ContextSelector[];
  disabled: boolean;
  onChange: (selectors: ContextSelector[]) => void;
}

const KINDS: { value: SelectorKind; label: string }[] = [
  { value: "Folder", label: "contexts.kindFolder" },
  { value: "File", label: "contexts.kindFile" },
  { value: "Category", label: "contexts.kindCategory" },
  { value: "Tag", label: "contexts.kindTag" },
];

let counter = 0;

/** Stable fallback so memo dependencies do not change every render */
const EMPTY: never[] = [];

export function SelectorEditor({
  value,
  disabled,
  onChange,
}: SelectorEditorProps) {
  const t = useT();
  const folders = useFoldersQuery().data ?? EMPTY;
  const files = useAllFilesQuery().data ?? EMPTY;
  const categories = useCategoriesQuery().data ?? EMPTY;
  const tags = useTagsQuery().data ?? EMPTY;
  const [kind, setKind] = useState<SelectorKind>("Folder");
  const [target, setTarget] = useState("");

  const options = useMemo(
    () => {
      const used = new Set(value.filter(s => s.kind === kind).map(s => s.target));
      const all =
      kind === "Folder"
        ? folders.map(f => ({ value: f.id, label: f.path }))
        : kind === "File"
          ? files.map(f => ({ value: f.id, label: f.name }))
          : kind === "Category"
            ? categories.map(c => ({ value: c.key, label: c.name }))
            : tags.map(t => ({ value: t, label: t }));
      return all.filter(o => !used.has(o.value));
    },
    [kind, value, folders, files, categories, tags]);

  const label = (selector: ContextSelector) => {
    switch (selector.kind) {
      case "Folder":
        return (
          folders.find(f => f.id === selector.target)?.path ??
          t("contexts.deletedFolder")
        );
      case "File":
        return (
          files.find(f => f.id === selector.target)?.name ??
          t("contexts.deletedFile")
        );
      case "Category":
        return (
          categories.find(c => c.key === selector.target)?.name ??
          selector.target
        );
      default:
        return selector.target;
    }
  };

  const add = () => {
    if (!target) return;

    counter += 1;
    onChange([...value, { id: `new-${Date.now()}-${counter}`, kind, target }]);
    setTarget("");
  };

  const move = (index: number, delta: number) => {
    const next = [...value];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item!);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {t("contexts.sourcesHint")}
      </p>
      <ul className="space-y-1.5">
        {value.length === 0 ? (
          <li className="rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
            {t("contexts.noSources")}
          </li>
        ) : null}
        {value.map((selector, index) => (
          <li
            key={selector.id}
            className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm"
          >
            <Badge variant="secondary">{selector.kind}</Badge>
            <span className="min-w-0 flex-1 truncate">{label(selector)}</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("contexts.moveUp")}
              disabled={disabled || index === 0}
              onClick={() => move(index, -1)}
            >
              <ArrowUp className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("contexts.moveDown")}
              disabled={disabled || index === value.length - 1}
              onClick={() => move(index, 1)}
            >
              <ArrowDown className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("contexts.removeSource")}
              disabled={disabled}
              onClick={() => onChange(value.filter(s => s.id !== selector.id))}
            >
              <Trash2 className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <Select
          className="w-32"
          value={kind}
          disabled={disabled}
          onValueChange={next => {
            setKind(next as SelectorKind);
            setTarget("");
          }}
          options={KINDS.map(k => ({ ...k, label: t(k.label) }))}
        />
        <Select
          className="min-w-[14rem] flex-1"
          value={target}
          disabled={disabled}
          placeholder={t("contexts.chooseKind", {
            kind: t(
              KINDS.find(k => k.value === kind)?.label ?? "",
            ).toLowerCase(),
          })}
          onValueChange={setTarget}
          options={options}
        />
        <Button size="sm" onClick={add} disabled={disabled || !target}>
          <Plus className="size-4" /> {t("contexts.add")}
        </Button>
      </div>
    </div>
  );
}
