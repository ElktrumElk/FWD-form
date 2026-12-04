"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";
import { Field } from "@/components/form/field";
import { TextInput } from "@/components/form/text-input";
import { AlertIcon } from "@/components/icons/alert-icon";
import { SpinnerIcon } from "@/components/icons/spinner-icon";
import { initialLoginFormState } from "@/lib/types/admin";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialLoginFormState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field id="username" label="Username">
        <TextInput
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoFocus
          required
        />
      </Field>

      <Field id="password" label="Password">
        <TextInput
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>

      {state.status === "error" ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? <SpinnerIcon /> : null}
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
