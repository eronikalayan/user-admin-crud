// Handler for GET /api/activity — reads the activity log from MongoDB, newest first.
//   ?userId=<uuid>  history of one user
//   ?limit=<n>      number of entries (default 20, max 100)
// Used by: routes/activityRoutes.js

import Activity from '../models/Activity.js';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export async function getActivity(req, res) {
  // String() stops values like ?userId[$ne]=x from becoming Mongo operators (NoSQL injection).
  const filter = req.query.userId ? { userId: String(req.query.userId) } : {};
  const limit = Math.min(Number(req.query.limit) || DEFAULT_LIMIT, MAX_LIMIT);

  const entries = await Activity.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.json(entries);
}
