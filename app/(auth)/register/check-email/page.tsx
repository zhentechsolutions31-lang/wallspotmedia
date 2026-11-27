import type { Metadata } from "next";
import Link from "next/link";
import { ResendVerificationForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Check your email",
  robots: { index: false, follow: false },
};

export default function CheckEmailPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Check your email
        </h1>
        <p className="text-muted-foreground text-sm">
          We sent you a verification link. Confirm your address to activate your
          account, then sign in.
        </p>
      </div>

      <div className="space-y-3 border-t pt-6">
        <p className="text-sm font-medium">Didn&apos;t get it?</p>
        <ResendVerificationForm />
      </div>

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
