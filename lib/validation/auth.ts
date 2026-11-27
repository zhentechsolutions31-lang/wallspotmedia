import { z } from "zod";

/**
 * Zod schemas for all authentication inputs. Every external input is validated
 * at the boundary; unknown keys are rejected. See SECURITY.md §3.
 */

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

export const passwordSchema = z
  .string()
  .min(8, "Be at least 8 characters long")
  .max(72, "Be at most 72 characters long")
  .regex(/[a-zA-Z]/, "Contain at least one letter")
  .regex(/[0-9]/, "Contain at least one number")
  .regex(/[^a-zA-Z0-9]/, "Contain at least one special character");

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters long")
      .max(80, "Name must be at most 80 characters long"),
    email: emailSchema,
    password: passwordSchema,
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1, "Enter your password"),
  })
  .strict();

export const forgotPasswordSchema = z.object({ email: emailSchema }).strict();

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: passwordSchema,
  })
  .strict();

export const verifyEmailSchema = z
  .object({ token: z.string().min(1) })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/** Shape returned to forms via `useActionState`. */
export type AuthFormState =
  | {
      errors?: Record<string, string[] | undefined>;
      message?: string;
      ok?: boolean;
    }
  | undefined;
