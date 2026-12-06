import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { envFromProcess } from "../../src/env";

const REQUIRED_ENV: Record<string, string> = {
  ADMIN_PASSWORD: "admin-pass",
  ADMIN_SESSION_SECRET: "session-secret",
  BANK_NAME: "BCA",
  BANK_ACCOUNT_NUMBER: "1234567890",
  BANK_ACCOUNT_HOLDER: "PT Maranatha",
  S3_BUCKET: "maranatha-bucket",
  S3_PUBLIC_BASE_URL: "http://localhost:9000/maranatha",
  S3_ACCESS_KEY_ID: "minio-key",
  S3_SECRET_ACCESS_KEY: "minio-secret",
};

let envBackup: Record<string, string | undefined>;

beforeEach(() => {
  envBackup = { ...process.env };
  for (const [key, val] of Object.entries(REQUIRED_ENV)) {
    process.env[key] = val;
  }
  delete process.env.SHIPPING_FLAT_FEE;
  delete process.env.S3_REGION;
  delete process.env.S3_ENDPOINT;
});

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in envBackup)) delete process.env[key];
  }
  for (const [key, val] of Object.entries(envBackup)) {
    if (val !== undefined) process.env[key] = val;
  }
});

describe("envFromProcess", () => {
  test("mengembalikan objek Env valid ketika semua env wajib tersedia", () => {
    const parsed = envFromProcess();

    expect(parsed).toEqual({
      adminPassword: "admin-pass",
      adminSessionSecret: "session-secret",
      shippingFlatFee: 0,
      bankName: "BCA",
      bankAccountNumber: "1234567890",
      bankAccountHolder: "PT Maranatha",
      s3Bucket: "maranatha-bucket",
      s3Region: "us-east-1",
      s3Endpoint: undefined,
      s3PublicBaseUrl: "http://localhost:9000/maranatha",
      awsAccessKeyId: "minio-key",
      awsSecretAccessKey: "minio-secret",
    });
  });

  test("melempar error `env <KEY> is required` ketika salah satu env wajib hilang", () => {
    for (const key of Object.keys(REQUIRED_ENV)) {
      const saved = process.env[key];
      delete process.env[key];
      expect(() => envFromProcess()).toThrow(`env ${key} is required`);
      process.env[key] = saved;
    }
  });
});
