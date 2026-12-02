# Roadmap

Status of the User Admin CRUD project: what's finished, what's in progress, and what to add next.

**Legend:** ✅ done · 🔄 in progress · ⬜ planned

---

## ✅ Done

### Frontend (`client/public`)
- ✅ User table with instant search by name or email
- ✅ Add / edit dialog and delete confirmation dialog
- ✅ All data loaded and saved through the REST API (`js/api.js`); `localStorage` removed
- ✅ Server error messages shown in the form; Save and Delete buttons disabled while a request runs
- ✅ Accessible markup: labels, `aria-label`s, `role="status"` / `role="alert"` messages

### Backend (`server/src`)
- ✅ Express 5 server that also serves the frontend (same origin, no CORS needed)
- ✅ Full CRUD REST API at `/api/users` with correct status codes (200, 201, 204, 400, 404, 409, 500)
- ✅ MongoDB storage with Mongoose: required fields, allowed roles and statuses, unique email
- ✅ Only allowed fields are saved (mass-assignment protection)
- ✅ Invalid ids rejected with 400; unknown API routes return 404 as JSON
- ✅ One central error handler: every error is returned as `{ "error": "..." }`, without leaking internals
- ✅ Seed script with sample data (`npm run seed`)
- ✅ Health check at `/api/health`

### Project
- ✅ Consistent folder and file names (`client/`, `server/src/{config,models,controllers,routes,middleware,...}`)
- ✅ README with setup steps, API reference, validation rules and error codes
- ✅ `.env.example` committed, `.env` and `node_modules` git-ignored
- ✅ Every endpoint and error case tested manually with curl

---

## 🔄 In progress — PostgreSQL + MongoDB

**Goal:** users move to PostgreSQL, and MongoDB stores an activity log of every create, update and delete.
Step-by-step guide: [docs/guides/02-postgres-activity-log.md](docs/guides/02-postgres-activity-log.md). Code TODOs: `TODO #1`–`#34`.

| Step | What | TODOs | Status |
|------|------|-------|--------|
| 0 | Install PostgreSQL, `createdb user_admin`, `npm install pg`, add `DATABASE_URL` to `.env` | – | ⬜ |
| 1 | Connection pool and `users` table | #1–#6 | ⬜ skeleton ready |
| 2 | User repository (SQL), `validateUser`, `validateUuid` | #7–#16 | ⬜ skeleton ready |
| 3 | Activity log model and service (MongoDB) | #17–#20 | ⬜ skeleton ready |
| 4 | Switch the users API to PostgreSQL and log every change | #21–#30 | ⬜ |
| 5 | `GET /api/activity` endpoint | #31–#34 | ⬜ skeleton ready |
| 6 | Cleanup: delete `models/User.js` and `validateObjectId.js`; update README | – | ⬜ |

---

## ⬜ Next — needed to call the project finished

Ordered by priority.

1. **Version control.** Commit regularly with clear messages, and push to a GitHub repository.
2. **Finish the PostgreSQL migration** (the section above), including the "Why two databases?" section in the README.
3. **Automated API tests.** Use Jest or `node:test` plus Supertest to cover every endpoint and error case: create, duplicate email (409), invalid data (400), unknown id (404), delete twice. This replaces the manual curl checks.
4. **Activity panel in the UI.** Add a "Recent activity" list that reads `GET /api/activity` (guide 02, Step 7).
5. **Environment check at startup.** Fail with one clear message if `MONGODB_URI` or `DATABASE_URL` is missing.
6. **Screenshot in the README.**

## ⬜ Later — improvements

### Features
- Server-side search, sorting and pagination (`GET /api/users?search=&sort=&page=`) for large lists
- Filter the table by role and status
- Activity history for a single user (`/api/activity?userId=`) shown in the edit dialog
- Soft delete or "undo" after deleting a user

### Quality
- ESLint and Prettier, run before each commit
- GitHub Actions CI: install, lint and test on every push
- Request logging (for example `morgan` or `pino`)
- A shared validation schema (for example `zod`) used by both validation middleware and tests

### Security
- Authentication, so only signed-in admins can manage users (sessions or JWT)
- Security headers (`helmet`) and rate limiting on write endpoints (`express-rate-limit`)
- Database users with the minimum permissions they need

### Deployment
- `docker-compose.yml` that starts the app, PostgreSQL and MongoDB with one command
- Hosting: the server on Render or Railway, MongoDB Atlas, and managed PostgreSQL (Neon, Supabase or Render)
- Environment variables set on the host, never committed
