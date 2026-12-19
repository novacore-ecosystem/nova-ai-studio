"use client";

import { useCallback } from "react";
import { useAdminTheme } from "@novacore-ecosystem/frontend-next-shadcn";

import {
    writeStoredTheme,
    type ThemeChoice,
} from "@/shared/theme/theme-storage";

/** The one place a theme choice is applied and persisted — header menu and Settings both go through it. */
export function useThemeMode() {
    const { effectiveMode, setThemeConfig } = useAdminTheme();

    const setTheme = useCallback(
        (theme: ThemeChoice) => {
            setThemeConfig(prev => ({ ...prev, mode: theme }));
            writeStoredTheme(theme);
        },
        [setThemeConfig]);

    const toggleTheme = useCallback(
        () => setTheme(effectiveMode === "dark" ? "light" : "dark"),
        [effectiveMode, setTheme]);

    return { theme: effectiveMode, setTheme, toggleTheme };
}
