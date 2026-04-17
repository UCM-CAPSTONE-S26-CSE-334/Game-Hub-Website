# Unit Testing Handoff — STEM Game Hub

## Purpose

This document is a handoff to Claude Code to implement a unit test suite for the STEM Game Hub project. Read the entire document before writing any code.

---

## Critical Principle: Test for Correctness, Not Compatibility

**Tests must verify correct behavior as defined by the spec, not be written to pass against the current implementation.**

This means:
- If the current code has a bug, the test should **fail** and expose it.
- Tests must not be retrofitted or softened to accommodate broken behavior.
- Do **not** run the code first, observe its output, and write assertions that match that output. That is tautological testing and defeats the purpose entirely.
- Write assertions based on **what the code should do** according to this document and standard HTTP/data conventions.
- Passing or failing tests are both acceptable outcomes — what matters is that the tests are honest. The developer is explicitly fine with failures if they reveal real issues.

---

## Project Context

**Stack:** Node.js + Express + SQLite  
**Runtime data store:** `data/games.sqlite`, initialized from `data/games.json` seed  
**Key files:**
- `app.js` — Express app bootstrap
- `bin/www` — Server startup (do not test)
- `routes/index.js` — Page routes + `GET /api/games` endpoint
- `db/index.js` — DB connection, schema init, seed sync, game queries
- `db/schema.sql` — SQLite schema
- `data/games.json` — Seed source of truth
- `public/pages/`, `public/javascripts/`, `public/stylesheets/` — Static frontend assets

---

## Setup Instructions

### Install dependencies
```bash
npm install --save-dev jest supertest
```

### Add to `package.json`
```json
"scripts": {
  "test": "jest --coverage",
  "test:watch": "jest --watch"
},
"jest": {
  "testEnvironment": "node",
  "collectCoverageFrom": [
    "routes/**/*.js",
    "db/**/*.js",
    "app.js"
  ]
}
```

### In-memory DB isolation
Tests must **not** read from or write to `data/games.sqlite`. The DB module must be configured to use an in-memory SQLite database during tests. Do this via an environment variable or by passing a path option into the DB module. If the DB module does not currently support this, make the minimal change to support it — but do not alter the production code path.

Set the following before tests run:
```js
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
```

Use a global Jest setup file (`jest.setup.js`) if needed, referenced via `"globalSetup"` or `"setupFiles"` in the Jest config.

---

## Test Files to Create

Place all test files in a `__tests__/` directory at the project root.

---

### 1. `__tests__/db.test.js` — DB Module Unit Tests

These tests cover `db/index.js` directly. They are the highest-value tests in the suite.

**What to test and what correct behavior looks like:**

#### Schema initialization
- Calling `initDB()` (or equivalent) should result in a `games` table existing in the DB.
- Calling it twice (idempotent check) should not throw an error or duplicate the table.

#### Seed sync — insert
- Given a valid seed array with one or more game objects, `syncSeed()` (or equivalent) should insert those records into the DB.
- After sync, `getGames()` (or equivalent) should return all seeded records.
- Record count should match the seed input exactly.

#### Seed sync — upsert
- If `syncSeed()` is called twice with the same data, there should be no duplicate records.
- If a field on an existing record changes (e.g., `title` is updated), the updated value should be reflected after the second sync.

#### Seed sync — removal
- If a record is present in the DB but absent from the seed array passed to `syncSeed()`, it should be removed from the DB after sync.
- Remaining records not in the removal set should be unaffected.

#### Query — all games
- `getGames()` with no arguments should return all records in the DB.
- Each returned record should include at minimum: `title`, `topic`, `url`, `active`.

#### Query — topic filter
- `getGames({ topic: 'math' })` (or equivalent query-param-based filter) should return only records whose `topic` matches.
- It should return an empty array (not an error) when no records match the given topic.

#### Query — empty DB
- `getGames()` on an empty DB (no seed applied) should return an empty array, not throw.

#### Schema field expectations
- The `topic` field must exist on returned records. The old `genre` field must **not** be present (it was replaced during migration).
- The `tags` field must exist and be an array (or parseable as one from SQLite storage).

---

### 2. `__tests__/api.test.js` — API Route Tests

Use `supertest` to test HTTP behavior. Import `app` from `app.js`. Do not start a real server (`bin/www`).

**What to test and what correct behavior looks like:**

#### `GET /api/games` — happy path
- Should return HTTP `200`.
- Response `Content-Type` should be `application/json`.
- Response body should be an array.
- Each item in the array should have at minimum: `title`, `topic`, `url`.

#### `GET /api/games?topic=<valid>` — topic filter
- Should return HTTP `200`.
- Every item in the response array must have `topic` equal to the queried value.
- Should not return items from other topics.

#### `GET /api/games?topic=doesnotexist` — no match
- Should return HTTP `200` (not a 404 — no match is a valid empty result).
- Response body should be an empty array `[]`.

#### `GET /api/games?topic=` — empty string param
- Should return HTTP `200`.
- Should not crash or throw a 500.
- Response should be either all games or an empty array — both are acceptable, but it must not be an error response.

#### `GET /api/games` — response shape integrity
- The response must not contain a `genre` field on any item (deprecated field).
- The response must contain a `topic` field on every item.

#### Malformed / injection-style input (if validation is in place)
- `GET /api/games?topic='; DROP TABLE games; --` should return `200` or a safe `400`, never a `500`.
- The games table must still be intact and queryable after this request.

---

### 3. `__tests__/routes.test.js` — Page Route Smoke Tests

Use `supertest`. These are simple but contribute meaningfully to coverage.

**What to test:**

#### Core page routes
Each of the following should return HTTP `200`:
- `GET /`
- `GET /topics`
- `GET /about`
- `GET /contact`

#### Content-type
- Each page route should return `text/html` (not JSON).

#### Unknown routes
- `GET /doesnotexist` should return `404`, not `200` and not a crash.

---

## Coverage Target

Target: **50–60% overall coverage** as reported by `jest --coverage`.

The following files are the priority for coverage:
1. `db/index.js` — cover init, sync, and all query branches
2. `routes/index.js` — cover the API handler and all page routes
3. `app.js` — will be largely covered passively through route tests

Do not add tests solely to inflate coverage. Every test should assert something meaningful.

---

## Files to Leave Untouched

- `bin/www` — server bootstrap, not unit-testable
- `public/` — static assets, no logic
- `data/games.json` — seed data, not code
- `db/schema.sql` — SQL schema, not code

---

## Relation to Project Plan

These tests directly advance the following tasks from `MASTER_PLAN.md`:

| Task ID | Description | How Tests Address It |
|---|---|---|
| QA-01 | Contract tests for `/api/games` and filtering | `api.test.js` covers happy path, filter, empty result, and error path |
| QA-02 | Route/page smoke tests and key DOM checks | `routes.test.js` covers all core routes |
| BE-01 | Harden `/api/games` query validation | Injection/edge case tests in `api.test.js` will expose any gaps |
| DB-02 | Switch API reads from JSON to SQLite | DB tests verify that reads correctly flow through SQLite |

---

## Final Checklist Before Submitting

- [ ] Tests are in `__tests__/` directory
- [ ] In-memory DB is used for all tests — `data/games.sqlite` is never touched
- [ ] No test is written to match observed buggy output
- [ ] `npm test` runs without configuration errors
- [ ] Coverage report is generated and all three test files appear in it
- [ ] No production code logic was changed except the minimal DB path injection support
