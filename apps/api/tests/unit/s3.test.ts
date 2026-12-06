import { describe, test, expect } from "bun:test";
import { createS3Presigner } from "../../src/lib/s3";
import type { Env } from "../../src/env";

/**
 * Panduan dari TASK_FOR_YOU.md (1a):
 * - `createS3Presigner` via mock/manual:
 *   - Tolak content-type bukan gambar (`INVALID_CONTENT_TYPE`)
 *   - Key berbentuk `products/<uuid>-<nama>`
 */
describe("createS3Presigner", () => {
  test.todo("menolak content-type bukan gambar dengan error INVALID_CONTENT_TYPE", async () => {
    // TODO: panggil createPresignedUpload({ filename: "doc.pdf", contentType: "application/pdf" })
  });

  test.todo("menghasilkan publicUrl dengan key berbentuk products/<uuid>-<nama>", async () => {
    // TODO: uji content-type valid (image/png, image/jpeg, image/webp) dan cek pola publicUrl & fields
  });
});
