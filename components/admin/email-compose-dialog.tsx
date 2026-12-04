"use client";

import { useActionState, useId, useState } from "react";
import { Field } from "@/components/form/field";
import { TextInput } from "@/components/form/text-input";
import { TextareaInput } from "@/components/form/textarea-input";
import { SpinnerIcon } from "@/components/icons/spinner-icon";
import {
  initialEmailFormState,
  type EmailFormState,
} from "@/lib/types/admin";

type EmailComposeDialogProps = {
  action: (
    state: EmailFormState,
    formData: FormData,
  ) => Promise<EmailFormState>;
  title: string;
  description: string;
  triggerLabel: string;
  triggerClassName?: string;
  defaultSubject?: string;
  recipientName?: string;
  recipientEmail?: string;
  recipientToken?: string;
  recipientsToken?: string;
  recipientCount?: number;
};

type ComposeFormProps = Omit<
  EmailComposeDialogProps,
  "triggerLabel" | "triggerClassName" | "title" | "description"
> & {
  onClose: () => void;
};

function ComposeForm({
  action,
  defaultSubject = "",
  recipientName,
  recipientEmail,
  recipientToken,
  recipientsToken,
  recipientCount,
  onClose,
}: ComposeFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    initialEmailFormState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {recipientToken ? (
        <input type="hidden" name="recipientToken" value={recipientToken} />
      ) : null}

      {recipientsToken ? (
        <input type="hidden" name="recipientsToken" value={recipientsToken} />
      ) : null}

      {recipientEmail ? (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <span className="font-semibold text-slate-900">To:</span>{" "}
          {recipientName ? `${recipientName} ` : ""}
          &lt;{recipientEmail}&gt;
        </p>
      ) : recipientCount !== undefined ? (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <span className="font-semibold text-slate-900">Recipients:</span>{" "}
          all {recipientCount} registered account
          {recipientCount === 1 ? "" : "s"}
        </p>
      ) : null}

      <Field id="subject" label="Subject">
        <TextInput
          id="subject"
          name="subject"
          type="text"
          defaultValue={defaultSubject}
          maxLength={150}
          autoFocus
          required
        />
      </Field>

      <Field id="message" label="Message">
        <TextareaInput
          id="message"
          name="message"
          rows={8}
          maxLength={8000}
          placeholder="Write your message here..."
          required
        />
      </Field>

      {state.status !== "idle" ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              : "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          }
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Close
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? <SpinnerIcon /> : null}
          {pending ? "Sending..." : "Send email"}
        </button>
      </div>
    </form>
  );
}

export function EmailComposeDialog({
  action,
  title,
  description,
  triggerLabel,
  triggerClassName = "",
  defaultSubject = "",
  recipientName,
  recipientEmail,
  recipientToken,
  recipientsToken,
  recipientCount,
}: EmailComposeDialogProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={triggerClassName}
      >
        {triggerLabel}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 py-10 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id={titleId} className="text-lg font-bold text-slate-900">
                  {title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{description}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close email composer"
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <ComposeForm
              action={action}
              defaultSubject={defaultSubject}
              recipientName={recipientName}
              recipientEmail={recipientEmail}
              recipientToken={recipientToken}
              recipientsToken={recipientsToken}
              recipientCount={recipientCount}
              onClose={() => setOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
