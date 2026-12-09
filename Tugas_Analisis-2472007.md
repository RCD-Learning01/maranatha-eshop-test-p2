# Analisis Teknologi yang Digunakan — Proyek Maranatha E-Shop

Dokumen ini berisi hasil analisis teknologi, framework, library, serta tools yang digunakan pada repository **Maranatha** (`maranatha-eshop-test-p2`), sebuah aplikasi e-commerce full-stack berbasis **Bun monorepo** (`apps/web`, `apps/api`, dan `packages/shared`) dengan alur pembayaran transfer bank manual.

---

## Ringkasan Arsitektur & Alur Sistem

```text
Browser ──(/api/*)──▶ Frontend (SvelteKit :5173 dev / :3000 prod)
                             │ server-side (API_INTERNAL_URL)
                             ▼
                      Backend (Hono API :8787) ──▶ MySQL 8 (Drizzle ORM)
                             │
                             └──▶ S3 / MinIO (Presigned POST upload)
```

---

## 1. Teknologi Frontend (`apps/web`)

Frontend bertugas menyajikan antarmuka toko online (katalog produk, keranjang belanja, checkout, autentikasi member) serta halaman panel admin.

| Teknologi / Library | Versi (`package.json`) | Fungsi dalam Proyek |
|---|---|---|
| **SvelteKit (`@sveltejs/kit`)** | `^3.2.0` | Framework full-stack untuk routing, Server-Side Rendering (SSR) pada halaman publik (`/`, `/products`, `/products/[id]`, `/order/[code]`), dan reverse proxy `/api/*` di produksi melalui `src/hooks.server.ts`. |
| **Svelte 5 (`svelte`)** | `^5.57.3` | Library UI reaktif berbasis **Runes** (`$state`, `$derived`, `$props`, `$effect`) yang diwajibkan lewat konfigurasi di `apps/web/vite.config.ts` untuk mengelola UI dan state lokal seperti `cart.svelte.ts` (`localStorage`) dan `member.svelte.ts`. |
| **Tailwind CSS (`tailwindcss`, `@tailwindcss/vite`)** | `^4.3.5` | Utility-first CSS framework (v4) yang diintegrasikan sebagai plugin Vite dan diimpor melalui `src/app.css` untuk styling seluruh komponen dan halaman. |
| **Vite (`vite`, `@sveltejs/vite-plugin-svelte`)** | `^8.3.8` / `^7.3.1` | Build tool & dev server (`:5173`) yang juga mem-proxy request `/api` ke backend API (`http://localhost:8787`) selama mode development. |
| **`@sveltejs/adapter-bun`** | `^1.0.3` | Adapter build SvelteKit agar hasil produksi (`apps/web/build/index.js`) dapat dijalankan langsung di atas runtime Bun. |
| **TypeScript & `svelte-check`** | `^6.0.3` / `^4.7.8` | Pengecekan tipe statis pada file `.ts` dan komponen `.svelte` melalui perintah `bun run --filter web check`. |

---

## 2. Teknologi Backend (`apps/api`) & Shared Package (`packages/shared`)

Backend bertugas menyediakan REST API untuk manajemen produk, pemrosesan order (kalkulasi subtotal/ongkir/total di sisi server, validasi & pengurangan stok), autentikasi cookie session, dan pembuatan URL upload gambar.

| Teknologi / Library | Versi (`package.json`) | Fungsi dalam Proyek |
|---|---|---|
| **Hono (`hono`)** | `^4` | Web framework HTTP ringan dan cepat yang berjalan di port `8787`. Mengatur routing modular (`products.ts`, `orders.ts`, `member-auth.ts`, `admin-auth.ts`, `admin-orders.ts`, `admin-products.ts`), middleware proteksi admin (`requireAdmin`), serta factory `buildApp(deps)` yang memudahkan pengujian API tanpa membuka port jaringan. |
| **Zod (`zod`) via `packages/shared`** | `^4` | Library validasi skema dan inferensi tipe TypeScript (`z.infer`) di `packages/shared/src/index.ts`. Dipakai bersama oleh frontend dan backend untuk memvalidasi input (seperti `createOrderSchema` dan `adminProductInputSchema`) serta memastikan field sensitif/harga dari klien di-strip. |
| **AWS SDK S3 (`@aws-sdk/client-s3`, `@aws-sdk/s3-presigned-post`, `@aws-sdk/s3-request-presigner`)** | `^3.1183.0` | Menghasilkan *presigned POST upload* di `src/lib/s3.ts` agar admin dapat mengunggah gambar produk (`image/jpeg`, `image/png`, `image/webp`, maksimal 5 MB) langsung ke S3 atau MinIO. |
| **Node/Bun `crypto` & `Bun.password`** | Built-in | Menghasilkan dan memverifikasi token session berbasis HMAC-SHA256 pada cookie HttpOnly (`admin_session` & `member_session`), perbandingan `timingSafeEqual` di `src/lib/auth.ts`, kode order unik di `src/lib/order-code.ts`, serta hashing password member (`Bun.password.hash` / `verify`). |
| **TypeScript (`typescript`)** | `^5` | Type checking statis untuk kode sumber dan test backend (`bunx tsc --noEmit -p apps/api` / `bun run --filter api typecheck`), mengacu pada `tsconfig.base.json` (`strict: true`, `noUncheckedIndexedAccess: true`). |

---

## 3. Database yang Digunakan

| Teknologi | Peran & Detail Penggunaan |
|---|---|
| **MySQL 8 (`mysql:8`)** | Sistem manajemen basis data relasional (RDBMS) utama yang menyimpan seluruh data aplikasi dalam 4 tabel (`apps/api/src/db/schema.ts`):<br>1. `products`: daftar produk, harga (integer Rupiah), stok, URL gambar, dan status aktif (`is_active`).<br>2. `members`: data akun pembeli (`email` unik, `password_hash`).<br>3. `orders`: data pesanan, kode unik (`ORD-...`), status enum (`pending`, `paid`, `cancelled`), biaya, serta `created_at` dan `paid_at`.<br>4. `order_items`: snapshot item pesanan (`product_name`, `unit_price`, `qty`, `line_total`) dengan relasi foreign key ke `orders` (`ON DELETE CASCADE`) dan `products` (`ON DELETE SET NULL`).<br><br>Proyek memisahkan dua database MySQL:<br>- **Port `3306` (`maranatha`)**: untuk development aplikasi dan E2E test.<br>- **Port `3308` (`maranatha_test`)**: khusus integration test API agar data development tidak terganggu. |
| **MinIO (`minio/minio` & `minio/mc`)** | Object storage lokal kompatibel S3 (opsional pada Docker profile `dev`, port `9000`/`9001`) untuk menampung file upload gambar produk di bucket `maranatha`. |

---

## 4. ORM dan Library Akses Database

| Library / Tool | Versi (`package.json`) | Fungsi dalam Proyek |
|---|---|---|
| **Drizzle ORM (`drizzle-orm`)** | `^0.44` | TypeScript ORM untuk mendefinisikan skema MySQL (`mysqlTable`, `mysqlEnum`, `foreignKey`) di `apps/api/src/db/schema.ts` dan menjalankan query type-safe di seluruh route. Pada alur approve order admin (`admin-orders.ts`), Drizzle menjalankan transaksi database (`db.transaction`) dengan penguncian baris (`SELECT ... FOR UPDATE`) agar pengurangan stok aman dari *race condition*. |
| **Drizzle Kit (`drizzle-kit`)** | `^0.31` | CLI & tool manajemen skema (`apps/api/drizzle.config.ts`) untuk menghasilkan file migrasi SQL di `apps/api/drizzle/` (`0000_little_alex_power.sql`), yang kemudian dieksekusi oleh `runMigrations()` (`drizzle-orm/mysql2/migrator`) di `src/db/migrate.ts`. |
| **`mysql2` (`mysql2/promise`)** | `^3` | Driver koneksi MySQL berbasis Promise yang membentuk connection pool (`createPool`) untuk Drizzle ORM di `src/db/client.ts` serta dipakai langsung pada integration test (`apps/api/tests/setup.ts`, `db.test.ts`, dll.) untuk query verifikasi dan reset data seed. |

---

## 5. Runtime dan Package Manager

| Teknologi | Versi | Fungsi dalam Proyek |
|---|---|---|
| **Bun (`oven/bun`)** | `>= 1.1` *(teruji di `v1.4.5`)* | Berperan sebagai **3 hal sekaligus**:<br>1. **Runtime JavaScript/TypeScript**: menjalankan file `.ts` backend Hono, skrip migrasi & seed, serta server produksi SvelteKit (`adapter-bun`) secara langsung tanpa tahap kompilasi `tsc` terpisah.<br>2. **Package Manager**: mengelola seluruh dependensi monorepo workspace (`apps/*` dan `packages/*`) lewat `bun install` dengan satu lockfile tunggal (`bun.lock`) yang konsisten (`--frozen-lockfile`).<br>3. **Test Runner (`bun:test`)**: menjalankan unit test dan integration test di `apps/api/tests/`. |

---

## 6. Docker dan Fungsinya dalam Proyek

Docker (`docker-compose.yml`, `apps/api/Dockerfile`, `apps/web/Dockerfile`, dan `.dockerignore`) digunakan untuk menstandarkan lingkungan layanan pendukung maupun deployment produksi tanpa perlu instalasi manual MySQL atau MinIO di mesin host.

| Komponen / Service Docker | Konfigurasi & Port | Fungsi dalam Proyek |
|---|---|---|
| **`mysql`** | `mysql:8`, port `3306`, volume `mysql_data` | Menjalankan database MySQL 8 utama untuk development lokal, E2E test, dan stack produksi. |
| **`mysql-test`** | `mysql:8`, port `3308`, DB `maranatha_test` | Menyediakan instance MySQL 8 terpisah dan bersih khusus untuk menjalankan integration test API (`cd apps/api && bun test`). |
| **`minio` & `minio-init`** *(profile `dev`)* | `minio/minio` (`:9000`, `:9001`) & `minio/mc` | Menyediakan object storage S3 lokal untuk fitur upload gambar produk beserta inisialisasi otomatis bucket `maranatha`. |
| **`api`, `web`, & `migrate-seed`** *(profile `deploy`)* | Berbasis `oven/bun:1`; Web `:3002→3000`, API `:8788→8787` | Mem-build image produksi backend (`apps/api/Dockerfile`) dan frontend (`apps/web/Dockerfile`), serta menjalankan `migrate.ts` + `seed.ts` satu kali saat stack dinyalakan (`docker compose --profile deploy up -d`). |
| **`.dockerignore`** | Root repository | Mengecualikan `node_modules`, `.svelte-kit`, `.env`, dan artefak lokal dari Docker build context agar build image cepat dan binary Linux di container tidak tertimpa file host Windows. |

---

## 7. Tools Pengujian dan CI/CD Tambahan

Sebagai kelengkapan dari spesifikasi di `TASK_FOR_YOU.md` dan `docs/testing.md`, proyek ini juga memanfaatkan tools berikut:

| Tool | Lokasi | Fungsi |
|---|---|---|
| **`bun:test`** | `apps/api/tests/unit/*.test.ts` & `apps/api/tests/*.test.ts` | Menjalankan **13 unit test** (fungsi murni/skema tanpa DB) dan **45 integration test** (API Hono + MySQL test `:3308`). |
| **Playwright (`@playwright/test` `^1.65.2`)** | `apps/web/playwright.config.ts` & `apps/web/e2e/*.spec.ts` | Menjalankan **5 skenario End-to-End (E2E)** di browser Chromium secara otomatis (SSR katalog, cart `localStorage`, checkout, approval admin, dan autentikasi member). |
| **GitHub Actions + GHCR** | `.github/workflows/ci.yml` | Otomasi CI/CD pada setiap `push` ke `main` dan `pull_request`: menjalankan typecheck API, `svelte-check`, unit & integration test API, E2E Playwright (dengan upload artifact screenshot/trace saat gagal), serta build & push image Docker ke GitHub Container Registry (`ghcr.io`). |
