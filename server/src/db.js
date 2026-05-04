import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/smart_gym'
});

export async function query(text, params = []) {
  const started = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - started;

  if (process.env.NODE_ENV !== 'test' && duration > 500) {
    console.warn(`Slow query (${duration}ms): ${text}`);
  }

  return result;
}
