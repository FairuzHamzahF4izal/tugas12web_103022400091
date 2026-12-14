import { describe, it, expect } from "vitest";
import { hitungTotalPesanan } from "./pesanan";

describe("hitungTotalPesanan", () => {
  it("menjumlahkan harga x jumlah dari semua item (happy path)", () => {
    // Arrange
    const items = [
      { nama: "Kopi Susu", harga: 15000, jumlah: 2 },
      { nama: "Roti Bakar", harga: 15000, jumlah: 1 },
    ];

    // Act
    const total = hitungTotalPesanan(items);

    // Assert
    expect(total).toBe(45000);
  });

  it("mengembalikan 0 untuk pesanan tanpa item (edge case)", () => {
    // Arrange
    const items = [];

    // Act
    const total = hitungTotalPesanan(items);

    // Assert
    expect(total).toBe(0);
  });

  it("menghitung item dengan jumlah 0 sebagai Rp 0 (edge case)", () => {
    // Arrange
    const items = [
      { nama: "Es Teh", harga: 5000, jumlah: 0 },
      { nama: "Mie Ayam", harga: 27000, jumlah: 1 },
    ];

    // Act
    const total = hitungTotalPesanan(items);

    // Assert
    expect(total).toBe(27000);
  });

  it("melempar RangeError jika harga negatif (input tidak valid)", () => {
    // Arrange
    const items = [{ nama: "Pisang Goreng", harga: -14000, jumlah: 2 }];

    // Act
    const jalankan = () => hitungTotalPesanan(items);

    // Assert
    expect(jalankan).toThrow(RangeError);
  });

  it("melempar RangeError jika jumlah berupa teks (input tidak valid)", () => {
    // Arrange
    const items = [{ nama: "Kopi", harga: 10000, jumlah: "2" }];

    // Act
    const jalankan = () => hitungTotalPesanan(items);

    // Assert
    expect(jalankan).toThrow(/Kopi/);
  });

  it("melempar TypeError jika input bukan array (input tidak valid)", () => {
    // Arrange
    const bukanArray = null;

    // Act
    const jalankan = () => hitungTotalPesanan(bukanArray);

    // Assert
    expect(jalankan).toThrow(TypeError);
  });
});
