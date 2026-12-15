import { createContext, useEffect, useState } from "react";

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

  // Simpan ulang setiap kali isi keranjang berubah
  useEffect(() => {
    localStorage.setItem("keranjang", JSON.stringify(cart));
  }, [cart]);

  return (
    <CartContext.Provider value={{ cart, setCart }}>
      {children}
    </CartContext.Provider>
  );
}

export default CartProvider;