// 404 JSON response for unknown /api routes. Registered after all routes in app.js.

export default function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}
