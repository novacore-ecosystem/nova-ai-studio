"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  useCommandPalette,
  type ApplicationDefinition,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { authService } from "@/features/auth";
import { resetDb } from "@/services/mock/mock-db";
import { useSessionUser } from "@/shared/auth";
import { useT } from "@/shared/i18n";
import { APP } from "@/shared/layout/app-config";
import { buildBreadcrumb, buildNavigation } from "@/shared/layout/navigation";
import { useSidebarPreferences } from "@/shared/layout/useSidebarPreferences";
import { useThemeMode } from "@/shared/theme";
import { useToast } from "@/shared/toast";

export function useAppShell() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const toast = useToast();
  const user = useSessionUser();
  const { theme, toggleTheme } = useThemeMode();
  const palette = useCommandPalette();
  const preferences = useSidebarPreferences();
  const [signingOut, setSigningOut] = useState(false);
  const groups = useMemo(() => buildNavigation(t), [t]);
  const breadcrumbItems = buildBreadcrumb(pathname, t);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await authService.logout();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  const resetDemoData = () => {
    resetDb();
    toast.info(t("shell.demoReset"), t("shell.demoReloading"));
    setTimeout(() => window.location.reload(), 600);
  };

  const openApplication = (application: ApplicationDefinition) => {
    if (application.id === APP.id) return;

    window.open(application.href, "_blank", "noopener");
  };

  const navigateTo = (href?: string) => {
    if (href) router.push(href);
  };

  return {
    pathname,
    user,
    isDark: theme === "dark",
    toggleTheme,
    palette,
    preferences,
    signingOut,
    groups,
    breadcrumbItems,
    signOut,
    resetDemoData,
    openApplication,
    navigateTo,
  };
}
