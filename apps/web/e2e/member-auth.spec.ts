import { test, expect } from "@playwright/test";
import { waitForHydration } from "./helpers";

test.describe("Autentikasi Member", () => {
  test("register member -> logout -> login", async ({ page }) => {
    const email = `member-${Date.now()}@example.com`;
    const name = "Member E2E";
    const password = "password123";

    await page.goto("/register");
    await waitForHydration(page);
    await page.getByLabel("Nama").fill(name);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel(/Password/i).fill(password);
    await page.getByRole("button", { name: "Daftar" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(name)).toBeVisible();
    await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page.getByRole("link", { name: "Login" })).toBeVisible();

    await page.getByRole("link", { name: "Login" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await waitForHydration(page);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(name)).toBeVisible();
    await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();
  });
});
