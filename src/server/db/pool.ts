import "server-only";
import pg from "pg";
import { requireEnv } from "@/server/config/env";

const globalForPg = globalThis as typeof globalThis & {
  pgPool?: pg.Pool;
};

function getPool() {
  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new pg.Pool({
      connectionString: requireEnv("DATABASE_URL"),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined
    });
  }

  return globalForPg.pgPool;
}

export async function query<T extends pg.QueryResultRow>(text: string, params: unknown[] = []) {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}

export async function one<T extends pg.QueryResultRow>(text: string, params: unknown[] = []) {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}
