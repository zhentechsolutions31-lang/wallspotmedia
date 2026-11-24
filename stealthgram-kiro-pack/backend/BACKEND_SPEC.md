# Backend Specification

## Modules
- SearchController / SearchService
- InputNormalizer
- RateLimitService
- JobService
- QueueProcessor
- ProviderRegistry
- ProviderAdapter(s)
- MediaService
- UploadService
- RetentionService
- AdminService
- AuditService

## Processing
1. Parse input type.
2. Normalize and validate.
3. Check consent and product scope.
4. Rate-limit by IP hash and optional user ID.
5. Check provider configuration/capabilities.
6. Create job and enqueue.
7. Worker calls provider with timeout/cancellation.
8. Normalize and validate output.
9. Persist minimal metadata and return result.
10. Expire temporary records/assets automatically.

## Security
- Strict CORS allowlist.
- CSRF protection for cookie-authenticated actions.
- Secure, HttpOnly, SameSite cookies if sessions are used.
- Admin MFA and role-based access.
- SSRF protections for URL ingestion and redirects.
- Upload size limits, MIME sniffing, file signature validation, malware scan.
- Per-route rate limits and global concurrency limits.
- Safe filenames and response headers.
