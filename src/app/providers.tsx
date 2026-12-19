"use client";

import { useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import {
    AdminProvider,
    I18nProvider,
    NOVACORE_ADMIN_THEME,
    TooltipProvider,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { createQueryClient } from "@/shared/lib/query/client";
import { ToastProvider } from "@/shared/toast";
import { resolveInitialTheme } from "@/shared/theme";

export function Providers({ children }: { children: ReactNode }) {
    const [queryClient] = useState(createQueryClient);
    const [theme] = useState(() => ({
        ...NOVACORE_ADMIN_THEME,
        mode: resolveInitialTheme(),
    }));

    return (
        <QueryClientProvider client={queryClient}>
            <I18nProvider locale="en">
                <AdminProvider theme={theme}>
                    <TooltipProvider>
                        <ToastProvider>{children}</ToastProvider>
                    </TooltipProvider>
                </AdminProvider>
            </I18nProvider>
        </QueryClientProvider>
    );
}
