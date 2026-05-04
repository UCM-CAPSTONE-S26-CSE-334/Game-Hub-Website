# MASTER_PLAN

## Purpose
This is the single living plan for taking the STEM Game Hub from current migration state to MVP launch, then tracking post-launch improvements.

## Scope
In scope:
- Route-based site UX and navigation consistency
- Dynamic game catalog rendering from API
- API hardening and data validation
- SQLite integration for MVP persistence
- Deployment and CI baseline
- QA coverage for core user paths
- Ongoing documentation and process updates

Out of scope for MVP:
- Auth and role-based admin portal
- Full game authoring CMS
- Advanced analytics dashboards
- Multi-region scalability features

## Assumptions
- Deployment target: Render
- Runtime: Node.js + Express
- Frontend remains static HTML/CSS/JS for MVP
- SQLite is the runtime data store for game metadata
- Team updates this document weekly

## How To Update This Document
1. Update `Status` first, then `Priority` if needed.
2. Keep task IDs stable.
3. Add issue/PR links when available.
4. Move a task to `Done` only when all DoD bullets are met.
5. Record major architectural or scope changes in the Decision Log.

## Priority Legend
- `P0`: Critical (MVP blocker)
- `P1`: High (important to MVP quality)
- `P2`: Medium (valuable, can follow MVP)
- `P3`: Low (nice-to-have)

## Status Workflow
`Backlog -> Planned -> In Progress -> Blocked -> Done`

## Milestones

### M1: Core Routing and UI Baseline
Target Date: 2026-03-24
Entry:
- App starts locally
- Migrated pages/assets are in `public/`
Exit:
- `/`, `/topics`, `/about`, `/contact` all served through routes
- Shared navigation behavior is consistent
- Desktop/mobile smoke pass completed

### M2: API and Data Stabilization
Target Date: 2026-04-07
Entry:
- M1 complete
Exit:
- `/api/games` has validated query behavior and safe errors
- Data schema validation in place
- SQLite-backed reads implemented

### M3: Launch Readiness
Target Date: 2026-04-21
Entry:
- M2 complete
Exit:
- Dynamic game rendering works on key pages
- Critical tests run in CI
- Render deployment is healthy

### M4: Post-Launch Hardening
Target Date: 2026-05-05
Entry:
- MVP live
Exit:
- Priority post-launch bugs resolved
- Logging/observability improved
- Backlog reprioritized

## Workstream Tasks

### Frontend UX and Pages
| ID | Workstream | Task Summary | Priority | Status | Owner | Backup | Dependencies | Milestone | Issue/PR | DoD |
|---|---|---|---|---|---|---|---|---|---|---|
| FE-01 | Frontend | Normalize nav/header behavior across pages | P0 | Planned | Unassigned | Unassigned | None | M1 | - | Links route correctly, mobile layout verified, no conflicting nav behavior |
| FE-02 | Frontend | Render index game cards from API | P0 | Planned | Unassigned | Unassigned | BE-01, DATA-01 | M2 | - | Cards render from API, empty state handled, no runtime errors |
| FE-03 | Frontend | Render topics grouped by topic with search | P1 | Planned | Unassigned | Unassigned | BE-01, DATA-01 | M2 | - | Topic sections render, search works, no layout breakage |
| FE-04 | Frontend | Add unavailable-link fallback UX | P1 | Backlog | Unassigned | Unassigned | FE-02 | M3 | - | Broken/unavailable game links show clear user message |
| FE-05 | Frontend | Consolidate duplicate page styles safely | P2 | Backlog | Unassigned | Unassigned | FE-01 | M3 | - | Shared styles centralized with no visible regressions |
| FE-06 | Frontend | Game detail page multi-section renderer | P1 | Done | Unassigned | Unassigned | None | M3 | - | `##Title` markers in `detailedGameInfo` render as separate named sections matching the About this Game visual style |

### Backend and API
| ID | Workstream | Task Summary | Priority | Status | Owner | Backup | Dependencies | Milestone | Issue/PR | DoD |
|---|---|---|---|---|---|---|---|---|---|---|
| BE-01 | Backend/API | Harden `/api/games` query validation and responses | P0 | Planned | Unassigned | Unassigned | None | M2 | - | Invalid input handled, schema is consistent, errors are safe |
| BE-02 | Backend/API | Introduce game service module | P1 | Backlog | Unassigned | Unassigned | DB-01 | M2 | - | Route delegates storage logic to service layer |
| BE-03 | Backend/API | Add `/health` endpoint for deploy checks | P1 | Backlog | Unassigned | Unassigned | None | M3 | - | Health endpoint returns 200 and minimal status payload |
| BE-04 | Backend/API | Separate API and page error handling strategy | P1 | Backlog | Unassigned | Unassigned | BE-01 | M3 | - | API returns JSON errors, page flows remain user-friendly |

### Data and Database
| ID | Workstream | Task Summary | Priority | Status | Owner | Backup | Dependencies | Milestone | Issue/PR | DoD |
|---|---|---|---|---|---|---|---|---|---|---|
| DATA-01 | Data/DB | Validate and normalize game seed schema | P0 | Planned | Unassigned | Unassigned | None | M2 | - | Required fields enforced and schema documented |
| DB-01 | Data/DB | Implement SQLite table + init migration | P0 | Backlog | Unassigned | Unassigned | DATA-01 | M2 | - | DB initializes idempotently and seeds data |
| DB-02 | Data/DB | Switch API reads from JSON to SQLite | P0 | Backlog | Unassigned | Unassigned | DB-01, BE-02 | M2 | - | Runtime reads come from SQLite and pass smoke checks |
| DB-03 | Data/DB | Add DB export/backup helper | P2 | Backlog | Unassigned | Unassigned | DB-02 | M4 | - | Backup command works and is documented |

### Game Integration
| ID | Workstream | Task Summary | Priority | Status | Owner | Backup | Dependencies | Milestone | Issue/PR | DoD |
|---|---|---|---|---|---|---|---|---|---|---|
| GI-01 | Integration | Define canonical game metadata template | P1 | Planned | Unassigned | Unassigned | DATA-01 | M2 | - | Template covers title/slug/topic/image/url/platform/active |
| GI-02 | Integration | Verify asset placement/naming conventions | P1 | Planned | Unassigned | Unassigned | GI-01 | M2 | - | All image paths resolve and naming rules are documented |
| GI-03 | Integration | Add broken-link check to merge flow | P2 | Backlog | Unassigned | Unassigned | GI-01 | M3 | - | Invalid game URLs are detected before merge |
| GI-04 | Integration | Populate How to Play and Creation Process sections | P1 | In Progress | Unassigned | Unassigned | FE-06 | M3 | - | All active games have real content in both sections; placeholder text removed |

### DevOps, CI/CD, Deployment
| ID | Workstream | Task Summary | Priority | Status | Owner | Backup | Dependencies | Milestone | Issue/PR | DoD |
|---|---|---|---|---|---|---|---|---|---|---|
| OPS-01 | DevOps | Standardize npm scripts (`start`, `test`, optional lint) | P1 | Backlog | Unassigned | Unassigned | None | M3 | - | Scripts run cleanly on fresh clone |
| OPS-02 | DevOps | Configure Render deployment and docs | P0 | Planned | Unassigned | Unassigned | BE-03 | M3 | - | Deploy setup documented and app deploys from main |
| OPS-03 | DevOps | Add CI for API + smoke tests | P0 | Backlog | Unassigned | Unassigned | QA-01, QA-02 | M3 | - | CI gate blocks broken builds/tests |
| OPS-04 | DevOps | Add structured request/error logging baseline | P2 | Backlog | Unassigned | Unassigned | BE-04 | M4 | - | Logs include route/status/latency and safe error context |

### QA and Testing
| ID | Workstream | Task Summary | Priority | Status | Owner | Backup | Dependencies | Milestone | Issue/PR | DoD |
|---|---|---|---|---|---|---|---|---|---|---|
| QA-01 | QA | Add contract tests for `/api/games` and filtering | P0 | Backlog | Unassigned | Unassigned | BE-01, DB-02 | M3 | - | Happy path, empty result, invalid input, error path covered |
| QA-02 | QA | Add route/page smoke tests and key DOM checks | P0 | Backlog | Unassigned | Unassigned | FE-01, FE-02, FE-03 | M3 | - | Core routes and required UI containers verified |
| QA-03 | QA | Add manual release regression checklist | P1 | Planned | Unassigned | Unassigned | QA-01, QA-02 | M3 | - | Desktop/mobile + game launch checks documented |

### Documentation and Process
| ID | Workstream | Task Summary | Priority | Status | Owner | Backup | Dependencies | Milestone | Issue/PR | DoD |
|---|---|---|---|---|---|---|---|---|---|---|
| DOC-01 | Docs | Update README with architecture + setup + API usage | P1 | Planned | Unassigned | Unassigned | M2 progress | M3 | - | README matches current app behavior |
| DOC-02 | Docs | Keep migration summary current with implementation changes | P2 | Planned | Unassigned | Unassigned | Ongoing | M4 | - | Major deltas and known gaps are reflected |
| DOC-03 | Docs | Add plan update workflow for teammates/agents | P1 | Planned | Unassigned | Unassigned | None | M1 | - | Plan edit protocol is clear and followed |

## Dependency Map
- FE-02 -> BE-01, DATA-01
- FE-03 -> BE-01, DATA-01
- BE-02 -> DB-01
- DB-02 -> DB-01, BE-02
- QA-01 -> BE-01, DB-02
- QA-02 -> FE-01, FE-02, FE-03
- OPS-03 -> QA-01, QA-02

## Risks and Blockers
| ID | Risk | Impact | Likelihood | Mitigation | Owner | Status |
|---|---|---|---|---|---|---|
| R-01 | SQLite work slips timeline | High | Medium | Keep JSON read fallback temporarily while DB stabilizes | Unassigned | Open |
| R-02 | Style consolidation causes regressions | Medium | High | Consolidate incrementally with smoke checks | Unassigned | Open |
| R-03 | External game URLs break | Medium | Medium | Add link-check validation and user fallback UX | Unassigned | Open |
| R-04 | CI not ready before deploy | High | Medium | Prioritize minimum smoke + API gates first | Unassigned | Open |

## Decision Log
| Date | Decision | Rationale | Affected Areas |
|---|---|---|---|
| 2026-03-10 | Maintain one living `MASTER_PLAN.md` | Single source of truth for team + agent updates | All |
| 2026-03-10 | Keep MVP frontend static-page based | Lowest-risk migration with faster iteration | Frontend, Backend |
| 2026-03-10 | Adopt SQLite for MVP persistence | Better runtime durability than JSON-only reads | Data/DB, Backend |
| 2026-03-10 | Use Render for deployment | Aligns with current assumptions and ops simplicity | DevOps |
| 2026-05-04 | Use `##Section Title` markers in `detailedGameInfo` for multi-section game pages | Keeps the data model flat (single text field in SQLite) while letting content authors add named sections without schema changes; renderer in `gamePage.js` builds matching DOM blocks dynamically | Frontend, Data/Content |

## Weekly Review Cadence
When: Monday
Participants: Technical lead + active owners
Checklist:
1. Review blocked and overdue tasks.
2. Reconfirm milestone dates.
3. Reprioritize `P0/P1` tasks.
4. Ensure issue/PR linkage for active tasks.
5. Update risks and decision log.

## Stale Task Rules
- `In Progress` with no update for 7 days -> move to `Blocked` and add reason.
- Duplicates keep the oldest ID; merge DoD notes.
- Non-relevant backlog items move to post-launch backlog review.

## Issue/PR Linking Guidance
- `P0/P1` tasks should have issue links before moving to `In Progress`.
- Add PR links once implementation starts.
- Mark `Done` only after merge + DoD verification.

## Post-Launch Backlog
| ID | Task | Priority | Notes |
|---|---|---|---|
| PL-01 | Admin game catalog CRUD UI | P2 | Deferred from MVP |
| PL-02 | Engagement metrics dashboard | P2 | Requires analytics pipeline |
| PL-03 | Optional auth + role model | P3 | Depends on product direction |
| PL-04 | Local game bundle hosting workflow | P2 | Depends on storage/deploy constraints |

## Milestone Checklists

### M1
- [ ] FE-01 complete
- [ ] DOC-03 complete
- [ ] Core routes validated via route URLs

### M2
- [ ] BE-01 complete
- [ ] DATA-01 complete
- [ ] DB-01 complete
- [ ] DB-02 complete
- [ ] FE-02 complete
- [ ] FE-03 complete

### M3
- [ ] QA-01 complete
- [ ] QA-02 complete
- [ ] QA-03 complete
- [ ] OPS-02 complete
- [ ] OPS-03 complete
- [ ] DOC-01 complete

### M4
- [ ] OPS-04 complete
- [ ] DOC-02 updated
- [ ] Post-launch backlog reprioritized

## Current Snapshot
Date: 2026-05-04
Active Milestone: M3
Overall Status: In Progress
Near-Term Focus:
- Populate real How to Play and Creation Process content for all active games (GI-04)
- Harden `/api/games` validation and API-specific error responses
- Expand automated test coverage beyond current CI smoke checks

Implementation Baseline (does not change task statuses above):
- Core routes (`/`, `/topics`, `/about`, `/contact`) are route-served from `public/pages`
- `GET /api/games` is live and currently reads from SQLite through the DB module
- SQLite schema/init + seed sync from `data/games.json` is active at startup and on seed change
- Home and Topics pages render game content dynamically from `/api/games`
- CI currently runs route/API smoke checks via GitHub Actions workflow
- Game detail pages support multi-section content via `##Section Title` markers in `detailedGameInfo`; each section renders as a separate named block matching the About this Game style
- Growth Function Fight Club, Calculus Combine, and Terminal Velocity have expanded About descriptions and placeholder How to Play / Creation Process sections
