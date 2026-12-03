// Rejects ids that aren't UUIDs with 400 before they reach PostgreSQL.
// Used by: routes/userRoutes.js on every /:id route

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function validateUuid(req, res, next) {
  if (!UUID_PATTERN.test(req.params.id)) {
    return res.status(400).json({ error: 'Invalid user id' });
  }
  next();
}
