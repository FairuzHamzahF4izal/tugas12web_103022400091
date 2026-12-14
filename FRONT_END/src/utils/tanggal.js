const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/**
 * Mengubah tanggal ISO "YYYY-MM-DD" menjadi teks tanggal Indonesia.
 *
 * Kontrak:
 * - "2026-12-14"                   -> "14 Desember 2026"
 * - "2026-12-14", { pendek: true } -> "14 Des 2026"
 * - Input yang bukan string, formatnya salah, atau tanggalnya tidak ada
 *   di kalender (mis. "2026-02-30" atau "2026-13-01") -> "-"
 *   supaya tampilan tidak pernah memunculkan "undefined" atau "NaN".
 *
 * @param {string} iso
 * @param {{ pendek?: boolean }} [opsi]
 * @returns {string}
 */
export function formatTanggal(iso, { pendek = false } = {}) {
  if (typeof iso !== "string") return "-";

  const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!cocok) return "-";

  const tahun = Number(cocok[1]);
  const bulan = Number(cocok[2]);
  const hari = Number(cocok[3]);

  // Cek tanggal benar-benar ada (menolak 30 Februari, bulan 13, dst).
  const tgl = new Date(Date.UTC(tahun, bulan - 1, hari));
  if (
    tgl.getUTCFullYear() !== tahun ||
    tgl.getUTCMonth() !== bulan - 1 ||
    tgl.getUTCDate() !== hari
  ) {
    return "-";
  }

  const namaBulan = BULAN[bulan - 1];
  return `${hari} ${pendek ? namaBulan.slice(0, 3) : namaBulan} ${tahun}`;
}
