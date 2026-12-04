import { connection } from "next/server";
import {
  logoutAction,
  sendBroadcastAction,
  sendReplyAction,
} from "@/app/admin/actions";
import { EmailComposeDialog } from "@/components/admin/email-compose-dialog";
import { DeleteRegistrationDialog } from "@/components/admin/delete-registration-dialog";
import { MarkPaidDialog } from "@/components/admin/mark-paid-dialog";
import { CheckIcon } from "@/components/icons/check-icon";
import { UsersIcon } from "@/components/icons/users-icon";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import {
  createRecipientToken,
  createRecipientsToken,
} from "@/lib/auth/recipient-token";
import { requireAdminSession } from "@/lib/auth/require-admin";
import { PROGRAM, formatFee } from "@/lib/config/program";
import {
  listRegistrations,
  type RegistrationRecord,
} from "@/lib/db/registrations";
import { describeDatabaseError } from "@/lib/db/connection-error";

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </Card>
  );
}

export async function AdminDashboard() {
  // Render this private, per-request dashboard only after a real request has
  // arrived. The nearest Suspense boundary provides the prerendered fallback.
  await connection();

  const session = await requireAdminSession();

  let registrations: RegistrationRecord[] = [];
  let loadError: string | null = null;

  try {
    registrations = await listRegistrations();
  } catch (error) {
    const detail = describeDatabaseError(error);
    console.error("[admin] failed to load registrations:", detail, error);
    loadError =
      "The registered accounts could not be loaded. Check the database connection and try again.";
  }

  const remainingSlots = Math.max(0, PROGRAM.capacity - registrations.length);
  const paidCount = registrations.filter(
    (registration) => registration.paidAt !== null,
  ).length;
  const unpaidCount = registrations.length - paidCount;

  const broadcastRecipients = Array.from(
    new Map(
      registrations.map((registration) => [
        registration.email.toLowerCase(),
        {
          id: registration.id,
          email: registration.email,
          fullName: registration.fullName,
        },
      ]),
    ).values(),
  );
  const recipientsToken =
    broadcastRecipients.length > 0
      ? createRecipientsToken(broadcastRecipients)
      : undefined;

  return (
    <div className="flex-1 bg-slate-100/60 pb-16">
      <div className="border-b border-slate-200 bg-white">
        <Container className="flex flex-col gap-5 py-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
              Admin panel
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Registered participants
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Signed in as <span className="font-semibold text-slate-700">{session.username}</span>.
              This page is private and is not linked from the public site.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <EmailComposeDialog
              action={sendBroadcastAction}
              title="Email every registered account"
              description="Send a separate copy to every participant at the email address they registered with."
              triggerLabel={`Email everyone (${broadcastRecipients.length})`}
              triggerClassName="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
              defaultSubject={`${PROGRAM.shortName} update`}
              recipientsToken={recipientsToken}
              recipientCount={broadcastRecipients.length}
            />
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Sign out
              </button>
            </form>
          </div>
        </Container>
      </div>

      <Container className="mt-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total registered"
            value={String(registrations.length)}
            hint={`${PROGRAM.name} program`}
          />
          <StatCard
            label="Marked paid"
            value={String(paidCount)}
            hint="Receipts sent automatically"
          />
          <StatCard
            label="Payment due"
            value={String(unpaidCount)}
            hint={`${formatFee()} per participant`}
          />
          <StatCard
            label="Slots remaining"
            value={String(remainingSlots)}
            hint={`Capacity is ${PROGRAM.capacity}`}
          />
        </div>

        <Card className="mt-6 overflow-hidden">
          <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <UsersIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Participant list
                </h2>
                <p className="text-xs text-slate-500">
                  {registrations.length} registered account
                  {registrations.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          </div>

          {loadError ? (
            <p className="m-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {loadError}
            </p>
          ) : registrations.length === 0 ? (
            <p className="m-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
              No one has registered yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1240px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="min-w-[200px] px-4 py-3 font-semibold">Participant</th>
                    <th className="px-4 py-3 font-semibold">Contact</th>
                    <th className="px-4 py-3 font-semibold">Date of birth</th>
                    <th className="px-4 py-3 font-semibold">Address</th>
                    <th className="px-4 py-3 font-semibold">Registered</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrations.map((registration) => {
                    const recipientToken = createRecipientToken({
                      id: registration.id,
                      email: registration.email,
                      fullName: registration.fullName,
                    });

                    return (
                      <tr
                        key={registration.id}
                        className="align-top transition hover:bg-slate-50/70"
                      >
                        <td className="min-w-[200px] whitespace-nowrap px-4 py-4">
                          <p className="font-semibold text-slate-900">
                            {registration.fullName}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            #{registration.id}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <a
                            href={`mailto:${registration.email}`}
                            className="font-medium text-indigo-600 hover:underline"
                          >
                            {registration.email}
                          </a>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {registration.phoneNumber}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                          {registration.dateOfBirth}
                        </td>
                        <td className="max-w-[240px] px-4 py-4 text-slate-600">
                          {registration.address}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                          {formatDateTime(registration.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          {registration.paidAt ? (
                            <div>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                <CheckIcon className="h-3.5 w-3.5" />
                                Paid
                              </span>
                              <p className="mt-1 text-[11px] text-slate-400">
                                {formatDateTime(registration.paidAt)}
                              </p>
                            </div>
                          ) : (
                            <MarkPaidDialog
                              recipientName={registration.fullName}
                              recipientEmail={registration.email}
                              recipientToken={recipientToken}
                            />
                          )}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <EmailComposeDialog
                              action={sendReplyAction}
                              title={`Email ${registration.fullName}`}
                              description="Send a direct reply to this registered participant."
                              triggerLabel="Respond"
                              triggerClassName="inline-flex items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100"
                              defaultSubject={`Re: ${PROGRAM.shortName} registration`}
                              recipientName={registration.fullName}
                              recipientEmail={registration.email}
                              recipientToken={recipientToken}
                            />
                            <DeleteRegistrationDialog
                              recipientName={registration.fullName}
                              recipientEmail={registration.email}
                              recipientToken={recipientToken}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </Container>
    </div>
  );
}
