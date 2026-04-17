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
Tests must **not** read from or write to `data/games.sqlite`. The DB module must be configured to use an in-memory SQLite database during tests.

**This requires a one-line change to `db/index.js`.** The current code hardcodes the DB path at module load time:
```js
// current (line 5 of db/index.js)
var dbFilePath = path.join(__dirname, '..', 'data', 'games.sqlite');
```
Replace it with:
```js
var dbFilePath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'games.sqlite');
```
This is the only production code change permitted. It does not alter the production code path when `DB_PATH` is unset.

Then set the following before tests run:
```js
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
```

Use a global Jest setup file (`jest.setup.js`) referenced via `"setupFiles"` in the Jest config. **Do not use `"globalSetup"`** — it runs in a separate Node.js context and env vars set there do not propagate to test workers. `"setupFiles"` runs inside each worker before tests execute.

### Test isolation — resetting the DB singleton

`db/index.js` holds a module-level `dbInstance` singleton. Once opened, the same connection is reused for all calls in the process. Without resetting it, tests across files (or across `beforeEach` blocks) will share DB state.

To fix this, export a `closeDatabase()` function from `db/index.js`:
```js
async function closeDatabase() {
  if (!dbInstance) return;
  await new Promise(function (resolve, reject) {
    dbInstance.close(function (err) { if (err) reject(err); else resolve(); });
  });
  dbInstance = null;
  lastSeedMtimeMs = null;
}

module.exports = {
  initializeDatabase,
  getGames,
  closeDatabase,
  paths: { dbFilePath, seedPath, schemaPath }
};
```
Call `closeDatabase()` in an `afterAll` (or `afterEach`) block in every test file that touches the DB. This is the second and final permitted change to production code.

---

## Test Files to Create

Place all test files in a `__tests__/` directory at the project root.

---

### 1. `__tests__/db.test.js` — DB Module Unit Tests

These tests cover `db/index.js` directly. They are the highest-value tests in the suite.

**What to test and what correct behavior looks like:**

#### Schema initialization
- Calling `initializeDatabase()` should result in a `games` table existing in the DB.
- Calling it twice (idempotent check) should not throw an error or duplicate the table.

#### Seed sync — insert
- `initializeDatabase()` reads `data/games.json` and syncs it into the DB automatically. There is no public `syncSeed()` function — seed sync is tested indirectly through `initializeDatabase()` + `getGames()`.
- After `initializeDatabase()`, `getGames()` should return all records present in `data/games.json`.
- Record count should match the number of entries in `data/games.json` (currently **5**).
- To test insert/upsert/removal in isolation, mock `fs.readFile` (via `jest.mock('fs/promises')`) to inject a controlled seed array instead of reading from disk. This lets you test sync behavior without depending on the real seed file.

#### Seed sync — upsert
- **Do not use `jest.resetModules()` between syncs.** Resetting the module clears `dbInstance = null`, creating a fresh `:memory:` DB — all previously inserted rows are lost, making upsert verification impossible.
- Instead, keep the same DB instance and trigger a re-sync by mocking `fs.stat` to return a **different mtime** on the second call. `syncGamesFromSeedIfChanged` compares the mtime and re-runs the sync when it changes.
- Mock `fs.readFile` so the schema read returns the real schema SQL (via `jest.requireActual` or Node's sync `readFileSync` before any mock is applied), the first seed read returns seed V1 (one game, `title: 'Original'`), and the second seed read returns seed V2 (same slug, `title: 'Updated'`).
- Call `initializeDatabase()` (seeds V1, mtime=1000). Then call `getGames()` — it triggers `syncGamesFromSeedIfChanged` which detects mtime=2000 and re-syncs with V2. Assert: one record, title is `'Updated'`, no duplicates.

#### Seed sync — removal
- Same mtime-based approach. Mock `fs.readFile` to return a two-game seed on first call and a one-game seed on second call. Mock `fs.stat` to return a new mtime on the second call.
- Call `initializeDatabase()` (seeds 2 games). Call `getGames()` — triggers re-sync with 1-game seed. Assert: only 1 record remains, the removed slug is absent, the retained record is unaffected.

#### Query — all games
- `getGames()` with no arguments should return all records in the DB.
- Each returned record should include at minimum: `title`, `topic`, `playExternalUrl`, `active`.

#### Query — topic filter
- `getGames('math')` should return only records whose `topic` matches (case-insensitive).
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
- Each item in the array should have at minimum: `title`, `topic`, `playExternalUrl`.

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

## CI Integration

`.github/workflows/ci.yaml` currently runs only curl smoke tests — it has no `npm test` step. After adding Jest, add the following step to the workflow **after `npm ci` and before starting the Express server**:

```yaml
- name: Run unit tests
  run: npm test
```

Also commit the updated `package-lock.json` (generated by `npm install --save-dev jest supertest`) so `npm ci` in CI can install the devDependencies.

---

## Permitted Production Code Changes

Two minimal changes to production code are required and explicitly permitted:

1. **`db/index.js` line 5** — read `DB_PATH` from the environment (see Setup above)
2. **`db/index.js` exports** — add a `closeDatabase()` function (see Test isolation above)

No other production code should be modified.

## Files to Leave Untouched

- `bin/www` — server bootstrap, not unit-testable
- `public/` — static assets, no logic
- `data/games.json` — seed data, not code (mock `fs.readFile` in tests instead)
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
