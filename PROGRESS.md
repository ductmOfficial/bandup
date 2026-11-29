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

| #   | Step                                                                 | Branch        | Status |
| --- | -------------------------------------------------------------------- | ------------- | ------ |
| 1   | Repository from the `ductran-starter` template                       | `main`        | ✅     |
| 2   | Rename to `bandup`, drop the sample package, PostgreSQL on port 5434 | `chore/setup` | 🔄     |

## Decisions

| Decision                                  | Reason                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------ |
| PostgreSQL on port 5434                   | Runs next to other local projects on 5432 and 5433                                   |
| The specification lives in the repository | `docs/SPEC.md` is the source of truth for scope; decisions get an ADR in `docs/adr/` |

## Follow-ups

## Issue log
