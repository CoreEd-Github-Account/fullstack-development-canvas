import { Pool } from "pg";

declare global {
  var __systemcraftPgPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 30_000,
  });
}

export function getDb(): Pool {
  if (!globalThis.__systemcraftPgPool) {
    globalThis.__systemcraftPgPool = createPool();
  }
  return globalThis.__systemcraftPgPool;
}
