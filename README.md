# User Admin

A full-stack CRUD app for managing users: create, view, search, edit and delete user profiles with a role (Member / Admin) and an account status (Active / Inactive). Every change is recorded in an activity log.

The frontend is plain HTML, CSS and JavaScript. The backend is a REST API built with Node.js and Express, using **PostgreSQL** for users and **MongoDB** for the activity log.

![User Admin screenshot](docs/screenshot.png)

## Features

- List all users, with instant search by name or email
- Add, edit and delete users (with a confirmation step before deleting)
- Activity log of every create, update and delete, including which fields changed
- Validation on both sides:
  - **Frontend:** quick checks for instant feedback
  - **Backend:** the real rules (required fields, allowed role and status values, unique email), enforced again by the database
- Server errors are shown in the form, for example "A user with this email already exists."

## Tech stack

| Layer    | Technology |
|----------|------------|
| Frontend | HTML, CSS, vanilla JavaScript (`fetch` API) |
| Backend  | Node.js, Express 5 |
| Users    | PostgreSQL with `pg` (plain SQL, parameterized queries) |
| Activity log | MongoDB with Mongoose 9 |

## Why two databases?

Each database stores the kind of data it is best at:

| | PostgreSQL → **users** | MongoDB → **activity log** |
|---|---|---|
| Shape | Fixed columns, the same for every user | Different per event: an update stores *which fields changed*, a delete doesn't |
| Rules | Enforced by the database: `NOT NULL`, `UNIQUE (email)`, `CHECK (role IN …)` | Flexible documents (`changes` can be any shape) |
| Writes | Created, updated, deleted | Only ever added, never edited |

**Trade-off: there is no transaction across two databases.** A user can be saved in PostgreSQL while writing the log entry to MongoDB fails. This project treats user data as the priority: the user is saved first, and logging is *best-effort*. If MongoDB is unavailable, the request still succeeds and the error is logged on the server ([activityService.js](server/src/services/activityService.js)). Each log entry also stores a copy of the user's name, because there are no foreign keys across the two databases.

## Project structure

```
user-admin/
├── README.md
├── ROADMAP.md                     Project status and future work
├── docs/                          Screenshot and step-by-step learning guides
├── client/public/                 Frontend (served by Express)
│   ├── index.html
│   ├── css/styles.css
│   └── js/
│       ├── api.js                 HTTP client: all calls to /api/users
│       └── main.js                UI: table, search, add/edit and delete dialogs
└── server/
    ├── .env.example               Template for environment variables
    ├── package.json
    └── src/
        ├── server.js              Entry point: connects to both databases, then starts the server
        ├── app.js                 Express setup: JSON, static files, routes, error handling
        ├── config/                Database connections (postgres.js, mongo.js)
        ├── database/schema.sql    PostgreSQL table definition
        ├── repositories/          SQL data access (userRepository.js)
        ├── models/                Mongoose model for the activity log (Activity.js)
        ├── services/              Activity logging (activityService.js)
        ├── controllers/           Request handlers (users, activity)
        ├── routes/                URL → controller mapping
        ├── middleware/            Validation (body, UUID), 404 and error handling
        └── scripts/               initPostgres.js, seed.js
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.6 or newer
- [PostgreSQL](https://www.postgresql.org/download/) 13 or newer
- [MongoDB](https://www.mongodb.com/try/download/community), running locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) database

On macOS with Homebrew:

```bash
brew install postgresql@17 mongodb-community
brew services start postgresql@17
brew services start mongodb-community
createdb user_admin
```

### Install and run

```bash
cd server
npm install
cp .env.example .env     # then edit .env if your database addresses are different
npm run db:init          # creates the users table in PostgreSQL
npm run seed             # optional: loads 3 sample users (deletes existing users and the activity log)
npm run dev
```

Open **http://localhost:3000** in your browser.

Use this address rather than opening `index.html` directly, because the page needs the server to load and save users.

### Environment variables

| Variable       | Example                                    | Description |
|----------------|--------------------------------------------|-------------|
| `PORT`         | `3000`                                     | Port the server listens on |
| `DATABASE_URL` | `postgres://localhost:5432/user_admin`     | PostgreSQL connection string (users) |
| `MONGODB_URI`  | `mongodb://127.0.0.1:27017/user-admin`     | MongoDB connection string (activity log) |

### npm scripts

| Command           | What it does |
|-------------------|--------------|
| `npm run dev`     | Starts the server with `.env` loaded, and restarts it whenever a file changes |
| `npm run db:init` | Creates the PostgreSQL tables (safe to run again) |
| `npm run seed`    | Replaces all users with 3 sample users and clears the activity log |
| `npm start`       | Starts the server without loading `.env`, for hosting platforms that set the variables themselves |

## API

All requests and responses use JSON.

| Method | Endpoint          | Request body                          | Success              | Possible errors |
|--------|-------------------|---------------------------------------|----------------------|-----------------|
| GET    | `/api/users`      | –                                     | `200` list of users  | –               |
| GET    | `/api/users/:id`  | –                                     | `200` user           | `400`, `404`    |
| POST   | `/api/users`      | `fullName`, `email`, `role`, `status` | `201` created user   | `400`, `409`    |
| PUT    | `/api/users/:id`  | `fullName`, `email`, `role`, `status` | `200` updated user   | `400`, `404`, `409` |
| DELETE | `/api/users/:id`  | –                                     | `204` no content     | `400`, `404`    |
| GET    | `/api/activity`   | –                                     | `200` log entries, newest first | – |
| GET    | `/api/health`     | –                                     | `200` `{ "ok": true }` | –             |

`/api/activity` accepts `?userId=<id>` (history of one user) and `?limit=<n>` (default 20, max 100).

### User object

```json
{
  "id": "31c0a1bb-be8f-4e7e-ac62-e585849282ee",
  "fullName": "Taylor Reed",
  "email": "taylor@example.com",
  "role": "Member",
  "status": "Inactive",
  "createdAt": "2026-12-03T09:20:11.512Z",
  "updatedAt": "2026-12-03T09:20:11.512Z"
}
```

### Activity entry

```json
{
  "id": "6b11361cf1065e94335e4323",
  "action": "user.updated",
  "userId": "31c0a1bb-be8f-4e7e-ac62-e585849282ee",
  "userName": "Taylor Reed",
  "changes": { "role": { "from": "Member", "to": "Admin" } },
  "createdAt": "2026-12-03T09:27:56.217Z"
}
```

`action` is `user.created`, `user.updated` or `user.deleted`. An update that changes nothing is not logged.

### Validation rules

| Field      | Rules |
|------------|-------|
| `fullName` | Required, up to 100 characters, surrounding spaces removed |
| `email`    | Required, valid format, up to 254 characters, saved in lowercase, must be unique |
| `role`     | `Member` or `Admin` (default `Member`) |
| `status`   | `Active` or `Inactive` (default `Active`) |

The API only saves these four fields and ignores anything else in the request body.

### Errors

Every error response has the same shape:

```json
{ "error": "A user with this email already exists." }
```

| Status | When |
|--------|------|
| `400`  | Invalid data, invalid id, or malformed JSON |
| `404`  | The user or API route doesn't exist |
| `409`  | The email is already used by another user |
| `500`  | An unexpected server error (the details are logged on the server only) |

### Example requests

```bash
# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Sam Lee","email":"sam@example.com","role":"Member","status":"Active"}'

# Update a user
curl -X PUT http://localhost:3000/api/users/<id> \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Sam Lee","email":"sam@example.com","role":"Admin","status":"Active"}'

# Delete a user
curl -X DELETE http://localhost:3000/api/users/<id>

# Recent activity
curl http://localhost:3000/api/activity
```

## Status and next steps

See [ROADMAP.md](ROADMAP.md) for what's done and planned improvements.
