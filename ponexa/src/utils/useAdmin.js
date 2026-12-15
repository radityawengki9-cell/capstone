import { useEffect, useState } from "react";
import api from "../api/api";

// Memeriksa apakah akun yang sedang login adalah admin (field is_admin dari back-end).
// Hasil: null = sedang diperiksa, true = admin, false = bukan admin.
export function useAdmin() {
  const [adalahAdmin, setAdalahAdmin] = useState(null);

  useEffect(() => {
    let aktif = true;

    api
      .get("/api/auth/profile")
      .then((respons) => {
        const isi = respons.data;
        const pengguna = isi.data?.user || isi.data || isi.user || isi;
        const admin = pengguna.is_admin === true || pengguna.is_admin === "true";
        if (aktif) setAdalahAdmin(admin);
      })
      .catch((kesalahan) => {
        console.log(kesalahan);
        if (aktif) setAdalahAdmin(false);
      });

    return () => {
      aktif = false;
    };
  }, []);

  return adalahAdmin;
}
