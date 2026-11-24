# Kiro Implementation Plan

Implement one phase at a time. After each phase, run tests and summarize changed files.

## Phase 0 — Foundation
- Inspect repository and report existing stack.
- Create project structure, TypeScript strict config, lint, formatting, environment example.
- Add README and local Docker Compose for PostgreSQL/Redis if selected.
- Acceptance: clean install, lint, typecheck, tests, build pass.

## Phase 1 — UI shell
- Build responsive header/footer, homepage, search form, feature sections, FAQ, legal routes.
- Use realistic but clearly static copy; do not show fake live results.
- Acceptance: mobile/desktop layout, accessibility smoke test.

## Phase 2 — Domain/API foundation
- Add schemas, input normalization, API error contract, health endpoints.
- Add database schema and migrations.
- Acceptance: valid/invalid input tests and API integration tests.

## Phase 3 — Jobs and provider abstraction
- Add queue, job lifecycle, provider registry and mock fixture provider.
- Return PROVIDER_NOT_CONFIGURED if no compliant provider is configured.
- Acceptance: deterministic tests; no live scraping or circumvention.

## Phase 4 — Results and downloads
- Build polling/SSE, profile summary, media grid, preview dialog, authorized download endpoint.
- Add safe headers, signed URLs, expiry.
- Acceptance: only provider-confirmed fixture items can download.

## Phase 5 — Upload workflow (optional)
- Add user-authorized upload, file validation, scanning hook, short retention.
- Acceptance: invalid/oversized/malicious fixtures rejected.

## Phase 6 — Admin and operations
- Add admin auth/RBAC/MFA integration, provider health, aggregate metrics, audit log.
- Acceptance: role tests and no secret exposure.

## Phase 7 — Hardening
- SSRF tests, rate limits, security headers, privacy retention, accessibility, SEO, observability.
- Acceptance: security checklist and test plan pass.

## Phase 8 — Release
- Staging deploy, smoke tests, backups, monitoring, rollback documentation.
- Acceptance: production readiness checklist signed off.

## Kiro working rules
Before each phase: inspect current code and propose a short plan. Do not overwrite working code blindly. Implement only the current phase. Add/update tests. Run lint, typecheck, tests, and build. Report assumptions, limitations, and unfinished items.
