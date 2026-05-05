# STEM Game Hub: Migration and Implementation Summary

## Purpose of This Update
This project moved from a static HTML prototype (in `original_files/`) to an Express-based web app structure. The goal was to keep the original UI and page flow mostly intact while creating a backend-ready foundation for future APIs, game catalog management, and database integration.

## High-Level What Changed
- The app now serves core pages through Express routes instead of opening `.html` files directly.
- Prototype assets (CSS and images) were reorganized into Express static directories (`public/`).
- Game metadata was extracted into a JSON seed file (`data/games.json`) instead of being hardcoded in multiple page scripts.
- A lightweight API endpoint (`/api/games`) now provides game data to the frontend.
- Runtime reads now flow through SQLite with seed synchronization from `data/games.json`.
- Home and Topics pages render game cards dynamically from API data.
- External game links were standardized to open in a new tab.
- Contact page is currently a static information page for this phase.

## Structural Restructuring

### Before
- Main website lived as separate static files in `original_files/`.
- Navigation referenced direct files like `topics.html`, `about.html`, etc.
- Game entries and interactions were embedded directly in page-level scripts.

### After
- Express handles route-based navigation:
  - `/`
  - `/topics`
  - `/about`
  - `/contact`
- New route API:
  - `/api/games`
- Static files are now organized under:
  - `public/pages/` (route-served page files)
  - `public/stylesheets/` (shared styles)
  - `public/images/` (game images)
  - `public/javascripts/` (shared frontend logic)
- Game source of truth is centralized in:
  - `data/games.json` (seed source)
- Runtime game reads come from:
  - `data/games.sqlite` via `db/index.js`

## Key Behavioral Changes
- Search/filter behavior now runs against dynamically rendered cards from API data.
- Topics page grouping is generated from game topics returned by the API.
- Game launch buttons open external hosts in a new browser tab.
- Missing external URLs now fail more gracefully than the original hardcoded behavior.
- Game detail pages support multi-section content: `##Section Title` markers in `detailedGameInfo` are parsed by `gamePage.js` and rendered as separate named sections with the same visual style as the default About this Game block.

## What Stayed Intentionally Simple
- No authentication or user accounts.
- No admin dashboard.
- No public game write endpoints yet (create/update/delete not exposed).
- No backend contact form submission flow.
- No local game bundle hosting pipeline yet.

## Why This Approach Was Chosen
This implementation prioritizes a low-risk migration path:
- Keep visible prototype behavior and styling familiar.
- Introduce backend structure early.
- Avoid over-engineering while team requirements are still evolving.
- Create clean seams for future API and DB expansion.

## Planned / Recommended Future Improvements

### Data and Backend
- Introduce explicit write workflows so production content does not rely on seed sync behavior.
- Add a data/service layer to isolate storage access from route handlers.
- Add CRUD endpoints for game catalog management.

### Frontend and Maintainability
- Split remaining page-specific inline CSS into modular stylesheet files.
- Move static HTML pages into templates (Pug/EJS) once team is ready.
- Add stronger client-side validation and fallback messaging for game launch links.

### Platform Features
- Add optional support for locally hosted/embed-ready game bundles.
- Add optional protected admin workflows for adding/editing games.
- Add observability basics (structured logs, error tracking, route metrics).

## Practical Notes for Team Members
- To add a new game now, edit `data/games.json`.
- SQLite sync is triggered at startup and before reads when seed mtime changes.
- Keep image assets in `public/images/` and reference them as `/images/<file>`.
- Keep page links route-based (`/topics`, `/about`, etc.), not file-based links.
- To add named sections to a game's detail page (e.g. How to Play, Creation Process), insert `##Section Title` as a standalone paragraph (separated by blank lines) inside `detailedGameInfo`. Content before the first `##` fills the default About this Game card. Each `##` creates a new section block. Example:
  ```
  "detailedGameInfo": "About text here.\n\n##How to Play\n\nHow to play text here.\n\n##Creation Process\n\nCreation process text here."
  ```

## Summary
The codebase is now in a transitional but stable state: visually close to the prototype, structurally aligned with Express conventions, and prepared for iterative backend expansion without major rewrites.
