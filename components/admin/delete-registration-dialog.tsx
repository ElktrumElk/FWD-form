"use client";

import { useActionState, useId, useState } from "react";
import { deleteRegistrationAction } from "@/app/admin/actions";
import { SpinnerIcon } from "@/components/icons/spinner-icon";
import {
  initialDeleteFormState,
  type DeleteFormState,
} from "@/lib/types/admin";

type DeleteRegistrationDialogProps = {
  recipientName: string;
  recipientEmail: string;
  recipientToken: string;
};

type DeleteFormProps = DeleteRegistrationDialogProps & {
  action: (formData: FormData) => void;
  state: DeleteFormState;
  pending: boolean;
  onClose: () => void;
};

function DeleteForm({
  action,
  state,
  pending,
  recipientName,
  recipientEmail,
  recipientToken,
  onClose,
}: DeleteFormProps) {
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="recipientToken" value={recipientToken} />

      <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700">
        This permanently removes{" "}
        <span className="font-semibold">{recipientName}</span> (
        {recipientEmail}) from the database. This cannot be undone.
      </p>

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
          disabled={pending}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? <SpinnerIcon /> : null}
          {pending ? "Deleting..." : "Delete permanently"}
        </button>
      </div>
    </form>
  );
}

export function DeleteRegistrationDialog({
  recipientName,
  recipientEmail,
  recipientToken,
}: DeleteRegistrationDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    deleteRegistrationAction,
    initialDeleteFormState,
  );
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100"
        aria-haspopup="dialog"
      >
        Delete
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
                  Delete registration
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Remove this participant from the registered list.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                aria-label="Close delete confirmation"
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

            <DeleteForm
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
