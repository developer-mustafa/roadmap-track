# Engineering, AI & CI/CD Workflow

This guide defines how developers and AI agents collaborate from local change to verified production deployment on Vercel.

---

## 1. Branching & Release Flow

```mermaid
flowchart LR
    Branch["Feature Branch (feat/*, fix/*)"] --> LocalVerify["Local Gate: npm run verify"]
    LocalVerify --> PR["Pull Request -> main"]
    PR --> CI["GitHub Actions: CI Quality & Build (.github/workflows/ci.yml)"]
    PR --> Preview["Vercel Preview Deployment (automatic PR comment URL)"]
    CI --> Merge["Merge to main"]
    Preview --> Merge
    Merge --> ProdDeploy["Vercel Production Build & Alias (track-roadmap.vercel.app)"]
    ProdDeploy --> Smoke["GitHub Actions: Production Smoke Test (.github/workflows/production-smoke.yml)"]
```

- **Default branch**: `main` (connected directly to Vercel Production `mustafarahmanofficial-2502/track-roadmap`).
- **Pull Requests**: Every PR gets automated Prisma + TypeScript + Next.js build checks via GitHub Actions **and** an isolated Vercel Preview deployment.
- **Manual/CLI Releases**: `.github/workflows/deploy-vercel.yml` provides an on-demand (`workflow_dispatch`) `--prebuilt` Vercel deploy pipeline using GitHub Secrets (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`).

---

## 2. Standard AI / Developer Task Loop

1. **Read context**: Start with `AGENTS.md` and `docs/ARCHITECTURE.md`.
2. **Implement cleanly**:
   - Put shared UI/auth styling in existing shared components (`AuthBackdrop.tsx`, `src/lib/*`).
   - Protect any new server endpoint with `requireRole(...)` (`src/lib/rbac.ts`) and Zod input validation.
3. **Run local quality gates**:
   ```bash
   npm run verify
   ```
   This runs:
   - `npm run prisma:validate`
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run build` (`prisma generate && next build`)
4. **Update documentation & templates if needed**:
   - Added an env var? Add its placeholder to `.env.example` and document it in `docs/ARCHITECTURE.md` + sync it to Vercel (`vercel env add`).
   - Changed DB models? Run `npm run db:migrate` (or `db:push` for prototype iteration) and update the schema table in `docs/ARCHITECTURE.md`.
5. **Commit & push**:
   - Use Conventional Commit prefixes: `feat:`, `fix:`, `docs:`, `chore:`, `ci:`, `refactor:`.

---

## 3. GitHub Actions Workflows Summary

| Workflow File | Trigger | Purpose |
| --- | --- | --- |
| `.github/workflows/ci.yml` | `push` / `pull_request` on `main` | Secret hygiene check, `prisma validate`, `prisma generate`, `tsc --noEmit`, and `next build` |
| `.github/workflows/production-smoke.yml` | `deployment_status` (Vercel Production `success`) & `workflow_dispatch` | Verifies `/api/health`, `/login`, `/register`, `/forgot-password`, `/api/auth/providers`, and `/` unauthenticated redirect |
| `.github/workflows/deploy-vercel.yml` | `workflow_dispatch` (`production` or `preview`) | Optional CLI-based `--prebuilt` Vercel deployment + smoke check |
| `.github/dependabot.yml` | Weekly | Automated dependency PRs for `npm` and `github-actions` |

---

## 4. One-Time GitHub Secrets Setup (Optional CLI Deploy Workflow)

Vercel's Git integration already deploys `main` and PRs automatically without extra secrets.
If you also want to trigger `.github/workflows/deploy-vercel.yml` manually from GitHub Actions, configure these repository secrets in **GitHub → Settings → Secrets and variables → Actions**:

- `VERCEL_TOKEN` — Vercel personal or team access token
- `VERCEL_ORG_ID` — `team_vnOdZRntx0R4DYz2U0lxVxRa` (found in `.vercel/project.json`)
- `VERCEL_PROJECT_ID` — `prj_fhQkWVg3EruggJ0lASMxPVz6dr4p` (found in `.vercel/project.json`)
