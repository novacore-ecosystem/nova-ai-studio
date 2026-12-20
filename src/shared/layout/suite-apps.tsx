import type { ApplicationDefinition } from "@novacore-ecosystem/frontend-next-shadcn";

/**
 * Mock of the per-tenant app manifest. Later the tenant service serves it;
 * until then the URLs come from env with local defaults
 */
const url = (value: string | undefined, fallback: string) => value ?? fallback;

export const SUITE_APPS: ApplicationDefinition[] = [
  {
    id: "account",
    name: "Nova Account",
    shortName: "Account",
    description: "Team, roles and plan",
    href: url(process.env.NEXT_PUBLIC_ACCOUNT_URL, "http://localhost:3003"),
  },
  {
    id: "wcm",
    name: "Nova WCM",
    shortName: "WCM",
    description: "Website content",
    href: url(process.env.NEXT_PUBLIC_WCM_URL, "http://localhost:3002"),
  },
  {
    id: "cs",
    name: "Nova CS",
    shortName: "Customer Support",
    description: "Chat, requests and email",
    href: url(process.env.NEXT_PUBLIC_CS_URL, "http://localhost:3004"),
  },
  {
    id: "ai-studio",
    name: "Nova AI Studio",
    shortName: "AI Studio",
    description: "Models, knowledge and contexts",
    href: url(process.env.NEXT_PUBLIC_AI_STUDIO_URL, "http://localhost:3005"),
  },
  {
    id: "oms",
    name: "Nova OMS",
    shortName: "OMS",
    description: "Orders and stock",
    href: url(process.env.NEXT_PUBLIC_OMS_URL, "http://localhost:3006"),
  },
  {
    id: "console",
    name: "Nova Console",
    shortName: "Console",
    description: "Platform administration",
    href: url(process.env.NEXT_PUBLIC_CONSOLE_URL, "http://localhost:3001"),
  },
];
