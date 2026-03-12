# STEM Game Hub: Migration and Implementation Summary

## Purpose of This Update
This project moved from a static HTML prototype (in `original_files/`) to an Express-based web app structure. The goal was to keep the original UI and page flow mostly intact while creating a backend-ready foundation for future APIs, game catalog management, and database integration.

## High-Level What Changed
- The app now serves core pages through Express routes instead of opening `.html` files directly.
- Prototype assets (CSS and images) were reorganized into Express static directories (`public/`).
- Game metadata was extracted into a JSON seed file (`data/games.json`) instead of being hardcoded in multiple page scripts.
- A new lightweight API endpoint (`/api/games`) was added to provide game data to the frontend.
- Home and Topics pages now render game cards dynamically from API data.
- External game links were standardized to open in a new tab.
- Contact page behavior was simplified to static info only for this phase.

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
  - `data/games.json`

## Key Behavioral Changes
- Search/filter behavior now runs against dynamically rendered cards from API data.
- Topics page grouping is generated from game genres in JSON data.
- Game launch buttons open external hosts in a new browser tab.
- Missing external URLs now fail more gracefully than the original hardcoded behavior.

## What Stayed Intentionally Simple
- No authentication or user accounts.
- No admin dashboard.
- No database integration yet (JSON seed file only).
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
- Replace JSON seed with SQLite or PostgreSQL once schema is finalized.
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
- Keep image assets in `public/images/` and reference them as `/images/<file>`.
- Keep page links route-based (`/topics`, `/about`, etc.), not file-based links.

## Summary
The codebase is now in a transitional but stable state: visually close to the prototype, structurally aligned with Express conventions, and prepared for iterative backend expansion without major rewrites.
