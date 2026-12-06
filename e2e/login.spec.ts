import { test, expect } from "@playwright/test";

const EMAIL = process.env.E2E_EMAIL;
const PASSWORD = process.env.E2E_PASSWORD;
if (!EMAIL || !PASSWORD) {
  throw new Error("E2E_EMAIL / E2E_PASSWORD must be set (see .env.e2e)");
}

test.describe("Los Huapes Admin — Login", () => {
  test("login succeeds and redirects to dashboard", async ({ page }) => {
    await page.goto("/auth/login");

    await page.fill('input[type="email"]', EMAIL);
    await page.fill('input[type="password"]', PASSWORD);
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/panel/, { timeout: 10000 });
    await expect(page.locator("h1")).toContainText(/Dashboard|Bienvenido/i);
  });

  test("sidebar shows brand wordmark", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill('input[type="email"]', EMAIL);
    await page.fill('input[type="password"]', PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/panel/);

    const wordmark = page.locator("aside").filter({ hasText: "Los Huapes" }).first();
    await expect(wordmark).toBeVisible();
  });

  test("destinations page loads", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill('input[type="email"]', EMAIL);
    await page.fill('input[type="password"]', PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/panel/);

    await page.click('a[href*="destinos"]');
    await expect(page).toHaveURL(/destinos/);
    await expect(page.locator("h1")).toContainText("Destinos");
  });
});
