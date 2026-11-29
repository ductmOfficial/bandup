# BandUp

[![CI](https://github.com/ductmOfficial/bandup/actions/workflows/ci.yml/badge.svg)](https://github.com/ductmOfficial/bandup/actions/workflows/ci.yml)

**BandUp** is a practice coach for the IELTS General Training test. You submit a letter, an essay or a speaking transcript, get sentence-by-sentence feedback with an estimated band range, and practise exactly the mistakes that feedback found.

> Work in progress: the foundation (phase P0) is in place: sign-in by email link limited to an allowlist, light and dark themes, Vietnamese and English. See [docs/SPEC.md](docs/SPEC.md) for the scope and [PROGRESS.md](PROGRESS.md) for the steps.

BandUp is not affiliated with IELTS, the British Council, IDP or Cambridge. Band estimates come from a language model and are never an official score.

## Principles

- Feedback is per sentence: what you wrote, the corrected version with the changes in bold, and a short explanation.
- Every mistake goes into a log, and the next exercise comes from that log.
- Prompts are written or entered by the learner; no copyrighted test material.
- Submissions are personal: they are never logged, and real submissions never enter this repository.

## What's inside

| Area    | Tools                                                                                    |
| ------- | ---------------------------------------------------------------------------------------- |
| App     | Next.js 16 (App Router, Server Components, Server Actions), React 19                     |
| UI      | [Sen UI](https://github.com/ductmOfficial/sen-ui) components and Tailwind CSS 4          |
| Data    | PostgreSQL or PGlite with Drizzle, Zod validation                                        |
| Testing | Vitest; Playwright with axe (WCAG 2.2 AA)                                                |
| CI      | GitHub Actions (`Verify`, `Browser`), protected `main`, Conventional Commits, Dependabot |

## Structure

```
.
├── apps/
│   └── web/                    # Next.js app: / (Today), /settings, /sign-in
├── docs/
│   ├── SPEC.md                 # product specification: scope, data model, phases
│   └── adr/                    # architecture decision records
├── packages/
│   ├── db/                     # @bandup/db: Drizzle schema, migrations, PostgreSQL or PGlite
│   ├── eslint-config/          # @repo/eslint-config
│   ├── prettier-config/        # @repo/prettier-config
│   └── typescript-config/      # @repo/typescript-config
├── compose.yaml                # local PostgreSQL 18 on port 5434
└── turbo.json                  # task pipeline
```

## Getting started

### 1. Prerequisites

| Tool                                  | Version | Check                                                  |
| ------------------------------------- | ------- | ------------------------------------------------------ |
| [Node.js](https://nodejs.org)         | 24      | `node -v` (with nvm: `nvm use` reads `.nvmrc`)         |
| pnpm (through Corepack)               | 12.14.0 | `corepack enable`, then `pnpm -v`                      |
| Docker Desktop or OrbStack (optional) | any     | `docker info`; only needed for the PostgreSQL database |

### 2. Install

```bash
git clone https://github.com/ductmOfficial/bandup.git
cd bandup
nvm use
corepack enable
pnpm install          # also installs the commit-msg hook
```

### 3. Configure

```bash
cp .env.example .env
```

`.env` and `.env.*` are ignored by git; only `.env.example` is committed.

| Variable                | Required      | Default                                             | What it does                                                                              |
| ----------------------- | ------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `POSTGRES_USER`         | no            | `postgres`                                          | Superuser created in the container                                                        |
| `POSTGRES_PASSWORD`     | no            | `postgres`                                          | Its password (local development only)                                                     |
| `POSTGRES_DB`           | no            | `app`                                               | Database created on first start                                                           |
| `POSTGRES_PORT`         | no            | `5434`                                              | Port published on `127.0.0.1`                                                             |
| `DATABASE_URL`          | no            | `postgresql://postgres:postgres@localhost:5434/app` | Connection string; `pglite:.data/pglite` works without Docker                             |
| `BETTER_AUTH_SECRET`    | in production | none                                                | Signs sessions: `openssl rand -base64 32`                                                 |
| `BETTER_AUTH_URL`       | no            | Vercel's URL                                        | The address sign-in links point to, for example `http://localhost:3000`                   |
| `BANDUP_ALLOWED_EMAILS` | yes           | empty (nobody)                                      | Comma-separated addresses that may sign in                                                |
| `RESEND_API_KEY`        | in production | none                                                | Sends the sign-in email through Resend; without it the link is printed in the dev console |
| `MAIL_FROM`             | no            | `BandUp <onboarding@resend.dev>`                    | Sender of the sign-in email                                                               |
| `MAIL_OUTBOX`           | no            | none                                                | Writes emails to this file instead (tests)                                                |

## Running

```bash
pnpm db:up                          # PostgreSQL in Docker; skip it with DATABASE_URL=pglite:.data/pglite
pnpm build                          # the app imports the packages from their dist/ output
pnpm --filter @bandup/db migrate    # create the tables
pnpm dev                            # http://localhost:3000
```

Put your address in `BANDUP_ALLOWED_EMAILS`, then sign in at `/sign-in`. Without `RESEND_API_KEY`, the sign-in link is printed in the terminal that runs `pnpm dev`.

## Testing

| Command                             | What it runs                                                                  |
| ----------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm test`                         | Vitest in every package                                                       |
| `pnpm test:coverage`                | Tests with coverage                                                           |
| `pnpm lint` / `pnpm typecheck`      | ESLint (warnings fail) and `tsc --noEmit` everywhere                          |
| `pnpm format:check` / `pnpm format` | Prettier check / write                                                        |
| `pnpm build`                        | Build every package and app                                                   |
| `pnpm --filter web e2e`             | Playwright end-to-end tests with axe on a fresh PGlite database (build first) |

The end-to-end tests start `next start` on port 3210 with a fresh PGlite database and sign in through the real email-link flow, reading the link from a test outbox. They need a build and a browser: Playwright's Chromium (`pnpm --filter web exec playwright install chromium`) or your Chrome through `CHROME_PATH`:

```bash
pnpm turbo run build
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" pnpm --filter web e2e
```

What CI runs (`Verify`; the `Browser` job then builds and runs the end-to-end tests):

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm turbo run lint typecheck test build
```

## Deployment

Vercel for the app, [Neon](https://neon.tech) for PostgreSQL (Singapore), Resend for the sign-in email.

- **Project settings.** Root directory `apps/web`, framework Next.js, **Node.js 24.x** (a new project defaults to a newer Node, and `pnpm install` then stops with `ERR_PNPM_UNSUPPORTED_ENGINE`).
- **Build and migrate.** `apps/web/vercel.json` builds the workspace with Turborepo, then applies pending migrations to the database of that environment, so a deployment never runs against an older schema. Deployments are never seeded.
- **Region.** Functions run in `sin1` (Singapore), next to the database; every query from another region adds a round trip across the Pacific.
- **Databases.** Production and Preview use different Neon branches. The preview branch never holds a copy of production.
- **Variables**, per Vercel environment (names only; values live in Vercel):

| Variable                | Production                    | Preview                     |
| ----------------------- | ----------------------------- | --------------------------- |
| `DATABASE_URL`          | Neon pooled connection string | the preview branch's string |
| `BETTER_AUTH_SECRET`    | its own value                 | a different value           |
| `BANDUP_ALLOWED_EMAILS` | the learners' addresses       | the addresses that may test |
| `RESEND_API_KEY`        | set                           | set                         |
| `MAIL_FROM`             | set                           | set                         |
| `BETTER_AUTH_URL`       | unset, or a custom domain     | unset                       |

Without `BETTER_AUTH_URL`, sign-in links point at the production domain in production and at the branch URL in previews (see `apps/web/lib/site-url.ts`). `turbo.json` passes these variables through to the build.

## Troubleshooting

| Symptom                                                      | Fix                                                                                                                       |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install` fails with `ERR_PNPM_UNSUPPORTED_ENGINE`      | Wrong Node.js major: `nvm use` (Node.js 24), then install again                                                           |
| `pnpm: command not found`, or a different pnpm version runs  | `corepack enable`, then open a new terminal; `pnpm -v` should print `12.14.0`                                             |
| The sign-in page says the email could not be sent            | In production a mail service is required: set `RESEND_API_KEY`. Locally, leave it empty and read the link in the terminal |
| `pnpm db:up` fails with "port is already allocated"          | Another database uses 5434: change `POSTGRES_PORT` and the port in `DATABASE_URL`                                         |
| A machine with little memory kills the build (exit code 137) | Run fewer tasks at once: `pnpm turbo run lint typecheck test build --concurrency=2`                                       |
| The commit is rejected                                       | The hook enforces [Conventional Commits](https://www.conventionalcommits.org)                                             |

## Contributing workflow

1. Branch from `main`: `git switch -c feat/short-description`
2. Commit using Conventional Commits: `type(scope): summary`.
3. Push and open a PR: `gh pr create --fill-first`
4. Wait for the checks: `gh pr checks --watch`
5. Merge: `gh pr merge --rebase --delete-branch`

## License

[MIT](LICENSE)
