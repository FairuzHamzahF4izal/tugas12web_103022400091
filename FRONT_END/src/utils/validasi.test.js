import { describe, it, expect } from "vitest";
import { validasiRegistrasi } from "./validasi";

const dataValid = {
  nama: "Budi Santoso",
  email: "budi@warungpadang.com",
  password: "rahasia123",
  konfirmasiPassword: "rahasia123",
};

describe("validasiRegistrasi", () => {
  it("tidak mengembalikan error untuk data yang valid (happy path)", () => {
    // Arrange
    const data = { ...dataValid };

    // Act
    const errors = validasiRegistrasi(data);

    // Assert
    expect(errors).toEqual({});
  });

  it("menerima password tepat 8 karakter (edge case batas bawah)", () => {
    // Arrange
    const data = { ...dataValid, password: "12345678", konfirmasiPassword: "12345678" };

    // Act
    const errors = validasiRegistrasi(data);

    // Assert
    expect(errors.password).toBeUndefined();
  });

  it("menolak password 7 karakter (edge case di bawah batas)", () => {
    // Arrange
    const data = { ...dataValid, password: "1234567", konfirmasiPassword: "1234567" };

    // Act
    const errors = validasiRegistrasi(data);

    // Assert
    expect(errors.password).toBe("Kata sandi minimal 8 karakter");
  });

  it("menolak konfirmasi password yang berbeda (input tidak valid)", () => {
    // Arrange
    const data = { ...dataValid, konfirmasiPassword: "rahasia124" };

    // Act
    const errors = validasiRegistrasi(data);

    // Assert
    expect(errors).toEqual({ konfirmasiPassword: "Konfirmasi kata sandi tidak sama" });
  });

  it("menolak email tanpa domain dan nama yang hanya spasi (input tidak valid)", () => {
    // Arrange
    const data = { ...dataValid, nama: "   ", email: "budi@warung" };

    // Act
    const errors = validasiRegistrasi(data);

    // Assert
    expect(errors.nama).toBe("Nama owner wajib diisi");
    expect(errors.email).toBe("Format email tidak valid");
  });

  it("mengembalikan semua error jika dipanggil tanpa data (edge case)", () => {
    // Arrange
    const data = undefined;

    // Act
    const errors = validasiRegistrasi(data);

    // Assert
    expect(Object.keys(errors)).toEqual(["nama", "email", "password"]);
  });
});
