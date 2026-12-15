import { useEffect, useState } from "react";

const KUNCI = "favorit";
const PERISTIWA = "favorit-berubah";

function bacaFavorit() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) || [];
  } catch {
    return [];
  }
}

// Hook untuk membaca dan mengubah daftar produk favorit.
// Data disimpan di browser (localStorage), dan semua komponen
// yang memakai hook ini ikut diperbarui secara otomatis.
export function useFavorit() {
  const [daftar, setDaftar] = useState(bacaFavorit);

  useEffect(() => {
    const sinkron = () => setDaftar(bacaFavorit());
    window.addEventListener(PERISTIWA, sinkron);
    return () => window.removeEventListener(PERISTIWA, sinkron);
  }, []);

  const simpan = (baru) => {
    localStorage.setItem(KUNCI, JSON.stringify(baru));
    window.dispatchEvent(new Event(PERISTIWA));
  };

  const apakahFavorit = (id) => daftar.some((produk) => produk.id === id);

  const toggleFavorit = (produk) => {
    if (apakahFavorit(produk.id)) {
      simpan(daftar.filter((item) => item.id !== produk.id));
    } else {
      simpan([...daftar, produk]);
    }
  };

  return { daftar, apakahFavorit, toggleFavorit };
}
