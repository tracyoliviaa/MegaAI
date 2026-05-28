import pg from "pg";
import { env } from "../config/env.js";

let pool;

export function getPool() {
  if (!env.DATABASE_URL) {
    return null;
  }

  if (!pool) {
    pool = new pg.Pool({
      connectionString: env.DATABASE_URL,
      ssl: env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined
    });
  }

  return pool;
}

export async function query(sql, params = []) {
  const activePool = getPool();
  if (!activePool) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const result = await activePool.query(sql, params);
  return result.rows;
}
