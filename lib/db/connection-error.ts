export function getDatabaseErrorCode(
  error: unknown,
  seen = new Set<unknown>(),
): string | undefined {
  if (!error || typeof error !== "object" || seen.has(error)) {
    return undefined;
  }

  seen.add(error);

  const record = error as Record<string, unknown>;

  if (typeof record.code === "string") {
    return record.code;
  }

  for (const key of ["cause", "sourceError"] as const) {
    const code = getDatabaseErrorCode(record[key], seen);
    if (code) {
      return code;
    }
  }

  if (Array.isArray(record.errors)) {
    for (const nested of record.errors) {
      const code = getDatabaseErrorCode(nested, seen);
      if (code) {
        return code;
      }
    }
  }

  return undefined;
}

export function describeDatabaseError(error: unknown): string {
  const code = getDatabaseErrorCode(error);

  switch (code) {
    case "ETIMEDOUT":
      return "database connection timed out";
    case "ENETUNREACH":
      return "database host is unreachable from this machine";
    case "EHOSTUNREACH":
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
