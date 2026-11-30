import { setDefaultResultOrder } from "node:dns";
import nextEnv from "@next/env";
import { neon } from "@neondatabase/serverless";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

export const DB_ATTEMPT_TIMEOUT_MS = 30_000;
export const DB_SCHEMA_TIMEOUT_MS = 30_000;
export const DB_MAX_ATTEMPTS = 3;
export const DB_RETRY_DELAY_MS = 600;

// Some hosts resolve to unreachable IPv6 addresses. Prefer IPv4 for Neon.
setDefaultResultOrder("ipv4first");

const RETRYABLE_CODES = new Set([
  "ETIMEDOUT",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "ECONNREFUSED",
  "ECONNRESET",
  "EPIPE",
  "EAI_AGAIN",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_SOCKET",
]);

export function getDatabaseUrl() {
  const value = process.env.DATABASE_URL?.trim();

  if (!value) {
    console.error(
      "Database connection is not configured. Add the connection details to your environment file.",
    );
    process.exit(1);
  }

  return value;
}

export function getSql() {
  // Neon's serverless driver queries over HTTPS, avoiding raw TCP port 5432.
  return neon(getDatabaseUrl());
}

export function dbFetchOptions(
  timeoutMs = DB_ATTEMPT_TIMEOUT_MS,
) {
  return {
    fetchOptions: {
      signal: AbortSignal.timeout(timeoutMs),
    },
  };
}

export function errorCode(error, seen = new Set()) {
  if (!error || typeof error !== "object" || seen.has(error)) {
    return undefined;
  }

  seen.add(error);

  if (typeof error.code === "string") {
    return error.code;
  }

  for (const key of ["cause", "sourceError"]) {
    const nested = errorCode(error[key], seen);
    if (nested) {
      return nested;
    }
  }

  if (Array.isArray(error.errors)) {
    for (const nested of error.errors) {
      const code = errorCode(nested, seen);
      if (code) {
        return code;
      }
    }
  }

  return undefined;
}

export function isRetryableError(error) {
  const code = errorCode(error);

  if (code && RETRYABLE_CODES.has(code)) {
    return true;
  }

  return (
    error instanceof Error &&
    /fetch failed|socket hang up|terminated|network error/i.test(error.message)
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function withDbRetry(
  operation,
  { label = "database query", attempts = DB_MAX_ATTEMPTS } = {},
) {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;

      if (attempt >= attempts || !isRetryableError(error)) {
        throw error;
      }

      const delay =
        DB_RETRY_DELAY_MS * 2 ** (attempt - 1) +
        Math.floor(Math.random() * 200);

      console.error(
        `${label} timed out on attempt ${attempt}/${attempts}; retrying in ${delay}ms...`,
      );
      await sleep(delay);
    }
  }

  throw lastError;
}
