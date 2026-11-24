# StealthGram — Kiro Build Pack

A complete product and engineering specification for a responsive public-media viewer/downloader.

## How to use with Kiro
1. Extract this folder into the project root.
2. Open the project in Kiro.
3. Read `.kiro/steering/product.md`, `tech.md`, and `structure.md` first.
4. Ask Kiro to implement the phases in `implementation/BUILD_PLAN.md` one at a time.
5. Keep `SECURITY.md` and `COMPLIANCE.md` as non-negotiable requirements.

## Important feasibility boundary
A polished UI, APIs, jobs, storage, admin, and deployment can be built normally. Actual Instagram retrieval is a separate dependency: use only approved/authorized interfaces and content sources. Do not promise arbitrary Instagram access, private-account access, or guaranteed anonymous viewing. Do not automate login, collect credentials/cookies, defeat access controls, or evade rate limits. If no approved provider is configured, show a clear unavailable/unsupported state and allow users to preview/download media they own or are authorized to provide.

## Pack contents
- `.kiro/steering/`: persistent project rules for Kiro
- `product/`: product requirements, user journeys, UX, SEO, accessibility
- `architecture/`: system design, data model, API contract, provider abstraction
- `frontend/`: frontend implementation specification
- `backend/`: backend implementation specification
- `operations/`: security, privacy, testing, deployment, observability
- `implementation/`: phased task plan and acceptance criteria
- `content/`: legal pages and copy requirements

## Suggested initial stack
Next.js + TypeScript for the web app; Node.js/NestJS or Next.js route handlers for API; PostgreSQL + Prisma; Redis + BullMQ for jobs; S3-compatible object storage; Docker for local and production environments. Kiro may propose an equivalent stack, but it must document the choice before coding.
