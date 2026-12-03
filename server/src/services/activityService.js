// Writes activity log entries to MongoDB.
// Logging is best-effort: users are already saved in PostgreSQL when this runs, and there is
// no transaction across two databases. If MongoDB fails, the error is logged on the server
// but never breaks the user request.
// Used by: controllers/userController.js after create, update and delete

import Activity from '../models/Activity.js';

const TRACKED_FIELDS = ['fullName', 'email', 'role', 'status'];

export async function logActivity(action, user, changes) {
  try {
    await Activity.create({ action, userId: user.id, userName: user.fullName, changes });
  } catch (error) {
    console.error('Activity log failed:', error);
  }
}

// Returns only the fields that changed, e.g. { role: { from: 'Member', to: 'Admin' } }.
export function diffUser(before, after) {
  const changes = {};
  for (const field of TRACKED_FIELDS) {
    if (before[field] !== after[field]) changes[field] = { from: before[field], to: after[field] };
  }
  return changes;
}
