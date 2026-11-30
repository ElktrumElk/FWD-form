import { PROGRAM, formatFee } from "@/lib/config/program";
import type { RegistrationInput } from "@/lib/types/registration";
import { escapeHtml } from "./escape-html";
import type { EmailContent } from "./thank-you";

export function buildOwnerNotificationEmail(
  input: RegistrationInput,
): EmailContent {
  const name = escapeHtml(input.fullName);
  const email = escapeHtml(input.email);
  const phone = escapeHtml(input.phoneNumber);
  const address = escapeHtml(input.address);
  const dateOfBirth = escapeHtml(input.dateOfBirth);
  const registeredAt = new Date().toISOString();

  return {
    subject: `New registration: ${input.fullName}`,
    htmlContent: `
      <div style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <div style="padding:24px 30px;background:#0f172a;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.8;">New registration</p>
            <h1 style="margin:0;font-size:22px;">${name} just registered</h1>
          </div>
          <div style="padding:26px 30px;">
            <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
              A new participant has registered for the <strong>${escapeHtml(PROGRAM.name)}</strong> program.
            </p>
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr><td style="padding:8px 0;color:#64748b;width:150px;">Full name</td><td style="padding:8px 0;">${name}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Email</td><td style="padding:8px 0;">${email}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Date of birth</td><td style="padding:8px 0;">${dateOfBirth}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Phone number</td><td style="padding:8px 0;">${phone}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Address</td><td style="padding:8px 0;">${address}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Fee</td><td style="padding:8px 0;">${escapeHtml(formatFee())}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Registered at</td><td style="padding:8px 0;">${escapeHtml(registeredAt)}</td></tr>
            </table>
          </div>
          <div style="padding:16px 30px;background:#f1f5f9;font-size:12px;color:#64748b;text-align:center;">
            Automatic notification for ${escapeHtml(PROGRAM.shortName)} registrations.
          </div>
        </div>
      </div>
    `,
    textContent: [
      `New registration for the ${PROGRAM.name} program`,
      "",
      `Full name: ${input.fullName}`,
      `Email: ${input.email}`,
      `Date of birth: ${input.dateOfBirth}`,
      `Phone number: ${input.phoneNumber}`,
      `Address: ${input.address}`,
      `Fee: ${formatFee()}`,
      `Registered at: ${registeredAt}`,
    ].join("\n"),
  };
}
