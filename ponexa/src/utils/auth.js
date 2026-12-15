import api from "../api/api";

// Pengguna dianggap sudah login jika ada token atau penanda login
export function sudahLogin() {
  return Boolean(
    localStorage.getItem("token") || localStorage.getItem("statusLogin")
  );
}

// Logout: beri tahu back-end, lalu hapus data login di browser
export async function keluar() {
  try {
    await api.post("/api/auth/logout");
  } catch (kesalahan) {
    console.log(kesalahan);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("statusLogin");
  }
}
