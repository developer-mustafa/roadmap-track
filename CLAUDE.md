# CLAUDE.md

Read [AGENTS.md](AGENTS.md) first — it is the single source of truth for commands, directory layout, invariants, and verification workflow across all AI agents.

## Claude Code Quick Reference
- Architecture & API surface: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Git, PR, DB migration & Vercel CI/CD workflow: [docs/WORKFLOW.md](docs/WORKFLOW.md)
- Mandatory verification command after code edits: `npm run verify` (`prisma validate`, `tsc --noEmit`, `prisma generate && next build`)
- Never import Prisma, Node `crypto`, or `nodemailer` inside `src/middleware.ts` or `src/lib/auth.config.ts`.
