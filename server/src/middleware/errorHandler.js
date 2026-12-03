// Turns every error into a JSON response: { error: "message" }.
// Express recognises error handlers by their 4 parameters, so `_next` must stay.

// PostgreSQL error codes are 5-character strings: https://www.postgresql.org/docs/current/errcodes-appendix.html
const PG_UNIQUE_VIOLATION = '23505';
const PG_CHECK_VIOLATION = '23514';
const PG_NOT_NULL_VIOLATION = '23502';
const PG_INVALID_TEXT = '22P02';

export default function errorHandler(err, req, res, _next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  if (err.code === PG_UNIQUE_VIOLATION) {
    return res.status(409).json({ error: 'A user with this email already exists.' });
  }
  if (err.code === PG_CHECK_VIOLATION || err.code === PG_NOT_NULL_VIOLATION) {
    return res.status(400).json({ error: 'Invalid user data.' });
  }
  if (err.code === PG_INVALID_TEXT) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}
