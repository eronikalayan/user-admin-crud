// Handler for GET /api/activity — reads the activity log from MongoDB, newest first.
//   ?userId=<uuid>  history of one user
//   ?limit=<n>      number of entries (default 20, max 100)
// Used by: routes/activityRoutes.js
// Guide: docs/guides/02-postgres-activity-log.md — Step 5

// TODO #31: import Activity from '../models/Activity.js';

// TODO #32: export async function getActivity(req, res)
//   const filter = req.query.userId ? { userId: String(req.query.userId) } : {};  // String() blocks NoSQL injection
//   const limit = Math.min(Number(req.query.limit) || 20, 100);
//   res.json(await Activity.find(filter).sort({ createdAt: -1 }).limit(limit));
