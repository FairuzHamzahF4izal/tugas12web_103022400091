/**
 * Menyaring daftar menu berdasarkan kata kunci (nama, kategori, atau deskripsi).
 * Tidak peka huruf besar/kecil. Kata kunci kosong -> semua menu dikembalikan.
 *
 * @param {{ nama: string, kategori?: string, deskripsi?: string }[]} menu
 * @param {string} kataKunci
 */
export function filterMenu(menu, kataKunci) {
  const kunci = String(kataKunci ?? "").trim().toLowerCase();
  if (!kunci) return menu;

  return menu.filter((item) =>
    [item.nama, item.kategori, item.deskripsi]
      .filter(Boolean)
      .some((teks) => teks.toLowerCase().includes(kunci)),
  );
}
