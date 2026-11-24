# Test Plan

## Unit
Input parser, URL normalizer, username validator, capability filtering, state transitions, filename sanitizer, retention calculation, provider error mapping.

## Integration
Database job lifecycle, queue retries, provider adapter contract, download authorization, upload scanning, admin RBAC, rate limiting.

## E2E
- Homepage loads on desktop/mobile.
- Invalid input shows inline validation.
- Search returns queued state.
- Successful fixture result renders only supported categories.
- Restricted/unavailable provider state is clear.
- Download works only for authorized eligible item.
- Rate-limit and timeout states are understandable.
- Legal/footer navigation works.
- Keyboard and screen-reader smoke tests.

## Security
SSRF, redirect validation, MIME spoofing, oversized upload, path traversal, XSS, CSRF, IDOR, privilege escalation, secret leakage, dependency vulnerabilities.

## CI
Lint, typecheck, unit tests, integration tests, build, dependency audit, secret scan. E2E may use deterministic mocked provider fixtures.
