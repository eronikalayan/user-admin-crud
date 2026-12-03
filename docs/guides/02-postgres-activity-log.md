# Guide 02 — PostgreSQL for users, MongoDB for the activity log

> **Status: completed.** Kept as a learning reference. The TODO numbers no longer exist in the code; the finished code is in `server/src`.

## The idea

| Database   | Stores        | Why |
|------------|---------------|-----|
| PostgreSQL | **Users**     | Fixed structure and strict rules (unique email, allowed roles). The database itself enforces them. |
| MongoDB    | **Activity log** | Every event has a different shape (an update records which fields changed, a delete doesn't). Entries are only added, never edited. |

```
Browser ──► Express
              ├── /api/users     ──► userController ──► userRepository ──► PostgreSQL (users table)
              │                            └──► activityService ──► MongoDB (activities collection)
              └── /api/activity  ──► activityController ──────────► MongoDB
```

The `/api/users` API stays exactly the same, so the frontend doesn't need to change.

## The 3 big ideas you will learn

1. **SQL vs documents.** In Postgres you define a table first, and the database rejects bad data. In Mongo, documents can have any shape.
2. **The repository pattern.** All SQL lives in one file, and controllers never write SQL.
3. **No transaction across two databases.** A user can be saved in Postgres while the Mongo log fails. You decide what happens: here, the user data wins and the log is best-effort. Explain this decision in your README, because reviewers love it.

New TODOs are numbered **#1–#34** in the order to do them. They're in the files under `server/src`.
Search with Cmd+Shift+F: `TODO #12`.
(The TODO numbers in guide 01 are from the finished MongoDB stage. Ignore them.)

---

## Step 0 — Safety point and setup (no TODOs)

```bash
# 1. Commit the working MongoDB version FIRST, so you can always get back to it
cd /Users/erik/Desktop/pulse/CRUD/user-admin
git add -A && git commit -m "Working CRUD app with Express and MongoDB"

# 2. Install and start PostgreSQL
brew install postgresql@17
brew services start postgresql@17
# If "psql: command not found": brew link postgresql@17 --force

# 3. Create the database
createdb user_admin
psql user_admin -c "SELECT version();"     # should print the version

# 4. Install the Node driver
cd server
npm install pg
```

Then add this line to your **`.env`** (it's already in `.env.example`):
```
DATABASE_URL=postgres://localhost:5432/user_admin
```

## Step 1 — Connection + table · TODO #1–#6
Files: `config/postgres.js`, `database/schema.sql`, `scripts/initPostgres.js`

✅ Test:
- `npm run db:init` prints "users table ready". Run it twice: still no error, thanks to `IF NOT EXISTS`.
- `psql user_admin -c "\d users"` shows the columns.
- Try the rules by hand. Each one must fail:
  ```bash
  psql user_admin -c "INSERT INTO users (full_name, email, role) VALUES ('A', 'a@x.com', 'Boss');"   # CHECK
  psql user_admin -c "INSERT INTO users (email) VALUES ('b@x.com');"                                  # NOT NULL
  ```

## Step 2 — Repository + validation · TODO #7–#16
Files: `repositories/userRepository.js`, `middleware/validateUser.js`, `middleware/validateUuid.js`

Nothing uses these files yet, so the app still runs on Mongo. Check with `node --check <file>`.
**Learn:** parameterized queries (`$1`) and why they stop SQL injection.

## Step 3 — Activity log in MongoDB · TODO #17–#20
Files: `models/Activity.js`, `services/activityService.js`

These must exist **before** step 4, because the user controller calls `logActivity`.

## Step 4 — Switch users to PostgreSQL · TODO #21–#30
Files: `controllers/userController.js`, `routes/userRoutes.js`, `middleware/errorHandler.js`, `server.js`, `scripts/seed.js`

Do all of these before running the server. They depend on each other.

✅ Test:
- `npm run seed`, then `psql user_admin -c "SELECT full_name, email, role FROM users;"`
- `npm run dev` should print **both** "PostgreSQL connected" and "MongoDB connected".
- Repeat every curl test from docs/guides/01-mongodb-backend.md (Step 5). Same status codes as before:

| Test | Expected |
|---|---|
| POST a new user | 201, and `id` now looks like `3f2504e0-4f89-...` (a UUID) |
| POST a duplicate email (even in different capitals) | 409 |
| POST `"role":"Boss"` or no name | 400 with a clear message |
| GET `/api/users/abc` | 400 |
| GET a random valid UUID | 404 |
| DELETE twice | 204, then 404 |

- Check the log: `mongosh user-admin --eval "db.activities.find().sort({createdAt:-1})"`
  - after a create: `user.created`
  - after changing a role: `user.updated` with `changes: { role: { from, to } }`
  - after a delete: `user.deleted`, and the name is still there
- **The important test.** Stop MongoDB (`brew services stop mongodb-community`), create a user, then restart MongoDB.
  - The user must still be created in Postgres. The server only logs "Activity log failed".
  - (The server won't *start* while Mongo is down, because it connects to both on startup. Stop Mongo **after** starting the server.)

## Step 5 — Activity API · TODO #31–#34
Files: `controllers/activityController.js`, `routes/activityRoutes.js`, `app.js`

✅ Test:
- `curl localhost:3000/api/activity` returns the newest entries first.
- `curl "localhost:3000/api/activity?userId=<uuid>"` returns one user's history.
- `curl "localhost:3000/api/activity?limit=500"` returns at most 100 entries.

## Step 6 — Cleanup
- Delete `models/User.js` and `middleware/validateObjectId.js` (nothing should import them anymore; search to make sure).
- Delete `pickUserFields` if it's still there.
- Update the README:
  - tech stack
  - setup (Postgres install, `createdb`, `npm run db:init`)
  - `DATABASE_URL`
  - the new `/api/activity` endpoint
  - a section **"Why two databases?"** explaining the table at the top of this file and the best-effort log decision
- Commit: `git commit -m "Move users to PostgreSQL, add MongoDB activity log"`

## Step 7 (optional bonus) — Show the log in the UI
- `api.js`: add `fetchActivity()` → `request('/api/activity')`.
- `index.html`: add a "Recent activity" `<section>` with an empty `<ul id="activity">`.
- `app.js`: write `renderActivity()`, which fetches and shows lines like "Jordan Lee — role: Member → Admin · 2 min ago". Call it after `loadUsers()` and after every create, update and delete.

---

## Design notes (the "why" behind the TODOs)

- **Repository pattern (`userRepository.js`).** Controllers call `findById(id)` and get a plain object back. They don't know which database answered. If storage changes again, only this file changes.
- **Parameterized queries.** `query('... WHERE id = $1', [id])` sends the value separately from the SQL, so input can never change the query. Building SQL with `${id}` is SQL injection. `${COLUMNS}` is fine because it's our own constant, not user input.
- **`RETURNING`.** INSERT, UPDATE and DELETE return the affected row in the same query. This gives you the new `id` and dates, and tells the activity log who was deleted.
- **`toUser()`.** SQL uses `snake_case` and the API uses `camelCase`. Converting in one place keeps the frontend unchanged.
- **Validation moves to middleware.** `pg` doesn't validate like Mongoose did. `validateUser` gives clear messages, and the CHECK and UNIQUE rules in `schema.sql` are the final safety net.
- **Best-effort logging.** There is no transaction across two databases. If Postgres saves the user and Mongo then fails to log it, the request still succeeds, and `logActivity` only logs the error on the server. User data is the priority, and the log is secondary.
- **Save first, log second.** Logging before the save could record an event for a user that never existed.
- **No foreign keys across databases.** `Activity.userId` points at a Postgres row, but neither database knows about the other. That's acceptable for a history log, which is why `userName` is copied into each entry.
- **`String(req.query.userId)`.** Express can parse `?userId[$ne]=x` into an object, which Mongo would read as an operator (NoSQL injection). Forcing a string prevents that.

## Common mistakes
1. **Importing `Pool`.** pg started as a CommonJS package, and in some versions `import { Pool } from 'pg'` doesn't work. `import pg from 'pg'; const { Pool } = pg;` works in all of them.
2. **Gluing values into SQL** (`` `... WHERE id = '${id}'` ``). That's SQL injection. Always use `$1` with a values array.
3. **Forgetting `RETURNING`.** INSERT, UPDATE and DELETE then return nothing, and `rows[0]` is `undefined`.
4. **Sending `full_name` to the frontend.** Always pass rows through `toUser()`.
5. **Postgres error codes are strings.** `err.code === '23505'` works, `err.code === 23505` does not.
6. **Logging before saving.** If the Postgres insert fails, the log would describe a user that doesn't exist. Save first, then log.
7. **Forgetting to clear `activities` in the seed.** The log then shows events for users that no longer exist.
8. **`DATABASE_URL` missing from `.env`.** You'll get "DATABASE_URL is not set". It's in `.env.example`, but you need to copy the line into `.env` yourself.
