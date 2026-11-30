import { NextResponse } from "next/server";
import { formDataFromJson } from "@/lib/mappers/form-data";
import { registerParticipant } from "@/lib/services/register-participant";
import type { RegistrationStatus } from "@/lib/types/registration";

const STATUS_CODES: Record<RegistrationStatus, number> = {
  idle: 400,
  success: 201,
  validation_error: 422,
  full: 409,
  duplicate: 409,
  error: 500,
};

export async function POST(request: Request) {
  let formData: FormData;

  try {
    const contentType = request.headers.get("content-type") ?? "";
    formData = contentType.includes("application/json")
      ? formDataFromJson(await request.json())
      : await request.formData();
  } catch {
    return NextResponse.json(
      {
        status: "validation_error",
        message: "Invalid request body.",
        fieldErrors: {},
      },
      { status: 400 },
    );
  }

  const result = await registerParticipant(formData);

  return NextResponse.json(result, { status: STATUS_CODES[result.status] });
}
