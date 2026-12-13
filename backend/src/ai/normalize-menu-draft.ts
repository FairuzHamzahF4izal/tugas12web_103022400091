import { KATEGORI_MENU } from '../menu/dto/create-menu.dto';

export type KategoriMenu = (typeof KATEGORI_MENU)[number];

export interface MenuDraft {
  nama: string;
  kategori: KategoriMenu;
  harga: number | null;
  stok: number;
  deskripsi: string;
}

export interface HasilNormalisasi {
  draft: MenuDraft;
  peringatan: string[];
}

export const BATAS = {
  namaMaks: 100,
  deskripsiMaks: 300,
  hargaMaks: 10_000_000,
  stokMaks: 10_000,
} as const;

export const KATEGORI_FALLBACK: KategoriMenu = 'Makanan';

const ALIAS_KATEGORI: Record<string, KategoriMenu> = {
  'makanan utama': 'Makanan',
  'makanan berat': 'Makanan',
  makan: 'Makanan',
  food: 'Makanan',
  minum: 'Minuman',
  drink: 'Minuman',
  drinks: 'Minuman',
  beverage: 'Minuman',
  snack: 'Camilan',
  snacks: 'Camilan',
  cemilan: 'Camilan',
  jajanan: 'Camilan',
  gorengan: 'Camilan',
  kue: 'Camilan',
  bahan: 'Bahan Baku',
  'bahan baku': 'Bahan Baku',
  ingredient: 'Bahan Baku',
  ingredients: 'Bahan Baku',
};

function draftKosong(): MenuDraft {
  return {
    nama: '',
    kategori: KATEGORI_FALLBACK,
    harga: null,
    stok: 0,
    deskripsi: '',
  };
}

function isObjek(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

export function bersihkanTeks(nilai: unknown, maks: number): string {
  if (typeof nilai !== 'string') return '';
  const tanpaKarakterKontrol = Array.from(nilai, (ch) => {
    const kode = ch.charCodeAt(0);
    return kode < 32 || kode === 127 ? ' ' : ch;
  }).join('');
  return tanpaKarakterKontrol
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maks)
    .trim();
}

export function keBilanganBulat(
  nilai: unknown,
  min: number,
  maks: number,
): number | null {
  let angka: number;
  if (typeof nilai === 'number') {
    angka = nilai;
  } else if (
    typeof nilai === 'string' &&
    /^\s*(rp\.?)?\s*[\d.,\s]+$/i.test(nilai)
  ) {
    angka = Number(nilai.replace(/[^\d]/g, ''));
  } else {
    return null;
  }
  if (!Number.isFinite(angka) || !Number.isInteger(angka)) return null;
  if (angka < min || angka > maks) return null;
  return angka;
}

export function cocokkanKategori(nilai: unknown): KategoriMenu | null {
  if (typeof nilai !== 'string') return null;
  const kunci = nilai.trim().toLowerCase();
  const persis = KATEGORI_MENU.find((k) => k.toLowerCase() === kunci);
  return persis ?? ALIAS_KATEGORI[kunci] ?? null;
}

export function angkaDalamTeks(teks: string): Set<number> {
  const hasil = new Set<number>();
  const pola = /(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta)?(?![a-z])/gi;
  for (const m of teks.matchAll(pola)) {
    const mentah = m[1];
    const satuan = (m[2] ?? '').toLowerCase();
    const pengali =
      satuan === 'rb' || satuan === 'ribu' || satuan === 'k'
        ? 1_000
        : satuan === 'jt' || satuan === 'juta'
          ? 1_000_000
          : 1;

    const tanpaPemisah = Number(mentah.replace(/[.,]/g, ''));
    hasil.add(tanpaPemisah * pengali);
    const desimal = Number(mentah.replace(',', '.'));
    if (Number.isFinite(desimal)) hasil.add(Math.round(desimal * pengali));
  }
  for (const m of teks.matchAll(/\d+(?:[.,]\d+)*/g)) {
    hasil.add(Number(m[0].replace(/[.,]/g, '')));
  }
  return hasil;
}

export function parseJsonAman(teks: unknown): unknown {
  if (typeof teks !== 'string') return null;
  try {
    return JSON.parse(teks);
  } catch {
    const awal = teks.indexOf('{');
    const akhir = teks.lastIndexOf('}');
    if (awal === -1 || akhir <= awal) return null;
    try {
      return JSON.parse(teks.slice(awal, akhir + 1));
    } catch {
      return null;
    }
  }
}

export function normalizeMenuDraft(
  raw: unknown,
  teksAsli = '',
): HasilNormalisasi {
  const peringatan: string[] = [];
  const draft = draftKosong();

  if (!isObjek(raw)) {
    peringatan.push(
      'Balasan AI tidak sesuai format yang diharapkan. Semua kolom dikosongkan, silakan isi manual.',
    );
    return { draft, peringatan };
  }

  if (raw.relevan === false) {
    peringatan.push(
      'Teks tidak terlihat seperti deskripsi menu. Kolom dikosongkan, silakan isi manual.',
    );
    return { draft, peringatan };
  }

  draft.nama = bersihkanTeks(raw.nama, BATAS.namaMaks);
  if (!draft.nama) {
    peringatan.push('Nama menu tidak terbaca. Isi nama secara manual.');
  }

  const kategori = cocokkanKategori(raw.kategori);
  if (kategori) {
    draft.kategori = kategori;
  } else {
    peringatan.push(
      `Kategori tidak dikenali, diisi "${KATEGORI_FALLBACK}". Periksa kembali.`,
    );
  }

  const angkaDiTeks = angkaDalamTeks(teksAsli);

  const harga = keBilanganBulat(raw.harga, 0, BATAS.hargaMaks);
  if (harga === null) {
    peringatan.push(
      'Harga tidak disebut atau tidak valid. Isi harga secara manual.',
    );
  } else if (teksAsli && !angkaDiTeks.has(harga)) {
    peringatan.push(
      `Harga ${harga} tidak ditemukan di teks Anda (kemungkinan tebakan AI), jadi dikosongkan.`,
    );
  } else {
    draft.harga = harga;
  }

  const stok = keBilanganBulat(raw.stok, 0, BATAS.stokMaks);
  if (stok === null) {
    if (raw.stok !== null && raw.stok !== undefined) {
      peringatan.push('Stok dari AI tidak valid, diisi 0.');
    } else {
      peringatan.push('Stok tidak disebut, diisi 0.');
    }
  } else if (teksAsli && stok !== 0 && !angkaDiTeks.has(stok)) {
    peringatan.push(
      `Stok ${stok} tidak ditemukan di teks Anda (kemungkinan tebakan AI), diisi 0.`,
    );
  } else {
    draft.stok = stok;
  }

  draft.deskripsi = bersihkanTeks(raw.deskripsi, BATAS.deskripsiMaks);

  return { draft, peringatan };
}
