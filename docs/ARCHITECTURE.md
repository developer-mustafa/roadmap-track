# DevPath System Architecture

This document gives engineers and AI agents a concise, accurate technical map of **DevPath**.

---

## 1. High-Level Architecture

```mermaid
flowchart LR
    User["Browser Client (React 19 + Tailwind + 3D Particle Auth)"]
    Edge["Vercel Edge Middleware (src/middleware.ts + auth.config.ts)"]
    App["Next.js 15 App Router (SSR Pages + /api/* Handlers)"]
    Auth["Auth.js v5 (JWT + PrismaAdapter + Nodemailer/Credentials)"]
    DB[("Neon Postgres (Prisma 6)")]
    RT["Neon Realtime (WebSocket Class Sync)"]
    S3[("Neon Object Storage (Private S3 Bucket)")]
    SMTP["Resend SMTP (Magic Links & Password Resets)"]

    User --> Edge --> App
    App --> Auth
    Auth --> DB
    Auth --> SMTP
    App --> DB
    App --> RT
    User -. "WSS Live Updates" .-> RT
    App --> S3
```

---

## 2. Authentication & Middleware Split

Auth.js v5 is intentionally split into two files to keep Vercel Edge Middleware lightweight and crash-free:

1. `src/lib/auth.config.ts` (**Edge-safe**)
   - Holds `session: { strategy: "jwt" }`, `pages.signIn = "/login"`, and `jwt`/`session` token mapping (`id`, `role`, `isActive`).
   - Imported by `src/middleware.ts`.
   - Redirects unauthenticated visitors to `/login`, except for `/login`, `/register`, `/forgot-password`, `/reset-password`, `/api/auth/*`, and `/api/health`.
2. `src/lib/auth.ts` (**Node runtime**)
   - Extends `authConfig` with `PrismaAdapter(prisma)`, `Credentials` (`bcryptjs`), `Nodemailer` (`sendMagicLinkEmail`), and optional `GitHub`/`Google` providers.
   - Re-validates `role` and `isActive` from PostgreSQL inside the `jwt` callback.

---

## 3. Data Model & RBAC Matrix

Defined in `prisma/schema.prisma`:

| Model | Purpose | Ownership / Access |
| --- | --- | --- |
| `User` | Identity, `passwordHash`, `role` (`STUDENT` / `TEACHER` / `SUPER_ADMIN`), `isActive`, `learningGoal` | Self read; `SUPER_ADMIN` role/status governance |
| `Account`, `Session`, `VerificationToken` | Auth.js adapter & magic-link / password-reset tokens | Internal Auth.js lifecycle |
| `GlobalRoadmap` | Shared curriculum `phases` JSON + live `teaching` statuses (`UPCOMING`, `TEACHING_NOW`, `TAUGHT`) | Read: authenticated users; Write: `TEACHER`, `SUPER_ADMIN` |
| `RoadmapRecord` | Private per-user roadmap completion, sub-skills, personal notes, and study journal JSON | Strictly private to owning `userId` (`SUPER_ADMIN` inspection via admin API) |

---

## 4. API Surface (`src/app/api/`)

| Endpoint | Access | Responsibility |
| --- | --- | --- |
| `GET /api/health` | Public | Lightweight CI/CD & uptime probe (`{ ok: true }`) |
| `* /api/auth/[...nextauth]` | Public | Auth.js v5 handlers (sign-in, callbacks, providers, CSRF, session) |
| `POST /api/auth/register` | Public | Account registration (`STUDENT` default) with bcrypt hashing |
| `POST /api/auth/forgot-password` | Public | Issues signed reset token & sends reset email |
| `POST /api/auth/reset-password` | Public | Validates reset token & updates `passwordHash` |
| `GET, PUT /api/roadmap` | Authenticated | Reads/writes caller's private `RoadmapRecord` |
| `GET, PUT /api/global-roadmap` | Read: All / Write: `TEACHER`, `SUPER_ADMIN` | Reads/updates shared `GlobalRoadmap` phases & teaching progress |
| `POST /api/realtime/roadmap` | Authenticated | Authorizes/mints Neon Realtime channel access |
| `GET, POST, DELETE /api/storage/attachments` | Authenticated | Presigned URLs & listing for private S3 attachments |
| `GET, POST /api/storage/backups` | Authenticated | Snapshot backups in Neon Object Storage |
| `GET, PATCH /api/admin/users` | `SUPER_ADMIN` | List users, promote/demote roles, suspend/activate accounts |
| `GET /api/admin/users/[userId]/roadmap` | `SUPER_ADMIN` | Inspect a student's roadmap state |
| `POST /api/admin/test-email` | `SUPER_ADMIN` | Verify production SMTP / Resend configuration |

---

## 5. Frontend UI Structure

- **Auth Pages** (`/login`, `/register`, `/forgot-password`, `/reset-password`):
  - Share `AuthShell` + `ParticleField3D` from `src/components/AuthBackdrop.tsx`.
  - Features an interactive 3D Fibonacci orbital constellation + depth-of-field starfield canvas (`requestAnimationFrame`, pointer parallax, `prefers-reduced-motion` support) behind a frosted-glass form card.
- **Main App** (`/` -> `src/app/page.tsx` -> `src/components/RoadmapApp.tsx`):
  - Multi-role dashboard combining personal roadmap progress, live teacher class pacing (`RoadmapLiveSync.tsx` + `RealtimeRoot.tsx`), private S3 attachments/backups, and `SUPER_ADMIN` user management (`AdminStudentsPanel.tsx`).

---

## 6. Environment Variable Contract

See `.env.example` for the complete list:
- **PostgreSQL**: `DATABASE_URL` (pooled), `DATABASE_URL_UNPOOLED` (direct/unpooled for Prisma)
- **Auth.js**: `AUTH_SECRET`, `AUTH_TRUST_HOST`, optional `AUTH_GITHUB_*` & `AUTH_GOOGLE_*`
- **SMTP / Resend**: `EMAIL_SERVER_HOST`, `EMAIL_SERVER_PORT`, `EMAIL_SERVER_USER`, `EMAIL_SERVER_PASSWORD`, `EMAIL_FROM` *(Note: `onboarding@resend.dev` only delivers to the Resend account owner; verify a custom domain in Resend to send to arbitrary users)*
- **App URL**: `NEXT_PUBLIC_APP_URL` (`https://track-roadmap.vercel.app` in production)
- **Neon Object Storage**: `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET`
- **Neon Realtime**: `NEON_REALTIME_URL`, `NEXT_PUBLIC_NEON_REALTIME_URL`, `NEON_REALTIME_SECRET`
