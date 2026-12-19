import { describe, expect, it } from "vitest";

import { formatBytes, formatMoney, pluralize } from "@/shared/lib/format";

describe(
    "formatBytes",
    () => {
        it(
            "keeps small values in bytes",
            () => {
                expect(formatBytes(512)).toBe("512 B");
            });

        it(
            "scales to KB and MB",
            () => {
                expect(formatBytes(2048)).toBe("2.0 KB");
                expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
            });
    });

describe(
    "pluralize",
    () => {
        it(
            "adds an s except for one",
            () => {
                expect(pluralize(1, "file")).toBe("1 file");
                expect(pluralize(3, "file")).toBe("3 files");
            });
    });

describe(
    "formatMoney",
    () => {
        it(
            "shows more digits for small amounts",
            () => {
                expect(formatMoney(0.0123)).toBe("$0.0123");
                expect(formatMoney(12.5)).toBe("$12.50");
            });
    });
