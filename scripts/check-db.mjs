import {
  dbFetchOptions,
  errorCode,
  getSql,
  withDbRetry,
} from "./db-runtime.mjs";

try {
  const sql = getSql();

  await withDbRetry(
    () => sql.query("SELECT 1 AS ok", [], dbFetchOptions()),
    { label: "Connection check" },
  );

  console.log("Database connection OK");
} catch (error) {
  const code = errorCode(error) ?? "UNKNOWN";

  console.error(
    `Database connection failed (${code}). Check the database host/IP allowlist and outbound HTTPS access.`,
  );
  process.exitCode = 1;
}
