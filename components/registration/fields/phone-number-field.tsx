import { Field } from "@/components/form/field";
import { TextInput } from "@/components/form/text-input";

export function PhoneNumberField({ error }: { error?: string }) {
  return (
    <Field id="phoneNumber" label="Phone number" error={error}>
      <TextInput
        id="phoneNumber"
        name="phoneNumber"
        type="tel"
        required
        minLength={6}
        maxLength={20}
        pattern="[+0-9][0-9 ()-]{5,19}"
        inputMode="tel"
        autoComplete="tel"
        placeholder="03xxxxxxxx"
        invalid={Boolean(error)}
        aria-describedby={error ? "phoneNumber-error" : undefined}
      />
    </Field>
  );
}
