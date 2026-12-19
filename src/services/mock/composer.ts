import type {
    ComposedContext,
    ComposedSegment,
    ContextSelector,
} from "@/services/ai/ai.types";
import { estimateTokens } from "@/services/mock/helpers";
import type { MockDb } from "@/services/mock/mock-db";

export const DEFAULT_TOKEN_BUDGET = 8000;

function folderSubtree(db: MockDb, folderId: string): Set<string> {
    const ids = new Set([folderId]);
    let grew = true;
    while (grew) {
        grew = false;
        for (const f of db.folders) {
            if (f.parentId && ids.has(f.parentId) && !ids.has(f.id)) {
                ids.add(f.id);
                grew = true;
            }
        }
    }
    return ids;
}

function describe(db: MockDb, selector: ContextSelector): string {
    switch (selector.kind) {
        case "Folder":
            return `Folder ${db.folders.find(f => f.id === selector.target)?.name ?? "(missing)"}`;
        case "File":
            return "File";
        case "Category":
            return `Category ${selector.target}`;
        default:
            return `Tag ${selector.target}`;
    }
}

function filesFor(db: MockDb, selector: ContextSelector) {
    switch (selector.kind) {
        case "Folder": {
            const ids = folderSubtree(db, selector.target);
            return db.files
                .filter(f => f.folderId && ids.has(f.folderId))
                .sort((a, b) => a.name.localeCompare(b.name));
        }
        case "File":
            return db.files.filter(f => f.id === selector.target);
        case "Category":
            return db.files.filter(f => f.category === selector.target);
        default:
            return db.files.filter(f => f.tags.includes(selector.target));
    }
}

/** Mock of the backend composer: ordered selectors, dedupe, token budget */
export function composeContext(
    db: MockDb,
    instructions: string,
    selectors: ContextSelector[],
    maxTokens: number | null): ComposedContext {
    const budget = maxTokens ?? DEFAULT_TOKEN_BUDGET;
    const instructionTokens = estimateTokens(instructions);
    const seen = new Set<string>();
    const segments: ComposedSegment[] = [];
    let used = instructionTokens;
    let truncated = false;
    const parts: string[] = instructions ? [instructions] : [];

    for (const selector of selectors) {
        for (const file of filesFor(db, selector)) {
            if (seen.has(file.id)) continue;
            seen.add(file.id);
            const versions = db.versions[file.id] ?? [];
            const text =
                file.kind === "text"
                    ? (versions[versions.length - 1]?.content ?? "")
                    : "";
            const tokens = estimateTokens(text);
            const fits = file.kind === "text" && used + tokens <= budget;
            if (file.kind === "text" && !fits) truncated = true;
            if (fits) {
                used += tokens;
                parts.push(`--- ${file.name} ---\n${text}`);
            }
            const folder = db.folders.find(f => f.id === file.folderId);
            segments.push({
                fileId: file.id,
                name: file.name,
                path: `${folder?.path ?? ""}/${file.name}`,
                selectedBy: describe(db, selector),
                tokens,
                included: fits,
            });
        }
    }
    return {
        segments,
        instructionTokens,
        totalTokens: used,
        budget,
        truncated,
        text: parts.join("\n\n"),
    };
}
