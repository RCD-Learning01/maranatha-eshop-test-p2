import { describe, test, expect } from "bun:test";
import { Hono } from "hono";
import { memberToken, memberIdFromCookie, MEMBER_COOKIE } from "../../src/lib/member-session";
import type { Env } from "../../src/env";

/**
 * Panduan dari TASK_FOR_YOU.md (1a):
 * - `memberToken(secret, id)` konsisten
 * - `memberIdFromCookie` mengembalikan id yang benar / `null` untuk cookie salah
 */
describe("member session helpers", () => {
  test.todo("memberToken konsisten untuk secret & id yang sama, beda jika id/secret beda", () => {
    // TODO: uji memberToken(secret, id)
  });

  test.todo("memberIdFromCookie mengembalikan id benar untuk cookie valid dan null jika tidak valid", () => {
    // TODO: buat mini Hono app, kirim header cookie valid / invalid / kosong, cek memberIdFromCookie(c, env)
  });
});
