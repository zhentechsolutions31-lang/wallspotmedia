import "server-only";
import { cache } from "react";
import type { Role, User } from "@prisma/client";
import { prisma } from "@/lib/prisma/client";
import { AuthError, NotFoundError, ForbiddenError } from "@/lib/errors";
import { assertCan, type PermissionAction } from "@/lib/permissions";
import {
  getSessionToken,
  validateSessionToken,
  type SessionContext,
} from "@/lib/auth/session";

/**
 * Data Access Layer.
 *
 * Every authorization check in the app goes through these helpers so that
 * tenancy is derived server-side from the session — never from client input.
 * See SECURITY.md §2 and ARCHITECTURE.md §4.
 */

/** Narrow projection of a user that is safe to pass to the client. */
export type SafeUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  isSuperAdmin: boolean;
  emailVerified: boolean;
};

export function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image,
    isSuperAdmin: user.isSuperAdmin,
    emailVerified: user.emailVerifiedAt !== null,
  };
}

/** Resolve the current session, deduped within a React render pass. */
export const getSessionContext = cache(
  async (): Promise<SessionContext | null> => {
    const token = await getSessionToken();
    if (!token) return null;
    return validateSessionToken(token);
  },
);

/** Throw AuthError when there is no valid session. */
export async function requireSession(): Promise<SessionContext> {
  const session = await getSessionContext();
  if (!session) {
    throw new AuthError();
  }
  return session;
}

export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const session = await getSessionContext();
  return session ? toSafeUser(session.user) : null;
});

export async function requireCurrentUser(): Promise<SafeUser> {
  const session = await requireSession();
  return toSafeUser(session.user);
}

export type OrgAuthContext = {
  user: SafeUser;
  userId: string;
  organizationId: string;
  role: Role;
};

/**
 * Resolve the current user's membership in an organization.
 * Returns null when the user is not a member (callers should treat this as 404
 * to avoid leaking the existence of other tenants' resources).
 */
export async function getOrgContext(
  organizationId: string,
): Promise<OrgAuthContext | null> {
  const session = await getSessionContext();
  if (!session) return null;

  const membership = await prisma.organizationMember.findUnique({
    where: {
      organizationId_userId: {
        organizationId,
        userId: session.user.id,
      },
    },
    include: { organization: { select: { deletedAt: true } } },
  });

  if (!membership || membership.organization.deletedAt) {
    return null;
  }

  return {
    user: toSafeUser(session.user),
    userId: session.user.id,
    organizationId,
    role: membership.role,
  };
}

/**
 * Single authorization gate for organization-scoped resources.
 * Throws AuthError when unauthenticated, NotFoundError when not a member of the
 * organization, and ForbiddenError when the role is insufficient for the action.
 */
export async function requireOrgAccess(
  organizationId: string,
  action: PermissionAction,
): Promise<OrgAuthContext> {
  const session = await requireSession();
  if (!session) {
    throw new AuthError();
  }

  const context = await getOrgContext(organizationId);
  if (!context) {
    throw new NotFoundError();
  }

  assertCan(context.role, action);
  return context;
}

/** Guard for the Super Admin panel. Set `User.isSuperAdmin` via the CLI script. */
export async function requireSuperAdmin(): Promise<SafeUser> {
  const session = await requireSession();
  if (!session.user.isSuperAdmin) {
    throw new ForbiddenError();
  }
  return toSafeUser(session.user);
}
