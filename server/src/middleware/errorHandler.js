// Turns every error into a JSON response: { error: "message" }.
// Express recognises error handlers by their 4 parameters, so `_next` must stay.

// TODO #28: add PostgreSQL error codes (strings):
//   '23505' -> 409 duplicate email · '23514' / '23502' -> 400 invalid data · '22P02' -> 400 invalid id
export default function errorHandler(err, req, res, _next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'A user with this email already exists.' });
  }
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join('; ');
    return res.status(400).json({ error: message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid id' });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}
