# GitHub Copilot Repository Instructions

Follow [AGENTS.md](../AGENTS.md) and [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) as the canonical project reference.

Key conventions for code suggestions and reviews:
- Next.js 15 App Router + React 19 + TypeScript + Tailwind CSS v3 + Prisma 6 + Auth.js v5 (`next-auth@5.0.0-beta.32`).
- Keep `src/lib/auth.config.ts` and `src/middleware.ts` strictly Edge-compatible (no Prisma or Node-only modules).
- Enforce role authorization in API routes using `requireRole(...)` from `src/lib/rbac.ts`.
- Keep auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`) wrapped in `AuthShell` from `src/components/AuthBackdrop.tsx`.
- Never hardcode secrets or remove validation schemas (`zod`) on API route inputs.
- Verify changes with `npm run typecheck` and `npm run verify`.
