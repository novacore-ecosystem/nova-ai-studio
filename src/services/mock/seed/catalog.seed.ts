import type {
    ApplicationDefinition,
    ModelDefinition,
    PackageCategory,
    ProviderInfo,
    TaskProfile,
} from "@/services/ai/ai.types";
import type { CategoryDefinition } from "@/services/storage/storage.types";

const EMPTY_CREDENTIAL = {
    status: "NotConfigured" as const,
    hint: "",
    baseUrl: "",
    verification: "Unverified" as const,
    verifiedAt: null,
    updatedAt: null,
};

export function seedProviders(): ProviderInfo[] {
    return [
        {
            key: "openai",
            name: "OpenAI",
            description: "GPT family for chat, vision and tools.",
            platformManaged: true,
            enabled: true,
            credential: { ...EMPTY_CREDENTIAL },
        },
        {
            key: "anthropic",
            name: "Anthropic",
            description: "Claude family for long context and reasoning.",
            platformManaged: true,
            enabled: true,
            credential: {
                status: "Configured",
                hint: "x7Qa",
                baseUrl: "",
                verification: "SimulatedOk",
                verifiedAt: "2026-12-12T08:30:00.000Z",
                updatedAt: "2026-12-12T08:29:00.000Z",
            },
        },
        {
            key: "google",
            name: "Google",
            description: "Gemini family for multimodal workloads.",
            platformManaged: true,
            enabled: false,
            credential: { ...EMPTY_CREDENTIAL },
        },
        {
            key: "azure-openai",
            name: "Azure OpenAI",
            description: "OpenAI models hosted in your Azure tenant.",
            platformManaged: false,
            enabled: false,
            credential: { ...EMPTY_CREDENTIAL },
        },
        {
            key: "mistral",
            name: "Mistral",
            description: "Efficient open-weight and hosted models.",
            platformManaged: false,
            enabled: false,
            credential: { ...EMPTY_CREDENTIAL },
        },
    ];
}

export function seedModels(): ModelDefinition[] {
    const m = (
        provider: string,
        model: string,
        displayName: string,
        tier: ModelDefinition["tier"],
        capabilities: ModelDefinition["capabilities"],
        contextWindow: number,
        maxOutputTokens: number,
        inputPricePerMillion: number,
        outputPricePerMillion: number,
        enabled = true): ModelDefinition => ({
        provider,
        model,
        displayName,
        tier,
        capabilities,
        contextWindow,
        maxOutputTokens,
        inputPricePerMillion,
        outputPricePerMillion,
        enabled,
    });
    return [
        m(
            "openai",
            "gpt-mini",
            "GPT Mini",
            "Economy",
            ["chat", "json"],
            128000,
            16000,
            0.15,
            0.6),
        m(
            "openai",
            "gpt-standard",
            "GPT Standard",
            "Standard",
            ["chat", "vision", "tools", "json"],
            128000,
            16000,
            2.5,
            10),
        m(
            "openai",
            "gpt-reasoning",
            "GPT Reasoning",
            "Premium",
            ["chat", "tools", "json", "reasoning"],
            200000,
            100000,
            15,
            60),
        m(
            "anthropic",
            "claude-haiku",
            "Claude Haiku",
            "Economy",
            ["chat", "vision", "tools", "json"],
            200000,
            8000,
            0.8,
            4),
        m(
            "anthropic",
            "claude-sonnet",
            "Claude Sonnet",
            "Advanced",
            ["chat", "vision", "tools", "json", "reasoning"],
            200000,
            64000,
            3,
            15),
        m(
            "anthropic",
            "claude-opus",
            "Claude Opus",
            "Premium",
            ["chat", "vision", "tools", "json", "reasoning"],
            200000,
            32000,
            15,
            75),
        m(
            "google",
            "gemini-flash",
            "Gemini Flash",
            "Economy",
            ["chat", "vision", "json"],
            1000000,
            8000,
            0.1,
            0.4),
        m(
            "google",
            "gemini-pro",
            "Gemini Pro",
            "Advanced",
            ["chat", "vision", "tools", "json", "reasoning"],
            1000000,
            64000,
            1.25,
            10),
        m(
            "azure-openai",
            "azure-gpt-standard",
            "Azure GPT Standard",
            "Standard",
            ["chat", "tools", "json"],
            128000,
            16000,
            2.5,
            10),
        m(
            "mistral",
            "mistral-small",
            "Mistral Small",
            "Economy",
            ["chat", "json"],
            32000,
            8000,
            0.2,
            0.6),
        m(
            "mistral",
            "mistral-large",
            "Mistral Large",
            "Advanced",
            ["chat", "tools", "json"],
            128000,
            16000,
            2,
            6,
            false),
    ];
}

export function seedProfiles(): TaskProfile[] {
    return [
        {
            key: "general",
            name: "General",
            description: "Basic AI interactions",
            tier: "Standard",
        },
        {
            key: "address-matching",
            name: "Address Matching",
            description: "Address and information matching",
            tier: "Economy",
        },
        {
            key: "text-editing",
            name: "Text Editing",
            description: "Small writing improvements",
            tier: "Economy",
        },
        {
            key: "customer-care",
            name: "Customer Care",
            description: "Customer support conversations",
            tier: "Advanced",
        },
        {
            key: "complex-reasoning",
            name: "Complex Reasoning",
            description: "More demanding analysis tasks",
            tier: "Premium",
        },
    ];
}

export function seedApplications(): ApplicationDefinition[] {
    return [
        {
            key: "customer-portal",
            name: "Customer Portal",
            description: "Self-service portal for shoppers",
            features: [
                {
                    key: "support-chat",
                    name: "Support chat",
                    description: "Answers customer questions",
                    profile: "customer-care",
                },
                {
                    key: "order-summary",
                    name: "Order summary",
                    description: "Summarises order history",
                    profile: "general",
                },
            ],
        },
        {
            key: "order-management",
            name: "Order Management",
            description: "Back-office order handling",
            features: [
                {
                    key: "address-match",
                    name: "Address match",
                    description: "Matches delivery addresses",
                    profile: "address-matching",
                },
                {
                    key: "fraud-review",
                    name: "Fraud review",
                    description: "Explains risky orders",
                    profile: "complex-reasoning",
                },
            ],
        },
        {
            key: "content-studio",
            name: "Content Studio",
            description: "Product copy and campaigns",
            features: [
                {
                    key: "copy-polish",
                    name: "Copy polish",
                    description: "Improves short texts",
                    profile: "text-editing",
                },
                {
                    key: "campaign-brief",
                    name: "Campaign brief",
                    description: "Drafts campaign briefs",
                    profile: "general",
                },
            ],
        },
    ];
}

export function seedCategories(): CategoryDefinition[] {
    return [
        {
            key: "policy",
            name: "Policy",
            description: "Rules the AI must follow",
        },
        {
            key: "guideline",
            name: "Guideline",
            description: "How to behave and respond",
        },
        {
            key: "product",
            name: "Product",
            description: "Facts about products",
        },
        {
            key: "operations",
            name: "Operations",
            description: "Internal procedures and codes",
        },
        {
            key: "brand",
            name: "Brand",
            description: "Voice, tone and vocabulary",
        },
        {
            key: "reference",
            name: "Reference",
            description: "Lookup tables and data",
        },
    ];
}

export function seedPackageCategories(): PackageCategory[] {
    return [
        { key: "customer-care", name: "Customer Care" },
        { key: "operations", name: "Operations" },
        { key: "writing", name: "Writing & Brand" },
        { key: "product", name: "Product" },
        { key: "compliance", name: "Compliance" },
        { key: "sales", name: "Sales" },
    ];
}
