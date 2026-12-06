import { test, expect } from "@playwright/test";

/**
 * Prasyarat (Tugas 1c di TASK_FOR_YOU.md):
 * - Install Playwright di `apps/web`: `bun add -d @playwright/test && bunx playwright install`
 * - Buat `apps/web/playwright.config.ts` dengan baseURL `http://localhost:5173`
 * - Jalankan dengan `bunx playwright test` (butuh mysql + api + web aktif)
 */
test.describe("Alur Belanja & Admin", () => {
  test.fixme("home & halaman produk menampilkan kartu produk (SSR)", async ({ page }) => {
    // TODO: buka `/` dan `/products`, pastikan kartu produk tampil
  });

  test.fixme("tambah ke cart -> badge bertambah -> qty tersimpan setelah reload", async ({ page }) => {
    // TODO: tambah produk ke cart, cek badge, page.reload(), cek qty masih tersimpan di localStorage
  });

  test.fixme("checkout order -> redirect ke /order/:code -> status pending + instruksi transfer", async ({ page }) => {
    // TODO: isi form checkout, submit, pastikan redirect ke /order/ORD-... dengan status pending
  });

  test.fixme("login admin -> approve order -> halaman order menampilkan paid", async ({ page }) => {
    // TODO: login ke /admin, approve order yang dibuat, cek status di /order/:code berubah jadi paid
  });
});
