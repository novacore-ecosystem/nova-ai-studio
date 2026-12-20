"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@novacore-ecosystem/frontend-foundation";

const STORAGE_KEY = "nova.locale";
const SUPPORTED: Locale[] = ["en", "vi", "zh-CN"];

/** Locale choice of the suite, kept in the browser; screens stay English until translated */
export function useLocalePreference() {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(
    () => {
      const stored = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
      if (stored && SUPPORTED.includes(stored)) setLocaleState(stored);
    },
    []);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      window.localStorage.setItem(STORAGE_KEY, next);
    },
    []);

  return { locale, setLocale };
}
