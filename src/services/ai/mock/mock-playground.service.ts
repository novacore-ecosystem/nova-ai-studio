import type { PlaygroundService } from "@/services/ai/ai.service";
import { composeContext } from "@/services/mock/composer";
import { delay, estimateTokens, MockError } from "@/services/mock/helpers";
import { getDb } from "@/services/mock/mock-db";

export const mockPlaygroundService: PlaygroundService = {
    async run(request) {
        const db = getDb();
        const model = db.models.find(
            m => m.provider === request.provider && m.model === request.model,
        );
        if (!model) throw new MockError("NotFound", "Choose a model first");
        if (!request.input.trim())
            throw new MockError("InputEmpty", "Write a message to test");

        const config = request.configurationId
            ? db.configurations.find(c => c.id === request.configurationId)
            : undefined;
        const context = config
            ? composeContext(
                  db,
                  config.instructions,
                  config.selectors,
                  config.maxTokens)
            : null;
        const started = Date.now();
        await delay(700, 1500);

        const sources =
            context?.segments.filter(s => s.included).map(s => s.name) ?? [];
        const lines = [
            "[Simulated response, no model was called]",
            "",
            `Model: ${model.displayName}`,
            context
                ? `Context: ${config!.name} (${sources.length} files, about ${context.totalTokens} tokens)`
                : "Context: none selected",
            "",
            `You asked: "${request.input.trim().slice(0, 160)}"`,
            sources.length
                ? `A real run would ground the answer in: ${sources.join(", ")}.`
                : "A real run would answer from the system instructions only.",
        ];
        const text = lines.join("\n");
        const inputTokens =
            estimateTokens(request.systemInstructions) +
            estimateTokens(request.input) +
            (context?.totalTokens ?? 0);
        const outputTokens = estimateTokens(text);
        return {
            isSimulated: true,
            text,
            inputTokens,
            outputTokens,
            contextTokens: context?.totalTokens ?? 0,
            latencyMs: Date.now() - started,
            estimatedCost:
                (inputTokens * model.inputPricePerMillion +
                    outputTokens * model.outputPricePerMillion) /
                1_000_000,
        };
    },
};
