// Validates and normalizes the user body on POST and PUT, before it reaches PostgreSQL.
// Replaces Mongoose validation and pickUserFields(). Responds 400 with clear messages.
// Used by: routes/userRoutes.js
// Guide: docs/guides/02-postgres-activity-log.md — Step 2

// TODO #15: export default function validateUser(req, res, next)
//
//   const body = req.body ?? {};
//   const fullName = String(body.fullName ?? '').trim();
//   const email = String(body.email ?? '').trim().toLowerCase();
//   const role = body.role ?? 'Member';
//   const status = body.status ?? 'Active';
//
//   const errors = [];
//   if (!fullName) errors.push('Full name is required.');
//   if (fullName.length > 100) errors.push('Full name must be 100 characters or less.');
//   if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) errors.push('Enter a valid email.');
//   if (!['Member', 'Admin'].includes(role)) errors.push('Role must be Member or Admin.');
//   if (!['Active', 'Inactive'].includes(status)) errors.push('Status must be Active or Inactive.');
//   if (errors.length) return res.status(400).json({ error: errors.join(' ') });
//
//   req.body = { fullName, email, role, status };   // only clean, allowed fields continue
//   next();
