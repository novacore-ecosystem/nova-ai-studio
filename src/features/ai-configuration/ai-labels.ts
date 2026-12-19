import type { StatusTone } from "@novacore-ecosystem/frontend-next-shadcn";

import type {
    ModelCapability,
    ModelTier,
    VerificationState,
} from "@/services/ai/ai.types";

export const TIER_TONE: Record<ModelTier, StatusTone> = {
    Economy: "success",
    Standard: "info",
    Advanced: "warning",
    Premium: "destructive",
};

export const CAPABILITY_LABEL: Record<ModelCapability, string> = {
    chat: "Chat",
    vision: "Vision",
    tools: "Tools",
    json: "JSON",
    reasoning: "Reasoning",
};

export const VERIFICATION_LABEL: Record<VerificationState, string> = {
    Unverified: "Not checked",
    SimulatedOk: "Check passed (simulated)",
    SimulatedFailed: "Check failed (simulated)",
};

export const TIERS: ModelTier[] = [
    "Economy",
    "Standard",
    "Advanced",
    "Premium",
];
