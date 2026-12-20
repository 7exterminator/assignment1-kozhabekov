# Assignment 1 - Server-Side Programming Fundamentals with Node.js

A JSON REST API for **Tasks**, written in pure Node.js (built-in modules only, no framework).

| | |
|---|---|
| Full name | Arslan Kozhabekov |
| Group | SE-2536 |
| Last digit of student ID | 0 (ID 253160) |
| Variant | 0 - Tasks, `/api/tasks`, filter by `status` |

## Install and run

Requires Node.js 22 or newer.

    npm install
    npm start       # starts the server on PORT or 3000
    npm run dev     # same, with auto-restart on file changes (node --watch)

There are no runtime dependencies, so `npm install` only creates the lockfile state.

## Task fields

| Field | Rules | Required |
|---|---|---|
| title | string, 1-100 characters | yes |
| description | string | no |
| status | `todo`, `in-progress` or `done` | yes |
| dueDate | valid date, `YYYY-MM-DD` | no |

The server sets `id` (UUID), `createdAt` and `updatedAt`; values sent by the client for them are ignored.

## Endpoints

| Method | Path | Description | Example |
|---|---|---|---|
| GET | `/` | API info | `curl -i localhost:3000/` |
| GET | `/api/tasks` | List tasks, optional `?status=` filter | `curl -i "localhost:3000/api/tasks?status=todo"` |
| GET | `/api/tasks/:id` | Get one task | `curl -i localhost:3000/api/tasks/<id>` |
| POST | `/api/tasks` | Create a task | `curl -i -X POST localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"Prepare slides","status":"todo","dueDate":"2027-01-25"}'` |
| PUT | `/api/tasks/:id` | Replace a task | `curl -i -X PUT localhost:3000/api/tasks/<id> -H "Content-Type: application/json" -d '{"title":"New title","status":"done"}'` |
| PATCH | `/api/tasks/:id` | Update only the fields sent | `curl -i -X PATCH localhost:3000/api/tasks/<id> -H "Content-Type: application/json" -d '{"status":"done"}'` |
| DELETE | `/api/tasks/:id` | Delete a task (204, empty body) | `curl -i -X DELETE localhost:3000/api/tasks/<id>` |

Responses: one record `{ "data": {...} }`, a list `{ "count": n, "data": [...] }`, an error `{ "error": { "status", "message", "details" } }` (`details` only for validation errors). An unknown path returns 404; a known path with an unsupported method returns 405 with an `Allow` header.

## Project structure

- `src/server.js` - creates the server, request logger, top-level error handling
- `src/router.js` - matches method and path (including `:id`) to a handler
- `src/handlers.js` - one function per endpoint
- `src/storage.js` - reads and writes `data/tasks.json` with `fs/promises`
- `src/validate.js` - validation rules
- `src/utils.js` - `sendJson()`, `parseBody()`, `HttpError`
- `postman/assignment1.postman_collection.json` - Postman Collection v2.1

## AI usage statement

I used Claude for review of the code and review/structuring of the README. I ran and tested everything myself on my macos.
