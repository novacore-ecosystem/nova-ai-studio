"use client";

import { Loader2 } from "lucide-react";

import { useInlineRename } from "./useInlineRename";

interface InlineRenameProps {
  value: string;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  /** Resolves when saved; a rejection keeps the editor open with the message */
  onCommit: (name: string) => Promise<unknown>;
  /** Local check run before saving; return a message to block */
  validate?: (name: string) => string | null;
  className?: string;
}

/** Name that turns into an input: Enter saves, Escape cancels */
export function InlineRename({
  value,
  editing,
  onEditingChange,
  onCommit,
  validate,
  className,
}: InlineRenameProps) {
  const {
    inputRef,
    label,
    draft,
    error,
    saving,
    onDraftChange,
    onKeyDown,
    onBlur,
  } = useInlineRename({ value, editing, onEditingChange, onCommit, validate });

  if (!editing) return <span className={className}>{value}</span>;

  return (
    <span className="relative inline-flex min-w-0 flex-1 flex-col">
      <span className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          value={draft}
          disabled={saving}
          aria-label={label}
          aria-invalid={!!error}
          onChange={e => onDraftChange(e.target.value)}
          onClick={e => e.stopPropagation()}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          className={`h-7 min-w-0 flex-1 rounded border bg-background px-2 text-sm outline-none focus:ring-1 ${error ? "border-destructive focus:ring-destructive" : "border-input focus:ring-ring"} ${className ?? ""}`}
        />
        {saving ? (
          <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />
        ) : null}
      </span>
      {error ? (
        <span role="alert" className="mt-0.5 text-xs text-destructive">
          {error}
        </span>
      ) : null}
    </span>
  );
}
