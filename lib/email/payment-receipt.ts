import { PROGRAM, formatFee } from "@/lib/config/program";
import { escapeHtml } from "./escape-html";
import type { EmailContent } from "./thank-you";

export type PaymentReceiptInput = {
  registrationId: number;
  fullName: string;
  email: string;
  paidAt: string;
};

function formatPaymentDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

function receiptDetails(input: PaymentReceiptInput) {
  const receiptNumber = `FWD-${input.registrationId}`;
  const paidOn = formatPaymentDate(input.paidAt);
  const rows = [
    ["Receipt number", receiptNumber],
    ["Participant", input.fullName],
    ["Email", input.email],
    ["Program", PROGRAM.name],
    ["Amount paid", formatFee()],
    ["Paid on", `${paidOn} UTC`],
  ] as const;

  return {
    receiptNumber,
    paidOn,
    htmlRows: rows
      .map(
        ([label, value]) =>
          `<tr><td style="padding:8px 0;color:#64748b;width:160px;">${escapeHtml(label)}</td><td style="padding:8px 0;font-weight:${label === "Amount paid" ? "bold" : "normal"};">${escapeHtml(value)}</td></tr>`,
      )
      .join(""),
    textRows: rows.map(([label, value]) => `${label}: ${value}`),
  };
}

export function buildPaymentReceiptEmail(
  input: PaymentReceiptInput,
): EmailContent {
  const name = escapeHtml(input.fullName);
  const { receiptNumber, htmlRows, textRows } = receiptDetails(input);

  return {
    subject: `Payment receipt ${receiptNumber} - ${PROGRAM.name}`,
    htmlContent: `
      <div style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <div style="padding:28px 32px;background:linear-gradient(135deg,#047857,#0d9488);color:#ffffff;">
            <p style="margin:0 0 6px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.85;">Payment received</p>
            <h1 style="margin:0;font-size:24px;">Thank you, ${name}!</h1>
          </div>
          <div style="padding:28px 32px;">
            <p style="margin:0 0 18px;line-height:1.6;">
              This confirms that we received your payment for the
              <strong>${escapeHtml(PROGRAM.name)}</strong> program. Keep this
              email as your official receipt.
            </p>

            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              ${htmlRows}
            </table>

            <div style="margin-top:26px;padding:16px 18px;background:#ecfdf5;border-radius:12px;font-size:14px;line-height:1.6;">
              <strong>Payment confirmed.</strong><br />
              If you have any questions about this receipt, call or WhatsApp us at
              <a href="tel:${escapeHtml(PROGRAM.contactPhone)}" style="color:#047857;font-weight:bold;">${escapeHtml(PROGRAM.contactPhone)}</a>.
            </div>
          </div>
          <div style="padding:18px 32px;background:#f1f5f9;font-size:12px;color:#64748b;text-align:center;">
            This is an automatic payment receipt for your ${escapeHtml(PROGRAM.shortName)} registration.
          </div>
        </div>
      </div>
    `,
    textContent: [
      `Thank you, ${input.fullName}!`,
      "",
      `This confirms that we received your payment for the ${PROGRAM.name} program. Keep this email as your official receipt.`,
      "",
      "PAYMENT DETAILS",
      ...textRows,
      "",
      `Questions about this receipt? Call ${PROGRAM.contactPhone}.`,
      "",
      "This is an automatic payment receipt for your registration.",
    ].join("\n"),
  };
}

export function buildAdminPaymentNotificationEmail(
  input: PaymentReceiptInput,
): EmailContent {
  const name = escapeHtml(input.fullName);
  const { receiptNumber, htmlRows, textRows } = receiptDetails(input);

  return {
    subject: `Payment receipt copy: ${input.fullName} (${receiptNumber})`,
    htmlContent: `
      <div style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <div style="padding:24px 30px;background:#0f172a;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.8;">${escapeHtml(PROGRAM.shortName)} admin</p>
            <h1 style="margin:0;font-size:22px;">Payment receipt copy</h1>
          </div>
          <div style="padding:26px 30px;">
            <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#334155;">
              <strong>${name}</strong> has been marked as paid for the
              ${escapeHtml(PROGRAM.name)} program. This receipt copy records the
              payment details for the participant.
            </p>

            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              ${htmlRows}
            </table>
          </div>
          <div style="padding:16px 30px;background:#f1f5f9;font-size:12px;color:#64748b;text-align:center;">
            Automatic payment receipt copy from the ${escapeHtml(PROGRAM.shortName)} admin panel.
          </div>
        </div>
      </div>
    `,
    textContent: [
      "PAYMENT RECEIPT COPY",
      "",
      `${input.fullName} has been marked as paid for the ${PROGRAM.name} program.`,
      "This receipt copy records the payment details for the participant.",
      "",
      "PAYMENT DETAILS",
      ...textRows,
      "",
      "Automatic payment receipt copy from the admin panel.",
    ].join("\n"),
  };
}
