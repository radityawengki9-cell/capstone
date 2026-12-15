import { createContext, useEffect, useState } from "react";
import api from "../api/api";
import { sudahLogin } from "../utils/auth";

export const CartContext = createContext();

// Ambil keranjang yang tersimpan di browser (kalau ada)
function ambilKeranjangTersimpan() {
  try {
    return JSON.parse(localStorage.getItem("keranjang")) || [];
  } catch {
    return [];
  }
}

function CartProvider({ children }) {
  const [cart, setCart] = useState(ambilKeranjangTersimpan);

  // Simpan ulang di browser setiap kali isi keranjang berubah
  useEffect(() => {
    localStorage.setItem("keranjang", JSON.stringify(cart));
  }, [cart]);

  // Untuk pengujian: lihat isi keranjang di back-end pada Console (F12).
  // Hapus bagian ini setelah bentuk datanya sudah dipastikan.
  useEffect(() => {
    if (!sudahLogin()) return;
    api
      .get("/api/cart")
      .then((respons) => console.log("Isi /api/cart:", respons.data))
      .catch((kesalahan) =>
        console.warn("GET /api/cart gagal:", kesalahan.response?.status, kesalahan.response?.data)
      );
  }, []);

  // Tambah produk: simpan ke back-end (jika login), lalu ke keranjang lokal
  const tambahKeKeranjang = async (produk) => {
    let itemBaru = produk;

    if (sudahLogin()) {
      try {
        const respons = await api.post("/api/cart", {
          product_id: produk.id,
          variant_id: produk.variantId,
          quantity: 1,
        });
        const idItem = respons.data?.data?.id ?? respons.data?.id;
        if (idItem !== undefined) {
          itemBaru = { ...produk, idItemBackend: idItem };
        }
      } catch (kesalahan) {
        console.warn("POST /api/cart gagal:", kesalahan.response?.status, kesalahan.response?.data);
      }
    }

    setCart((lama) => [...lama, itemBaru]);
  };

  // Hapus produk dari keranjang lokal dan dari back-end
  const hapusDariKeranjang = async (indeks) => {
    const item = cart[indeks];
    setCart((lama) => lama.filter((_, i) => i !== indeks));

    if (sudahLogin() && item?.idItemBackend !== undefined) {
      try {
        await api.delete(`/api/cart/${item.idItemBackend}`);
      } catch (kesalahan) {
        console.warn("DELETE /api/cart gagal:", kesalahan.response?.status, kesalahan.response?.data);
      }
    }
  };

  return (
    <CartContext.Provider
      value={{ cart, setCart, tambahKeKeranjang, hapusDariKeranjang }}
    >
      {children}
    </CartContext.Provider>
  );
}

export default CartProvider;
