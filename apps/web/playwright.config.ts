import { defineConfig, devices } from "@playwright/test";

import { LEARNER, OUTBOX, PORT, SIGNED_IN } from "./e2e/constants";

export default defineConfig({
  testDir: "e2e",
  // The tests share one database and some of them change it.
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    // CI uses the Chrome that the runner image ships; locally, Playwright's Chromium.
    ...(process.env.CHROME_PATH && { launchOptions: { executablePath: process.env.CHROME_PATH } }),
  },
  projects: [
    // Signs in once through the real magic-link flow and stores the session.
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], storageState: SIGNED_IN },
      dependencies: ["setup"],
    },
    // Sign-in and settings change state, so they run once, on desktop.
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], storageState: SIGNED_IN },
      dependencies: ["setup"],
      testIgnore: /(auth|settings)\.spec\.ts/,
    },
  ],
  // `next start` on a fresh database, signing in only the test learner.
  webServer: {
    command: `node e2e/prepare-db.mjs && next start -p ${String(PORT)}`,
    url: `http://localhost:${String(PORT)}`,
    env: {
      NEXT_TELEMETRY_DISABLED: "1",
      DATABASE_URL: "pglite:apps/web/.e2e-db",
      BETTER_AUTH_SECRET: "e2e-only-secret-not-used-anywhere-else",
      BETTER_AUTH_URL: `http://localhost:${String(PORT)}`,
      BANDUP_ALLOWED_EMAILS: LEARNER,
      RESEND_API_KEY: "",
      MAIL_OUTBOX: OUTBOX,
    },
    reuseExistingServer: false,
  },
});
