import { describe, test, expect } from "bun:test";
import { generateOrderCode } from "../../src/lib/order-code";

/**
 * Panduan dari TASK_FOR_YOU.md (1a):
 * - Format `ORD-` + 8 karakter
 * - Tanpa huruf/angka `I`, `O`, `0`, `1`
 * - Uji bentuk & alphabet via regex + loop banyak sampel (karena pakai crypto)
 */
describe("generateOrderCode", () => {
  test.todo("menghasilkan format ORD- + 8 karakter tanpa I/O/0/1 dalam banyak sampel", () => {
    // TODO: loop mis. 500x, panggil generateOrderCode(), assert cocok dengan regex
  });
});
