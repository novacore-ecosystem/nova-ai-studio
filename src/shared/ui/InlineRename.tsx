"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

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
    const [draft, setDraft] = useState(value);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const input = useRef<HTMLInputElement>(null);

    useEffect(
        () => {
            if (!editing) return;
            setDraft(value);
            setError(null);
            const handle = requestAnimationFrame(() => {
                input.current?.focus();
                const dot = value.lastIndexOf(".");
                input.current?.setSelectionRange(0, dot > 0 ? dot : value.length);
            });
            return () => cancelAnimationFrame(handle);
        },
        [editing, value]);

    if (!editing) return <span className={className}>{value}</span>;

    const commit = async () => {
        if (saving) return;
        const next = draft.trim();
        if (next === value) {
            onEditingChange(false);
            return;
        }
        const problem = !next
            ? "Name cannot be empty"
            : (validate?.(next) ?? null);
        if (problem) {
            setError(problem);
            return;
        }
        setSaving(true);
        try {
            await onCommit(next);
            onEditingChange(false);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not rename");
        } finally {
            setSaving(false);
        }
    };

    return (
        <span className="relative inline-flex min-w-0 flex-1 flex-col">
            <span className="flex items-center gap-1.5">
                <input
                    ref={input}
                    value={draft}
                    disabled={saving}
                    aria-label="Name"
                    aria-invalid={!!error}
                    onChange={e => {
                        setDraft(e.target.value);
                        setError(null);
                    }}
                    onClick={e => e.stopPropagation()}
                    onKeyDown={e => {
                        e.stopPropagation();
                        if (e.key === "Enter") void commit();
                        if (e.key === "Escape") onEditingChange(false);
                    }}
                    onBlur={() => {
                        if (!saving && !error) void commit();
                    }}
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
