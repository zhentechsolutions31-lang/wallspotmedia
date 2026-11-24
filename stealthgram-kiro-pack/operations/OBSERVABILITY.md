# Observability

## Metrics
HTTP request rate/latency/error rate, job queue depth, job duration, provider success/error rate, timeout count, download count, upload rejection count, storage bytes, retention deletion failures.

## Logs
Structured JSON with timestamp, level, requestId, jobId, module, errorCode. Redact usernames/search input where possible. Never log credentials, cookies, authorization headers, signed URLs, or raw media.

## Alerts
- API 5xx threshold exceeded.
- Queue backlog exceeds configured limit.
- Provider circuit breaker open.
- Database/Redis unavailable.
- Retention deletion failures.
- Storage quota near limit.
- Admin login anomalies.

## Dashboards
Separate app health from third-party provider health. Do not represent upstream failure as app downtime without labeling it.
