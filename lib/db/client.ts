import "server-only";
import { setDefaultResultOrder } from "node:dns";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { getDatabaseUrl } from "@/lib/config/env";
import { getDatabaseErrorCode } from "./connection-error";

// Short attempts with retries are more reliable against transient Neon/network
// timeouts than one long attempt, while keeping a similar total time budget.
export const DB_ATTEMPT_TIMEOUT_MS = 12_000;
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

let sharedSql: NeonQueryFunction<false, false> | undefined;

export function getSql(): NeonQueryFunction<false, false> {
  if (!sharedSql) {
    // Neon's serverless driver sends queries over HTTPS, not raw PostgreSQL TCP.
    sharedSql = neon(getDatabaseUrl());
  }

  return sharedSql;
}

export function dbFetchOptions(
  timeoutMs: number = DB_ATTEMPT_TIMEOUT_MS,
): { fetchOptions: { signal: AbortSignal } } {
  return {
    fetchOptions: {
      signal: AbortSignal.timeout(timeoutMs),
    },
  };
}

export function isRetryableDatabaseError(error: unknown): boolean {
  const code = getDatabaseErrorCode(error);

  if (code && RETRYABLE_CODES.has(code)) {
    return true;
  }

  return (
    error instanceof Error &&
    /fetch failed|socket hang up|terminated|network error/i.test(error.message)
  );
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type RetryOptions = {
  attempts?: number;
  label?: string;
  onRetry?: (attempt: number, error: unknown) => void;
};

export async function withDbRetry<T>(
  operation: (attempt: number) => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const attempts = options.attempts ?? DB_MAX_ATTEMPTS;
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;

      if (attempt >= attempts || !isRetryableDatabaseError(error)) {
        throw error;
      }

      const delay =
        DB_RETRY_DELAY_MS * 2 ** (attempt - 1) +
        Math.floor(Math.random() * 200);

      options.onRetry?.(attempt, error);
      console.warn(
        `[db] ${options.label ?? "query"} failed on attempt ${attempt}/${attempts}; retrying in ${delay}ms`,
      );
      await sleep(delay);
    }
  }

  throw lastError;
}
