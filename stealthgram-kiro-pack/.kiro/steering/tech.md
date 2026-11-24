# Technical Steering

- Use TypeScript with strict mode.
- Prefer small modules, typed boundaries, schema validation, and dependency injection.
- Validate all external input on the server with Zod or equivalent.
- Never trust client-provided media URLs, filenames, MIME types, or provider responses.
- Use parameterized database access through Prisma or equivalent.
- Keep secrets in environment variables or a managed secret store; never commit secrets.
- Use structured logs with request IDs; never log credentials, cookies, tokens, or full sensitive URLs.
- All network fetches must defend against SSRF: allowlisted hosts, DNS/IP checks, redirect revalidation, private/reserved IP blocking, response-size limits, and timeouts.
- Use asynchronous jobs for potentially slow provider operations.
- Add unit, integration, and end-to-end tests for every user-critical flow.
- Keep provider-specific code behind an adapter interface.
- Do not implement scraping or circumvention when an approved provider is unavailable.
