# Progress

> Last updated: 2026-11-29
>
> Legend: ✅ done · 🔄 in progress · ⬜ not started

BandUp is a practice coach for IELTS-style writing and speaking. This repo was created from [`ductran-starter`](https://github.com/ductmOfficial/ductran-starter). The scope is in [docs/SPEC.md](docs/SPEC.md); this log records each step, the decisions behind it and the issues met along the way.

## Phases

| Phase | Scope                                                                    | Status |
| ----- | ------------------------------------------------------------------------ | ------ |
| P0    | Foundation: web app on Sen UI, database, sign-in, CI, deployment         | 🔄     |
| P1    | Writing submission, grading, sentence feedback, mistake log, cost limits | ⬜     |
| P2    | Spaced repetition cards, sentence practice, Today screen                 | ⬜     |
| P3    | Speaking from transcripts                                                | ⬜     |
| P4    | Log import, statistics, public demo, case study                          | ⬜     |

## Steps

| #   | Step                                                                       | Branch         | Status |
| --- | -------------------------------------------------------------------------- | -------------- | ------ |
| 1   | Repository from the `ductran-starter` template                             | `main`         | ✅     |
| 2   | Rename to `bandup`, drop the sample package, PostgreSQL on port 5434       | `chore/setup`  | ✅     |
| 3   | `apps/web` on Sen UI: light, dark or system theme, Vietnamese and English  | `feat/web-app` | ✅     |
| 4   | `@bandup/db`: Drizzle schema for sign-in, migrations, PostgreSQL or PGlite | `feat/db`      | ✅     |

## Decisions

| Decision                                                    | Reason                                                                                                                        |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL on port 5434                                     | Runs next to other local projects on 5432 and 5433                                                                            |
| The specification lives in the repository                   | `docs/SPEC.md` is the source of truth for scope; decisions get an ADR in `docs/adr/`                                          |
| Sen UI tokens drive the colors                              | Tailwind utilities from `@ductmofficial/sen-ui/tailwind.css` follow the light and dark themes with no app palette to maintain |
| Theme kept in a cookie and applied on the server            | The page never flashes the wrong theme on load; "System" removes the cookie and follows the device                            |
| Language from a cookie, then the browser; no locale in URLs | URLs stay short; Vietnamese is the fallback                                                                                   |
| Flat dictionaries, Vietnamese as the reference              | TypeScript rejects unknown keys; a unit test keeps English on the same keys and placeholders                                  |
| Exact versions for direct dependencies                      | Updates arrive as reviewed Dependabot pull requests; every version used is at least 14 days old                               |
| PGlite next to PostgreSQL                                   | The same Drizzle code runs on both; tests, E2E and Docker-free local runs use PGlite                                          |
| Migrations only add                                         | Every deployment migrates before going live; renaming or dropping a column takes two releases                                 |
| CI runs tests with coverage                                 | The 90% thresholds fail the build instead of only being reported                                                              |

## Follow-ups

## Issue log
