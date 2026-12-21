"use client";

import { useState, type KeyboardEvent } from "react";
import { Eye, PenLine, Columns2 } from "lucide-react";
import { Textarea } from "@novacore-ecosystem/frontend-next-shadcn";

import { useT } from "@/shared/i18n";
import { MarkdownPreview } from "@/shared/ui";

type Mode = "source" | "split" | "preview";

const MODES: { mode: Mode; icon: typeof Eye }[] = [
  { mode: "source", icon: PenLine },
  { mode: "split", icon: Columns2 },
  { mode: "preview", icon: Eye },
];

interface EditorSurfaceProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
}

export const isMarkdown = (name: string) => /\.(md|markdown)$/i.test(name);

/** Text editor; markdown files get a source / preview switch, other types stay plain */
export function EditorSurface({
  name,
  value,
  onChange,
  onSave,
}: EditorSurfaceProps) {
  const t = useT();
  const markdown = isMarkdown(name);
  const [mode, setMode] = useState<Mode>("source");
  const active = markdown ? mode : "source";

  const keyDown = (event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.key !== "s") return;

    event.preventDefault();
    onSave();
  };

  const lines = value === "" ? 0 : value.split("\n").length;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {markdown
            ? t("knowledge.editor.markdown")
            : t("knowledge.editor.plainText")}
        </span>
        {markdown ? (
          <div
            role="group"
            aria-label={t("knowledge.editor.viewMode")}
            className="inline-flex rounded-md border border-border p-0.5"
          >
            {MODES.map(({ mode: item, icon: Icon }) => (
              <button
                key={item}
                type="button"
                aria-pressed={active === item}
                onClick={() => setMode(item)}
                className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs ${
                  active === item
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                <Icon className="size-3.5" />
                {t(`knowledge.editor.${item}`)}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div
        className={`grid min-h-0 flex-1 gap-3 ${
          active === "split" ? "grid-cols-2" : "grid-cols-1"
        }`}
      >
        {active !== "preview" ? (
          <Textarea
            aria-label={t("knowledge.dialogs.fileContent")}
            value={value}
            spellCheck={false}
            onChange={event => onChange(event.target.value)}
            onKeyDown={keyDown}
            className="scroll-thin min-h-0 resize-none font-mono text-sm"
          />
        ) : null}
        {active !== "source" ? (
          <div className="scroll-thin min-h-0 overflow-y-auto rounded-md border border-border bg-card p-4">
            {value.trim() ? (
              <MarkdownPreview text={value} />
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("knowledge.editor.emptyPreview")}
              </p>
            )}
          </div>
        ) : null}
      </div>

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>
          {t("knowledge.editor.stats", { lines, chars: value.length })}
        </span>
        <span>{t("knowledge.editor.shortcut")}</span>
      </div>
    </div>
  );
}
