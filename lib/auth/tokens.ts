import "server-only";
import { createHash, randomBytes } from "node:crypto";

/**
 * Opaque token helpers.
 *
 * Raw tokens are only ever sent to the user (email link / cookie). The database
 * stores a SHA-256 hash so a database leak does not expose usable tokens.
 */

export function generateToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
