"use client";

import { useTranslation } from "@novacore-ecosystem/frontend-next-shadcn";

/** Translator of the active language; keys come from `messages/` */
export function useT() {
  return useTranslation().t;
}

export type Translator = ReturnType<typeof useT>;
