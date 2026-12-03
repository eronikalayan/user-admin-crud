// PostgreSQL connection pool (pg). Every SQL query in the app goes through query().
// Used by: server.js, repositories/userRepository.js, scripts/initPostgres.js, scripts/seed.js

import pg from 'pg';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export function query(text, params) {
  return pool.query(text, params);
}

export async function connectPostgres() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  await pool.query('SELECT 1'); // fail fast if Postgres is down or the URL is wrong
  console.log('PostgreSQL connected');
}

export async function closePostgres() {
  await pool.end();
}
