import { expect, type Page } from "@playwright/test";

/**
 * Tunggu hidrasi client SvelteKit selesai:
 * di +layout.svelte, link "Login" atau tombol "Logout" di header hanya muncul
 * setelah $effect menjalankan member.refresh() di browser.
 */
export async function waitForHydration(page: Page) {
  const banner = page.getByRole("banner");
  await expect(
    banner.getByRole("link", { name: "Login" }).or(banner.getByRole("button", { name: "Logout" }))
  ).toBeVisible({ timeout: 15_000 });
}
