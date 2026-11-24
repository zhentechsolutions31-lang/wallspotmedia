# Frontend Specification

## Stack
Next.js App Router, React, TypeScript, Tailwind CSS, accessible component primitives, React Hook Form + Zod (or equivalent).

## Routes
- `/` homepage/search
- `/results/[jobId]` result state and media grid
- `/how-it-works`
- `/faq`
- `/privacy`
- `/terms`
- `/copyright`
- `/contact`
- `/admin` protected admin area

## Components
`SiteHeader`, `SiteFooter`, `SearchForm`, `ConsentNotice`, `FeaturePills`, `HowItWorks`, `FaqAccordion`, `ProfileHeader`, `MediaTabs`, `MediaGrid`, `MediaCard`, `MediaPreviewDialog`, `DownloadButton`, `JobStatus`, `ErrorState`, `CookieNotice` (only if applicable), `AdminShell`.

## Data behavior
- Submit search to `POST /api/v1/search`.
- Poll job endpoint with bounded backoff or use SSE.
- Stop polling on terminal status or navigation away.
- Do not store sensitive inputs in localStorage.
- Use server-generated download URLs.
- Render only returned categories and media items.
- Add loading, empty, restricted, unsupported, and provider-offline states.

## Quality
Unit-test validation and state components; E2E-test homepage search, result polling, download authorization, and errors. Avoid exposing API secrets in client bundles.
