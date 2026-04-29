<div align="center">

# Advancing STEM Education via AI-Generated Games

Design, build, validate, and evaluate a series of STEM learning games in which AI supports game creation and
iteration, while the games themselves are designed to promote conceptual understanding and reasoning. The games
will include real-time access to the sensors in smartphones and provide active feedback. The games will be hosted in a
responsive web app providing selection of a growing series of mini-games. The broader goal is to demonstrate a
“learning-by-building” approach, where developing and refining such games can be integrated into STEM courses as a
mechanism for learning new topics. The idea is to create a number of games that can be run from a central web
application (game center).

</div>

## Overview

**Problem**: Students and educators face the challenge of integrating AI tools in ways that enhance STEM learning without replacing critical thinking. Finding strategies that utilize AI for learning STEM effectively is a pressing issue in today’s world.

**Motivation**: Integrating AI into Game-Based Learning offers a way to strengthen STEM education by promoting active, personalized, and adaptive learning experiences.

### Team Members & Roles
**Abdurrahman Raza**
- Technical Lead
- Full Stack Developer

**Matthew Kum**
- Team Coordinator
- Back-End Developer

**Tai Le**
- Front-end developer
- Backend developer

**Bryanna Gonzalez**
- Frontend Developer
- System Designer

**Daniel Ordaz**
- Devops Engineer
- Full Stack Developer

### Goals

To see how effective game based learning is for STEM by creating a learning platform hosting multiple AI-driven games spanning different STEM topics

### Features

**Required** 
- [x] Games must educate a player in a STEM topic 
- [x] A subset of games must contain an AI component 
- [x] Games must be web compatible 
- [x] Games must be hosted on a central hub

**Bonus**
- [x] Integration of phone sensors in gameplay 
- [ ] Engagement metrics (number visits, average playtime, etc.) for educators to track student learning 
- [x] Non-web releases of games

### Software Stack / Technologies Used

**Website** 
- Front-End: Route-served static HTML, JavaScript, and CSS 
- APIs: Express `GET /api/games` (game catalog) and `GET /api/game/:slug` (single game with detailed info) 
- Back-End: Node.js + Express for routing and API delivery 
- Database: SQLite (`data/games.sqlite`) with JSON seed sync from `data/games.json`
- Testing: Jest (unit + coverage) + Supertest (HTTP assertions), in-memory SQLite isolation 

**Games** 
- HTML/CSS (Simple Games) Optional individual JavaScript scripts 
- Unity Game Engine (Web Build) C#, JSLib (JavaScript plugins) 
- Godot Game Engine (Web Build) GDScript 
- Use website back-end for API access

## Quickstart

Run the STEM Game Hub locally and verify core routes/API behavior.

### Instructions

1. Clone the repository and install dependencies with `npm ci`.
2. Start the app with `npm start`.
3. Open `http://localhost:3000` and verify key routes:
	- `/`
	- `/topics`
	- `/about`
	- `/contact`
	- `/gamePage?slug=ecosystem-simulation` (game detail page)
4. Verify API responses:
	- `http://localhost:3000/api/games` — full catalog
	- `http://localhost:3000/api/game/ecosystem-simulation` — single game with `detailedGameInfo`
5. To update game catalog data during development, edit `data/games.json` and reload a page that fetches `/api/games`. The `detailedGameInfo` field on each entry is served exclusively by `/api/game/:slug`.
6. Follow issue-first workflow and semantic commits before opening a PR.

### Running Tests

Run the full unit test suite with coverage:
```bash
npm test
```

Watch mode for active development:
```bash
npm run test:watch
```

Tests use an in-memory SQLite database — `data/games.sqlite` is never touched. Coverage is reported automatically at the end of each run.

## Structure

Current project layout and passing baseline:
- `app.js`, `bin/www`: Express app bootstrap and server startup.
- `routes/index.js`: Page routes, `GET /api/games` (catalog), and `GET /api/game/:slug` (single game).
- `db/index.js`, `db/schema.sql`: SQLite initialization, schema, and seed sync behavior. `getGame(slug)` returns a single game including `detailedGameInfo`; `getGames()` omits it.
- `public/pages`, `public/javascripts`, `public/stylesheets`: Route-served pages and frontend behavior.
- `public/pages/gamePage.html` + `public/javascripts/gamePage.js`: Game detail page — two-column hero, full detailed info section, feedback button.
- `data/games.json`: Seed source of truth during development. Each entry includes a `detailedGameInfo` string shown on the detail page.
- `__tests__/db.test.js`: Unit tests for DB initialization, seed sync (insert/upsert/removal), query behavior, and `getGame` lookup.
- `__tests__/api.test.js`: HTTP-level tests for `GET /api/games` and `GET /api/game/:slug` — happy path, topic filter, 404 handling, shape integrity, and SQL injection safety.
- `__tests__/routes.test.js`: Smoke tests for all page routes (including `/gamePage`) and 404 handling.
- `jest.setup.js`: Sets `DB_PATH=':memory:'` so tests never touch the production SQLite file.

Current passing baseline:
- App boots without startup errors.
- Core routes (`/`, `/topics`, `/about`, `/contact`, `/gamePage`) return successfully.
- `GET /api/games` returns catalog JSON without `detailedGameInfo`.
- `GET /api/game/:slug` returns full game JSON including `detailedGameInfo`; unknown slugs return 404.
- CI smoke workflow passes route and API curl checks, including the single-game endpoint and 404 assertion.
- Unit tests pass across 3 suites with coverage (`npm test`).

## Coding & Collaboration Conventions

- Use semantic commit messages (see `CONTRIBUTING.md` for full details).
- Open an Issue for every distinct unit of work (lab task, feature, bug, refactor, research).
- Create branches from `main` named after the Issue: `<type>/short-kebab` (e.g., `feat/scheduler-phase1`).
- Commit changes incrementally with semantic commit messages.
- Open a Pull Request early (draft) and link the Issue.
- Request peer review (if required) before merging.
- Squash merge or rebase to keep `main` linear (unless told otherwise).
