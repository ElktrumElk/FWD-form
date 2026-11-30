"use server";

import { registerParticipant } from "@/lib/services/register-participant";
import type { RegistrationState } from "@/lib/types/registration";

export async function registerAction(
  _previousState: RegistrationState,
  formData: FormData,
): Promise<RegistrationState> {
  return registerParticipant(formData);
}
