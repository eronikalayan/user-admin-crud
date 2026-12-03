# Roadmap

Status of the User Admin CRUD project: what's finished and what to add next.

**Legend:** ✅ done · ⬜ planned

---

## ✅ Done

### Frontend (`client/public`)
- ✅ User table with instant search by name or email
- ✅ Add / edit dialog and delete confirmation dialog
- ✅ All data loaded and saved through the REST API (`js/api.js`)
- ✅ Server error messages shown in the form; Save and Delete buttons disabled while a request runs
- ✅ Accessible markup: labels, `aria-label`s, `role="status"` / `role="alert"` messages

### Backend (`server/src`)
- ✅ Express 5 server that also serves the frontend (same origin, no CORS needed)
- ✅ Full CRUD REST API at `/api/users` with correct status codes (200, 201, 204, 400, 404, 409, 500)
- ✅ **Users in PostgreSQL:** `users` table with `NOT NULL`, `UNIQUE (email)` and `CHECK` rules, UUID ids
- ✅ Repository pattern: all SQL in `userRepository.js`, parameterized queries (no SQL injection)
- ✅ Request validation middleware (`validateUser`, `validateUuid`): clear 400 messages, only allowed fields saved
- ✅ **Activity log in MongoDB:** every create, update and delete, with the changed fields (`from` → `to`)
- ✅ Best-effort logging: a MongoDB failure never breaks a user request
- ✅ `GET /api/activity` with `?userId=` and `?limit=` filters
- ✅ One central error handler for PostgreSQL and request errors, returning `{ "error": "..." }` without leaking internals
- ✅ Clear startup error when `DATABASE_URL` or `MONGODB_URI` is missing or a database is down
- ✅ Scripts: `npm run db:init` (schema) and `npm run seed` (sample data)

### Project
- ✅ Consistent folder and file names (`client/`, `server/src/{config,database,repositories,models,services,controllers,routes,middleware,scripts}`)
- ✅ README with setup steps, "Why two databases?", API reference, validation rules and error codes
- ✅ Screenshot in the README (sample data only)
- ✅ `.env.example` committed; `.env` and `node_modules` git-ignored
- ✅ Git history on GitHub
- ✅ Every endpoint, error case and UI flow tested manually (curl and browser)

---

## ⬜ Next — to make the project complete

Ordered by priority.

1. **Automated API tests.** Use `node:test` or Jest plus Supertest to cover every endpoint and error case: create, duplicate email (409), invalid data (400), invalid id (400), unknown id (404), delete twice, and an activity entry per change. This replaces the manual curl checks.
2. **Activity panel in the UI.** A "Recent activity" list that reads `GET /api/activity`, for example "Jordan Lee — role: Member → Admin · 2 min ago" (guide 02, Step 7).
3. **Favicon.** Add a small icon so browsers stop logging a 404 for `/favicon.ico`.

## ⬜ Later — improvements

### Features
- Server-side search, sorting and pagination (`GET /api/users?search=&sort=&page=`) for large lists
- Filter the table by role and status
- Activity history of a single user (`/api/activity?userId=`) shown in the edit dialog
- Soft delete or "undo" after deleting a user

### Quality
- ESLint and Prettier, run before each commit
- GitHub Actions CI: install, lint and test on every push
- Request logging (for example `morgan` or `pino`)
- A shared validation schema (for example `zod`) used by both the middleware and the tests
- Schema migrations tool (for example `node-pg-migrate`) once the table changes over time

### Security
- Authentication, so only signed-in admins can manage users (sessions or JWT)
- Security headers (`helmet`) and rate limiting on write endpoints (`express-rate-limit`)
- Database users with the minimum permissions they need

### Deployment
- `docker-compose.yml` that starts the app, PostgreSQL and MongoDB with one command
- Hosting: the server on Render or Railway, MongoDB Atlas, and managed PostgreSQL (Neon, Supabase or Render)
- Environment variables set on the host, never committed
