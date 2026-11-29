import { expect, test as setup } from "@playwright/test";

import { LEARNER, SIGNED_IN } from "./constants";
import { signInLink } from "./mail";

setup("sign in with a magic link", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.getByLabel("Email").fill(LEARNER);
  await page.getByRole("button", { name: "Gửi link đăng nhập" }).click();
  await expect(page.getByRole("status")).toContainText(LEARNER);

  await page.goto(await signInLink(LEARNER));
  await expect(page.locator("main h1")).toHaveText("Hôm nay");
  await page.context().storageState({ path: SIGNED_IN });
});
