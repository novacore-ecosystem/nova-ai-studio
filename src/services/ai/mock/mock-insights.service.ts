import type { InsightsService } from "@/services/ai/ai.service";
import type { UsageBreakdownRow, UsagePoint } from "@/services/ai/ai.types";
import { clone, delay, seededRandom } from "@/services/mock/helpers";
import { getDb } from "@/services/mock/mock-db";
import { SEED_BASE } from "@/services/mock/seed/time";

const DAY = 24 * 3600_000;

function buildDays(): UsagePoint[] {
    const random = seededRandom(20261219);
    return Array.from(
        { length: 30 },
        (_, i) => {
            const date = new Date(SEED_BASE - (29 - i) * DAY);
            const weekday = date.getUTCDay();
            const load = weekday === 0 || weekday === 6 ? 0.45 : 1;
            const requests = Math.round(
                (900 + random() * 700) * load * (1 + i / 90),
            );
            const inputTokens = requests * Math.round(1100 + random() * 500);
            const outputTokens = Math.round(inputTokens * (0.18 + random() * 0.08));
            const cost = (inputTokens * 2.2 + outputTokens * 9) / 1_000_000;
            return {
                date: date.toISOString().slice(0, 10),
                requests,
                inputTokens,
                outputTokens,
                cost: Math.round(cost * 100) / 100,
            };
        });
}

function split(
    total: UsagePoint[],
    parts: { key: string; label: string; share: number }[]): UsageBreakdownRow[] {
    const requests = total.reduce((s, d) => s + d.requests, 0);
    const tokens = total.reduce(
        (s, d) => s + d.inputTokens + d.outputTokens,
        0);
    const cost = total.reduce((s, d) => s + d.cost, 0);
    return parts.map(p => ({
        key: p.key,
        label: p.label,
        requests: Math.round(requests * p.share),
        tokens: Math.round(tokens * p.share),
        cost: Math.round(cost * p.share * 100) / 100,
    }));
}

export const mockInsightsService: InsightsService = {
    async getUsage() {
        await delay();
        const days = buildDays();
        const db = getDb();
        const modelShares = [0.34, 0.27, 0.19, 0.12, 0.05, 0.03];
        const models = db.models.filter(m => m.enabled).slice(0, 6);
        return {
            isSample: true,
            days,
            byModel: split(
                days,
                models.map((m, i) => ({
                    key: `${m.provider}/${m.model}`,
                    label: m.displayName,
                    share: modelShares[i] ?? 0.02,
                }))),
            byApplication: split(
                days,
                db.applications.map((a, i) => ({
                    key: a.key,
                    label: a.name,
                    share: [0.52, 0.31, 0.17][i] ?? 0.1,
                }))),
            byTask: split(
                days,
                db.profiles.map((p, i) => ({
                    key: p.key,
                    label: p.name,
                    share: [0.22, 0.14, 0.18, 0.37, 0.09][i] ?? 0.1,
                }))),
        };
    },

    async listActivity() {
        await delay();
        return clone(getDb().activity);
    },
};
