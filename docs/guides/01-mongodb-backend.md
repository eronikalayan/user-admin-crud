# Guide 01 — Express + MongoDB backend

> **Status: completed.** Kept as a learning reference. The TODO numbers below no longer
> exist in the code. For current status, see [ROADMAP.md](../../ROADMAP.md).

## The big picture

**Today:** browser → `app.js` → `localStorage` (data lives in one browser only, lost if cleared)

**Goal:**

```
Browser (index.html + app.js + api.js)
   │  fetch('/api/users')  — JSON over HTTP
   ▼
Express server (server/src)
   routes → controllers → Mongoose model
   │
   ▼
MongoDB  (database "user-admin", collection "users")
```

Express also serves the `client/public` files, so **one command runs everything** at http://localhost:3000.

## Folder structure

```
user-admin/
├── docs/guides/01-mongodb-backend.md  ← this file
├── README.md                   ← (step 8) write this for the reviewer
├── client/public/
│   ├── index.html              ← add <script src="api.js">
│   ├── style.css               (unchanged)
│   ├── api.js                  ← NEW: all fetch() calls
│   └── app.js                  ← swap localStorage for api.js (see BACKEND TODO comments)
└── server/
    ├── package.json            ← scripts: start / dev / seed
    ├── .env.example            ← committed template
    ├── .env                    ← your copy, NOT committed
    ├── .gitignore
    └── src/
        ├── server.js           ← entry: connect DB, then listen
        ├── app.js              ← Express setup: json, static, routes, errors
        ├── config/mongo.js        ← mongoose.connect
        ├── models/User.js      ← schema + validation + id transform
        ├── routes/userRoutes.js          ← URL → controller map
        ├── controllers/userController.js ← CRUD logic
        ├── middleware/
        │   ├── validateObjectId.js ← 400 on bad :id
        │   ├── notFound.js         ← 404 for unknown /api routes
        │   └── errorHandler.js     ← all errors → { error: "..." }
        └── scripts/seed.js     ← insert sample users
```

Every file has `TODO` comments telling you what goes inside. Do them **in the order below**:
each step can be tested before you move on.

## Remaining TODOs (numbered in the order to do them)

✅ Done: Step 1 (packages + .env), `connectMongo`, all frontend work (`api.js`, `app.js`, `index.html`).

| #     | File                              | Step |
|-------|-----------------------------------|--------------|
| 1     | config/mongo.js — `disconnectMongo`     | 2            |
| 2–5   | server.js (#2 = fix the import!)  | 2            |
| 6–11  | app.js — setup, static, health, export | 2–3     |
| 12–15 | models/User.js                    | 4            |
| 16–19 | scripts/seed.js                   | 4            |
| 20–21 | middleware/validateObjectId.js    | 5            |
| 22    | middleware/notFound.js            | 5            |
| 23    | middleware/errorHandler.js        | 5            |
| 24–30 | controllers/userController.js     | 5            |
| 31–33 | routes/userRoutes.js              | 5            |
| 34–35 | app.js — mount routes + error handlers | 5       |

Find any of them with VS Code search (Cmd+Shift+F): `TODO #12`

## API you are building

| Method | URL              | Body (JSON)                         | Success          | Errors        |
|--------|------------------|-------------------------------------|------------------|---------------|
| GET    | /api/users       | —                                   | 200 `[user,…]`   | 500           |
| GET    | /api/users/:id   | —                                   | 200 `user`       | 400, 404      |
| POST   | /api/users       | `{fullName, email, role, status}`   | 201 `user`       | 400, 409      |
| PUT    | /api/users/:id   | `{fullName, email, role, status}`   | 200 `user`       | 400, 404, 409 |
| DELETE | /api/users/:id   | —                                   | 204              | 400, 404      |

`user` = `{ id, fullName, email, role, status, createdAt, updatedAt }`
Every error = `{ "error": "message" }`

---

## Step-by-step

### Step 0 — Tools (already installed on your Mac ✓)
- Node 24, npm, `mongod`, `mongosh` are present.
- Start MongoDB: `brew services start mongodb-community`
- Check: `mongosh --eval "db.runCommand({ ping: 1 })"` → `{ ok: 1 }`
- Optional GUI to look at data: **MongoDB Compass**.

### Step 1 — Project setup
```bash
cd server
npm install express mongoose
cp .env.example .env
```
✅ Test: `server/node_modules` exists and `package.json` lists both packages.
**Learn:** what `"type": "module"` means (import/export syntax), what npm scripts are.

### Step 2 — Database connection
Files: `config/mongo.js`, `server.js`, and only TODO 1–2 + 8 of `app.js` (create app, export it).
✅ Test: `npm run dev` prints `MongoDB connected: user-admin` and `Server on http://localhost:3000`.
Stop mongod and run again → it should print a clear error and exit.

### Step 3 — Serve the frontend + health check
Finish `app.js` TODO 3–5.
✅ Test: http://localhost:3000 shows your UI (still on localStorage — fine).
http://localhost:3000/api/health shows `{"ok":true}`.

### Step 4 — Model + seed
Files: `models/User.js`, `scripts/seed.js`.
✅ Test: `npm run seed` → "Inserted 3 users".
`mongosh user-admin --eval "db.users.find()"` shows them.
Run seed twice — still 3 users (because of `deleteMany`).
**Learn:** schema vs document vs collection; what a unique index is.

### Step 5 — Routes, controllers, middleware (the real backend)
Files: `controllers/userController.js`, `routes/userRoutes.js`, all of `middleware/`, `app.js` TODO 6–7.
Build **one endpoint at a time**, starting with GET all.
✅ Test every row of the API table with curl (or Postman / Thunder Client in VS Code):
```bash
curl http://localhost:3000/api/users
curl -X POST http://localhost:3000/api/users -H "Content-Type: application/json" \
     -d '{"fullName":"Sam Test","email":"sam@example.com","role":"Member","status":"Active"}'
curl -X PUT http://localhost:3000/api/users/<id> -H "Content-Type: application/json" \
     -d '{"fullName":"Sam Updated","email":"sam@example.com","role":"Admin","status":"Active"}'
curl -X DELETE -i http://localhost:3000/api/users/<id>
```
Also test the **error cases** — reviewers check these:
- POST same email twice → 409
- POST with `"role":"Boss"` or no fullName → 400
- GET `/api/users/abc` → 400 · GET a valid but non-existent id → 404
- GET `/api/nothing` → 404 JSON (not an HTML page)

### Step 6 — Connect the frontend
Files: `client/public/js/api.js`, then follow every `BACKEND TODO` in `client/public/js/main.js` and `index.html`.
✅ Test in the browser at http://localhost:3000 (NOT by opening the file directly):
- add / edit / delete → refresh the page → changes are still there
- open a different browser → same data (proof it is in Mongo, not localStorage)
- add a duplicate email → server's message shows in the form
- stop the server and reload → a friendly "could not be loaded" notice
- DevTools → Network tab: you see the GET/POST/PUT/DELETE requests
**Learn:** async/await, why fetch doesn't throw on 4xx, promise error handling.

### Step 7 — Git hygiene
Your git repo root is `user-admin/` and currently shows old files as deleted (`dist/…` moved into `client/public/`).
- `git status` → `.env` and `node_modules` must NOT appear.
- Commit in small steps with clear messages ("Add User model", "Add CRUD routes"…), not one giant commit.

### Step 8 — README.md (often decides approval)
Include: what the project is · tech stack · prerequisites · setup commands
(`cd server && npm install && cp .env.example .env && npm run seed && npm run dev`) ·
the API table above · screenshot · what you'd add next.

### Step 9 (optional, if they want it online)
`client/.openai/hosting.json` is **static-only hosting** — it can't run Express.
To deploy: database on **MongoDB Atlas** (free tier), server on **Render** or **Railway**;
set `MONGODB_URI` as an environment variable there (never in code).

---

## Approval checklist
- [ ] All 4 CRUD operations persist in MongoDB (survive page refresh & different browser)
- [ ] Correct HTTP methods and status codes (201, 204, 400, 404, 409)
- [ ] Server-side validation (required fields, enums, unique email) — not just frontend
- [ ] Errors return JSON `{ error }` and the UI shows them
- [ ] No secrets in git: `.env` ignored, `.env.example` committed
- [ ] Clear structure: routes / controllers / models / middleware separated
- [ ] `npm run seed` and `npm run dev` work from a fresh clone following the README
- [ ] Only whitelisted fields saved (`pickUserFields`)

## Common mistakes to watch for
1. Forgetting `express.json()` → `req.body` is `undefined`.
2. Opening `index.html` by double-click → `fetch('/api/users')` fails. Always use localhost:3000.
3. Forgetting `runValidators: true` on update → invalid roles get saved.
4. Using `_id` in the frontend while the model sends `id` (or the reverse). The toJSON transform fixes this.
5. Error handler with only 3 params → Express treats it as normal middleware.
6. Changing `unique: true` after data exists → the index might not be rebuilt; re-run the seed.
