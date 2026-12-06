import { describe, test, expect } from "bun:test";
import { createOrderSchema } from "shared";

/**
 * Panduan dari TASK_FOR_YOU.md (1a):
 * - `createOrderSchema`:
 *   - email invalid ditolak
 *   - qty > 99 ditolak
 *   - address < 10 karakter ditolak
 *   - field harga dari client ikut di-strip
 */
describe("createOrderSchema (shared)", () => {
  test.todo("menolak email yang tidak valid", () => {
    // TODO: safeParse dengan customerEmail invalid -> expect(res.success).toBe(false)
  });

  test.todo("menolak qty > 99", () => {
    // TODO: safeParse dengan qty: 100 -> expect(res.success).toBe(false)
  });

  test.todo("menolak shippingAddress kurang dari 10 karakter", () => {
    // TODO: safeParse dengan shippingAddress pendek -> expect(res.success).toBe(false)
  });

  test.todo("men-strip field harga yang dikirim dari client", () => {
    // TODO: kirim field ekstra seperti subtotal/total/unitPrice, assert tidak ada di result.data
  });
});
