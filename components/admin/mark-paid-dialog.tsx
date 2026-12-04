"use client";

import { useActionState, useId, useState } from "react";
import { markPaidAction } from "@/app/admin/actions";
import { CheckIcon } from "@/components/icons/check-icon";
import { SpinnerIcon } from "@/components/icons/spinner-icon";
import {
  initialPaymentFormState,
  type PaymentFormState,
} from "@/lib/types/admin";

type MarkPaidDialogProps = {
  recipientName: string;
  recipientEmail: string;
  recipientToken: string;
};

type MarkPaidFormProps = MarkPaidDialogProps & {
  action: (formData: FormData) => void;
  state: PaymentFormState;
  pending: boolean;
  onClose: () => void;
};

const STATUS_CLASSES: Record<Exclude<PaymentFormState["status"], "idle">, string> = {
  error: "border-rose-200 bg-rose-50 text-rose-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

function MarkPaidForm({
  action,
  state,
  pending,
  recipientName,
  recipientEmail,
  recipientToken,
  onClose,
}: MarkPaidFormProps) {
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="recipientToken" value={recipientToken} />

      <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800">
        Mark <span className="font-semibold">{recipientName}</span> (
        {recipientEmail}) as paid? A receipt will be emailed to the participant
        and a copy will be sent to the admin accounts. This cannot be undone
        from the panel.
      </p>

      {state.status !== "idle" ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm ${STATUS_CLASSES[state.status]}`}
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? <SpinnerIcon /> : <CheckIcon className="h-4 w-4" />}
          {pending ? "Marking paid..." : "Mark as paid"}
        </button>
      </div>
    </form>
  );
}

export function MarkPaidDialog({
  recipientName,
  recipientEmail,
  recipientToken,
}: MarkPaidDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    markPaidAction,
    initialPaymentFormState,
  );
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100"
        aria-haspopup="dialog"
      >
        <CheckIcon className="h-3.5 w-3.5" />
        Mark paid
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 py-10 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget && !pending) {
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
                  Mark payment as received
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Confirm that this participant has paid.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                aria-label="Close payment confirmation"
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-70"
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

            <MarkPaidForm
              action={formAction}
              state={state}
              pending={pending}
              recipientName={recipientName}
              recipientEmail={recipientEmail}
              recipientToken={recipientToken}
              onClose={() => setOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
