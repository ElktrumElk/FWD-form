import { z } from "zod";

const adminEmailSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, "Please enter a subject (at least 3 characters).")
    .max(150, "Subject is too long.")
    .refine((value) => !/[\r\n]/.test(value), {
      message: "Subject cannot contain line breaks.",
    }),
  message: z
    .string()
    .trim()
    .min(1, "Please write a message.")
    .max(8_000, "Message is too long."),
});

export type AdminEmailInput = z.infer<typeof adminEmailSchema>;

export function validateAdminEmail(input: unknown):
  | { success: true; data: AdminEmailInput }
  | { success: false; message: string } {
  const parsed = adminEmailSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message:
        errors.subject?.[0] ??
        errors.message?.[0] ??
        "Please check the email and try again.",
    };
  }

  return { success: true, data: parsed.data };
}
