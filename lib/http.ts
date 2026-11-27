import { NextResponse } from "next/server";
import { isAppError } from "@/lib/errors";

/**
 * Consistent JSON response helpers.
 *
 * Success: `{ data, meta? }` — Error: `{ error: { code, message, details? } }`
 * See API.md for the full convention.
 */

export type ApiMeta = Record<string, unknown>;

export function jsonOk<T>(data: T, meta?: ApiMeta, status = 200) {
  return NextResponse.json(meta ? { data, meta } : { data }, { status });
}

export function jsonCreated<T>(data: T, meta?: ApiMeta) {
  return jsonOk(data, meta, 201);
}

export function jsonError(
  code: string,
  message: string,
  status: number,
  details?: unknown,
  headers?: HeadersInit,
) {
  return NextResponse.json(
    { error: { code, message, ...(details ? { details } : {}) } },
    { status, headers },
  );
}

/** Map any thrown value to the standard error response shape. */
export function toErrorResponse(error: unknown) {
  if (isAppError(error)) {
    const headers =
      error.code === "RATE_LIMITED"
        ? { "Retry-After": String(extractRetryAfter(error.details) ?? 60) }
        : undefined;
    return jsonError(
      error.code,
      error.message,
      error.status,
      error.details,
      headers,
    );
  }

  console.error("[unhandled error]", error);
  return jsonError("INTERNAL_ERROR", "Something went wrong", 500);
}

function extractRetryAfter(details: unknown): number | undefined {
  if (
    details &&
    typeof details === "object" &&
    "retryAfter" in details &&
    typeof (details as { retryAfter: unknown }).retryAfter === "number"
  ) {
    return (details as { retryAfter: number }).retryAfter;
  }
  return undefined;
}
