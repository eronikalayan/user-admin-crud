// Data access for users in PostgreSQL. All user SQL lives here; controllers never write SQL.
// Returns plain user objects in camelCase, or null when a user doesn't exist.
// Used by: controllers/userController.js, scripts/seed.js
// Guide: docs/guides/02-postgres-activity-log.md — Step 2
//
// Always pass values as parameters ($1, $2 …), never inside the SQL string (SQL injection).

// TODO #7: import { query } from '../config/postgres.js';

// TODO #8: const COLUMNS = 'id, full_name, email, role, status, created_at, updated_at';

// TODO #9: map a database row (snake_case) to the API shape (camelCase):
//   function toUser(row) {
//     return {
//       id: row.id, fullName: row.full_name, email: row.email, role: row.role,
//       status: row.status, createdAt: row.created_at, updatedAt: row.updated_at,
//     };
//   }

// TODO #10: export async function findAll()
//   SELECT ${COLUMNS} FROM users ORDER BY created_at        -> rows.map(toUser)

// TODO #11: export async function findById(id)
//   SELECT ${COLUMNS} FROM users WHERE id = $1              -> toUser(rows[0]) or null

// TODO #12: export async function create({ fullName, email, role, status })
//   INSERT INTO users (full_name, email, role, status) VALUES ($1, $2, $3, $4)
//   RETURNING ${COLUMNS}                                    -> toUser(rows[0])

// TODO #13: export async function update(id, { fullName, email, role, status })
//   UPDATE users SET full_name = $2, email = $3, role = $4, status = $5, updated_at = now()
//   WHERE id = $1 RETURNING ${COLUMNS}                      -> toUser(rows[0]) or null

// TODO #14: export async function remove(id)
//   DELETE FROM users WHERE id = $1 RETURNING ${COLUMNS}    -> toUser(rows[0]) or null
//   (returning the deleted row lets the activity log record who was deleted)
