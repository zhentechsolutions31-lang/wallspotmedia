import "server-only";
import { headers } from "next/headers";
import { RateLimitError } from "@/lib/errors";

/**
 * Fixed-window rate limiter.
 *
 * In-memory by design for Phase 1: sufficient for a single instance and keeps
 * the dependency surface small. Swap the store for Redis/Upstash before running
 * multiple instances — the interface below stays the same.
 * See SECURITY.md §6.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export type RateLimitOptions = {
  /** Maximum requests allowed per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
};

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
};

export function rateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return {
      success: true,
      remaining: limit - 1,
      resetAt,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const success = existing.count <= limit;

  return {
    success,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

/** Rate limit and throw RateLimitError when the limit is exceeded. */
export function assertRateLimit(
  key: string,
  options: RateLimitOptions,
): RateLimitResult {
  const result = rateLimit(key, options);
  if (!result.success) {
    throw new RateLimitError("Too many requests, please try again later", {
      retryAfter: result.retryAfterSeconds,
    });
  }
  return result;
}

/** Best-effort client IP from proxy headers, used as a rate-limit key. */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]!.trim();
  }
  return h.get("x-real-ip") ?? "unknown";
}

/** Periodically drop expired buckets so the map cannot grow unbounded. */
export function pruneRateLimits(now = Date.now()): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}
