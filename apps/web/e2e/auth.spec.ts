import { expect, test } from "@playwright/test";

import { expectNoViolations } from "./axe";
import { LEARNER } from "./constants";
import { sentTo, signInLink } from "./mail";

// These tests start signed out.
test.use({ storageState: { cookies: [], origins: [] } });

test("every page needs a session", async ({ page }) => {
  for (const path of ["/", "/settings"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/sign-in$/);
  }
  // No navigation to pages that would only send the visitor back here.
  await expect(page.getByRole("navigation")).toHaveCount(0);
});

for (const scheme of ["light", "dark"] as const) {
  test(`the sign-in page has no WCAG 2.2 AA violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto("/sign-in");
    await expect(page.locator("main h1")).toHaveText("Đăng nhập");
    await expectNoViolations(page);
  });
}

test("an email outside the allowlist gets the same answer and no email", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("stranger@example.com");
  await page.getByRole("button", { name: "Gửi link đăng nhập" }).click();
  await expect(page.getByRole("status")).toContainText("stranger@example.com");
  expect(await sentTo("stranger@example.com")).toBe(0);
});

test("a malformed email is refused before anything is sent", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByRole("button", { name: "Gửi link đăng nhập" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Email chưa đúng");
});

test("a link signs in once; signing out ends the session", async ({ page }) => {
  const before = await sentTo(LEARNER);
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(LEARNER);
  await page.getByRole("button", { name: "Gửi link đăng nhập" }).click();
  const link = await signInLink(LEARNER, before);

  await page.goto(link);
  await expect(page.locator("main h1")).toHaveText("Hôm nay");

  await page.goto("/settings");
  await expect(page.getByText(`Đang đăng nhập: ${LEARNER}`)).toBeVisible();
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/sign-in$/);

  // The same link again: already used, so it leads back with a message.
  await page.goto(link);
  await expect(page).toHaveURL(/\/sign-in\?error=/);
  await expect(page.locator("main").getByRole("alert")).toContainText("hết hạn hoặc đã được dùng");
});
