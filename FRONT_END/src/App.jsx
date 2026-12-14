import { lazy, Suspense, useCallback, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./Pages/LandingPage";
import RequireAuth from "./Components/RequireAuth";

// Halaman selain landing dimuat terpisah (code splitting), jadi
// halaman utama tidak perlu mengunduh JavaScript halaman lain.
const LoginPage = lazy(() => import("./Pages/LoginPage"));
const RegisterPage = lazy(() => import("./Pages/RegisterPage"));
const Dashboard = lazy(() => import("./Pages/DashboardPage"));
const Pesanan = lazy(() => import("./Pages/Pesanan"));
const Menu = lazy(() => import("./Pages/Menu"));
const Riwayat = lazy(() => import("./Pages/Riwayat"));

const Memuat = () => (
  <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
    Memuat...
  </div>
);
import daftarPesanan from "./data/pesananData";
import { api } from "./lib/api";

const keBodyApi = (data) => ({
  nama: data.nama,
  kategori: data.kategori,
  harga: data.harga,
  stok: data.stok,
  deskripsi: data.deskripsi,
});

const dariApi = (item, stokAwal) => ({
  ...item,
  deskripsi: item.deskripsi ?? "",
  stokAwal: stokAwal ?? item.stok,
});

function App() {
  const [menu, setMenu] = useState([]);
  const [menuError, setMenuError] = useState("");
  const [pesanan, setPesanan] = useState(daftarPesanan);
  const [isOpen, setIsOpen] = useState(true);

  const muatMenu = useCallback(async () => {
    try {
      const data = await api("/menu");
      setMenu(data.map((item) => dariApi(item)));
      setMenuError("");
    } catch (err) {
      setMenuError(err.message);
    }
  }, []);

  const tambahMenu = useCallback(async (menuBaru) => {
    const disimpan = await api("/menu", {
      method: "POST",
      body: keBodyApi(menuBaru),
    });
    setMenu((lama) => [...lama, dariApi(disimpan, menuBaru.stokAwal)]);
  }, []);

  const ubahMenu = useCallback(async (menuDiubah) => {
    const disimpan = await api(`/menu/${menuDiubah.id}`, {
      method: "PATCH",
      body: keBodyApi(menuDiubah),
    });
    setMenu((lama) =>
      lama.map((item) =>
        item.id === disimpan.id ? dariApi(disimpan, item.stokAwal) : item,
      ),
    );
  }, []);

  const ubahStatusPesanan = (id) => {
    const statusBerikutnya = {
      Baru: "Diproses",
      Diproses: "Siap",
      Siap: "Selesai",
    };

    const jamSekarang = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    setPesanan(
      pesanan.map((item) => {
        if (item.id !== id || item.status === "Selesai") {
          return item;
        }

        const statusBaru = statusBerikutnya[item.status];
        let waktuSelesai = item.waktuSelesai;
        if (statusBaru === "Selesai") {
          waktuSelesai = jamSekarang;
        }

        return { ...item, status: statusBaru, waktuSelesai: waktuSelesai };
      }),
    );
  };

  return (
    <BrowserRouter>
      <Suspense fallback={<Memuat />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard pesanan={pesanan} onUbahStatus={ubahStatusPesanan} isOpen={isOpen} setIsOpen={setIsOpen} />
              </RequireAuth>
            }
          />
          <Route
            path="/pesanan"
            element={
              <RequireAuth>
                <Pesanan pesanan={pesanan} onUbahStatus={ubahStatusPesanan} isOpen={isOpen} />
              </RequireAuth>
            }
          />
          <Route
            path="/menu"
            element={
              <RequireAuth>
                <Menu
                  menu={menu}
                  menuError={menuError}
                  onMuatMenu={muatMenu}
                  onTambahMenu={tambahMenu}
                  onUbahMenu={ubahMenu}
                  isOpen={isOpen}
                />
              </RequireAuth>
            }
          />
          <Route
            path="/riwayat-transaksi"
            element={
              <RequireAuth>
                <Riwayat pesanan={pesanan} isOpen={isOpen} />
              </RequireAuth>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
