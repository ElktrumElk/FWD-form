import "server-only";
import { Pool } from "pg";
import { getDatabaseUrl } from "@/lib/config/env";

let sharedPool: Pool | undefined;

export function getDbPool(): Pool {
  if (!sharedPool) {
    sharedPool = new Pool({
      connectionString: getDatabaseUrl(),
      max: 5,
      connectionTimeoutMillis: 30_000,
      idleTimeoutMillis: 30_000,
    });

    sharedPool.on("error", (error) => {
      console.error("[db] idle client error", error);
    });
  }

  return sharedPool;
}
