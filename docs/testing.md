# Panduan Testing

Dokumentasi ini menjelaskan peta test, cara menjalankan, konvensi penulisan, kontrak error, dan pemecahan masalah umum untuk proyek **Maranatha**.

- **API (`apps/api`)**: menggunakan `bun:test` (unit test & integration test).
- **Web (`apps/web`)**: menggunakan Playwright (`@playwright/test`) untuk E2E test.

---

## Peta Test

Saat ini tersedia **7 file integration test** (45 test aktif), **6 file unit test** (13 test aktif), dan **2 file E2E test** (5 skenario aktif):

| File | Apa yang Diuji | Jenis | Kebutuhan |
|---|---|---|---|
| `apps/api/tests/unit/auth.test.ts` | Helper `adminToken` & `adminPasswordMatches` (2 test) | Unit | Tanpa DB / jaringan |
| `apps/api/tests/unit/env.test.ts` | Validasi `envFromProcess` lengkap & missing key (2 test) | Unit | Tanpa DB / jaringan |
| `apps/api/tests/unit/member-session.test.ts` | `memberToken` & `memberIdFromCookie` (2 test) | Unit | Tanpa DB / jaringan |
| `apps/api/tests/unit/order-code.test.ts` | Format & alphabet `generateOrderCode` (1 test) | Unit | Tanpa DB / jaringan |
| `apps/api/tests/unit/s3.test.ts` | Validasi content-type & key `createS3Presigner` (2 test) | Unit | Tanpa DB / jaringan |
| `apps/api/tests/unit/shared-schemas.test.ts` | Validasi `createOrderSchema` & strip field harga (4 test) | Unit | Tanpa DB / jaringan |
| `apps/api/tests/admin-auth.test.ts` | Login admin, guard cookie, validasi secret token, logout (6 test) | Integration | MySQL test (`:3308`) |
| `apps/api/tests/admin-orders.test.ts` | Guard auth order admin, approve/cancel order, potong stok, list & filter status (8 test) | Integration | MySQL test (`:3308`) |
| `apps/api/tests/admin-products.test.ts` | Guard auth produk admin, CRUD produk, update/arsip publik, presign upload S3 (7 test) | Integration | MySQL test (`:3308`) |
| `apps/api/tests/db.test.ts` | Schema DB, seed 8 produk & member demo, idempotensi seed, keunikan `orders.code` (4 test) | Integration | MySQL test (`:3308`) |
| `apps/api/tests/member-auth.test.ts` | Register, validasi password, login, `/me`, logout member (6 test) | Integration | MySQL test (`:3308`) |
| `apps/api/tests/orders.test.ts` | Buat order, kalkulasi server-side, snapshot item, relasi member/guest, retry `ER_DUP_ENTRY`, edge qty/productId, validasi stok & lookup `/api/orders/:code` (9 test) | Integration | MySQL test (`:3308`) |
| `apps/api/tests/products.test.ts` | Endpoint publik `/api/products`, `/api/products/:id`, produk nonaktif 404, `/health` (5 test) | Integration | MySQL test (`:3308`) |
| `apps/web/e2e/shop.spec.ts` | SSR katalog, cart persistence, checkout, admin approve (4 test) | E2E | MySQL (`:3306`) + API + Web |
| `apps/web/e2e/member-auth.spec.ts` | Register member, logout, login (1 test) | E2E | MySQL (`:3306`) + API + Web |

> **Catatan:** `apps/api/tests/setup.ts` dan `apps/web/e2e/helpers.ts` adalah file helper (bukan file test).

---

## Cara Menjalankan

### 1. Prasyarat & Variabel Environment

Integration test API terhubung ke MySQL nyata pada container `mysql-test` (port **`3308`**).

```powershell
docker compose up -d mysql-test
```

Secara default di `apps/api/tests/setup.ts`, koneksi database test menggunakan:
- `TEST_URL`: `mysql://root:root@localhost:3308/maranatha_test` (di-set otomatis ke `process.env.DATABASE_URL` saat `setupTestDb()`).
- Jika menggunakan variabel `DATABASE_URL_TEST`, pastikan port-nya mengarah ke `3308` agar tidak tercampur dengan database dev (`:3306`).

### 2. Menjalankan Test API (`bun test`)

**Wajib** jalankan dari dalam folder `apps/api` agar `runMigrations()` menemukan folder `./drizzle`:

```powershell
cd apps/api
bun test
```

Output aktual saat semua test API dijalankan dari `apps/api`: `58 pass, 0 fail` across 13 files (~3.63s).
*(Jika hanya menjalankan `bun test tests/unit`, hasilnya `13 pass, 0 fail` across 6 files dalam ~403ms tanpa koneksi DB).*

Untuk menjalankan file atau folder tertentu saja:

```powershell
cd apps/api
bun test tests/orders.test.ts    # satu file tertentu
bun test tests/unit              # khusus unit test (tanpa DB)
bun test -t "INVALID_STATE"      # filter berdasarkan nama test
```

### 3. Menjalankan E2E Web (`playwright`)

Prasyarat: DB dev MySQL (`:3306`) sudah menyala, ter-migrate, dan ter-seed (`docker compose up -d mysql`, `bun run db:migrate`, `bun run db:seed`). `apps/web/playwright.config.ts` otomatis menjalankan `bun run dev` via `webServer` (atau memakai server yang sudah aktif di `:5173`):

```powershell
cd apps/web
bunx playwright test
```

Output aktual saat lulus: `5 passed (~11.7s)` across 2 files (`1 worker`).

Untuk typecheck API + SvelteKit dari root repo:

```powershell
bun run typecheck              # jalankan typecheck api (tsc) + web (svelte-check)
bun run --filter api typecheck # khusus API (tsc --noEmit)
bun run --filter web check     # khusus web (svelte-check)
```

### 4. Menjalankan Otomatis di CI (GitHub Actions)

Seluruh pengecekan di atas (`tsc --noEmit`, `svelte-check`, `bun test`, dan Playwright E2E) otomatis berjalan pada setiap `push` ke `main` dan setiap `pull_request` melalui [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).

---

## Konvensi Penamaan & Struktur

Proyek memisahkan file test berdasarkan jenis dan kebutuhannya:

```text
apps/
├── api/tests/
│   ├── setup.ts              # Helper DB test (bukan file test)
│   ├── *.test.ts             # Integration test (API + MySQL nyata :3308)
│   └── unit/
│       └── *.test.ts         # Unit test (fungsi murni, tanpa DB/jaringan)
└── web/
    └── e2e/
        └── *.spec.ts         # E2E test Playwright (browser)
```

Aturan per kategori:
- **`apps/api/tests/unit/*.test.ts` (Unit Test):**
  - Satu file per modul yang diuji (mis. `order-code.test.ts` untuk `src/lib/order-code.ts`).
  - **Dilarang** menyentuh database (`setup.ts`), jaringan, atau mengimpor `src/index.ts`.
- **`apps/api/tests/*.test.ts` (Integration Test):**
  - Memakai pola `buildApp({ pool, env, uploads })` + `app.request(...)` secara in-process.
  - Terhubung ke MySQL test di port `3308` via `setup.ts`.
- **`apps/web/e2e/*.spec.ts` (E2E Test):**
  - Menggunakan ekstensi `*.spec.ts` untuk Playwright agar terpisah dari `bun:test` (`*.test.ts`).
  - Menguji alur user langsung di browser, bukan detail internal aplikasi.

---

## Cara Menulis Test Baru

### 1. Integration Test API (`apps/api/tests/*.test.ts`)

Gunakan pola yang sama seperti `apps/api/tests/admin-auth.test.ts`:
- Setup DB sekali di `beforeAll` (`setupTestDb()`) dan tutup di `afterAll` (`teardownTestDb()`).
- Jalankan request in-process lewat `buildApp({ pool, env, uploads }).request(...)` tanpa membuka port jaringan.
- Panggil `await resetToSeed()` di awal test yang mengubah data DB agar tidak mencemari test lain.
- Untuk endpoint terproteksi, palsukan cookie langsung dengan `adminToken(env.adminSessionSecret)` / `memberToken(env.adminSessionSecret, memberId)` (tidak perlu round-trip login).

Contoh minimal (diambil dari `apps/api/tests/admin-auth.test.ts`):

```ts
import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { setupTestDb, getTestPool, teardownTestDb, resetToSeed } from "./setup";
import { buildApp } from "../src/app";
import { adminToken, ADMIN_COOKIE } from "../src/lib/auth";
import type { Env } from "../src/env";

let pool: ReturnType<typeof getTestPool>;

beforeAll(async () => {
  await setupTestDb();
  pool = getTestPool();
});

afterAll(async () => {
  await teardownTestDb();
});

const env: Env = {
  adminPassword: "secret-admin",
  adminSessionSecret: "test-secret",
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

describe("contoh endpoint admin", () => {
  test("protected endpoint 200 with valid cookie", async () => {
    await resetToSeed(); // wajib jika test mengubah data DB
    const app = buildApp({ pool, env });
    const res = await app.request("/api/admin/me", {
      headers: { cookie: `${ADMIN_COOKIE}=${adminToken(env.adminSessionSecret)}` },
    });
    expect(res.status).toBe(200);
  });
});
```

*(Untuk cookie member, gunakan `MEMBER_COOKIE` dan `memberToken(env.adminSessionSecret, memberId)` dari `../src/lib/member-session` seperti di `apps/api/tests/orders.test.ts`.)*

### 2. Unit Test API (`apps/api/tests/unit/*.test.ts`)

Impor fungsi murni langsung dari `../../src/lib/...`, `../../src/env`, atau `"shared"`. Jangan mengimpor `./setup` atau `../../src/index`:

```ts
import { describe, test, expect } from "bun:test";
import { generateOrderCode } from "../../src/lib/order-code";

describe("generateOrderCode", () => {
  test("format ORD- + 8 karakter", () => {
    expect(generateOrderCode()).toMatch(/^ORD-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
  });
});
```

### 3. E2E Web Playwright (`apps/web/e2e/*.spec.ts`)

Pola penulisan test ada di `apps/web/e2e/shop.spec.ts` dan `apps/web/e2e/member-auth.spec.ts`. Gunakan `waitForHydration(page)` dari `./helpers` setelah `page.goto(...)` / `page.reload()` sebelum mengklik tombol atau submit form agar hidrasi client Svelte 5 sudah selesai:

```ts
import { test, expect } from "@playwright/test";
import { waitForHydration } from "./helpers";

test.describe("Alur Belanja", () => {
  test("halaman utama menampilkan produk", async ({ page }) => {
    await page.goto("/");
    await waitForHydration(page);
    await expect(page.getByText("Kaos Katun Maranatha")).toBeVisible();
  });
});
```

---

## Kontrak Error API

Seluruh endpoint API mengembalikan error dalam format JSON `{ "error": "CODE" }` (huruf kapital). Saat menulis test, assert status HTTP **dan** nilai `body.error` secara persis:

| Kode Error | HTTP Status | Kapan Terjadi | Bentuk Response |
|---|---|---|---|
| `VALIDATION` | `400` | Input body/schema zod tidak valid (`createOrderSchema`, `adminProductInputSchema`, register/login member, presign) | `{ "error": "VALIDATION" }` |
| `PRODUCT_UNAVAILABLE` | `400` | `productId` tidak ditemukan atau `isActive = false` saat checkout | `{ "error": "PRODUCT_UNAVAILABLE" }` |
| `INVALID_CONTENT_TYPE` | `400` | Upload presign selain `image/jpeg`, `image/png`, `image/webp` | `{ "error": "INVALID_CONTENT_TYPE" }` |
| `UNAUTHORIZED` | `401` | Cookie `admin_session` atau `member_session` kosong / tidak valid | `{ "error": "UNAUTHORIZED" }` |
| `WRONG_PASSWORD` | `401` | Password admin salah saat `POST /api/admin/login` | `{ "error": "WRONG_PASSWORD" }` |
| `WRONG_CREDENTIALS` | `401` | Email atau password member salah saat `POST /api/auth/login` | `{ "error": "WRONG_CREDENTIALS" }` |
| `NOT_FOUND` | `404` | Produk atau order (id/code) tidak ditemukan, atau produk nonaktif di endpoint publik | `{ "error": "NOT_FOUND" }` |
| `EMAIL_TAKEN` | `409` | Email sudah terdaftar saat `POST /api/auth/register` | `{ "error": "EMAIL_TAKEN" }` |
| `INVALID_STATE` | `409` | Transisi status order tidak valid (mis. approve/cancel order yang sudah `paid` atau `cancelled`) | `{ "error": "INVALID_STATE" }` |
| `OUT_OF_STOCK` | `409` | Stok kurang saat checkout (`POST /api/orders` menyertakan `items`) atau saat admin approve (`POST /api/admin/orders/:id/approve`) | `{ "error": "OUT_OF_STOCK" }` *(di `/api/orders` ditambah `"items": [{ productId, available }]`)* |
| `INTERNAL` | `500` | Retry pembuatan kode order unik gagal 3 kali berturut-turut | `{ "error": "INTERNAL" }` |

Contoh assertion di integration test:

```ts
expect(res.status).toBe(400);
const body = (await res.json()) as { error: string };
expect(body.error).toBe("VALIDATION");
```

---

## Pemecahan Masalah Umum

1. **Migrasi tidak ditemukan (`Can't find meta/_journal.json file`)**
   - **Penyebab:** Menjalankan `bun test` dari root repo (mis. `bun run test`), padahal `runMigrations()` di `apps/api/src/db/migrate.ts` mencari folder `./drizzle` relatif terhadap working directory dan memunculkan `Error: Can't find meta/_journal.json file`.
   - **Solusi:** Masuk ke `apps/api` terlebih dahulu sebelum menjalankan test:
     ```powershell
     cd apps/api
     bun test
     ```

2. **`ER_ACCESS_DENIED` atau koneksi DB gagal (`ECONNREFUSED`)**
   - **Penyebab:** Container `mysql-test` belum aktif, masih proses inisialisasi, atau kredensial tidak sesuai `TEST_URL` di `apps/api/tests/setup.ts` (`mysql://root:root@localhost:3308/maranatha_test`).
   - **Solusi:** Pastikan Docker Desktop aktif, lalu jalankan `docker compose up -d mysql-test` dan tunggu beberapa detik sampai container sehat sebelum menjalankan `bun test`.

3. **Port `3308` bentrok**
   - **Penyebab:** Ada service MySQL lokal atau container Docker lain yang sudah memakai port `3308`.
   - **Solusi:** Cek container/proses yang memakai port `3308` (`docker ps` atau `netstat -ano | findstr 3308` di Windows), lalu hentikan service/container yang bentrok tersebut.

4. **Test flaky (gagal tergantung urutan file test)**
   - **Penyebab:** File test sebelumnya menambahkan/mengubah baris di DB (mis. `admin-products.test.ts` menambah produk baru sehingga jumlah produk menjadi 10), lalu test berikutnya (mis. `db.test.ts`) mengasumsikan kondisi awal seed (8 produk) tanpa reset.
   - **Solusi:** Panggil `await resetToSeed()` di awal test yang bergantung pada kondisi awal data seed.

5. **Perintah `bun run check --filter web` gagal (`Script not found "check"`)**
   - **Penyebab:** Di Bun, flag `--filter` harus ditempatkan **sebelum** nama script.
   - **Solusi:** Gunakan `bun run --filter web check` dari root repo.