# Contributing Guidelines

Thank you for contributing to the **XALVERIQ Clinic & Hospital** platform.

## Workflow

1. Fork or branch from `main` using a descriptive branch name (`feat/...`, `fix/...`, `docs/...`, `sec/...`).
2. Keep English (`src/locales/en.json`) as the master copy source. Whenever adding or changing UI keys, update `src/locales/hi.json` and `src/locales/mr.json` so all 3 dictionaries keep 100% key parity.
3. Never commit `.env*`, API keys, passwords, private certificates, `data/`, or real patient information.
4. Run verification before opening a PR:
   ```bash
   npm run typecheck
   npm run build
   npm run test:e2e
   ```
5. Security changes should include regression coverage under `tests/security/`.

## Standards

- Never invent medical credentials, drug licences, accreditations, or testimonials.
- Use Zod validation and `readJsonWithLimit` for every API route.
- Enforce server-side RBAC with `hasPermission(session.role, resource)`.
- Keep public-facing copy free of placeholder `DEMO` labels.
