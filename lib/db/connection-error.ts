function firstErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  const record = error as Record<string, unknown>;

  if (typeof record.code === "string") {
    return record.code;
  }

  if (Array.isArray(record.errors)) {
    for (const nested of record.errors) {
      const code = firstErrorCode(nested);
      if (code) {
        return code;
      }
    }
  }

  if (record.cause && typeof record.cause === "object") {
    return firstErrorCode(record.cause);
  }

  return undefined;
}

export function describeDatabaseError(error: unknown): string {
  const code = firstErrorCode(error);

  switch (code) {
    case "ETIMEDOUT":
      return "database connection timed out";
    case "ENETUNREACH":
      return "database host is unreachable from this machine";
    case "ECONNREFUSED":
      return "database connection refused";
    case "28P01":
    case "28000":
      return "database authentication failed";
    case "42P01":
      return "database table is missing";
    default:
      return code ? `database error (${code})` : "database error";
  }
}
