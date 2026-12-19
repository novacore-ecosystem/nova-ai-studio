"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastTone = "success" | "error" | "info";

interface ToastItem {
    id: number;
    tone: ToastTone;
    title: string;
    description?: string;
}

interface ToastApi {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
    info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const TONE_STYLE: Record<ToastTone, string> = {
    success: "text-success",
    error: "text-destructive",
    info: "text-info",
};

const TONE_ICON = {
    success: CheckCircle2,
    error: AlertCircle,
    info: Info,
} as const;

let counter = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<ToastItem[]>([]);

    const dismiss = useCallback(
        (id: number) => {
            setItems(list => list.filter(item => item.id !== id));
        },
        []);

    const push = useCallback(
        (
            tone: ToastTone,
            title: string,
            description?: string) => {
            counter += 1;
            const id = counter;
            setItems(list => [
                ...list.slice(-3),
                { id, tone, title, description },
            ]);
            setTimeout(() => dismiss(id), tone === "error" ? 7000 : 4000);
        },
        [dismiss]);

    const api = useMemo<ToastApi>(
        () => ({
            success: (title, description) =>
                push("success", title, description),
            error: (title, description) => push("error", title, description),
            info: (title, description) => push("info", title, description),
        }),
        [push]);

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div
                aria-live="polite"
                className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[22rem] max-w-[calc(100vw-2rem)] flex-col gap-2"
            >
                {items.map(item => {
                    const Icon = TONE_ICON[item.tone];
                    return (
                        <div
                            key={item.id}
                            role={item.tone === "error" ? "alert" : "status"}
                            className="pointer-events-auto flex items-start gap-3 rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-lg animate-in fade-in-0 slide-in-from-bottom-2"
                        >
                            <Icon
                                className={`mt-0.5 size-4 shrink-0 ${TONE_STYLE[item.tone]}`}
                            />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium">
                                    {item.title}
                                </p>
                                {item.description ? (
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {item.description}
                                    </p>
                                ) : null}
                            </div>
                            <button
                                type="button"
                                aria-label="Dismiss"
                                onClick={() => dismiss(item.id)}
                                className="text-muted-foreground hover:text-foreground"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast(): ToastApi {
    const api = useContext(ToastContext);
    if (!api) throw new Error("useToast must be used within ToastProvider");
    return api;
}
