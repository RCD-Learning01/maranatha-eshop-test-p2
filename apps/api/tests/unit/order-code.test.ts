import { describe, test, expect } from "bun:test";
import { generateOrderCode } from "../../src/lib/order-code";

const VALID_PATTERN = /^ORD-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;

describe("generateOrderCode", () => {
  test("menghasilkan format ORD- + 8 karakter tanpa I/O/0/1 dalam banyak sampel", () => {
    for (let i = 0; i < 500; i++) {
      const code = generateOrderCode();
      expect(code).toHaveLength(12);
      expect(code).toMatch(VALID_PATTERN);
    }
  });
});
