export function toRegistrationInput(formData: FormData): unknown {
  const text = (name: string): string => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };

  return {
    fullName: text("fullName"),
    email: text("email"),
    dateOfBirth: text("dateOfBirth"),
    phoneNumber: text("phoneNumber"),
    address: text("address"),
  };
}

export function formDataFromJson(body: unknown): FormData {
  const formData = new FormData();

  if (body && typeof body === "object" && !Array.isArray(body)) {
    for (const [key, value] of Object.entries(body)) {
      if (typeof value === "string" || typeof value === "number") {
        formData.set(key, String(value));
      }
    }
  }

  return formData;
}
