# Deployment Guide

## Environments
Local, staging, production. Separate databases, storage buckets, provider credentials, and secrets.

## Required services
Web/API runtime, PostgreSQL, Redis/queue worker, S3-compatible storage if uploads are enabled, secret manager, monitoring/error tracking.

## Environment variables
`DATABASE_URL`, `REDIS_URL`, `APP_BASE_URL`, `SESSION_SECRET` (if applicable), `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `PROVIDER_*` secret references, `RATE_LIMIT_*`, `RETENTION_*`, `SENTRY_DSN` (optional).

Never commit real values. Include `.env.example` with placeholders only.

## Release
Run migrations, deploy app and workers, verify readiness, smoke-test search with fixture provider, verify download headers, monitor queue and errors. Use rollback plan and database backup.

## Operations
Daily backup verification, dependency updates, secret rotation, alerting on provider failures, queue backlog, elevated 4xx/5xx, storage growth, and retention-job failures.
