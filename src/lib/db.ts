import 'server-only';
import mysql from 'mysql2/promise';

/**
 * MySQL connection pool (Hostinger). Configured from environment variables, see .env.example.
 * Returns null when the database is not configured, so the site still builds and renders without it.
 */
let pool: mysql.Pool | null = null;

export function getPool(): mysql.Pool | null {
  const { MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE, MYSQL_SSL } = process.env;
  if (!MYSQL_HOST || !MYSQL_USER || !MYSQL_DATABASE) return null;

  if (!pool) {
    pool = mysql.createPool({
      host: MYSQL_HOST,
      port: MYSQL_PORT ? Number(MYSQL_PORT) : 3306,
      user: MYSQL_USER,
      password: MYSQL_PASSWORD,
      database: MYSQL_DATABASE,
      connectionLimit: 3, // serverless functions: keep this small
      connectTimeout: 10_000,
      waitForConnections: true,
      ssl: MYSQL_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    });
  }
  return pool;
}

export type ContactSubmission = {
  name: string;
  email: string;
  phone: string | null;
  message: string;
  page: string | null;
};

export async function saveContactSubmission(data: ContactSubmission) {
  const db = getPool();
  if (!db) throw new Error('DATABASE_NOT_CONFIGURED');
  await db.execute(
    'INSERT INTO contact_submissions (name, email, phone, message, page) VALUES (?, ?, ?, ?, ?)',
    [data.name, data.email, data.phone, data.message, data.page],
  );
}
