// Data access for users in PostgreSQL. All user SQL lives here; controllers never write SQL.
// Returns plain user objects in camelCase, or null when a user doesn't exist.
// Values are always passed as parameters ($1, $2 …), never inside the SQL string (SQL injection).
// Used by: controllers/userController.js, scripts/seed.js

import { query } from '../config/postgres.js';

const COLUMNS = 'id, full_name, email, role, status, created_at, updated_at';

function toUser(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findAll() {
  const { rows } = await query(`SELECT ${COLUMNS} FROM users ORDER BY created_at`);
  return rows.map(toUser);
}

export async function findById(id) {
  const { rows } = await query(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0] ? toUser(rows[0]) : null;
}

export async function create({ fullName, email, role, status }) {
  const { rows } = await query(
    `INSERT INTO users (full_name, email, role, status)
     VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNS}`,
    [fullName, email, role, status],
  );
  return toUser(rows[0]);
}

export async function update(id, { fullName, email, role, status }) {
  const { rows } = await query(
    `UPDATE users
        SET full_name = $2, email = $3, role = $4, status = $5, updated_at = now()
      WHERE id = $1
     RETURNING ${COLUMNS}`,
    [id, fullName, email, role, status],
  );
  return rows[0] ? toUser(rows[0]) : null;
}

export async function remove(id) {
  const { rows } = await query(`DELETE FROM users WHERE id = $1 RETURNING ${COLUMNS}`, [id]);
  return rows[0] ? toUser(rows[0]) : null;
}
