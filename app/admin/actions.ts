"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/password";
import {
  readRecipientsToken,
  readRecipientToken,
} from "@/lib/auth/recipient-token";
import {
  createAdminSession,
  destroyAdminSession,
  getAdminSession,
} from "@/lib/auth/session";
import {
  getAdminCredentials,
  getAdminNotificationEmails,
} from "@/lib/config/env";
import {
  deleteRegistrationById,
  markRegistrationPaid,
} from "@/lib/db/registrations";
import { buildAdminMessageEmail } from "@/lib/email/admin-message";
import { sendBrevoEmail } from "@/lib/email/brevo";
import {
  buildAdminPaymentNotificationEmail,
  buildPaymentReceiptEmail,
  type PaymentReceiptInput,
} from "@/lib/email/payment-receipt";
import type {
  DeleteFormState,
  EmailFormState,
  LoginFormState,
  PaymentFormState,
} from "@/lib/types/admin";
import { validateAdminEmail } from "@/lib/validation/admin-email";

const BROADCAST_BATCH_SIZE = 5;

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function loginAction(
  _previousState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const username = readField(formData, "username").trim();
  const password = readField(formData, "password");

  if (!username || !password) {
    return {
      status: "error",
      message: "Enter your username and password.",
    };
  }

  let credentials: ReturnType<typeof getAdminCredentials>;

  try {
    credentials = getAdminCredentials();
  } catch (error) {
    console.error("[admin] login credentials are not configured", error);
    return {
      status: "error",
      message:
        "Admin login is not configured. Add ADMIN_USERNAME and ADMIN_PASSWORD_HASH to the environment.",
    };
  }

  const usernameMatches = username === credentials.username;
  const passwordMatches = verifyPassword(password, credentials.passwordHash);

  if (!usernameMatches || !passwordMatches) {
    return {
      status: "error",
      message: "Invalid username or password.",
    };
  }

  await createAdminSession(credentials.username);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

export async function deleteRegistrationAction(
  _previousState: DeleteFormState,
  formData: FormData,
): Promise<DeleteFormState> {
  const session = await getAdminSession();

  if (!session) {
    return {
      status: "error",
      message: "Your session has expired. Please sign in again.",
    };
  }

  const recipient = readRecipientToken(readField(formData, "recipientToken"));

  if (!recipient) {
    return {
      status: "error",
      message:
        "The registration details could not be verified. Refresh the admin page and try again.",
    };
  }

  let deleted = false;

  try {
    deleted = await deleteRegistrationById(recipient.id);
  } catch (error) {
    console.error("[admin] failed to delete registration", error);
    return {
      status: "error",
      message: "The registration could not be deleted. Please try again.",
    };
  }

  if (!deleted) {
    revalidatePath("/admin");
    return {
      status: "error",
      message: "That registration has already been removed.",
    };
  }

  revalidatePath("/admin");

  return {
    status: "success",
    message: `${recipient.fullName} was removed from the database.`,
  };
}

export async function markPaidAction(
  _previousState: PaymentFormState,
  formData: FormData,
): Promise<PaymentFormState> {
  const session = await getAdminSession();

  if (!session) {
    return {
      status: "error",
      message: "Your session has expired. Please sign in again.",
    };
  }

  const recipient = readRecipientToken(readField(formData, "recipientToken"));

  if (!recipient) {
    return {
      status: "error",
      message:
        "The registration details could not be verified. Refresh the admin page and try again.",
    };
  }

  let result: Awaited<ReturnType<typeof markRegistrationPaid>>;

  try {
    result = await markRegistrationPaid(recipient.id);
  } catch (error) {
    console.error("[admin] failed to mark registration as paid", error);
    return {
      status: "error",
      message: "The payment status could not be updated. Please try again.",
    };
  }

  if (result.status === "not_found") {
    revalidatePath("/admin");
    return {
      status: "error",
      message: "That registration no longer exists.",
    };
  }

  if (result.status === "already_paid") {
    revalidatePath("/admin");
    return {
      status: "warning",
      message: `${recipient.fullName} is already marked as paid.`,
    };
  }

  const receipt: PaymentReceiptInput = {
    registrationId: recipient.id,
    fullName: recipient.fullName,
    email: recipient.email,
    paidAt: result.paidAt,
  };

  let userReceiptSent = false;

  try {
    await sendBrevoEmail({
      ...buildPaymentReceiptEmail(receipt),
      to: [{ email: recipient.email, name: recipient.fullName }],
    });
    userReceiptSent = true;
  } catch (error) {
    console.error("[admin] failed to send payment receipt", error);
  }

  const adminEmails = getAdminNotificationEmails();
  const adminNotification = buildAdminPaymentNotificationEmail(receipt);
  const adminResults = await Promise.allSettled(
    adminEmails.map((email) =>
      sendBrevoEmail({
        ...adminNotification,
        to: [{ email }],
      }),
    ),
  );

  let adminNotificationsSent = 0;
  let adminNotificationsFailed = 0;

  adminResults.forEach((adminResult, index) => {
    if (adminResult.status === "fulfilled") {
      adminNotificationsSent += 1;
      return;
    }

    adminNotificationsFailed += 1;
    console.error(
      "[admin] failed to send payment notification",
      adminEmails[index],
      adminResult.reason,
    );
  });

  revalidatePath("/admin");

  const paidMessage = `${recipient.fullName} is marked as paid.`;

  if (userReceiptSent && adminNotificationsFailed === 0) {
    return {
      status: "success",
      message: `${paidMessage} Receipt sent to ${recipient.email} and ${adminNotificationsSent} admin receipt cop${adminNotificationsSent === 1 ? "y" : "ies"}.`,
    };
  }

  if (userReceiptSent) {
    return {
      status: "warning",
      message: `${paidMessage} Receipt sent to ${recipient.email}, but ${adminNotificationsFailed} admin receipt cop${adminNotificationsFailed === 1 ? "y" : "ies"} failed. Check the server logs.`,
    };
  }

  if (adminNotificationsSent > 0) {
    return {
      status: "warning",
      message: `${paidMessage} The receipt to ${recipient.email} could not be sent, but the admin receipt cop${adminNotificationsSent === 1 ? "y" : "ies"} was delivered. Check the server logs.`,
    };
  }

  return {
    status: "warning",
    message: `${paidMessage} The receipt emails could not be sent. Check the server logs.`,
  };
}

export async function sendReplyAction(
  _previousState: EmailFormState,
  formData: FormData,
): Promise<EmailFormState> {
  const session = await getAdminSession();

  if (!session) {
    return {
      status: "error",
      message: "Your session has expired. Please sign in again.",
    };
  }

  const recipient = readRecipientToken(readField(formData, "recipientToken"));

  if (!recipient) {
    return {
      status: "error",
      message:
        "The recipient details could not be verified. Refresh the admin page and try again.",
    };
  }

  const validation = validateAdminEmail({
    subject: readField(formData, "subject"),
    message: readField(formData, "message"),
  });

  if (!validation.success) {
    return { status: "error", message: validation.message };
  }

  try {
    await sendBrevoEmail({
      ...buildAdminMessageEmail({
        ...validation.data,
        recipientName: recipient.fullName,
      }),
      to: [{ email: recipient.email, name: recipient.fullName }],
    });
  } catch (error) {
    console.error("[admin] failed to send reply email", error);
    return {
      status: "error",
      message: "The email could not be sent. Please try again.",
    };
  }

  return {
    status: "success",
    message: `Email sent to ${recipient.email}.`,
  };
}

export async function sendBroadcastAction(
  _previousState: EmailFormState,
  formData: FormData,
): Promise<EmailFormState> {
  const session = await getAdminSession();

  if (!session) {
    return {
      status: "error",
      message: "Your session has expired. Please sign in again.",
    };
  }

  const validation = validateAdminEmail({
    subject: readField(formData, "subject"),
    message: readField(formData, "message"),
  });

  if (!validation.success) {
    return { status: "error", message: validation.message };
  }

  let recipients: ReturnType<typeof readRecipientsToken>;

  try {
    recipients = readRecipientsToken(readField(formData, "recipientsToken"));
  } catch (error) {
    console.error("[admin] failed to verify broadcast recipients", error);
    recipients = null;
  }

  if (!recipients) {
    return {
      status: "error",
      message:
        "The registered accounts could not be verified. Refresh the admin page and try again.",
    };
  }

  const uniqueRecipients = Array.from(
    new Map(
      recipients.map((recipient) => [
        recipient.email.toLowerCase(),
        recipient,
      ]),
    ).values(),
  );

  if (uniqueRecipients.length === 0) {
    return {
      status: "error",
      message: "There are no registered accounts to email yet.",
    };
  }

  let sent = 0;
  let failed = 0;

  for (
    let index = 0;
    index < uniqueRecipients.length;
    index += BROADCAST_BATCH_SIZE
  ) {
    const batch = uniqueRecipients.slice(index, index + BROADCAST_BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map((recipient) =>
        sendBrevoEmail({
          ...buildAdminMessageEmail({
            ...validation.data,
            recipientName: recipient.fullName,
          }),
          to: [{ email: recipient.email, name: recipient.fullName }],
        }),
      ),
    );

    results.forEach((result, resultIndex) => {
      if (result.status === "fulfilled") {
        sent += 1;
        return;
      }

      failed += 1;
      console.error(
        "[admin] failed to send broadcast email",
        batch[resultIndex]?.email,
        result.reason,
      );
    });
  }

  if (sent === 0) {
    return {
      status: "error",
      message: "The broadcast email could not be sent to any registered account.",
    };
  }

  return {
    status: "success",
    message:
      failed === 0
        ? `Broadcast sent to ${sent} registered account${sent === 1 ? "" : "s"}.`
        : `Broadcast sent to ${sent} account${sent === 1 ? "" : "s"}; ${failed} failed. Check the server logs for details.`,
  };
}
