# System Architecture

## Components
- Web frontend: Next.js/React, responsive pages and accessible components.
- API: validation, rate limiting, job orchestration, download authorization.
- Provider core: capability discovery and provider adapter interface.
- Queue: Redis + BullMQ for slow tasks.
- Database: PostgreSQL for jobs, audit metadata, admin users, and settings.
- Object storage: short-lived authorized assets only.
- Observability: structured logs, metrics, traces, error reporting.

## Request path
Browser -> API validation -> rate limit -> job record -> queue -> provider adapter -> normalized result -> database/cache -> browser polling/SSE -> preview/download.

## Provider strategy
The provider interface must support an approved API or user-authorized source. If no compliant provider is configured, the app returns `PROVIDER_NOT_CONFIGURED` and the UI offers supported user-supplied media workflows. Do not build browser automation, credential login, proxy rotation, CAPTCHA solving, or access-control circumvention.

## Reliability
Use bounded retries with exponential backoff for transient upstream errors. Circuit-break failing providers. Cache only permitted metadata and respect provider cache directives. Separate app uptime from upstream provider availability.
