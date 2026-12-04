import "server-only";
import { PROGRAM } from "@/lib/config/program";
import type { RegistrationInput } from "@/lib/types/registration";
import {
  DB_MAX_ATTEMPTS,
  DB_SCHEMA_TIMEOUT_MS,
  dbFetchOptions,
  getSql,
  withDbRetry,
} from "./client";
import { isUniqueViolation } from "./errors";
import { REGISTRATION_SCHEMA_STATEMENTS } from "./schema.mjs";

const CAPACITY_LOCK_KEY = "fwd:registrations:capacity";
const RECENT_REGISTRATION_WINDOW_MS = 5 * 60_000;

export class RegistrationFullError extends Error {
  constructor() {
    super(`All ${PROGRAM.capacity} slots are already taken.`);
    this.name = "RegistrationFullError";
  }
}

export class DuplicateRegistrationError extends Error {
  constructor() {
    super("This email address is already registered.");
    this.name = "DuplicateRegistrationError";
  }
}

let schemaReady: Promise<void> | undefined;

async function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const sql = getSql();

      for (const statement of REGISTRATION_SCHEMA_STATEMENTS) {
        await withDbRetry(
          () => sql.query(statement, [], dbFetchOptions(DB_SCHEMA_TIMEOUT_MS)),
          { label: "schema setup" },
        );
      }
    })().catch((error) => {
      // Allow a retry if all attempts failed due to a temporary outage.
      schemaReady = undefined;
      throw error;
    });
  }

  await schemaReady;
}

async function insertOnce(input: RegistrationInput): Promise<number> {
  const sql = getSql();

  try {
    // One non-interactive HTTP transaction: the advisory lock serializes the
    // count + insert so concurrent submissions cannot exceed the capacity.
    const results = await sql.transaction((txn) => [
      txn`SELECT pg_advisory_xact_lock(hashtext(${CAPACITY_LOCK_KEY}))`,
      txn`
        WITH total AS (
          SELECT COUNT(*)::int AS total FROM registrations
        )
        INSERT INTO registrations
          (full_name, email, date_of_birth, phone_number, address)
        SELECT
          ${input.fullName},
          ${input.email.toLowerCase()},
          ${input.dateOfBirth},
          ${input.phoneNumber},
          ${input.address}
        WHERE (SELECT total FROM total) < ${PROGRAM.capacity}
        RETURNING id
      `,
    ], dbFetchOptions());

    const insertRows = results[1] as { id: string | number }[];
    const id = insertRows[0]?.id;

    if (id === undefined) {
      throw new RegistrationFullError();
    }

    return Number(id);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new DuplicateRegistrationError();
    }

    throw error;
  }
}

async function findRecentRegistrationId(email: string): Promise<number | undefined> {
  const sql = getSql();
  const rows = (await withDbRetry(
    () => sql.query(
      `SELECT id FROM registrations
       WHERE LOWER(email) = LOWER($1)
         AND created_at >= NOW() - ($2 * INTERVAL '1 second')
       ORDER BY id DESC
       LIMIT 1`,
      [email, RECENT_REGISTRATION_WINDOW_MS / 1000],
      dbFetchOptions(),
    ),
    { label: "registration lookup" },
  )) as { id: string | number }[];

  const id = rows[0]?.id;
  return id === undefined ? undefined : Number(id);
}

export async function insertRegistration(input: RegistrationInput): Promise<number> {
  await ensureSchema();

  let sawTransientFailure = false;

  try {
    return await withDbRetry(() => insertOnce(input), {
      attempts: DB_MAX_ATTEMPTS,
      label: "registration insert",
      onRetry: () => {
        sawTransientFailure = true;
      },
    });
  } catch (error) {
    // If a timed-out attempt actually committed, the retry sees a duplicate.
    // Recover the saved row instead of telling the user registration failed.
    if (error instanceof DuplicateRegistrationError && sawTransientFailure) {
      const existingId = await findRecentRegistrationId(input.email);
      if (existingId !== undefined) {
        return existingId;
      }
    }

    throw error;
  }
}

export type RegistrationRecord = {
  id: number;
  fullName: string;
  email: string;
  dateOfBirth: string;
  phoneNumber: string;
  address: string;
  createdAt: string;
  paidAt: string | null;
};

type RegistrationRow = {
  id: string | number;
  full_name: string;
  email: string;
  date_of_birth: string;
  phone_number: string;
  address: string;
  created_at: string;
  paid_at: string | null;
};

const REGISTRATION_SELECT = `
  SELECT
    id,
    full_name,
    email,
    date_of_birth::text AS date_of_birth,
    phone_number,
    address,
    created_at::text AS created_at,
    paid_at::text AS paid_at
  FROM registrations
`;

function mapRegistrationRow(row: RegistrationRow): RegistrationRecord {
  return {
    id: Number(row.id),
    fullName: row.full_name,
    email: row.email,
    dateOfBirth: row.date_of_birth,
    phoneNumber: row.phone_number,
    address: row.address,
    createdAt: row.created_at,
    paidAt: row.paid_at,
  };
}

export async function listRegistrations(): Promise<RegistrationRecord[]> {
  await ensureSchema();

  const rows = (await withDbRetry(
    () =>
      getSql().query(
        `${REGISTRATION_SELECT} ORDER BY created_at DESC, id DESC`,
        [],
        dbFetchOptions(),
      ),
    { label: "registration list" },
  )) as RegistrationRow[];

  return rows.map(mapRegistrationRow);
}

export async function deleteRegistrationById(id: number): Promise<boolean> {
  await ensureSchema();

  const rows = (await withDbRetry(
    () =>
      getSql().query(
        "DELETE FROM registrations WHERE id = $1 RETURNING id",
        [id],
        dbFetchOptions(),
      ),
    { label: "registration delete" },
  )) as { id: string | number }[];

  return rows.length > 0;
}

export type MarkPaidResult =
  | { status: "paid"; paidAt: string }
  | { status: "already_paid" }
  | { status: "not_found" };

export async function markRegistrationPaid(
  id: number,
): Promise<MarkPaidResult> {
  await ensureSchema();

  const updatedRows = (await withDbRetry(
    () =>
      getSql().query(
        `UPDATE registrations
         SET paid_at = NOW()
         WHERE id = $1 AND paid_at IS NULL
         RETURNING paid_at::text AS paid_at`,
        [id],
        dbFetchOptions(),
      ),
    { label: "registration mark paid" },
  )) as { paid_at: string }[];

  const updated = updatedRows[0];

  if (updated) {
    return { status: "paid", paidAt: updated.paid_at };
  }

  const existingRows = (await withDbRetry(
    () =>
      getSql().query(
        "SELECT id FROM registrations WHERE id = $1 LIMIT 1",
        [id],
        dbFetchOptions(),
      ),
    { label: "registration payment lookup" },
  )) as { id: string | number }[];

  return existingRows.length > 0
    ? { status: "already_paid" }
    : { status: "not_found" };
}
