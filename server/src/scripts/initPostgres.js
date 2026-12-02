// Creates the PostgreSQL tables by running database/schema.sql.  Run: npm run db:init
// Safe to run repeatedly (CREATE TABLE IF NOT EXISTS).
// Guide: docs/guides/02-postgres-activity-log.md — Step 1

// TODO #5: imports
//   import fs from 'node:fs/promises';
//   import path from 'node:path';
//   import { fileURLToPath } from 'node:url';
//   import { query, closePostgres } from '../config/postgres.js';
//   const SCHEMA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'database', 'schema.sql');

// TODO #6: async function initPostgres() — same try / catch / finally shape as seed.js:
//   try     { await query(await fs.readFile(SCHEMA_FILE, 'utf8')); console.log('Schema applied'); }
//   catch   { console.error(...); process.exitCode = 1; }
//   finally { await closePostgres(); }
//   then call initPostgres();
