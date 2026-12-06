import { describe, test, expect } from "bun:test";
import { createS3Presigner } from "../../src/lib/s3";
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
  s3Endpoint: "http://localhost:9000",
  s3PublicBaseUrl: "http://localhost:9000/maranatha",
  awsAccessKeyId: "test-key",
  awsSecretAccessKey: "test-secret",
};

describe("createS3Presigner", () => {
  test("menolak content-type bukan gambar dengan error INVALID_CONTENT_TYPE", async () => {
    const presigner = createS3Presigner(env);
    await expect(
      presigner.createPresignedUpload({ filename: "doc.pdf", contentType: "application/pdf" })
    ).rejects.toThrow("INVALID_CONTENT_TYPE");
    await expect(
      presigner.createPresignedUpload({ filename: "note.txt", contentType: "text/plain" })
    ).rejects.toThrow("INVALID_CONTENT_TYPE");
  });

  test("menghasilkan publicUrl dengan key berbentuk products/<uuid>-<nama>", async () => {
    const presigner = createS3Presigner(env);
    const result = await presigner.createPresignedUpload({
      filename: "foto.png",
      contentType: "image/png",
    });

    expect(result.uploadUrl).toContain("localhost:9000");
    expect(result.uploadUrl).toContain("maranatha");
    expect(result.fields["Content-Type"]).toBe("image/png");
    expect(result.publicUrl).toMatch(
      /^http:\/\/localhost:9000\/maranatha\/products\/[a-f0-9-]{36}-foto\.png$/
    );
  });
});
