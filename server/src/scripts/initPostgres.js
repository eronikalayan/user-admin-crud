// Creates the PostgreSQL tables by running database/schema.sql.  Run: npm run db:init
// Safe to run repeatedly (CREATE TABLE IF NOT EXISTS).

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { query, closePostgres } from '../config/postgres.js';

const SCHEMA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'database', 'schema.sql');

async function initPostgres() {
  try {
    await query(await fs.readFile(SCHEMA_FILE, 'utf8'));
    console.log('Schema applied');
  } catch (error) {
    console.error('Failed to apply schema:', error.message);
    process.exitCode = 1;
  } finally {
    await closePostgres();
  }
}

initPostgres();
