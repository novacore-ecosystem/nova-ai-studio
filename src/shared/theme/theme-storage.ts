export type ThemeChoice = "light" | "dark";

export const THEME_STORAGE_KEY = "nova-ai-studio.theme";

export function parseTheme(raw: unknown): ThemeChoice | null {
    return raw === "light" || raw === "dark" ? raw : null;
}

export function readStoredTheme(): ThemeChoice | null {
    try {
        return parseTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
        return null;
    }
}

export function writeStoredTheme(theme: ThemeChoice): void {
    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Private mode / blocked storage: the choice still applies for this page view.
    }
}

function getSystemTheme(): ThemeChoice {
    return typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

/** Saved choice first; a first-time visitor (or an unreadable/invalid saved value) follows the OS preference once. */
export function resolveInitialTheme(): ThemeChoice {
    if (typeof window === "undefined") return "light";
    return readStoredTheme() ?? getSystemTheme();
}

/**
 * Runs in `<head>` before first paint so the `dark` class is on `<html>` before hydration — the
 * shared package's static `:root`/`.dark` CSS variable defaults then paint the right theme with no
 * flash. Must stay in sync with `resolveInitialTheme` (same key, same fallback order).
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}})();`;
