## Summary
<!-- Describe what changed and why. -->

## Type of Change
- [ ] Feature (`feat:`)
- [ ] Bug fix (`fix:`)
- [ ] Refactor / Chore / Docs (`refactor:`, `chore:`, `docs:`)
- [ ] CI/CD or Infrastructure (`ci:`)

## Checklist
- [ ] `npm run prisma:validate` passes (if `prisma/schema.prisma` changed)
- [ ] `npm run typecheck` passes
- [ ] `npm run build` succeeds cleanly
- [ ] Any new environment variables are documented in `.env.example` and `docs/ARCHITECTURE.md`
- [ ] Auth / RBAC boundaries (`requireRole`, Edge-safe `src/lib/auth.config.ts`) were preserved
- [ ] `AGENTS.md` / `docs/` updated if core architecture or workflow changed
