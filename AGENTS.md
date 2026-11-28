# AGENTS.md — Universal AI Agent Guide for DevPath

Welcome. This file gives any AI coding agent (Claude Code, Codex, Antigravity, Gemini CLI, Cursor, GitHub Copilot) everything needed to understand, safely modify, verify, and ship **DevPath** (`track-roadmap`).

For deeper system diagrams and release pipelines, read:
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — system boundaries, data model, RBAC, and API routes
- [docs/WORKFLOW.md](docs/WORKFLOW.md) — branching, CI/CD pipelines, database migrations, and deploy workflow

---

## 1. Project Snapshot
- **Product**: Multi-role web development roadmap & cohort learning tracker (**DevPath**).
- **Live Production**: `https://track-roadmap.vercel.app`
- **Repository**: `https://github.com/developer-mustafa/roadmap-track` (`main` branch auto-deploys to Vercel Production).
- **Stack**:
  - **Framework**: Next.js 15 (`App Router`), React 19, TypeScript 5.7 (`strict` / `@/* -> ./src/*`)
  - **Styling**: Tailwind CSS 3.4, `lucide-react`, custom 3D canvas auth backdrop (`src/components/AuthBackdrop.tsx`)
  - **Auth**: Auth.js v5 (`next-auth@^5.0.0-beta.32`, JWT sessions, Prisma Adapter, Credentials + Resend/Nodemailer Magic Link + optional GitHub/Google OAuth)
  - **Database**: PostgreSQL (Neon / Lakebase) via Prisma 6 (`prisma/schema.prisma`)
  - **Realtime & Storage**: `@neon/realtime` + `@neon/realtime-react`, AWS S3-compatible Neon Object Storage (`@aws-sdk/client-s3`)
  - **Email**: Nodemailer SMTP (`EMAIL_SERVER_*`, `EMAIL_FROM`, configured for Resend SMTP)

---

## 2. Standard Commands

| Task | Command | Notes |
| --- | --- | --- |
| Start dev server | `npm run dev` | Runs `next dev` on `http://localhost:3000` |
| Validate Prisma schema | `npm run prisma:validate` | Fast schema & datasource check |
| TypeScript check | `npm run typecheck` | Runs `tsc --noEmit` |
| Production build | `npm run build` | Runs `prisma generate && next build` |
| Full local CI gate | `npm run verify` | Runs `prisma:validate`, `typecheck`, and `build` |
| Push schema to DB | `npm run db:push` | Uses `DATABASE_URL_UNPOOLED` |
| Create migration | `npm run db:migrate` | Runs `prisma migrate dev` |
| Inspect DB | `npm run db:studio` | Opens Prisma Studio |

> **Windows Note**: If PowerShell blocks `.ps1` shims (`npm`, `vercel`), invoke `npm.cmd`, `npx.cmd`, `vercel.cmd`, or `.\node_modules\.bin\tsc.cmd`.

---

## 3. Architecture Map (Where Things Live)

- `src/middleware.ts` — Edge route protection using **Edge-safe** `src/lib/auth.config.ts`. Public routes: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/api/auth/*`, `/api/health`.
- `src/lib/auth.ts` — Full Node Auth.js config with `PrismaAdapter(prisma)`, `Nodemailer`, `Credentials`, optional `GitHub`/`Google`, and session freshness callbacks.
- `src/lib/auth.config.ts` — **MUST remain Edge-safe** (never import `@prisma/client`, `nodemailer`, or Node-only APIs here).
- `src/lib/rbac.ts` — `requireRole(allowed: AppRole[])` helper for API route authorization.
- `src/lib/prisma.ts` — Singleton Prisma Client.
- `src/lib/mailer.ts` — SMTP / Resend email sender (`sendMagicLinkEmail`, `sendPasswordResetEmail`).
- `src/lib/realtime.ts` & `src/components/RealtimeRoot.tsx`, `src/components/RoadmapLiveSync.tsx` — Neon Realtime live class sync.
- `src/lib/storage.ts` — S3-compatible presigned upload/download/backup helpers (`AWS_ENDPOINT_URL_S3`, `S3_BUCKET`).
- `src/components/AuthBackdrop.tsx` — Shared 3D perspective particle constellation (`ParticleField3D`) + glassmorphic `AuthShell` and shared form tokens used across `/login`, `/register`, `/forgot-password`, and `/reset-password`.
- `src/components/RoadmapApp.tsx` — Core multi-role interactive roadmap UI.
- `prisma/schema.prisma` — PostgreSQL schema (`User`, `Account`, `Session`, `VerificationToken`, `GlobalRoadmap`, `RoadmapRecord`).
- `neon.ts` — Declarative Neon project config (realtime previews + private `roadmap` bucket).

---

## 4. Non-Negotiable Invariants

1. **Strict RBAC & Data Separation**:
   - `RoadmapRecord` (`userId` unique) holds private per-student progress and notes.
   - `GlobalRoadmap` (`id: "default"`) holds shared curriculum phases and live class teaching progress (`UPCOMING` / `TEACHING_NOW` / `TAUGHT`), writable only by `TEACHER` and `SUPER_ADMIN`.
   - Every mutating or privileged API route MUST call `requireRole(...)` from `src/lib/rbac.ts` (except public auth/health endpoints) and check `isActive !== false`.
2. **Edge Middleware Boundary**:
   - `src/middleware.ts` imports `src/lib/auth.config.ts`, **never** `src/lib/auth.ts` or `@prisma/client`. Violating this breaks Vercel Edge middleware bundling.
3. **Secrets & Environment Hygiene**:
   - Never commit `.env`, `.env.local`, `.neon`, or `.vercel`.
   - Whenever adding a new `process.env.*` key in code, document a safe placeholder in `.env.example` and update `docs/ARCHITECTURE.md`.
4. **Prisma Datasource Dual URL**:
   - Runtime queries use pooled `DATABASE_URL`; schema operations use `DATABASE_URL_UNPOOLED`. Any CI build step without a live database must pass dummy `DATABASE_URL` and `DATABASE_URL_UNPOOLED` env vars alongside `prisma generate`.

---

## 5. AI Change & Verification Workflow

1. **Orient**: Read this file and inspect only the files relevant to your task before editing.
2. **Reuse Shared Helpers**: Prefer existing helpers (`requireRole`, `AuthShell`, `sendMail`, `prisma`) over duplicating logic.
3. **Verify Before Finishing**:
   - Run `npm run prisma:validate` if `prisma/schema.prisma` changed.
   - Run `npm run typecheck` on every code change.
   - Run `npm run build` before merging or deploying to ensure Next.js App Router SSR/client boundaries and Prisma client generation succeed.
4. **Ship via CI/CD**:
   - Open a PR targeting `main` -> `.github/workflows/ci.yml` gates quality + build, and Vercel creates a Preview URL.
   - Merging to `main` triggers Vercel Production deployment + `.github/workflows/production-smoke.yml` automated post-deploy verification.
