const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Memvalidasi data form registrasi owner sebelum dikirim ke backend.
 * Aturannya disamakan dengan RegisterDto di backend.
 *
 * Kontrak:
 * - Mengembalikan objek berisi pesan error per kolom.
 * - Objek kosong {} berarti semua data valid.
 * - Aturan:
 *   - nama: wajib, minimal 3 karakter (spasi di awal/akhir diabaikan), maksimal 100
 *   - email: wajib, format nama@domain.tld
 *   - password: 8 sampai 72 karakter
 *   - konfirmasiPassword: harus sama persis dengan password
 *
 * @param {{ nama?: string, email?: string, password?: string, konfirmasiPassword?: string }} data
 * @returns {{ nama?: string, email?: string, password?: string, konfirmasiPassword?: string }}
 */
export function validasiRegistrasi(data = {}) {
  const nama = String(data.nama ?? "").trim();
  const email = String(data.email ?? "").trim();
  const password = String(data.password ?? "");
  const konfirmasiPassword = String(data.konfirmasiPassword ?? "");

  const errors = {};

  if (nama.length === 0) {
    errors.nama = "Nama owner wajib diisi";
  } else if (nama.length < 3) {
    errors.nama = "Nama owner minimal 3 karakter";
  } else if (nama.length > 100) {
    errors.nama = "Nama owner maksimal 100 karakter";
  }

  if (email.length === 0) {
    errors.email = "Email wajib diisi";
  } else if (!POLA_EMAIL.test(email)) {
    errors.email = "Format email tidak valid";
  }

  if (password.length < 8) {
    errors.password = "Kata sandi minimal 8 karakter";
  } else if (password.length > 72) {
    errors.password = "Kata sandi maksimal 72 karakter";
  }

  if (konfirmasiPassword !== password) {
    errors.konfirmasiPassword = "Konfirmasi kata sandi tidak sama";
  }

  return errors;
}
