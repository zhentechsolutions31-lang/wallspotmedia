# Data Model

Suggested Prisma entities:

## User
- id (UUID)
- email (nullable; only if accounts are enabled)
- passwordHash (nullable; prefer managed auth)
- role (USER, ADMIN)
- createdAt, updatedAt

## SearchJob
- id (UUID)
- requesterHash (privacy-preserving identifier)
- inputType (USERNAME, PROFILE_URL, MEDIA_URL, UPLOAD)
- normalizedInput (minimize retention; consider encrypted storage)
- status (QUEUED, RUNNING, SUCCEEDED, FAILED, EXPIRED)
- errorCode (nullable)
- providerKey (nullable)
- createdAt, completedAt, expiresAt

## MediaAsset
- id (UUID)
- jobId
- mediaType (IMAGE, VIDEO, STORY, REEL, HIGHLIGHT, CAROUSEL_ITEM)
- sourceRef (provider opaque ID; not a secret)
- storageKey (nullable)
- mimeType, byteSize, width, height, durationSeconds
- permittedDownload (boolean)
- expiresAt

## ProviderConfig
- id, key, enabled, capabilitiesJson, createdAt, updatedAt
- Store secret references, not raw secrets, in DB.

## AuditEvent
- id, actorId nullable, action, targetType, targetId, requestId, createdAt
- Do not store passwords, cookies, tokens, or raw media contents.

Add indexes on status, createdAt, expiresAt, jobId. Apply deletion/retention jobs.
