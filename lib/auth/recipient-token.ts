import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getAdminSessionSecret } from "@/lib/config/env";

export type EmailRecipient = {
  id: number;
  email: string;
  fullName: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sign(value: string): string {
  return createHmac("sha256", getAdminSessionSecret())
    .update(`email-recipient:${value}`)
    .digest("base64url");
}

function signaturesMatch(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function createSignedToken(payload: unknown): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

function readSignedToken(token: string): unknown | null {
  const separator = token.lastIndexOf(".");

  if (separator <= 0 || separator === token.length - 1) {
    return null;
  }

  const encoded = token.slice(0, separator);
  const signature = token.slice(separator + 1);

  if (!signaturesMatch(sign(encoded), signature)) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function toRecipient(value: unknown): EmailRecipient | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const recipient = value as Partial<EmailRecipient>;

  if (
    typeof recipient.id !== "number" ||
    !Number.isSafeInteger(recipient.id) ||
    typeof recipient.email !== "string" ||
    !EMAIL_PATTERN.test(recipient.email) ||
    typeof recipient.fullName !== "string" ||
    recipient.fullName.trim().length === 0
  ) {
    return null;
  }

  return {
    id: recipient.id,
    email: recipient.email,
    fullName: recipient.fullName,
  };
}

export function createRecipientToken(recipient: EmailRecipient): string {
  return createSignedToken(recipient);
}

export function readRecipientToken(token: string): EmailRecipient | null {
  return toRecipient(readSignedToken(token));
}

export function createRecipientsToken(recipients: EmailRecipient[]): string {
  return createSignedToken(recipients);
}

export function readRecipientsToken(token: string): EmailRecipient[] | null {
  const payload = readSignedToken(token);

  if (!Array.isArray(payload) || payload.length === 0) {
    return null;
  }

  const recipients = payload.map(toRecipient);

  if (recipients.some((recipient) => recipient === null)) {
    return null;
  }

  return recipients as EmailRecipient[];
}
