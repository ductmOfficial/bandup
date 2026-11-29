#!/usr/bin/env node
/**
 * Fresh state for the end-to-end test server, from its environment (see playwright.config.ts):
 * an empty PGlite folder at DATABASE_URL with the migrations applied, and an empty sign-in
 * outbox at MAIL_OUTBOX.
 */
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";

const { DATABASE_URL = "", MAIL_OUTBOX } = process.env;
if (!DATABASE_URL.startsWith("pglite:apps/web/.e2e"))
  throw new Error(`Not a test database: ${DATABASE_URL}`);
// Relative to the repository root, like every DATABASE_URL in this repo.
rmSync(DATABASE_URL.replace(/^pglite:/, "../../"), { recursive: true, force: true });
if (MAIL_OUTBOX) rmSync(MAIL_OUTBOX, { force: true });
execFileSync(process.execPath, ["../../packages/db/dist/cli/migrate.js"], { stdio: "inherit" });
