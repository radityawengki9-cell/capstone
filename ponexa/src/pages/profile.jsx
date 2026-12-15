import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { keluar } from "../utils/auth";

function formatTanggal(nilai) {
  if (!nilai) return "-";
  const tanggal = new Date(nilai);
  if (Number.isNaN(tanggal.getTime())) return "-";
  return tanggal.toLocaleDateString("id-ID", { year: "numeric", month: "long" });
}

function Profile() {
  const navigate = useNavigate();
  const [pengguna, setPengguna] = useState(null);
  const [pesanKesalahan, setPesanKesalahan] = useState("");

  useEffect(() => {
    const ambilProfil = async () => {
      try {
        const respons = await api.get("/api/auth/profile");
        const isi = respons.data;
        setPengguna(isi.data?.user || isi.data || isi.user || isi);
      } catch (kesalahan) {
        console.log(kesalahan);
        if (kesalahan.response?.status === 401) {
          // Sesi tidak valid: hapus data login lalu arahkan ke halaman login
          await keluar();
          navigate("/login");
        } else {
          setPesanKesalahan("Profil gagal dimuat, coba lagi nanti.");
        }
      }
    };
    ambilProfil();
  }, [navigate]);

  const handleLogout = async () => {
    await keluar();
    navigate("/login");
  };

  if (pesanKesalahan) {
    return <p className="px-10 py-10 text-red-500">{pesanKesalahan}</p>;
  }

  if (!pengguna) {
    return <p className="px-10 py-10">Memuat profil...</p>;
  }

  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold text-blue-600 mb-6">
        Profil Saya
      </h1>

      <div className="border rounded-lg p-6 shadow-md max-w-md">
        <div className="w-32 h-32 rounded-full mx-auto mb-4 bg-purple-100 text-purple-600 text-5xl font-bold flex items-center justify-center">
          {(pengguna.name || pengguna.email || "?").charAt(0).toUpperCase()}
        </div>

        <h2 className="text-2xl font-semibold text-center">
          {pengguna.name || "-"}
        </h2>

        <p className="text-center text-gray-600">
          {pengguna.email || "-"}
        </p>

        <p className="mt-2">
          Bergabung: {formatTanggal(pengguna.created_at)}
        </p>

        <p className="mt-4">
          Peran: {pengguna.role || "Customer"}
        </p>

        <button
          onClick={handleLogout}
          className="w-full mt-6 bg-red-500 text-white py-2 rounded-lg"
        >
          Keluar
        </button>
      </div>
    </div>
  );
}

export default Profile;
