# Progress

> Last updated: 2026-11-29
>
> Legend: ✅ done · 🔄 in progress · ⬜ not started

BandUp is a practice coach for IELTS-style writing and speaking. This repo was created from [`ductran-starter`](https://github.com/ductmOfficial/ductran-starter). The scope is in [docs/SPEC.md](docs/SPEC.md); this log records each step, the decisions behind it and the issues met along the way.

## Phases

| Phase | Scope                                                                                       | Status |
| ----- | ------------------------------------------------------------------------------------------- | ------ |
| P0    | Foundation: web app on Sen UI, database, sign-in, CI, deployment                            | 🔄     |
| P1    | Writing submission, grading from a pasted reply, sentence feedback, mistake log, log import | ⬜     |
| P2    | Spaced repetition cards, sentence practice, Today screen                                    | ⬜     |
| P3    | Speaking from transcripts                                                                   | ⬜     |
| P4    | Statistics, public demo, case study                                                         | ⬜     |

## Steps

| #   | Step                                                                       | Branch         | Status |
| --- | -------------------------------------------------------------------------- | -------------- | ------ |
| 1   | Repository from the `ductran-starter` template                             | `main`         | ✅     |
| 2   | Rename to `bandup`, drop the sample package, PostgreSQL on port 5434       | `chore/setup`  | ✅     |
| 3   | `apps/web` on Sen UI: light, dark or system theme, Vietnamese and English  | `feat/web-app` | ✅     |
| 4   | `@bandup/db`: Drizzle schema for sign-in, migrations, PostgreSQL or PGlite | `feat/db`      | ✅     |
| 5   | Sign-in by email link with Better Auth, limited to an allowlist            | `feat/auth`    | ✅     |
| 6   | Playwright and axe tests, `Browser` job in CI                              | `ci/browser`   | ✅     |
| 7   | Vercel build with migrations, functions in Singapore, deployment guide     | `chore/deploy` | ✅     |

## Decisions

| Decision                                                          | Reason                                                                                                                                                    |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL on port 5434                                           | Runs next to other local projects on 5432 and 5433                                                                                                        |
| The specification lives in the repository                         | `docs/SPEC.md` is the source of truth for scope; decisions get an ADR in `docs/adr/`                                                                      |
| Sen UI tokens drive the colors                                    | Tailwind utilities from `@ductmofficial/sen-ui/tailwind.css` follow the light and dark themes with no app palette to maintain                             |
| Theme kept in a cookie and applied on the server                  | The page never flashes the wrong theme on load; "System" removes the cookie and follows the device                                                        |
| Language from a cookie, then the browser; no locale in URLs       | URLs stay short; Vietnamese is the fallback                                                                                                               |
| Flat dictionaries, Vietnamese as the reference                    | TypeScript rejects unknown keys; a unit test keeps English on the same keys and placeholders                                                              |
| Exact versions for direct dependencies                            | Updates arrive as reviewed Dependabot pull requests; every version used is at least 14 days old                                                           |
| PGlite next to PostgreSQL                                         | The same Drizzle code runs on both; tests, E2E and Docker-free local runs use PGlite                                                                      |
| Migrations only add                                               | Every deployment migrates before going live; renaming or dropping a column takes two releases                                                             |
| CI runs tests with coverage                                       | The 90% thresholds fail the build instead of only being reported                                                                                          |
| Better Auth with magic links only                                 | No passwords to store; the library owns sessions, tokens and rate limits. Passkeys can come later                                                         |
| Allowlist in an environment variable                              | BandUp starts with one learner; adding someone is a setting, not a sign-up page. The form answers the same for every address                              |
| Session checked on the server, the proxy only redirects           | The proxy reads the cookie for a quick redirect; pages and actions still verify the session and the allowlist                                             |
| Rate limits stored in the database                                | Memory limits reset per serverless instance; a table keeps them across instances                                                                          |
| Session cookie cache for five minutes                             | Most requests skip the session query; the allowlist is still checked on every request                                                                     |
| Sign-in tests through the real flow                               | The setup project requests a link, reads it from the test outbox and stores the session for the other tests                                               |
| E2E on a fresh PGlite database                                    | Tests are independent of any local data; flows that change state run once, accessibility runs on desktop and mobile                                       |
| Browser checks with the runner's Chrome                           | No browser download and no apt packages in CI; Playwright's Chromium stays the fallback                                                                   |
| Migrations run in the Vercel build                                | Each environment's database is migrated before its deployment goes live                                                                                   |
| Functions in Singapore (`sin1`), set in `vercel.json`             | Next to the Neon database; the region is part of the repository, not a dashboard setting                                                                  |
| Sign-in URL from Vercel's variables when BETTER_AUTH_URL is unset | Preview URLs change with every deployment; the deployment, branch and production hosts are trusted                                                        |
| Grading from a pasted reply before a model API                    | No running cost; the prompt builder and reply schema stay the same when an API client arrives ([ADR 0001](docs/adr/0001-grade-through-pasted-replies.md)) |

## Follow-ups

## Issue log
