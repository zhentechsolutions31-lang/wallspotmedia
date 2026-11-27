"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  type AuthFormState,
} from "@/lib/validation/auth";
import { createSession, destroySession } from "@/lib/auth/session";
import { assertRateLimit, getClientIp } from "@/lib/rate-limit";
import { isAppError } from "@/lib/errors";
import {
  authenticateUser,
  registerUser,
  requestPasswordReset,
  resetPasswordWithToken,
  sendVerificationEmail,
  verifyEmailToken,
} from "@/services/auth/service";

/**
 * Auth Server Actions. Each one validates input, rate limits by IP, calls a
 * service, and only then redirects (redirect throws, so it stays outside the
 * try/catch). Authorization rules live in the service / DAL, not here.
 */

const MINUTE = 60 * 1000;

function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const flat = z.flattenError(error);
  return flat.fieldErrors as Record<string, string[]>;
}

function rateLimited(state: AuthFormState, message: string): AuthFormState {
  return { ...state, message };
}

/** Only allow same-origin relative destinations (block open redirects). */
function safeNext(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  if (value.startsWith("//")) return null;
  return value;
}

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const ip = await getClientIp();

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  try {
    assertRateLimit(`auth:register:${ip}`, { limit: 5, windowMs: 10 * MINUTE });
    await registerUser(parsed.data);
  } catch (error) {
    if (isAppError(error)) {
      return rateLimited(undefined, error.message);
    }
    throw error;
  }

  redirect("/register/check-email");
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const ip = await getClientIp();

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  let user;
  try {
    assertRateLimit(`auth:login:${ip}`, { limit: 10, windowMs: MINUTE });
    user = await authenticateUser(parsed.data.email, parsed.data.password);
  } catch (error) {
    if (isAppError(error)) {
      return rateLimited(undefined, error.message);
    }
    throw error;
  }

  if (!user) {
    return { message: "Invalid email or password" };
  }

  if (!user.emailVerifiedAt) {
    return {
      message:
        "Please verify your email address before signing in. Check your inbox for the link.",
    };
  }

  await createSession(user.id, { ip });
  redirect(safeNext(formData.get("next")) ?? "/dashboard");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}

export async function forgotPasswordAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const ip = await getClientIp();

  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  try {
    assertRateLimit(`auth:forgot:${ip}`, { limit: 5, windowMs: 10 * MINUTE });
    await requestPasswordReset(parsed.data.email);
  } catch (error) {
    if (isAppError(error)) {
      return rateLimited(undefined, error.message);
    }
    throw error;
  }

  // Always report success to avoid revealing whether the email exists.
  return {
    ok: true,
    message: "If an account exists for that email, a reset link is on its way.",
  };
}

export async function resetPasswordAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const ip = await getClientIp();

  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  try {
    assertRateLimit(`auth:reset:${ip}`, { limit: 10, windowMs: 10 * MINUTE });
    await resetPasswordWithToken(parsed.data.token, parsed.data.password);
  } catch (error) {
    if (isAppError(error)) {
      return rateLimited(undefined, error.message);
    }
    throw error;
  }

  redirect("/login?reset=1");
}

export async function resendVerificationAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const ip = await getClientIp();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!email) {
    return { message: "Enter the email address you registered with" };
  }

  try {
    assertRateLimit(`auth:resend:${ip}`, { limit: 3, windowMs: 15 * MINUTE });
    await sendVerificationEmail(email);
  } catch (error) {
    if (isAppError(error)) {
      return rateLimited(undefined, error.message);
    }
    throw error;
  }

  return {
    ok: true,
    message: "If that account needs verification, we have sent a new link.",
  };
}

export async function verifyEmailAction(token: string): Promise<AuthFormState> {
  const ip = await getClientIp();

  const parsed = verifyEmailSchema.safeParse({ token });
  if (!parsed.success) {
    return { message: "This verification link is invalid." };
  }

  try {
    assertRateLimit(`auth:verify:${ip}`, { limit: 20, windowMs: 10 * MINUTE });
    await verifyEmailToken(parsed.data.token);
  } catch (error) {
    if (isAppError(error)) {
      return { message: error.message };
    }
    throw error;
  }

  return { ok: true, message: "Your email is verified. You can sign in now." };
}
