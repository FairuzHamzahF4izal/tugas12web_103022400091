import { useState } from "react";
import Button from "../Atoms/Button";
import { api } from "../../lib/api";

const KATEGORI = ["Makanan", "Minuman", "Camilan", "Bahan Baku"];
const MAKS_TEKS_AI = 500;

const formKosong = {
  nama: "",
  kategori: "Makanan",
  harga: "",
  deskripsi: "",
  stok: "",
  stokAwal: "",
};

const inputClass =
  "w-full rounded-md border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600";

const inputAiClass = "border-amber-400 bg-amber-50";

const labelClass = "mb-2 block text-[11px] font-bold tracking-wide text-gray-900";

const MenuForm = ({ menuAwal, onSimpan, onClose }) => {
  const isEdit = menuAwal !== null;

  let dataAwal = formKosong;
  if (isEdit) {
    dataAwal = menuAwal;
  }

  const [form, setForm] = useState(dataAwal);
  const [menyimpan, setMenyimpan] = useState(false);
  const [simpanError, setSimpanError] = useState("");

  const [teksAi, setTeksAi] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [hasilAi, setHasilAi] = useState(null);
  const [kolomDariAi, setKolomDariAi] = useState([]);

  const kelasInput = (nama) =>
    `${inputClass} ${kolomDariAi.includes(nama) ? inputAiClass : ""}`;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setKolomDariAi(kolomDariAi.filter((k) => k !== e.target.name));
  };

  const isiDenganAi = async () => {
    setAiError("");
    setHasilAi(null);
    setAiLoading(true);
    try {
      const hasil = await api("/ai/menu-draft", {
        method: "POST",
        body: { teks: teksAi },
      });
      const d = hasil.draft;
      setForm({
        ...form,
        nama: d.nama,
        kategori: d.kategori,
        harga: d.harga === null ? "" : String(d.harga),
        deskripsi: d.deskripsi,
        stokAwal: String(d.stok),
      });
      setKolomDariAi(["nama", "kategori", "harga", "deskripsi", "stokAwal"]);
      setHasilAi({ peringatan: hasil.peringatan, catatan: hasil.catatan });
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSimpanError("");

    let stok = Number(form.stokAwal);
    if (isEdit) {
      stok = Number(form.stok);
    }

    setMenyimpan(true);
    try {
      await onSimpan({
        id: isEdit ? menuAwal.id : undefined,
        nama: form.nama,
        kategori: form.kategori,
        harga: Number(form.harga),
        deskripsi: form.deskripsi,
        stok: stok,
        stokAwal: Number(form.stokAwal),
      });
      onClose();
    } catch (err) {
      setSimpanError(err.message);
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-200 bg-white p-6"
      >
        <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEdit ? "Edit Menu" : "Tambah Menu"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-gray-900"
          >
            ×
          </button>
        </div>

        {!isEdit && (
          <section className="mb-6 rounded-lg border border-dashed border-blue-300 bg-blue-50/60 p-4">
            <label htmlFor="teks-ai" className={labelClass}>
              <span className="inline-flex items-center gap-1.5">
                <ion-icon name="sparkles-outline" />
                ISI OTOMATIS DENGAN AI (OPSIONAL)
              </span>
            </label>

            <textarea
              id="teks-ai"
              rows="2"
              value={teksAi}
              maxLength={MAKS_TEKS_AI}
              onChange={(e) => setTeksAi(e.target.value)}
              placeholder="Contoh: nasi goreng ayam suwir pakai telur, 18rb, stok 20 porsi"
              className={`${inputClass} bg-white`}
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-[11px] text-gray-500">
                {teksAi.length}/{MAKS_TEKS_AI} karakter
              </span>

              <Button
                variant="outline"
                onClick={isiDenganAi}
                disabled={aiLoading || teksAi.trim().length < 5}
                className="px-4 py-2"
              >
                {aiLoading ? "Memproses..." : "Isi dengan AI"}
              </Button>
            </div>

            {aiError && (
              <p role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {aiError}
              </p>
            )}
          </section>
        )}

        {hasilAi && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <p className="font-semibold">
              Draf dari AI, belum tersimpan.
            </p>
            <p className="mt-1 text-xs">
              {hasilAi.catatan} Kolom berwarna kuning diisi AI.
            </p>

            {hasilAi.peringatan.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs">
                {hasilAi.peringatan.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mb-4">
          <label htmlFor="nama" className={labelClass}>
            NAMA MENU
          </label>
          <input
            type="text"
            id="nama"
            name="nama"
            value={form.nama}
            onChange={handleChange}
            placeholder="Contoh: Nasi Uduk Komplit"
            maxLength={100}
            required
            className={kelasInput("nama")}
          />
        </div>

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kategori" className={labelClass}>
              KATEGORI
            </label>
            <select
              id="kategori"
              name="kategori"
              value={form.kategori}
              onChange={handleChange}
              className={kelasInput("kategori")}
            >
              {KATEGORI.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="harga" className={labelClass}>
              HARGA PER PORSI (RP)
            </label>
            <input
              type="number"
              id="harga"
              name="harga"
              value={form.harga}
              onChange={handleChange}
              placeholder="15000"
              min="0"
              required
              className={kelasInput("harga")}
            />
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="deskripsi" className={labelClass}>
            DESKRIPSI
          </label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            rows="3"
            value={form.deskripsi}
            onChange={handleChange}
            placeholder="Contoh: Nasi uduk dengan ayam goreng, telur, dan sambal kacang."
            required
            className={kelasInput("deskripsi")}
          />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {isEdit && (
            <div>
              <label htmlFor="stok" className={labelClass}>
                PORSI TERSISA
              </label>
              <input
                type="number"
                id="stok"
                name="stok"
                value={form.stok}
                onChange={handleChange}
                min="0"
                required
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label htmlFor="stokAwal" className={labelClass}>
              STOK AWAL
            </label>
            <input
              type="number"
              id="stokAwal"
              name="stokAwal"
              value={form.stokAwal}
              onChange={handleChange}
              placeholder="10"
              min="0"
              required
              className={kelasInput("stokAwal")}
            />
          </div>
        </div>

        {simpanError && (
          <p role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            Gagal menyimpan: {simpanError}
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={menyimpan}>
            {menyimpan ? "Menyimpan..." : isEdit ? "Simpan" : "Tambah"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default MenuForm;
