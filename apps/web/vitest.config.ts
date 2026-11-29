import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "server-only": fileURLToPath(new URL("./test/server-only.ts", import.meta.url)) },
  },
  test: {
    include: ["lib/**/*.test.ts"],
    coverage: {
      include: ["lib/**/*.ts"],
      // Code that needs a Next.js request (cookies, headers, the session) or a browser; the
      // end-to-end tests cover it.
      exclude: [
        "lib/preferences.ts",
        "lib/i18n/server.ts",
        "lib/db.ts",
        "lib/auth.ts",
        "lib/auth-client.ts",
        "lib/session.ts",
      ],
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90 },
    },
  },
});
