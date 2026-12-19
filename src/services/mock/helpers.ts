/** Error raised by mock adapters; mirrors the shape of a backend failure */
export class MockError extends Error {
    constructor(
        public readonly code: string,
        message: string) {
        super(message);
        this.name = "MockError";
    }
}

export function delay(min = 90, max = 260): Promise<void> {
    const ms = min + Math.random() * (max - min);
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function nowIso(): string {
    return new Date().toISOString();
}

/** Rough estimate used by the mock composer: one token per four characters */
export function estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
}

export function clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
}

export function fileKindOf(contentType: string, name: string) {
    const lower = name.toLowerCase();
    if (contentType.startsWith("image/")) return "image" as const;
    if (contentType === "application/pdf" || lower.endsWith(".pdf"))
        return "pdf" as const;
    const isText =
        contentType.startsWith("text/") ||
        contentType === "application/json" ||
        /\.(md|txt|csv|json|yaml|yml|xml|html|log)$/.test(lower);
    return isText ? ("text" as const) : ("binary" as const);
}

/** Small deterministic generator so sample charts stay stable */
export function seededRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 0xffffffff;
    };
}
