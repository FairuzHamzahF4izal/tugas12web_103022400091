import { describe, it, expect } from "vitest";
import { formatTanggal } from "./tanggal";

describe("formatTanggal", () => {
  it("mengubah tanggal ISO menjadi format panjang Indonesia (happy path)", () => {
    // Arrange
    const iso = "2026-12-14";

    // Act
    const hasil = formatTanggal(iso);

    // Assert
    expect(hasil).toBe("14 Desember 2026");
  });

  it("memakai singkatan bulan saat opsi pendek aktif (happy path)", () => {
    // Arrange
    const iso = "2026-08-05";

    // Act
    const hasil = formatTanggal(iso, { pendek: true });

    // Assert
    expect(hasil).toBe("5 Agu 2026");
  });

  it("menerima 29 Februari pada tahun kabisat (edge case)", () => {
    // Arrange
    const iso = "2024-02-29";

    // Act
    const hasil = formatTanggal(iso);

    // Assert
    expect(hasil).toBe("29 Februari 2024");
  });

  it("mengembalikan '-' untuk tanggal yang tidak ada di kalender (input tidak valid)", () => {
    // Arrange
    const tanggalTidakAda = ["2026-02-30", "2026-13-01", "2026-00-10"];

    // Act
    const hasil = tanggalTidakAda.map((iso) => formatTanggal(iso));

    // Assert
    expect(hasil).toEqual(["-", "-", "-"]);
  });

  it("mengembalikan '-' untuk format yang salah atau bukan string (input tidak valid)", () => {
    // Arrange
    const inputSalah = ["14-12-2026", "", undefined, null, 20261214];

    // Act
    const hasil = inputSalah.map((iso) => formatTanggal(iso));

    // Assert
    expect(hasil).toEqual(["-", "-", "-", "-", "-"]);
  });
});
