import { describe, test, expect } from "bun:test";
import { Hono } from "hono";
import { memberToken, memberIdFromCookie, MEMBER_COOKIE } from "../../src/lib/member-session";
import type { Env } from "../../src/env";

const env: Env = {
  adminPassword: "secret-admin",
  adminSessionSecret: "unit-test-secret",
  shippingFlatFee: 15000,
  bankName: "BCA",
  bankAccountNumber: "1234567890",
  bankAccountHolder: "PT Test",
  s3Bucket: "maranatha",
  s3Region: "us-east-1",
  s3PublicBaseUrl: "http://localhost:9000/maranatha",
  awsAccessKeyId: "test",
  awsSecretAccessKey: "test",
};

function createTestApp() {
  const app = new Hono();
  app.get("/test", (c) => c.json({ id: memberIdFromCookie(c, env) }));
  return app;
}

describe("member session helpers", () => {
  test("memberToken konsisten untuk secret & id yang sama, beda jika id/secret beda", () => {
    expect(memberToken("sec-a", 42)).toBe(memberToken("sec-a", 42));
    expect(memberToken("sec-a", 42)).not.toBe(memberToken("sec-a", 43));
    expect(memberToken("sec-a", 42)).not.toBe(memberToken("sec-b", 42));
  });

  test("memberIdFromCookie mengembalikan id benar untuk cookie valid dan null jika tidak valid", async () => {
    const app = createTestApp();

    const validRes = await app.request("/test", {
      headers: { cookie: `${MEMBER_COOKIE}=${memberToken(env.adminSessionSecret, 42)}` },
    });
    expect(await validRes.json()).toEqual({ id: 42 });

    const missingRes = await app.request("/test");
    expect(await missingRes.json()).toEqual({ id: null });

    const wrongSecretRes = await app.request("/test", {
      headers: { cookie: `${MEMBER_COOKIE}=${memberToken("other-secret", 42)}` },
    });
    expect(await wrongSecretRes.json()).toEqual({ id: null });

    const bogusRes = await app.request("/test", {
      headers: { cookie: `${MEMBER_COOKIE}=token-asal` },
    });
    expect(await bogusRes.json()).toEqual({ id: null });
  });
});
