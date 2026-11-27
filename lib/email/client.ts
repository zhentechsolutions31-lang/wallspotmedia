import "server-only";
import { getServerEnv } from "@/config/env";

/**
 * Email delivery.
 *
 * Supported transports:
 * - `resend`  — RESEND_API_KEY is set (HTTP API, no extra dependency).
 * - `console` — no provider configured. The message is logged so local flows
 *               (verification, password reset) are testable end-to-end.
 *
 * SMTP (nodemailer) is intentionally NOT wired up yet: ENVIRONMENT.md allows
 * either SMTP or Resend, and adding a mail dependency without a configured
 * provider would not be verifiable. Set RESEND_API_KEY, or add a nodemailer
 * transport here, before relying on real delivery in production.
 */

export type EmailTransport = "resend" | "console";

export function getEmailTransport(): EmailTransport {
  return getServerEnv().RESEND_API_KEY ? "resend" : "console";
}

export type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export async function sendEmail(input: SendEmailInput): Promise<void> {
  const env = getServerEnv();
  const from = env.EMAIL_FROM ?? "WallPostMedia <no-reply@wallpostmedia.us>";

  if (getEmailTransport() === "console") {
    console.info(
      [
        "",
        "──────────────────── ✉ email (console transport) ────────────────────",
        `From:    ${from}`,
        `To:      ${input.to}`,
        `Subject: ${input.subject}`,
        "",
        input.text,
        "────────────────────────────────────────────────────────────────────",
        "No email provider is configured. Set RESEND_API_KEY to deliver for real.",
        "",
      ].join("\n"),
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Resend rejected the email (${response.status}): ${detail}`,
    );
  }
}
