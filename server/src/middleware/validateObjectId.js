// Rejects malformed MongoDB ids with 400 before they reach the database.
// Replaced by validateUuid.js once users move to PostgreSQL (TODO #27); delete afterwards.

import mongoose from 'mongoose';

export default function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid user id' });
  }
  next();
}
