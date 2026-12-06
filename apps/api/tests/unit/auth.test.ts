import { describe, test, expect } from "bun:test";
import { adminToken, adminPasswordMatches } from "../../src/lib/auth";

/**
 * Panduan dari TASK_FOR_YOU.md (1a):
 * - `adminToken` stabil untuk secret sama, beda untuk secret beda
 * - `adminPasswordMatches` benar/salah, resisten terhadap length mismatch
 */
describe("auth helpers", () => {
  test.todo("adminToken stabil untuk secret sama dan berbeda untuk secret beda", () => {
    // TODO: bandingkan adminToken("secret-a") vs adminToken("secret-b")
  });

  test.todo("adminPasswordMatches benar jika cocok, false jika salah atau panjang beda", () => {
    // TODO: uji input sama, input salah panjang sama, dan input panjang berbeda
  });
});
