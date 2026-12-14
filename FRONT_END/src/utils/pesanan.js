/**
 * Menghitung total harga sebuah pesanan.
 *
 * Kontrak:
 * - Input: array item, tiap item punya `harga` (Rp per porsi) dan `jumlah` (porsi).
 * - Output: total = jumlah dari (harga x jumlah) semua item. Array kosong -> 0.
 * - Melempar TypeError jika input bukan array.
 * - Melempar RangeError jika ada harga/jumlah yang bukan angka atau bernilai negatif,
 *   supaya data rusak tidak diam-diam menghasilkan total yang salah.
 *
 * @param {{ nama?: string, harga: number, jumlah: number }[]} items
 * @returns {number}
 */
export function hitungTotalPesanan(items) {
  if (!Array.isArray(items)) {
    throw new TypeError("Daftar item pesanan harus berupa array");
  }

  return items.reduce((total, item) => {
    const harga = item?.harga;
    const jumlah = item?.jumlah;

    const hargaValid = typeof harga === "number" && Number.isFinite(harga) && harga >= 0;
    const jumlahValid = typeof jumlah === "number" && Number.isFinite(jumlah) && jumlah >= 0;

    if (!hargaValid || !jumlahValid) {
      throw new RangeError(
        `Harga dan jumlah harus angka >= 0 (item: ${item?.nama ?? "tanpa nama"})`,
      );
    }

    return total + harga * jumlah;
  }, 0);
}
