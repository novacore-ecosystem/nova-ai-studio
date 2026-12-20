"use client";

import { useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  AdminProvider,
  I18nProvider,
  NOVACORE_ADMIN_THEME,
  TooltipProvider,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useLocalePreference } from "@/shared/i18n/useLocalePreference";
import { APP_MESSAGES } from "@/shared/i18n/messages";
import { createQueryClient } from "@/shared/lib/query/client";
import { ToastProvider } from "@/shared/toast";
import { resolveInitialTheme } from "@/shared/theme";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  const [theme] = useState(() => ({
    ...NOVACORE_ADMIN_THEME,
    mode: resolveInitialTheme(),
  }));
  const { locale, setLocale } = useLocalePreference();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider
        locale={locale}
        onLocaleChange={setLocale}
        translations={APP_MESSAGES}
      >
        <AdminProvider theme={theme}>
          <TooltipProvider>
            <ToastProvider>{children}</ToastProvider>
          </TooltipProvider>
        </AdminProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
