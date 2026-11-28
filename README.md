# DevPath — Multi-Role Web Development Roadmap & Cohort LMS

A full-stack web development roadmap and live cohort teaching tracker built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Auth.js v5**, **Prisma 6 + Neon Postgres**, **Neon Realtime**, **Neon Object Storage**, and **Resend SMTP**.

**Live Production**: https://track-roadmap.vercel.app

---

## AI-Ready Documentation & Engineering Guides
This repository is structured so both human engineers and any AI coding assistant can onboard immediately:
- **[AGENTS.md](AGENTS.md)** — Universal AI agent entrypoint (commands, invariants, folder map, guardrails)
- **[CLAUDE.md](CLAUDE.md)** — Claude Code quick pointer
- **[.github/copilot-instructions.md](.github/copilot-instructions.md)** — GitHub Copilot repository rules
- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — System diagram, RBAC matrix, API surface, and env contract
- **[docs/WORKFLOW.md](docs/WORKFLOW.md)** — Git, DB migration, and CI/CD release pipeline

---

## Role-Based Access Control (RBAC) & Data Separation
- **Super-Admin (`SUPER_ADMIN`)**: Full platform governance — promote/demote users (`STUDENT` / `TEACHER` / `SUPER_ADMIN`), suspend/activate accounts (`/api/admin/users`), manage the Global Master Roadmap, and publish class teaching progress.
- **Teacher (`TEACHER`)**: Manages the shared **Global Roadmap & Live Teaching Progress** (`/api/global-roadmap`), marking topics as `UPCOMING`, `TEACHING_NOW`, or `TAUGHT`, and publishing class notes/homework visible to every student in real time.
- **Student (`STUDENT`)**: Owns completely **private personal learning data** (`/api/roadmap`) — individual topic statuses, sub-skills, personal notes, study hours, private file attachments, and study journal.

---

## Quick Start
1. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and `AUTH_SECRET` (`npx auth secret`).
2. Install dependencies, push the schema, and start the dev server:
   ```bash
   npm install
   npm run db:push
   npm run dev
   ```
3. Run the local CI verification gate before committing:
   ```bash
   npm run verify
   ```
4. Register your first account at `/register`, then promote it to `SUPER_ADMIN` via Prisma Studio (`npm run db:studio`) or SQL:
   ```sql
   UPDATE "User" SET role = 'SUPER_ADMIN' WHERE email = 'your-email@example.com';
   ```
