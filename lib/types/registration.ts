export type RegistrationInput = {
  fullName: string;
  email: string;
  dateOfBirth: string;
  phoneNumber: string;
  address: string;
};

export type RegistrationField = keyof RegistrationInput;

export type RegistrationFieldErrors = Partial<Record<RegistrationField, string>>;

export type RegistrationStatus =
  | "idle"
  | "success"
  | "validation_error"
  | "full"
  | "duplicate"
  | "error";

export type RegistrationState = {
  status: RegistrationStatus;
  message: string;
  fieldErrors: RegistrationFieldErrors;
  registrationId?: number;
  emailSent?: boolean;
};

export const initialRegistrationState: RegistrationState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};
