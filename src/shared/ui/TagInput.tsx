"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface TagInputProps {
    value: string[];
    onChange: (tags: string[]) => void;
    suggestions?: string[];
    placeholder?: string;
    disabled?: boolean;
}

/** Chips with an input; Enter or comma adds, Backspace removes the last */
export function TagInput({
    value,
    onChange,
    suggestions = [],
    placeholder = "Add tag",
    disabled,
}: TagInputProps) {
    const [draft, setDraft] = useState("");
    const normalized = (text: string) =>
        text.trim().toLowerCase().replace(/\s+/g, "-");

    const add = (raw: string) => {
        const tag = normalized(raw);
        setDraft("");
        if (!tag || value.includes(tag)) return;
        onChange([...value, tag]);
    };

    const matches = draft
        ? suggestions
              .filter(s => s.includes(normalized(draft)) && !value.includes(s))
              .slice(0, 5)
        : [];

    return (
        <div className="relative">
            <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1 focus-within:ring-1 focus-within:ring-ring">
                {value.map(tag => (
                    <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                    >
                        {tag}
                        {disabled ? null : (
                            <button
                                type="button"
                                aria-label={`Remove ${tag}`}
                                onClick={() =>
                                    onChange(value.filter(t => t !== tag))
                                }
                                className="text-muted-foreground hover:text-foreground"
                            >
                                <X className="size-3" />
                            </button>
                        )}
                    </span>
                ))}
                <input
                    value={draft}
                    disabled={disabled}
                    placeholder={value.length ? "" : placeholder}
                    aria-label={placeholder}
                    onChange={e => setDraft(e.target.value)}
                    onKeyDown={e => {
                        if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            add(draft);
                        } else if (
                            e.key === "Backspace" &&
                            !draft &&
                            value.length
                        ) {
                            onChange(value.slice(0, -1));
                        }
                    }}
                    onBlur={() => add(draft)}
                    className="h-6 min-w-[6rem] flex-1 bg-transparent text-sm outline-none"
                />
            </div>
            {matches.length ? (
                <ul className="absolute z-30 mt-1 w-full overflow-hidden rounded-md border border-border bg-popover text-sm shadow-md">
                    {matches.map(match => (
                        <li key={match}>
                            <button
                                type="button"
                                onMouseDown={e => e.preventDefault()}
                                onClick={() => add(match)}
                                className="w-full px-3 py-1.5 text-left hover:bg-accent"
                            >
                                {match}
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
        </div>
    );
}
