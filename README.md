# DevPath — Multi-Role Web Development Roadmap & Cohort LMS (Next.js + Auth.js + Prisma)

A production-ready full-stack web development roadmap and teaching progress platform built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Auth.js v5**, **Prisma ORM**, and **PostgreSQL**.

## Role-Based Access Control (RBAC) & Data Separation
- **Super-Admin (`SUPER_ADMIN`)**: Full platform governance — promote/demote users (`STUDENT` / `TEACHER` / `SUPER_ADMIN`), suspend/activate accounts (`/api/admin/users`), manage the Global Master Roadmap, and publish class teaching progress.
- **Teacher (`TEACHER`)**: Manages the shared **Global Roadmap & Live Teaching Progress** (`/api/global-roadmap`), marking topics as `Upcoming`, `Teaching Now`, or `Taught`, and publishing class notes/homework visible to every student.
- **Student (`STUDENT`)**: Owns completely **private personal learning data** (`/api/roadmap`) — individual topic statuses, sub-skills, personal notes, study hours, and journal — while seeing live class teaching status and pacing ("On Track" vs "Catch Up") in real time.

## Quick Start
1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `AUTH_SECRET` (`npx auth secret`).
2. Install dependencies and push the Prisma schema:
   ```bash
   npm install
   npm run db:push
   npm run dev
   ```
3. Register your first account at `/register`, then promote it to `SUPER_ADMIN` in Prisma Studio (`npm run db:studio`) or via SQL:
   ```sql
   UPDATE "User" SET role = 'SUPER_ADMIN' WHERE email = 'your-email@example.com';
   ```

# roadmap-track
