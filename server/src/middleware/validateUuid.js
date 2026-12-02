// Rejects ids that aren't UUIDs with 400 before they reach PostgreSQL.
// Replaces validateObjectId.js for user routes.
// Used by: routes/userRoutes.js
// Guide: docs/guides/02-postgres-activity-log.md — Step 2

// TODO #16: export default function validateUuid(req, res, next)
//   const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
//   if (!UUID_PATTERN.test(req.params.id)) return res.status(400).json({ error: 'Invalid user id' });
//   next();
