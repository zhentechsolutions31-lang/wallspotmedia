import "server-only";
import { compare, hash } from "bcryptjs";

/**
 * Password hashing. SECURITY.md requires Argon2id or bcrypt with cost >= 12.
 * bcryptjs is used for portability; swap for a native adapter if needed.
 */

const BCRYPT_COST = 12;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, BCRYPT_COST);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return compare(password, passwordHash);
}
