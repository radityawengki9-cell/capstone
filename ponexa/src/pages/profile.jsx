import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

  // State untuk mode edit profil
  const [mengedit, setMengedit] = useState(false);
  const [namaBaru, setNamaBaru] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [notif, setNotif] = useState(null);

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

  const mulaiEdit = () => {
    setNamaBaru(pengguna.name || "");
    setNotif(null);
    setMengedit(true);
  };

  const simpanProfil = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setNotif(null);

    try {
      const respons = await api.put("/api/auth/profile", { name: namaBaru });
      const isi = respons.data?.data?.user || respons.data?.data || null;
      setPengguna((lama) => ({ ...lama, ...(isi || {}), name: namaBaru }));
      setMengedit(false);
      setNotif({ jenis: "sukses", teks: "Profil berhasil diperbarui." });
    } catch (kesalahan) {
      console.log(kesalahan);
      const status = kesalahan.response?.status;
      const teks =
        status === 404 || status === 405
          ? "Endpoint edit profil (PUT /api/auth/profile) belum tersedia di back-end."
          : kesalahan.response?.data?.message || "Profil gagal diperbarui.";
      setNotif({ jenis: "gagal", teks });
    } finally {
      setMenyimpan(false);
    }
  };

  if (pesanKesalahan) {
    return <p className="px-10 py-10 text-red-500">{pesanKesalahan}</p>;
  }

  if (!pengguna) {
    return <p className="px-10 py-10">Memuat profil...</p>;
  }

  const adalahAdmin = pengguna.is_admin === true || pengguna.is_admin === "true";

  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold text-blue-600 mb-6">
        Profil Saya
      </h1>

      <div className="border rounded-lg p-6 shadow-md max-w-md">
        <div className="w-32 h-32 rounded-full mx-auto mb-4 bg-purple-100 text-purple-600 text-5xl font-bold flex items-center justify-center">
          {(pengguna.name || pengguna.email || "?").charAt(0).toUpperCase()}
        </div>

        {notif && (
          <p
            className={
              "mb-4 rounded px-3 py-2 text-sm " +
              (notif.jenis === "sukses"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600")
            }
          >
            {notif.teks}
          </p>
        )}

        {mengedit ? (
          <form onSubmit={simpanProfil}>
            <label className="block text-sm text-gray-600 mb-1">Nama</label>
            <input
              value={namaBaru}
              onChange={(e) => setNamaBaru(e.target.value)}
              required
              className="w-full border rounded-lg px-3 py-2 mb-4"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={menyimpan}
                className="flex-1 bg-purple-600 text-white py-2 rounded-lg disabled:opacity-60"
              >
                {menyimpan ? "Menyimpan..." : "Simpan"}
              </button>
              <button
                type="button"
                onClick={() => setMengedit(false)}
                className="flex-1 border py-2 rounded-lg"
              >
                Batal
              </button>
            </div>
          </form>
        ) : (
          <>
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
              Peran: {adalahAdmin ? "Admin" : "Pelanggan"}
            </p>

            <button
              onClick={mulaiEdit}
              className="w-full mt-6 bg-purple-600 text-white py-2 rounded-lg"
            >
              Edit Profil
            </button>

            {adalahAdmin && (
              <Link to="/admin">
                <button className="w-full mt-3 border border-purple-600 text-purple-600 py-2 rounded-lg">
                  Dashboard Admin
                </button>
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="w-full mt-3 bg-red-500 text-white py-2 rounded-lg"
            >
              Keluar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default Profile;
