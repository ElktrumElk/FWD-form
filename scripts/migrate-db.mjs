import { REGISTRATION_SCHEMA_STATEMENTS } from "../lib/db/schema.mjs";
import {
  DB_SCHEMA_TIMEOUT_MS,
  dbFetchOptions,
  errorCode,
  getSql,
  withDbRetry,
} from "./db-runtime.mjs";

try {
  const sql = getSql();

  for (const statement of REGISTRATION_SCHEMA_STATEMENTS) {
    await withDbRetry(
      () => sql.query(statement, [], dbFetchOptions(DB_SCHEMA_TIMEOUT_MS)),
      { label: "Migration" },
    );
  }

  console.log("Database schema is ready");
} catch (error) {
  const code = errorCode(error) ?? "UNKNOWN";

  console.error(
    `Migration failed (${code}). Check the database host/IP allowlist and outbound HTTPS access.`,
  );
  process.exitCode = 1;
}
