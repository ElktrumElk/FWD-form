import "server-only";
import { PROGRAM } from "@/lib/config/program";
import { OWNER_EMAILS } from "@/lib/config/notification";
import { describeDatabaseError } from "@/lib/db/connection-error";
import { DuplicateRegistrationError, RegistrationFullError, insertRegistration } from "@/lib/db/registrations";
import { sendBrevoEmail } from "@/lib/email/brevo";
import { buildOwnerNotificationEmail } from "@/lib/email/owner-notification";
import { buildThankYouEmail } from "@/lib/email/thank-you";
import { toRegistrationInput } from "@/lib/mappers/form-data";
import type { RegistrationState } from "@/lib/types/registration";
import { validateRegistration } from "@/lib/validation/registration";

export async function registerParticipant(formData: FormData): Promise<RegistrationState> {
  const validation = validateRegistration(toRegistrationInput(formData));

  if (!validation.success) {
    return {
      status: "validation_error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const input = validation.data;

  try {
    const registrationId = await insertRegistration(input);

    // The registration is already saved, so email failures never fail the form.
    const [thankYouResult, ownerResult] = await Promise.allSettled([
      sendBrevoEmail({
        ...buildThankYouEmail(input),
        to: [{ email: input.email, name: input.fullName }],
      }),
      sendBrevoEmail({
        ...buildOwnerNotificationEmail(input),
        to: OWNER_EMAILS.map((email) => ({ email })),
      }),
    ]);

    const emailSent = thankYouResult.status === "fulfilled";

    if (!emailSent) {
      console.error(
        "[email] failed to send registration confirmation",
        thankYouResult.reason,
      );
    }

    if (ownerResult.status === "rejected") {
      console.error(
        "[email] failed to notify owners about the registration",
        ownerResult.reason,
      );
    }

    return {
      status: "success",
      message: emailSent
        ? "You're registered! A confirmation email is on its way to your inbox."
        : "You're registered! Your confirmation email could not be sent right now — please contact us if you don't receive it.",
      fieldErrors: {},
      registrationId,
      emailSent,
    };
  } catch (error) {
    if (error instanceof RegistrationFullError) {
      return {
        status: "full",
        message: `All ${PROGRAM.capacity} slots are now taken. Please contact ${PROGRAM.contactPhone} for the waiting list.`,
        fieldErrors: {},
      };
    }

    if (error instanceof DuplicateRegistrationError) {
      return {
        status: "duplicate",
        message: "This email address is already registered. Contact us if you need to update your details.",
        fieldErrors: { email: "This email is already registered." },
      };
    }

    const detail = describeDatabaseError(error);
    console.error("[registration] failed to save registration:", detail, error);

    return {
      status: "error",
      message:
        "We could not save your registration. Please try again or contact us directly.",
      fieldErrors: {},
    };
  }
}
