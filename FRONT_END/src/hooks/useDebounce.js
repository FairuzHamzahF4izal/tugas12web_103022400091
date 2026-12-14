import { useEffect, useState } from "react";

/**
 * Mengembalikan `nilai` setelah tidak berubah selama `jeda` milidetik.
 * Dipakai di input pencarian supaya filter tidak dijalankan di setiap ketikan.
 */
export function useDebounce(nilai, jeda = 300) {
  const [nilaiTertunda, setNilaiTertunda] = useState(nilai);

  useEffect(() => {
    const timer = setTimeout(() => setNilaiTertunda(nilai), jeda);
    return () => clearTimeout(timer);
  }, [nilai, jeda]);

  return nilaiTertunda;
}
