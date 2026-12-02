# User Admin

A full-stack CRUD app for managing users: create, view, search, edit and delete user profiles with a role (Member / Admin) and an account status (Active / Inactive).

The frontend is plain HTML, CSS and JavaScript. The backend is a REST API built with Node.js and Express. Data is stored in MongoDB, and a migration is in progress that moves users to PostgreSQL and uses MongoDB for an activity log (see [ROADMAP.md](ROADMAP.md)).

<!-- Add a screenshot: save it as docs/screenshot.png and uncomment the line below -->
<!-- ![User Admin screenshot](docs/screenshot.png) -->

## Features

- List all users, with instant search by name or email
- Add, edit and delete users (with a confirmation step before deleting)
- Data is stored in a database, so it survives page reloads and is the same in every browser
- Validation on both sides:
  - **Frontend:** quick checks for instant feedback
  - **Backend:** the real rules (required fields, allowed role and status values, unique email)
- Server errors are shown in the form, for example "A user with this email already exists."

## Tech stack

| Layer    | Technology |
|----------|------------|
| Frontend | HTML, CSS, vanilla JavaScript (`fetch` API) |
| Backend  | Node.js, Express 5 |
| Database | MongoDB with Mongoose 9 · PostgreSQL with `pg` *(in progress)* |

## Project structure

```
user-admin/
├── README.md
├── ROADMAP.md                     Project status and future work
├── docs/guides/                   Step-by-step learning guides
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
        ├── server.js              Entry point: connects to the databases, then starts the server
        ├── app.js                 Express setup: JSON, static files, routes, error handling
        ├── config/                Database connections (mongo.js, postgres.js)
        ├── database/schema.sql    PostgreSQL table definitions
        ├── models/                Mongoose models (User, Activity)
        ├── repositories/          SQL data access (userRepository.js)
        ├── services/              Business logic shared by controllers (activityService.js)
        ├── controllers/           Request handlers (users, activity)
        ├── routes/                URL → controller mapping
        ├── middleware/            Validation, 404 and error handling
        └── scripts/               seed.js, initPostgres.js
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.6 or newer
- [MongoDB](https://www.mongodb.com/try/download/community), running locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) database
- [PostgreSQL](https://www.postgresql.org/download/) 13 or newer *(needed once the migration is finished)*

On macOS with Homebrew:

```bash
brew services start mongodb-community
```

### Install and run

```bash
cd server
npm install
cp .env.example .env     # then edit .env if your database addresses are different
npm run seed             # optional: loads 3 sample users (deletes existing users first)
npm run dev
```

Open **http://localhost:3000** in your browser.

Use this address rather than opening `index.html` directly, because the page needs the server to load and save users.

### Environment variables

| Variable       | Example                                    | Description |
|----------------|--------------------------------------------|-------------|
| `PORT`         | `3000`                                     | Port the server listens on |
| `MONGODB_URI`  | `mongodb://127.0.0.1:27017/user-admin`     | MongoDB connection string |
| `DATABASE_URL` | `postgres://localhost:5432/user_admin`     | PostgreSQL connection string *(in progress)* |

### npm scripts

| Command           | What it does |
|-------------------|--------------|
| `npm run dev`     | Starts the server with `.env` loaded, and restarts it whenever a file changes |
| `npm run seed`    | Replaces all users with 3 sample users |
| `npm run db:init` | Creates the PostgreSQL tables *(in progress)* |
| `npm start`       | Starts the server without loading `.env`, for hosting platforms that set the variables themselves |

## API

Base URL: `/api/users`. All requests and responses use JSON.

| Method | Endpoint          | Request body                          | Success              | Possible errors |
|--------|-------------------|---------------------------------------|----------------------|-----------------|
| GET    | `/api/users`      | –                                     | `200` list of users  | –               |
| GET    | `/api/users/:id`  | –                                     | `200` user           | `400`, `404`    |
| POST   | `/api/users`      | `fullName`, `email`, `role`, `status` | `201` created user   | `400`, `409`    |
| PUT    | `/api/users/:id`  | `fullName`, `email`, `role`, `status` | `200` updated user   | `400`, `404`, `409` |
| DELETE | `/api/users/:id`  | –                                     | `204` no content     | `400`, `404`    |
| GET    | `/api/health`     | –                                     | `200` `{ "ok": true }` | –             |

### User object

```json
{
  "id": "6b101af897914aaea9027553",
  "fullName": "Taylor Reed",
  "email": "taylor@example.com",
  "role": "Member",
  "status": "Inactive",
  "createdAt": "2026-12-02T13:19:52.988Z",
  "updatedAt": "2026-12-02T13:19:52.988Z"
}
```

### Validation rules

| Field      | Rules |
|------------|-------|
| `fullName` | Required, up to 100 characters, surrounding spaces removed |
| `email`    | Required, up to 254 characters, saved in lowercase, must be unique |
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
```

## Status and next steps

See [ROADMAP.md](ROADMAP.md) for what's done, what's in progress, and planned improvements.
