import { describe, expect, it } from "vitest";

import { en } from "@/shared/i18n/messages/en";
import { vi } from "@/shared/i18n/messages/vi";

function flatten(node: object, prefix = ""): Record<string, string> {
  return Object.entries(node).reduce<Record<string, string>>(
    (all, [key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return typeof value === "string"
        ? { ...all, [path]: value }
        : { ...all, ...flatten(value, path) };
    },
    {});
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]).sort();

describe(
  "app messages",
  () => {
    const english = flatten(en);
    const vietnamese = flatten(vi);

    it(
      "has the same keys in both languages",
      () => {
        expect(Object.keys(vietnamese).sort()).toEqual(Object.keys(english).sort());
      });

    it(
      "has no empty text",
      () => {
        const empty = Object.entries({ ...english, ...vietnamese })
          .filter(([, text]) => !text.trim())
          .map(([key]) => key);
        expect(empty).toEqual([]);
      });

    it(
      "keeps the same placeholders in both languages",
      () => {
        const mismatched = Object.keys(english).filter(
          key =>
            placeholders(english[key]).join() !==
        placeholders(vietnamese[key] ?? "").join(),
        );
        expect(mismatched).toEqual([]);
      });
  });
