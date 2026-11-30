import { Field } from "@/components/form/field";
import { TextInput } from "@/components/form/text-input";

export function FullNameField({ error }: { error?: string }) {
  return (
    <Field id="fullName" label="Full name" error={error}>
      <TextInput
        id="fullName"
        name="fullName"
        type="text"
        required
        minLength={3}
        maxLength={100}
        autoComplete="name"
        placeholder="e.g. Mohamed Ahmed"
        invalid={Boolean(error)}
        aria-describedby={error ? "fullName-error" : undefined}
      />
    </Field>
  );
}
