import "server-only";
import { PROGRAM } from "@/lib/config/program";
import type { RegistrationInput } from "@/lib/types/registration";
import { getDbPool } from "./client";
import { isUniqueViolation } from "./errors";
import { CREATE_REGISTRATIONS_TABLE } from "./schema";

const CAPACITY_LOCK_KEY = "fwd:registrations:capacity";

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

export async function insertRegistration(input: RegistrationInput): Promise<number> {
  const client = await getDbPool().connect();

  try {
    await client.query(CREATE_REGISTRATIONS_TABLE);
    await client.query("BEGIN");

    try {
      // Serializes the count + insert so concurrent requests cannot exceed capacity.
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
        CAPACITY_LOCK_KEY,
      ]);

      const countResult = await client.query<{ total: string }>(
        "SELECT COUNT(*)::text AS total FROM registrations",
      );
      const total = Number(countResult.rows[0]?.total ?? "0");

      if (total >= PROGRAM.capacity) {
        throw new RegistrationFullError();
      }

      const insertResult = await client.query<{ id: string }>(
        `INSERT INTO registrations
          (full_name, email, date_of_birth, phone_number, address)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [
          input.fullName,
          input.email.toLowerCase(),
          input.dateOfBirth,
          input.phoneNumber,
          input.address,
        ],
      );

      await client.query("COMMIT");
      return Number(insertResult.rows[0].id);
    } catch (error) {
      await client.query("ROLLBACK");

      if (isUniqueViolation(error)) {
        throw new DuplicateRegistrationError();
      }

      throw error;
    }
  } finally {
    client.release();
  }
}
