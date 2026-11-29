# @bandup/db

PostgreSQL schema and migrations with [Drizzle](https://orm.drizzle.team). The same code runs against a PostgreSQL server or [PGlite](https://pglite.dev) (PostgreSQL compiled to WebAssembly), which the tests use and which lets you run the app without Docker.

| `DATABASE_URL`        | Database                                                                 |
| --------------------- | ------------------------------------------------------------------------ |
| `postgresql://…`      | PostgreSQL server (`pnpm db:up`)                                         |
| `pglite:.data/pglite` | PGlite stored in a folder (git-ignored), relative to the repository root |
| `pglite:memory`       | In-memory PGlite (tests)                                                 |

## Tables

Sign-in tables follow Better Auth's core schema: `user`, `session`, `account`, `verification`, and `rate_limit`, which keeps sign-in attempts per client so limits hold across serverless instances. The practice tables (prompts, submissions, gradings, the mistake log, cards) arrive with the features that use them; see [docs/SPEC.md](../../docs/SPEC.md).

## Changing the schema

Every deployment migrates its database before going live, and production holds real records. A migration therefore only adds: new tables, or new columns that are nullable or have a default. Renaming or dropping a column takes two releases (stop using it, then remove it).

1. Edit `src/schema.ts`, then `pnpm --filter @bandup/db generate --name <what>`.
2. Read the generated SQL: it should only create tables, columns, indexes and constraints.
3. `pnpm --filter @bandup/db test`.

## Scripts

Run from the repository root; they read `.env` at the root if present.

```bash
pnpm --filter @bandup/db build
pnpm --filter @bandup/db migrate   # apply pending migrations
```
