import { expect, type Page, test } from "@playwright/test";

/** The theme cookie once the server action has stored it. */
const themeCookie = async (page: Page) =>
  (await page.context().cookies()).find((c) => c.name === "bandup-theme")?.value;

test("the theme applies at once and on the next visit", async ({ page }) => {
  await page.goto("/settings");
  await page.getByText("Tối", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => themeCookie(page)).toBe("dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Tối" })).toBeChecked();

  await page.getByText("Theo hệ thống", { exact: true }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  await expect.poll(() => themeCookie(page)).toBeUndefined();
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
});

test("the language switches the whole page and is remembered", async ({ page }) => {
  await page.goto("/settings");
  await page.getByText("English", { exact: true }).click();
  await expect(page.locator("main h1")).toHaveText("Settings");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();

  await page.goto("/settings");
  await page.getByText("Tiếng Việt", { exact: true }).click();
  await expect(page.locator("main h1")).toHaveText("Cài đặt");
});
