import { useCallback, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./Pages/LandingPage";
import LoginPage from "./Pages/LoginPage";
import RegisterPage from "./Pages/RegisterPage";
import Dashboard from "./Pages/DashboardPage";
import Pesanan from "./Pages/Pesanan";
import Menu from "./Pages/Menu";
import Riwayat from "./Pages/Riwayat";
import RequireAuth from "./Components/RequireAuth";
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

  const tambahMenu = async (menuBaru) => {
    const disimpan = await api("/menu", {
      method: "POST",
      body: keBodyApi(menuBaru),
    });
    setMenu((lama) => [...lama, dariApi(disimpan, menuBaru.stokAwal)]);
  };

  const ubahMenu = async (menuDiubah) => {
    const disimpan = await api(`/menu/${menuDiubah.id}`, {
      method: "PATCH",
      body: keBodyApi(menuDiubah),
    });
    setMenu((lama) =>
      lama.map((item) =>
        item.id === disimpan.id ? dariApi(disimpan, item.stokAwal) : item,
      ),
    );
  };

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
    </BrowserRouter>
  );
}

export default App;
