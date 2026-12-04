import { PROGRAM } from "@/lib/config/program";
import { escapeHtml } from "./escape-html";
import type { EmailContent } from "./thank-you";

type AdminMessageInput = {
  subject: string;
  message: string;
  recipientName?: string;
};

function renderMessage(message: string): string {
  return escapeHtml(message)
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#334155;">${paragraph.replace(/\n/g, "<br />")}</p>`,
    )
    .join("");
}

export function buildAdminMessageEmail({
  subject,
  message,
  recipientName,
}: AdminMessageInput): EmailContent {
  const greeting = recipientName
    ? `Hello ${escapeHtml(recipientName)},`
    : "Hello,";
  const renderedMessage = renderMessage(message);

  return {
    subject,
    htmlContent: `
      <div style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <div style="padding:24px 30px;background:#0f172a;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.8;">${escapeHtml(PROGRAM.shortName)}</p>
            <h1 style="margin:0;font-size:22px;">${escapeHtml(subject)}</h1>
          </div>
          <div style="padding:26px 30px;">
            <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#334155;">${greeting}</p>
            ${renderedMessage}
          </div>
          <div style="padding:16px 30px;background:#f1f5f9;font-size:12px;color:#64748b;text-align:center;">
            ${escapeHtml(PROGRAM.name)} program · ${escapeHtml(PROGRAM.contactPhone)}
          </div>
        </div>
      </div>
    `,
    textContent: [
      greeting,
      "",
      message,
      "",
      `${PROGRAM.name} program`,
      PROGRAM.contactPhone,
    ].join("\n"),
  };
}
