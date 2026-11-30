"use client";

import { useActionState, useEffect, useRef } from "react";
import { registerAction } from "@/app/actions/register";
import { initialRegistrationState } from "@/lib/types/registration";
import { FormFields } from "./form-fields";
import { FormNote } from "./form-note";
import { FormStatus } from "./form-status";
import { SubmitButton } from "./submit-button";

export function RegistrationForm() {
  const [state, formAction] = useActionState(
    registerAction,
    initialRegistrationState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state.registrationId, state.status]);

  return (
    <div>
      <FormStatus state={state} />
      <form ref={formRef} action={formAction} className="flex flex-col">
        <FormFields errors={state.fieldErrors} />
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FormNote />
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}
