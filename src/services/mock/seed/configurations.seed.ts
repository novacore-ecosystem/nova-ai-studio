import type { ContextConfiguration } from "@/services/ai/ai.types";
import { ago } from "@/services/mock/seed/time";

export function buildConfigurations(): ContextConfiguration[] {
    return [
        {
            id: "ctx-care",
            name: "Customer Care Assistant",
            description:
                "Answers shopper questions with care policies and product facts.",
            instructions:
                "You are the Acme Retail support assistant. Follow the guidelines, quote policies exactly and never promise refunds before verification.",
            selectors: [
                { id: "sel-1", kind: "Folder", target: "fld-care" },
                { id: "sel-2", kind: "File", target: "fil-policy-refund" },
                { id: "sel-3", kind: "File", target: "fil-policy-shipping" },
                { id: "sel-4", kind: "File", target: "fil-product-knowledge" },
            ],
            maxTokens: 6000,
            version: 4,
            archived: false,
            sourcePackage: "",
            createdAt: ago(600),
            updatedAt: ago(12),
        },
        {
            id: "ctx-address",
            name: "Address Matching",
            description:
                "Rules and carrier codes for matching delivery addresses.",
            instructions:
                "Return a JSON object with the matched address and a confidence between 0 and 1.",
            selectors: [
                { id: "sel-5", kind: "File", target: "fil-ops-address" },
                { id: "sel-6", kind: "Tag", target: "logistics" },
            ],
            maxTokens: 3000,
            version: 2,
            archived: false,
            sourcePackage: "",
            createdAt: ago(400),
            updatedAt: ago(60),
        },
        {
            id: "ctx-brand",
            name: "Brand Copy Editor",
            description: "Keeps product copy on brand.",
            instructions:
                "Rewrite the text keeping the brand voice. Do not add claims.",
            selectors: [
                { id: "sel-7", kind: "Category", target: "brand" },
                { id: "sel-8", kind: "File", target: "fil-care-style" },
            ],
            maxTokens: null,
            version: 1,
            archived: false,
            sourcePackage: "",
            createdAt: ago(200),
            updatedAt: ago(200),
        },
        {
            id: "ctx-legacy",
            name: "Legacy Returns Bot",
            description: "Old returns flow, kept for reference.",
            instructions: "Answer returns questions using the 2024 policy.",
            selectors: [
                { id: "sel-9", kind: "File", target: "fil-policy-refund-old" },
            ],
            maxTokens: 1500,
            version: 3,
            archived: true,
            sourcePackage: "",
            createdAt: ago(3000),
            updatedAt: ago(1500),
        },
    ];
}
