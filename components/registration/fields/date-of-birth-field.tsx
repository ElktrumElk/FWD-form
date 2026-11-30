import { Field } from "@/components/form/field";
import { TextInput } from "@/components/form/text-input";

export function DateOfBirthField({ error }: { error?: string }) {
  return (
    <Field id="dateOfBirth" label="Date of birth" error={error}>
      <TextInput
        id="dateOfBirth"
        name="dateOfBirth"
        type="date"
        required
        autoComplete="bday"
        invalid={Boolean(error)}
        aria-describedby={error ? "dateOfBirth-error" : undefined}
      />
    </Field>
  );
}
