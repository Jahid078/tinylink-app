import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  console.warn("DATABASE_URL is not set. Database queries will fail.");
}

let globalPool = global.pgPool;

if (!globalPool) {
  globalPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5
  });
  global.pgPool = globalPool;
}

export const pool = globalPool;

export async function query(text, params) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (process.env.NODE_ENV !== "production") {
    console.log("executed query", { text, duration, rows: res.rowCount });
  }
  return res;
}
