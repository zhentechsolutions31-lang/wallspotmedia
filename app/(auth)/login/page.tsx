import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

// This page reads searchParams, which can't be prerendered into the static
// shell. Auth pages have no SEO value, so letting it block on the server is fine.
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string; next?: string }>;
}) {
  const { reset, next } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground text-sm">
          Sign in to manage your social walls.
        </p>
      </div>

      {reset ? (
        <p
          role="status"
          className="bg-accent text-accent-foreground rounded-md px-3 py-2 text-sm"
        >
          Your password was updated. Sign in with your new password.
        </p>
      ) : null}

      <LoginForm next={next} />

      <p className="text-muted-foreground text-center text-sm">
        Need an account?{" "}
        <Link
          href="/register"
          className="text-foreground font-medium hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
