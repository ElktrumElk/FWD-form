import { z } from "zod";
import type {
  RegistrationFieldErrors,
  RegistrationInput,
} from "@/lib/types/registration";

const registrationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Please enter your full name (at least 3 characters).")
    .max(100, "Name is too long.")
    .regex(
      /^[\p{L}\p{M} .'-]+$/u,
      "Use letters, spaces, hyphens, or apostrophes only.",
    ),
  email: z
    .string()
    .trim()
    .max(254, "Email is too long.")
    .regex(
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
      "Please enter a valid email address.",
    ),
  dateOfBirth: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid date."),
  phoneNumber: z
    .string()
    .trim()
    .regex(
      /^[+0-9][0-9\s()-]{5,19}$/,
      "Please enter a valid phone number (6-20 digits).",
    ),
  address: z
    .string()
    .trim()
    .min(10, "Please enter your full address (at least 10 characters).")
    .max(300, "Address is too long."),
});

export type ValidationResult =
  | { success: true; data: RegistrationInput }
  | { success: false; fieldErrors: RegistrationFieldErrors };

function isRealDate(value: string): boolean {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isNotInTheFuture(value: string): boolean {
  return value <= new Date().toISOString().slice(0, 10);
}

export function validateRegistration(input: unknown): ValidationResult {
  const parsed = registrationSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      success: false,
      fieldErrors: {
        fullName: errors.fullName?.[0],
        email: errors.email?.[0],
        dateOfBirth: errors.dateOfBirth?.[0],
        phoneNumber: errors.phoneNumber?.[0],
        address: errors.address?.[0],
      },
    };
  }

  const data = parsed.data;

  if (!isRealDate(data.dateOfBirth) || !isNotInTheFuture(data.dateOfBirth)) {
    return {
      success: false,
      fieldErrors: {
        dateOfBirth: "Please choose a real date that is not in the future.",
      },
    };
  }

  return {
    success: true,
    data: { ...data, email: data.email.toLowerCase() },
  };
}
