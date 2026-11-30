import { PROGRAM, formatFee } from "@/lib/config/program";
import type { RegistrationInput } from "@/lib/types/registration";
import { escapeHtml } from "./escape-html";

export type EmailContent = {
  subject: string;
  htmlContent: string;
  textContent: string;
};

export function buildThankYouEmail(input: RegistrationInput): EmailContent {
  const name = escapeHtml(input.fullName);
  const email = escapeHtml(input.email);
  const phone = escapeHtml(input.phoneNumber);
  const address = escapeHtml(input.address);
  const dateOfBirth = escapeHtml(input.dateOfBirth);
  const roadmap = PROGRAM.roadmap
    .map(
      (step) =>
        `<li style="padding:6px 0;"><strong>${escapeHtml(step.title)}</strong> — ${escapeHtml(step.description)}</li>`,
    )
    .join("");

  return {
    subject: `You're registered for the ${PROGRAM.name} program`,
    htmlContent: `
      <div style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <div style="padding:28px 32px;background:linear-gradient(135deg,#4f46e5,#0ea5e9);color:#ffffff;">
            <p style="margin:0 0 6px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.85;">Registration confirmed</p>
            <h1 style="margin:0;font-size:24px;">Thank you for registering, ${name}!</h1>
          </div>
          <div style="padding:28px 32px;">
            <p style="margin:0 0 18px;line-height:1.6;">
              You are officially enrolled in the <strong>${escapeHtml(PROGRAM.name)}</strong> program.
              A spot has been reserved for you — we look forward to seeing you start your journey.
            </p>

            <h2 style="font-size:16px;margin:24px 0 10px;">Your registration details</h2>
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr><td style="padding:8px 0;color:#64748b;width:150px;">Full name</td><td style="padding:8px 0;">${name}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Email</td><td style="padding:8px 0;">${email}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Date of birth</td><td style="padding:8px 0;">${dateOfBirth}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Phone number</td><td style="padding:8px 0;">${phone}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Address</td><td style="padding:8px 0;">${address}</td></tr>
              <tr><td style="padding:8px 0;color:#64748b;">Program fee</td><td style="padding:8px 0;font-weight:bold;">${escapeHtml(formatFee())}</td></tr>
            </table>

            <h2 style="font-size:16px;margin:24px 0 6px;">Your learning roadmap</h2>
            <ol style="margin:0;padding-left:20px;font-size:14px;line-height:1.6;color:#334155;">${roadmap}</ol>

            <div style="margin-top:26px;padding:16px 18px;background:#eef2ff;border-radius:12px;font-size:14px;line-height:1.6;">
              <strong>Questions or need more information?</strong><br />
              Call or WhatsApp us at
              <a href="tel:${escapeHtml(PROGRAM.contactPhone)}" style="color:#4338ca;font-weight:bold;">${escapeHtml(PROGRAM.contactPhone)}</a>.
            </div>
          </div>
          <div style="padding:18px 32px;background:#f1f5f9;font-size:12px;color:#64748b;text-align:center;">
            This is an automatic confirmation email for your ${escapeHtml(PROGRAM.shortName)} registration.
          </div>
        </div>
      </div>
    `,
    textContent: [
      `Thank you for registering, ${input.fullName}!`,
      "",
      `You are officially enrolled in the ${PROGRAM.name} program. A spot has been reserved for you.`,
      "",
      "YOUR REGISTRATION DETAILS",
      `Full name: ${input.fullName}`,
      `Email: ${input.email}`,
      `Date of birth: ${input.dateOfBirth}`,
      `Phone number: ${input.phoneNumber}`,
      `Address: ${input.address}`,
      `Program fee: ${formatFee()}`,
      "",
      "YOUR LEARNING ROADMAP",
      ...PROGRAM.roadmap.map(
        (step) => `${step.number}. ${step.title} - ${step.description}`,
      ),
      "",
      `Questions or need more information? Call ${PROGRAM.contactPhone}.`,
      "",
      "This is an automatic confirmation email for your registration.",
    ].join("\n"),
  };
}
