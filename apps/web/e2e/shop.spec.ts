import { test, expect, type Page } from "@playwright/test";
import { waitForHydration } from "./helpers";

async function addFirstProductAndCheckout(page: Page): Promise<string> {
  await page.goto("/products");
  await waitForHydration(page);
  await page.getByRole("link", { name: /Kaos Katun Maranatha/i }).click();
  await expect(page).toHaveURL(/\/products\/\d+/);
  await waitForHydration(page);
  await page.getByRole("button", { name: "Tambah ke Cart" }).click();
  await expect(page.getByTestId("cart-badge")).toHaveText("1");

  await page.goto("/cart");
  await waitForHydration(page);
  await page.getByRole("link", { name: "Lanjut ke Checkout" }).click();
  await expect(page).toHaveURL(/\/checkout$/);

  await page.getByLabel("Nama").fill("Budi Playwright");
  await page.getByLabel("Email").fill("budi.e2e@example.com");
  await page.getByLabel("Telepon").fill("081234567890");
  await page.getByLabel("Alamat Pengiriman").fill("Jl. Surya Sumantri No. 65, Bandung");
  await page.getByRole("button", { name: "Buat Pesanan" }).click();

  await expect(page).toHaveURL(/\/order\/ORD-[A-Z0-9]{8}$/);
  const match = page.url().match(/\/order\/(ORD-[A-Z0-9]{8})$/);
  expect(match).not.toBeNull();
  return match![1]!;
}

test.describe("Alur Belanja & Admin", () => {
  test("home & halaman produk menampilkan kartu produk (SSR)", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Produk Terbaru" })).toBeVisible();
    await expect(page.getByText("Kaos Katun Maranatha")).toBeVisible();

    await page.goto("/products");
    await expect(page.getByRole("heading", { name: "Semua Produk" })).toBeVisible();
    await expect(page.getByText("Kemeja Flanel")).toBeVisible();
  });

  test("tambah ke cart -> badge bertambah -> qty tersimpan setelah reload (localStorage)", async ({ page }) => {
    await page.goto("/products");
    await waitForHydration(page);
    await page.getByRole("link", { name: /Kaos Katun Maranatha/i }).click();
    await expect(page).toHaveURL(/\/products\/\d+/);
    await waitForHydration(page);

    const addBtn = page.getByRole("button", { name: "Tambah ke Cart" });
    await addBtn.click();
    await expect(page.getByTestId("cart-badge")).toHaveText("1");

    await addBtn.click();
    await expect(page.getByTestId("cart-badge")).toHaveText("2");

    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("cart-badge")).toHaveText("2");
  });

  test("checkout order -> redirect ke /order/:code -> status pending + instruksi transfer", async ({ page }) => {
    const orderCode = await addFirstProductAndCheckout(page);

    await expect(page.getByRole("heading", { name: `Pesanan ${orderCode}` })).toBeVisible();
    await expect(page.getByText("Menunggu Pembayaran")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Instruksi Pembayaran" })).toBeVisible();
  });

  test("login admin -> approve order -> halaman order menampilkan paid", async ({ page }) => {
    const orderCode = await addFirstProductAndCheckout(page);

    await page.goto("/admin");
    await waitForHydration(page);
    await page.getByLabel("Password Admin").fill(process.env.ADMIN_PASSWORD ?? "admin123");
    await page.getByRole("button", { name: "Masuk" }).click();

    const orderCard = page.locator("div.p-4", { hasText: orderCode });
    await expect(orderCard).toBeVisible();
    await orderCard.getByRole("button", { name: "Approve" }).click();
    await expect(orderCard).toBeHidden();

    await page.goto(`/order/${orderCode}`);
    await expect(page.getByText("Sudah Dibayar")).toBeVisible();
    await expect(page.getByText(/Pembayaran diterima/)).toBeVisible();
  });
});
