import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Reset link missing
          </h1>
          <p className="text-muted-foreground text-sm">
            This page needs a valid reset link. Request a new one to continue.
          </p>
        </div>

        <p className="text-muted-foreground text-center text-sm">
          <Link
            href="/forgot-password"
            className="text-foreground font-medium hover:underline"
          >
            Request a new reset link
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Choose a new password
        </h1>
        <p className="text-muted-foreground text-sm">
          Pick a strong password you haven&apos;t used before.
        </p>
      </div>

      <ResetPasswordForm token={token} />

      <p className="text-muted-foreground text-center text-sm">
        <Link
          href="/login"
          className="text-foreground font-medium hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
