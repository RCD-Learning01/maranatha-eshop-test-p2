import { describe, test, expect } from "bun:test";
import { adminToken, adminPasswordMatches } from "../../src/lib/auth";

describe("auth helpers", () => {
  test("adminToken stabil untuk secret sama dan berbeda untuk secret beda", () => {
    const tokenA1 = adminToken("secret-a");
    const tokenA2 = adminToken("secret-a");
    const tokenB = adminToken("secret-b");

    expect(tokenA1).toBe(tokenA2);
    expect(tokenA1).not.toBe(tokenB);
  });

  test("adminPasswordMatches benar jika cocok, false jika salah atau panjang beda", () => {
    expect(adminPasswordMatches("rahasia", "rahasia")).toBe(true);
    expect(adminPasswordMatches("salah01", "rahasia")).toBe(false);
    expect(adminPasswordMatches("a", "rahasia")).toBe(false);
    expect(adminPasswordMatches("rahasia-lebih-panjang", "rahasia")).toBe(false);
  });
});
