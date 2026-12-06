import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { envFromProcess } from "../../src/env";

/**
 * Panduan dari TASK_FOR_YOU.md (1a):
 * - Env lengkap -> objek `Env` valid
 * - Ada yang hilang -> throw `env <KEY> is required`
 *
 * Catatan: simpan & pulihkan `process.env` di beforeEach/afterEach agar tidak merusak test lain.
 */
describe("envFromProcess", () => {
  test.todo("mengembalikan objek Env valid ketika semua env wajib tersedia", () => {
    // TODO: isi seluruh key wajib di process.env, panggil envFromProcess(), assert hasilnya
  });

  test.todo("melempar error `env <KEY> is required` ketika salah satu env wajib hilang", () => {
    // TODO: hapus satu key wajib dari process.env, assert throw `env <KEY> is required`
  });
});
