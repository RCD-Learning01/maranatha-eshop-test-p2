import { describe, test, expect } from "bun:test";
import { createOrderSchema } from "shared";

const validInput = {
  customerName: "Budi Santoso",
  customerEmail: "budi@example.com",
  customerPhone: "081234567890",
  shippingAddress: "Jl. Melati No. 10, Bandung",
  items: [{ productId: 1, qty: 2 }],
};

describe("createOrderSchema (shared)", () => {
  test("menolak email yang tidak valid", () => {
    const res = createOrderSchema.safeParse({
      ...validInput,
      customerEmail: "bukan-email",
    });
    expect(res.success).toBe(false);
  });

  test("menolak qty > 99", () => {
    const res = createOrderSchema.safeParse({
      ...validInput,
      items: [{ productId: 1, qty: 100 }],
    });
    expect(res.success).toBe(false);
  });

  test("menolak shippingAddress kurang dari 10 karakter", () => {
    const res = createOrderSchema.safeParse({
      ...validInput,
      shippingAddress: "pendek",
    });
    expect(res.success).toBe(false);
  });

  test("men-strip field harga yang dikirim dari client", () => {
    const res = createOrderSchema.safeParse({
      ...validInput,
      subtotal: 1,
      total: 1,
      shippingFee: 0,
      items: [{ productId: 1, qty: 1, unitPrice: 1 }],
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect("subtotal" in res.data).toBe(false);
      expect("total" in res.data).toBe(false);
      expect("shippingFee" in res.data).toBe(false);
      expect("unitPrice" in res.data.items[0]!).toBe(false);
    }
  });
});
