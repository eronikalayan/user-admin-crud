// Writes activity log entries to MongoDB. Logging is best-effort: if it fails, the error
// is logged on the server but never breaks the user request (see guide: "Design notes").
// Used by: controllers/userController.js after create, update and delete
// Guide: docs/guides/02-postgres-activity-log.md — Step 3

// TODO #18: import Activity from '../models/Activity.js';

// TODO #19: export async function logActivity(action, user, changes)
//   try {
//     await Activity.create({ action, userId: user.id, userName: user.fullName, changes });
//   } catch (error) {
//     console.error('Activity log failed:', error);   // do not re-throw
//   }

// TODO #20: export function diffUser(before, after) — only the fields that changed:
//   const changes = {};
//   for (const field of ['fullName', 'email', 'role', 'status']) {
//     if (before[field] !== after[field]) changes[field] = { from: before[field], to: after[field] };
//   }
//   return changes;
