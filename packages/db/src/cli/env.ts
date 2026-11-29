import { fileURLToPath } from "node:url";

import { resolveDatabaseUrl } from "../client.js";

/** The repository root (this file is packages/db/dist/cli/env.js). */
export const repoRoot = fileURLToPath(new URL("../../../../", import.meta.url));

/** DATABASE_URL, with relative PGlite folders resolved from the repository root. */
export function databaseUrl(): string {
  const value = process.env.DATABASE_URL;
  if (!value) {
    console.error("DATABASE_URL is not set. Copy .env.example to .env, or pass it inline.");
    process.exit(1);
  }
  return resolveDatabaseUrl(value, repoRoot);
}
