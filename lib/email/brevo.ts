import "server-only";
import { getBrevoConfig } from "@/lib/config/env";
import type { EmailContent } from "./thank-you";

export type OutgoingEmail = EmailContent & {
  to: { email: string; name?: string }[];
};

const BREVO_EMAIL_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export async function sendBrevoEmail(message: OutgoingEmail): Promise<void> {
  const { apiKey, sender } = getBrevoConfig();

  const response = await fetch(BREVO_EMAIL_ENDPOINT, {
    method: "POST",
    cache: "no-store",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender,
      to: message.to,
      subject: message.subject,
      htmlContent: message.htmlContent,
      textContent: message.textContent,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Brevo email request failed (${response.status}): ${detail.slice(0, 300)}`,
    );
  }
}
