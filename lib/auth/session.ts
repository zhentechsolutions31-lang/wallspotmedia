import "server-only";
import { cookies } from "next/headers";
import { getServerEnv } from "@/config/env";
import { prisma } from "@/lib/prisma/client";
import { generateToken, hashToken } from "@/lib/auth/tokens";
import type { Prisma, User } from "@prisma/client";

/**
 * Database-backed sessions.
 *
 * The browser holds a random opaque token in an HttpOnly cookie. The database
 * stores only its SHA-256 hash, so sessions can be revoked server-side and a
 * database leak cannot be replayed.
 */

export const SESSION_COOKIE = "wpm_session";

export type SessionContext = {
  user: User;
  sessionId: string;
  expiresAt: Date;
};

function sessionExpiry(): Date {
  const { AUTH_SESSION_TTL_DAYS } = getServerEnv();
  return new Date(Date.now() + AUTH_SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
}

const cookieOptions = (expiresAt: Date) =>
  ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  }) as const;

/**
 * Create a session for a user and set the cookie.
 * Must be called from a Server Action or Route Handler.
 */
export async function createSession(
  userId: string,
  meta: { ip?: string | null; userAgent?: string | null } = {},
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateToken();
  const expiresAt = sessionExpiry();

  await prisma.session.create({
    data: {
      sessionToken: hashToken(token),
      userId,
      expiresAt,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    },
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, cookieOptions(expiresAt));

  return { token, expiresAt };
}

/** Read the raw session token from the cookie, if present. */
export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

/** Resolve the current session against the database, honouring expiry. */
export async function validateSessionToken(
  token: string,
): Promise<SessionContext | null> {
  const session = await prisma.session.findUnique({
    where: { sessionToken: hashToken(token) },
    include: { user: true },
  });

  if (!session || session.expiresAt.getTime() < Date.now()) {
    if (session) {
      await prisma.session
        .delete({ where: { id: session.id } })
        .catch(() => undefined);
    }
    return null;
  }

  if (session.user.deletedAt) {
    return null;
  }

  return {
    user: session.user,
    sessionId: session.id,
    expiresAt: session.expiresAt,
  };
}

/**
 * Rotate the session after a privilege change (login, password change).
 * Deletes the previous session row and issues a new cookie.
 */
export async function rotateSession(
  userId: string,
  previousSessionId?: string,
  meta: { ip?: string | null; userAgent?: string | null } = {},
): Promise<{ token: string; expiresAt: Date }> {
  const result = await prisma.$transaction(
    async (tx: Prisma.TransactionClient) => {
      if (previousSessionId) {
        await tx.session
          .delete({ where: { id: previousSessionId } })
          .catch(() => undefined);
      }
      const token = generateToken();
      const expiresAt = sessionExpiry();
      await tx.session.create({
        data: {
          sessionToken: hashToken(token),
          userId,
          expiresAt,
          ip: meta.ip ?? null,
          userAgent: meta.userAgent ?? null,
        },
      });
      return { token, expiresAt };
    },
  );

  const store = await cookies();
  store.set(SESSION_COOKIE, result.token, cookieOptions(result.expiresAt));
  return result;
}

/** Destroy the current session (logout). */
export async function destroySession(): Promise<void> {
  const token = await getSessionToken();
  if (token) {
    await prisma.session
      .deleteMany({ where: { sessionToken: hashToken(token) } })
      .catch(() => undefined);
  }
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Remove all sessions for a user (e.g. account deletion, password reset). */
export async function destroyAllUserSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}
