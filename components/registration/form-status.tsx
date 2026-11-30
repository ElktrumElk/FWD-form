import { AlertIcon } from "@/components/icons/alert-icon";
import { CheckIcon } from "@/components/icons/check-icon";
import type {
  RegistrationState,
  RegistrationStatus,
} from "@/lib/types/registration";
import { cn } from "@/lib/utils/cn";

const ERROR_TITLES: Partial<Record<RegistrationStatus, string>> = {
  validation_error: "Check your details",
  full: "Cohort is full",
  duplicate: "Already registered",
  error: "Registration failed",
};

export function FormStatus({ state }: { state: RegistrationState }) {
  if (state.status === "idle" || !state.message) {
    return null;
  }

  const isSuccess = state.status === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      aria-live="polite"
      className={cn(
        "mb-6 flex gap-3 rounded-xl border p-4",
        isSuccess
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-rose-200 bg-rose-50 text-rose-900",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
          isSuccess ? "bg-emerald-600 text-white" : "bg-rose-600 text-white",
        )}
      >
        {isSuccess ? <CheckIcon className="h-3.5 w-3.5" /> : <AlertIcon className="h-3.5 w-3.5" />}
      </span>
      <div>
        <p className="text-sm font-semibold">
          {isSuccess
            ? "Registration complete"
            : (ERROR_TITLES[state.status] ?? "Please check your details")}
        </p>
        <p className="mt-1 text-sm leading-6 opacity-90">{state.message}</p>
      </div>
    </div>
  );
}
