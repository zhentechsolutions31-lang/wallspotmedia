import type { Metadata } from "next";
import Link from "next/link";
import { VerifyEmailPanel } from "@/components/auth/verify-email-panel";

export const metadata: Metadata = {
  title: "Verify your email",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Verifying your email
        </h1>
        <p className="text-muted-foreground text-sm">
          Hang tight while we confirm your email address.
        </p>
      </div>

      <VerifyEmailPanel token={token ?? ""} />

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
