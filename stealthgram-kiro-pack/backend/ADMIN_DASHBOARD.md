# Admin Dashboard

## Purpose
Operate the application, not inspect private user activity.

## Pages
- Overview: request volume, success/failure counts, latency, queue depth.
- Jobs: opaque job ID, status, provider, timestamps, error code; minimize input visibility.
- Providers: enabled state, capability list, health, last check, configured secret reference.
- Rate limits: view aggregate counters and adjust safe thresholds.
- Content/FAQ: manage static help content if CMS is enabled.
- Audit log: admin actions only.

## Roles
- ADMIN: full operational configuration.
- SUPPORT: view aggregate job status and resolve support requests.
- No role should reveal passwords, cookies, tokens, or unnecessary personal data.

## Safeguards
MFA for admins, audit all mutations, confirm destructive actions, paginate, export only minimized operational data, and never expose raw provider secrets.
