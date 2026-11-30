import nextEnv from "@next/env";
import pg from "pg";
import { CREATE_REGISTRATIONS_TABLE } from "../lib/db/schema.mjs";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Database connection is not configured. Add the connection details to your environment file.");
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 30000,
});

try {
  await pool.query(CREATE_REGISTRATIONS_TABLE);
  console.log("Database schema is ready");
} catch (error) {
  const code =
    error?.code ??
    error?.errors?.find((item) => item?.code)?.code ??
    "UNKNOWN";

  console.error(
    `Migration failed (${code}). Check the database host/IP allowlist and network access to port 5432.`,
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
