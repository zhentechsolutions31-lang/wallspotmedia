# Security Requirements

## Threat model
Protect users, infrastructure, provider credentials, and third-party resources from SSRF, abuse, malicious uploads, scraping misuse, data leakage, and privilege escalation.

## Mandatory controls
- SSRF: allowlist domains; resolve DNS; block loopback, link-local, private, multicast, and reserved IP ranges; re-check every redirect; reject unusual ports; cap redirects and response size.
- Network: outbound egress restrictions where possible; strict timeouts.
- Inputs: schema validation, length limits, canonicalization, safe URL parser.
- Uploads: allowlisted extensions and MIME types, magic-byte validation, size limits, malware scanning, isolated processing.
- Downloads: verify authorization, content type, filename sanitization, short-lived URLs.
- Auth: managed auth preferred; password hashing Argon2id if passwords are stored; MFA for admins.
- Secrets: secret manager, rotation, least privilege.
- Abuse: IP/user quotas, concurrency caps, bot detection that does not bypass platform safeguards.
- Web: CSP, HSTS, frame restrictions, secure cookies, dependency scanning.
- Logging: redact identifiers and query strings; no credentials or cookies.
- Data: encryption in transit and at rest; retention/deletion automation.
- Incident response: documented escalation, key rotation, user notification process.

## Security tests
SSRF payload suite, redirect-to-private-IP test, MIME spoof upload test, path traversal filename test, authorization bypass test, rate-limit test, admin privilege test, dependency scan.
