"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { verifyEmailAction } from "@/app/actions/auth";

type Status = "verifying" | "success" | "error";

/**
 * Fires the verification action once when the page mounts. The ref guard keeps
 * React Strict Mode's double-invoke (and Activity re-mounts) from consuming the
 * single-use token twice.
 */
export function VerifyEmailPanel({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>(token ? "verifying" : "error");
  const [message, setMessage] = useState<string | undefined>(
    token ? undefined : "This link is missing its verification token.",
  );
  const started = useRef(false);

  useEffect(() => {
    if (started.current || !token) return;
    started.current = true;

    let active = true;
    verifyEmailAction(token).then((result) => {
      if (!active) return;
      if (result?.ok) {
        setStatus("success");
        setMessage(result.message);
      } else {
        setStatus("error");
        setMessage(result?.message ?? "We couldn't verify this link.");
      }
    });

    return () => {
      active = false;
    };
  }, [token]);

  if (status === "verifying") {
    return (
      <p role="status" className="text-muted-foreground text-sm">
        Verifying…
      </p>
    );
  }

  if (status === "success") {
    return (
      <div className="space-y-4">
        <p
          role="status"
          className="bg-accent text-accent-foreground rounded-md px-3 py-2 text-sm"
        >
          {message}
        </p>
        <Link
          href="/login"
          className="bg-primary text-primary-foreground flex h-9 w-full items-center justify-center rounded-md px-4 text-sm font-medium hover:opacity-90"
        >
          Continue to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p
        role="alert"
        className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm"
      >
        {message}
      </p>
      <Link
        href="/register/check-email"
        className="text-foreground text-sm font-medium hover:underline"
      >
        Request a new verification link
      </Link>
    </div>
  );
}
