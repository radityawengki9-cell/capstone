import axios from "axios";

// Satu tempat untuk alamat back-end dan pengiriman token
const api = axios.create({
  baseURL: "https://capstone-ponexa-backend.vercel.app",
  headers: { "Content-Type": "application/json" },
});

// Kirim token otomatis pada setiap permintaan jika pengguna sudah login
api.interceptors.request.use((konfigurasi) => {
  const token = localStorage.getItem("token");
  if (token) konfigurasi.headers.Authorization = `Bearer ${token}`;
  return konfigurasi;
});

export default api;
