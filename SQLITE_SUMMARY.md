# STEM Game Hub: SQLite Integration Summary

## Purpose of This Update
This project has now integrated SQLite as the backend data store for game metadata. The goal was to move from JSON-only runtime reads to a local database model while keeping development/testing simple and maintaining the existing page behavior.

## High-Level What Changed
- The server now initializes a local SQLite database at startup.
- A dedicated DB module was added to handle schema creation, seed syncing, and game queries.
- The API route (`/api/games`) now reads from SQLite instead of reading JSON directly.
- Game schema was updated from `genre` to `topic`.
- A new `tags` array field was added to game records.
- Frontend rendering/grouping now uses `topic`.
- During development/testing, JSON changes are reflected in SQLite when reads run after seed file changes.

## Structural Restructuring

### Before
- Runtime game reads came directly from `data/games.json`.
- Route handlers were responsible for file-based data loading.
- Schema used `genre` and did not include `tags`.

### After
- Runtime game reads come from SQLite (`data/games.sqlite`).
- DB responsibilities are centralized in `db/index.js`:
  - Open/reuse database connection
  - Apply schema (`db/schema.sql`)
  - Sync seed data from `data/games.json`
  - Query games for API responses
- Route handlers now call DB-layer methods instead of reading files.
- Data model now uses:
  - `topic` (replaces `genre`)
  - `tags` (array)

## Key Behavioral Changes
- `GET /api/games` now returns rows sourced from SQLite.
- Topic filtering is now query-param based via `?topic=<value>`.
- Home and Topics pages still render dynamically from API data, but now group/filter by topic.
- Startup flow gates requests until DB initialization completes.
- Seed-to-DB sync checks file modification time and applies updates when `games.json` changes.

## What Stayed Intentionally Simple
- No auth/admin panel yet.
- No game write endpoints yet (create/update/delete not exposed).
- No migration framework/versioned migrations yet.
- No split between dev/prod DB strategies yet.

## Caveats and Tradeoffs
- Current testing workflow treats `data/games.json` as the source of truth.
- DB sync behavior mirrors the JSON file:
  - New/changed JSON entries are upserted into SQLite.
  - Records missing from JSON are removed from SQLite during sync.
- This is useful for local testing iteration, but not ideal for production content workflows where DB should usually be authoritative.
- If team members make DB-only edits, those changes may be overwritten by subsequent JSON syncs.

## Why This Approach Was Chosen
This implementation prioritizes low-friction progress:
- Introduce a real database layer without requiring admin tooling first.
- Keep team testing fast and predictable while schema stabilizes.
- Minimize frontend disruption by preserving API shape and page flow.
- Create clean seams for later write endpoints and content management.

## Recommended Future Improvements

### Data and Backend
- Add explicit write endpoints for game management (with validation).
- Introduce a one-way seed strategy (seed-once) or explicit reseed command for clearer ownership.
- Add migration/versioning support for schema evolution over time.

### Workflow and Reliability
- Add a simple backend script for safe add/update operations without exposing public endpoints.
- Add lightweight tests for DB init/sync and `/api/games` behavior.
- Define environment-specific behavior (development sync vs production persistence).

## Practical Notes for Team Members
- To add or modify game data during testing, edit `data/games.json`.
- Refreshing pages that call `/api/games` will trigger sync checks and update SQLite when the seed file has changed.
- Database file location: `data/games.sqlite`.
- The `detailedGameInfo` field is stored as plain TEXT in SQLite. The `##Section Title` multi-section format is a content convention parsed entirely on the frontend — no schema changes are needed to use it.
- Core implementation files:
  - `db/index.js`
  - `db/schema.sql`
  - `routes/index.js`
  - `app.js`
  - `public/javascripts/games.js`

## Summary
The project now has a stable SQLite-backed runtime data layer, with topic/tags schema support and minimal disruption to existing UX. The current design is intentionally testing-friendly and ready for the next phase: controlled write workflows and stronger long-term data ownership rules.
