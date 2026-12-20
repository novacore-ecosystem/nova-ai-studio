# nova-ai-studio
AI Context Studio for AI models and routing, knowledge files, reusable contexts, and the context marketplace

## What it is for
Teams of a customer tenant use it to decide which AI model serves which application feature, keep the knowledge files the AI may use, combine files and instructions into reusable contexts, assign them to applications, and share or import context packages through a marketplace. Other apps only consume the result.

## Scope
**Owns:** AI providers and models, model routing, Knowledge Hub (virtual file manager), Context Studio, marketplace and packages, playground, usage and activity views.
**Does not own:** raw file storage (`storage service`), the content of websites (`nova-wcm`), user and role administration (`nova-account`).

## Place in NovaCore
Product app. Intended backend: the AI service through the gateway. Today every service is a mock behind interfaces in `src/services`; the UI is the contract the backend will follow.
Status: Mockup.

## Status

Mock-first prototype. All data comes from an in-memory mock backend (`src/services/**/mock`); nothing talks to a real backend yet.

## Stack

Next.js 15 (App Router), React 18, TypeScript strict, TanStack Query, react-hook-form + zod, Tailwind, shared packages from `frontend-foundation` and `frontend-nextjs` (shadcn).

## Run (WSL, Node 22, Yarn 4)

```bash
yarn install
cp .env.example .env.local   # AUTH_MODE=mock for local demo
yarn dev                     # http://localhost:3000
yarn typecheck && yarn lint && yarn test && yarn build
yarn format                  # prettier + eslint format rules
```

## Demo sign-in (`AUTH_MODE=mock`, never accepted in production builds)

| Account | Role | Access |
|---|---|---|
| `admin` | Admin | everything |
| `editor` | Content editor | manage contexts, no model config or publishing |
| `viewer` | Viewer | read-only |

Any non-empty password works. Use the profile menu to reset the demo data.

## Structure

`src/app` routes, `src/features/<name>` screens and queries, `src/services` contracts + mock adapters, `src/shared` shell, auth, UI and helpers.
