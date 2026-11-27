import "server-only";
import { randomBytes } from "node:crypto";
import { Prisma, Role, type User } from "@prisma/client";
import { getServerEnv } from "@/config/env";
import { prisma } from "@/lib/prisma/client";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { generateToken, hashToken } from "@/lib/auth/tokens";
import { destroyAllUserSessions } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email/client";
import { ConflictError, ValidationError } from "@/lib/errors";

/**
 * Authentication business logic.
 *
 * Route handlers / Server Actions validate input and then call into here; no
 * React imports and no HTTP concerns beyond building absolute URLs.
 */

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour (SECURITY.md §1)

// Compared against when the email is unknown, to keep login timing consistent.
const DUMMY_PASSWORD_HASH =
  "$2b$12$abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUV";

function appUrl(path: string): string {
  const { AUTH_URL } = getServerEnv();
  return new URL(path, AUTH_URL).toString();
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "workspace"
  );
}

function uniqueSlug(base: string): string {
  const suffix = randomBytes(4).toString("hex");
  return `${base}-${suffix}`;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export type RegisterUserInput = {
  name: string;
  email: string;
  password: string;
};

/**
 * Create a user, their first organization, and the OWNER membership in one
 * transaction (DATABASE.md §7), then send a verification email.
 */
export async function registerUser(
  input: RegisterUserInput,
): Promise<{ userId: string }> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existing) {
    throw new ConflictError("An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);
  const freePlan = await prisma.plan.findUnique({ where: { key: "FREE" } });

  try {
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
        },
      });

      const organization = await tx.organization.create({
        data: {
          name: `${input.name.split(" ")[0]}'s workspace`,
          slug: uniqueSlug(slugify(input.name)),
          ownerId: created.id,
          planId: freePlan?.id ?? null,
        },
      });

      await tx.organizationMember.create({
        data: {
          organizationId: organization.id,
          userId: created.id,
          role: Role.OWNER,
        },
      });

      return created;
    });

    await sendVerificationEmail(user.email);
    return { userId: user.id };
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ConflictError("An account with this email already exists");
    }
    throw error;
  }
}

/** Verify credentials and return the user, or null when invalid. */
export async function authenticateUser(
  email: string,
  password: string,
): Promise<User | null> {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.passwordHash || user.deletedAt) {
    // Run a comparison anyway to avoid leaking which emails exist.
    await verifyPassword(password, DUMMY_PASSWORD_HASH);
    return null;
  }

  const valid = await verifyPassword(password, user.passwordHash);
  return valid ? user : null;
}

/** Issue a fresh verification token and email it. */
export async function sendVerificationEmail(email: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, emailVerifiedAt: true },
  });
  if (!user || user.emailVerifiedAt) return;

  const token = generateToken();
  const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier: email } }),
    prisma.verificationToken.create({
      data: { identifier: email, tokenHash: hashToken(token), expiresAt },
    }),
  ]);

  const url = appUrl(`/verify-email?token=${encodeURIComponent(token)}`);
  await sendEmail({
    to: email,
    subject: "Verify your WallPostMedia email",
    text: `Welcome to WallPostMedia. Confirm your email address to activate your account:\n\n${url}\n\nThis link expires in 24 hours.`,
  });
}

/** Consume a verification token and mark the email verified. */
export async function verifyEmailToken(token: string): Promise<void> {
  const record = await prisma.verificationToken.findUnique({
    where: { tokenHash: hashToken(token) },
  });

  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw new ValidationError(
      "This verification link is invalid or has expired",
    );
  }

  await prisma.$transaction([
    prisma.user.updateMany({
      where: { email: record.identifier },
      data: { emailVerifiedAt: new Date() },
    }),
    prisma.verificationToken.delete({ where: { id: record.id } }),
  ]);
}

/**
 * Create a password reset token and email it. Always resolves successfully so
 * callers do not reveal whether the email is registered (API.md).
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, deletedAt: true },
  });
  if (!user || user.deletedAt) return;

  const token = generateToken();
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);

  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({
      where: { userId: user.id, usedAt: null },
    }),
    prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt },
    }),
  ]);

  const url = appUrl(`/reset-password?token=${encodeURIComponent(token)}`);
  await sendEmail({
    to: email,
    subject: "Reset your WallPostMedia password",
    text: `Someone requested a password reset for your account.\n\n${url}\n\nThis link expires in 1 hour. If you did not request it, you can ignore this email.`,
  });
}

/** Consume a reset token, set the new password and revoke existing sessions. */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string,
): Promise<void> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
  });

  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    throw new ValidationError("This reset link is invalid or has expired");
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);

  await destroyAllUserSessions(record.userId);
}
