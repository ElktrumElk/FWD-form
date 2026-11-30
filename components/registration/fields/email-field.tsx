import { Field } from "@/components/form/field";
import { TextInput } from "@/components/form/text-input";

export function EmailField({ error }: { error?: string }) {
  return (
    <Field id="email" label="Email address" error={error}>
      <TextInput
        id="email"
        name="email"
        type="email"
        required
        maxLength={254}
        autoComplete="email"
        placeholder="you@example.com"
        invalid={Boolean(error)}
        aria-describedby={error ? "email-error" : undefined}
      />
    </Field>
  );
}
