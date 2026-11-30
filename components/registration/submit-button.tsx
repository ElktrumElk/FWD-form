"use client";

import { useFormStatus } from "react-dom";
import { SpinnerIcon } from "@/components/icons/spinner-icon";

export function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
    >
      {pending ? <SpinnerIcon /> : null}
      {pending ? "Submitting..." : "Register for the program"}
    </button>
  );
}
