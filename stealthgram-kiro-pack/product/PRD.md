# Product Requirements Document

## Goal
Deliver a reliable, honest, fast web experience for viewing and downloading media when the user has lawful access and the configured provider is authorized to supply it.

## MVP scope
1. Homepage with username/profile URL/media URL input.
2. Input normalization and validation.
3. Provider capability check.
4. Results page with profile/media metadata where supported.
5. Story, reel, photo, video, carousel, and highlight result types as provider capabilities permit.
6. Preview player/image viewer.
7. Download action for eligible media.
8. Error, empty, unsupported, rate-limited, and provider-unavailable states.
9. Admin dashboard for service health and job moderation.
10. Privacy, terms, copyright, and contact pages.

## Out of scope
Private-account access, login/session harvesting, stealth guarantees, scraping behind login, bypassing platform restrictions, follower tracking, account analytics not supplied by an authorized API, and permanent archiving of third-party media.

## Functional requirements
- Accept username or URL; detect malformed and unsupported inputs.
- Normalize usernames and URLs without assuming a profile exists.
- Provide clear consent/authorization notice before processing.
- Return only provider-confirmed media.
- Show media type, dimensions/duration if available, and source attribution where appropriate.
- Download only when provider license/terms and user rights permit.
- Provide retry only for transient errors, with bounded attempts.
- Apply per-IP and per-user quotas.
- Provide accessible status updates and keyboard navigation.

## Non-functional requirements
- Mobile-first responsive UI.
- Target Core Web Vitals in the green where practical.
- API p95 target under 500ms excluding upstream provider processing.
- Provider processing timeout configurable, default 20 seconds.
- 99.5% monthly app availability target for MVP, excluding third-party provider.
- WCAG 2.2 AA target.
- Data minimization and configurable retention.

## Success metrics
Search-to-result completion rate, successful eligible downloads, median result latency, provider error rate, bounce rate, accessibility defects, abuse reports, and privacy deletion completion time. Do not use metrics that imply private-content access.
