# API Specification

Base path: `/api/v1`. JSON responses. Validate every request and response.

## POST /search
Request:
```json
{ "input": "public_username_or_supported_url", "consent": true }
```
Response `202`:
```json
{ "jobId": "uuid", "status": "QUEUED", "statusUrl": "/api/v1/jobs/uuid" }
```
Errors: `400 INVALID_INPUT`, `403 UNSUPPORTED_OR_RESTRICTED`, `429 RATE_LIMITED`, `503 PROVIDER_NOT_CONFIGURED`.

## GET /jobs/{jobId}
Response:
```json
{
  "jobId": "uuid",
  "status": "SUCCEEDED",
  "profile": { "username": "example", "displayName": null, "avatarUrl": null },
  "categories": ["STORIES", "REELS"],
  "items": [
    {
      "id": "opaque-id",
      "type": "VIDEO",
      "thumbnailUrl": null,
      "durationSeconds": 12,
      "downloadable": true,
      "downloadUrl": "/api/v1/media/opaque-id/download"
    }
  ],
  "error": null
}
```
Only return fields actually supplied by provider. Never fabricate profile/media data.

## GET /media/{mediaId}/download
Authorize the job/item, verify `permittedDownload`, apply quota, then stream or redirect to short-lived signed URL. Set safe Content-Disposition and X-Content-Type-Options.

## POST /uploads
Multipart upload for user-authorized assets. Enforce size/type/signature checks and malware scanning.

## GET /health/live
Process liveness only.

## GET /health/ready
Database, queue, and required dependencies readiness.

## Error format
```json
{ "error": { "code": "RATE_LIMITED", "message": "Please try again later.", "requestId": "uuid" } }
```
Do not leak stack traces or provider secrets.
