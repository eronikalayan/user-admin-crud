// Validates and normalizes the user body on POST and PUT, before it reaches PostgreSQL.
// Only the four allowed fields continue to the controller. Responds 400 with clear messages.
// Used by: routes/userRoutes.js

const ROLES = ['Member', 'Admin'];
const STATUSES = ['Active', 'Inactive'];
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export default function validateUser(req, res, next) {
  const body = req.body ?? {};
  const fullName = String(body.fullName ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const role = body.role ?? 'Member';
  const status = body.status ?? 'Active';

  const errors = [];
  if (!fullName) errors.push('Full name is required.');
  if (fullName.length > 100) errors.push('Full name must be 100 characters or less.');
  if (!EMAIL_PATTERN.test(email) || email.length > 254) errors.push('Enter a valid email.');
  if (!ROLES.includes(role)) errors.push('Role must be Member or Admin.');
  if (!STATUSES.includes(status)) errors.push('Status must be Active or Inactive.');
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });

  req.body = { fullName, email, role, status };
  next();
}
