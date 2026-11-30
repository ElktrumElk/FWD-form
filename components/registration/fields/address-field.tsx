import { Field } from "@/components/form/field";
import { TextareaInput } from "@/components/form/textarea-input";

export function AddressField({ error }: { error?: string }) {
  return (
    <Field id="address" label="Address" error={error}>
      <TextareaInput
        id="address"
        name="address"
        required
        minLength={10}
        maxLength={300}
        rows={3}
        autoComplete="street-address"
        placeholder="Street, city, and country"
        invalid={Boolean(error)}
        aria-describedby={error ? "address-error" : undefined}
      />
    </Field>
  );
}
