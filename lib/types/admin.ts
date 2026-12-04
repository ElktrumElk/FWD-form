export type LoginFormState = {
  status: "idle" | "error";
  message: string;
};

export const initialLoginFormState: LoginFormState = {
  status: "idle",
  message: "",
};

export type EmailFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const initialEmailFormState: EmailFormState = {
  status: "idle",
  message: "",
};

export type DeleteFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const initialDeleteFormState: DeleteFormState = {
  status: "idle",
  message: "",
};

export type PaymentFormState = {
  status: "idle" | "success" | "warning" | "error";
  message: string;
};

export const initialPaymentFormState: PaymentFormState = {
  status: "idle",
  message: "",
};
