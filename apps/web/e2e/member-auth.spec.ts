import { test, expect } from "@playwright/test";

/**
 * Prasyarat (Tugas 1c di TASK_FOR_YOU.md):
 * - Install Playwright di `apps/web`: `bun add -d @playwright/test && bunx playwright install`
 * - Buat `apps/web/playwright.config.ts` dengan baseURL `http://localhost:5173`
 */
test.describe("Autentikasi Member", () => {
  test.fixme("register member -> login -> logout", async ({ page }) => {
    // TODO: buka /register, daftar dengan email unik, cek login, logout, lalu login ulang di /login
  });
});
