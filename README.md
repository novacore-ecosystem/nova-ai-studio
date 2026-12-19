# nova-ai-studio
A centralized AI workspace for configuring AI models, managing knowledge contexts, organizing reusable resources, and discovering, creating, and sharing AI-powered knowledge packages across the NovaCore ecosystem.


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
