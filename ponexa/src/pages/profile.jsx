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

function IkonPengguna() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

// Data tambahan (tidak ada di back-end) disimpan di browser, terpisah untuk tiap akun
const TAMBAHAN_KOSONG = { panggilan: "", telepon: "", lahir: "", gender: "" };

function kunciTambahan(pengguna) {
  return `profil-tambahan:${pengguna.id ?? pengguna.email}`;
}

function bacaTambahan(pengguna) {
  try {
    const tersimpan = JSON.parse(localStorage.getItem(kunciTambahan(pengguna)));
    return { ...TAMBAHAN_KOSONG, ...(tersimpan || {}) };
  } catch {
    return TAMBAHAN_KOSONG;
  }
}

const FORM_AWAL = { nama: "", ...TAMBAHAN_KOSONG };

const kelasInput =
  "mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-violet-500 disabled:bg-slate-50 disabled:text-slate-500";

function Profile() {
  const navigate = useNavigate();
  const [pengguna, setPengguna] = useState(null);
  const [pesanKesalahan, setPesanKesalahan] = useState("");

  // form = isi formulir saat ini, tersimpan = nilai terakhir yang disimpan
  const [form, setForm] = useState(FORM_AWAL);
  const [tersimpan, setTersimpan] = useState(FORM_AWAL);
  const [menyimpan, setMenyimpan] = useState(false);
  const [notif, setNotif] = useState(null);
  const [hariIni] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    const ambilProfil = async () => {
      try {
        const respons = await api.get("/api/auth/profile");
        const isi = respons.data;
        const data = isi.data?.user || isi.data || isi.user || isi;
        const awal = { nama: data.name || "", ...bacaTambahan(data) };
        setPengguna(data);
        setTersimpan(awal);
        setForm(awal);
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

  const ubahForm = (e) => {
    setForm((lama) => ({ ...lama, [e.target.name]: e.target.value }));
  };

  const batalkan = () => {
    setForm(tersimpan);
    setNotif(null);
  };

  const simpanProfil = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setNotif(null);

    const nama = form.nama.trim();
    const tambahan = {
      panggilan: form.panggilan.trim(),
      telepon: form.telepon.trim(),
      lahir: form.lahir,
      gender: form.gender,
    };

    // Data tambahan disimpan di browser
    try {
      localStorage.setItem(kunciTambahan(pengguna), JSON.stringify(tambahan));
    } catch (kesalahan) {
      console.log(kesalahan);
    }

    // Nama disimpan ke back-end hanya jika berubah
    let namaTersimpan = pengguna.name || "";
    let pesanGagal = "";

    if (nama !== namaTersimpan) {
      try {
        const respons = await api.put("/api/auth/profile", { name: nama });
        const isi = respons.data?.data?.user || respons.data?.data || null;
        setPengguna((lama) => ({ ...lama, ...(isi || {}), name: nama }));
        namaTersimpan = nama;
      } catch (kesalahan) {
        console.log(kesalahan);
        const status = kesalahan.response?.status;
        pesanGagal =
          status === 404 || status === 405
            ? "Endpoint edit profil (PUT /api/auth/profile) belum tersedia di back-end."
            : kesalahan.response?.data?.message || "Nama gagal diperbarui di server.";
      }
    }

    setTersimpan({ nama: namaTersimpan, ...tambahan });
    setForm({ nama: pesanGagal ? form.nama : namaTersimpan, ...tambahan });
    setNotif(
      pesanGagal
        ? { jenis: "gagal", teks: `${pesanGagal} Data lainnya tetap tersimpan di browser ini.` }
        : { jenis: "sukses", teks: "Profil berhasil diperbarui." }
    );
    setMenyimpan(false);
  };

  if (pesanKesalahan) {
    return <p className="px-10 py-10 text-red-500">{pesanKesalahan}</p>;
  }

  if (!pengguna) {
    return <p className="px-10 py-10">Memuat profil...</p>;
  }

  const adalahAdmin = pengguna.is_admin === true || pengguna.is_admin === "true";
  const adaPerubahan =
    form.nama.trim() !== "" && JSON.stringify(form) !== JSON.stringify(tersimpan);
  const bergabung = formatTanggal(pengguna.created_at);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      {/* Breadcrumb + tautan admin */}
      <div className="flex items-center justify-between text-sm">
        <p className="text-slate-500">
          <Link to="/home" className="hover:text-violet-600">Beranda</Link>
          <span className="mx-2">/</span>
          <span>Akun saya</span>
          <span className="mx-2">/</span>
          <span>Profil</span>
        </p>

        {adalahAdmin && (
          <Link
            to="/admin"
            className="flex items-center gap-1.5 font-medium text-violet-600 hover:underline"
          >
            <IkonPengguna />
            Admin
          </Link>
        )}
      </div>

      <h1 className="mt-6 text-3xl font-bold sm:text-4xl">Profil saya</h1>
      <p className="mt-2 text-slate-500">
        Kelola informasi pribadimu untuk pengalaman belanja yang lebih nyaman.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-[280px_1fr]">
        {/* ---------- Kartu samping ---------- */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 text-slate-900">
          <p className="text-[10px] font-semibold tracking-widest text-slate-400">
            AKUN PONEXA
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            {tersimpan.panggilan || pengguna.name || "-"}
          </h2>
          {bergabung !== "-" && (
            <p className="mt-1 text-xs text-slate-400">Member sejak {bergabung}</p>
          )}

          <div className="my-5 border-t border-slate-100" />

          <nav className="space-y-1 text-sm">
            <span className="flex items-center gap-3 rounded-xl bg-violet-100 px-4 py-3 font-semibold text-violet-700">
              <IkonPengguna />
              Profil saya
            </span>
            <Link to="/favorit" className="block rounded-xl px-4 py-3 hover:bg-slate-50">
              Wishlist
            </Link>
            <Link to="/cart" className="block rounded-xl px-4 py-3 hover:bg-slate-50">
              Keranjang saya
            </Link>
            {adalahAdmin && (
              <Link to="/admin" className="block rounded-xl px-4 py-3 hover:bg-slate-50">
                Dashboard admin
              </Link>
            )}
          </nav>

          <div className="my-5 border-t border-slate-100" />

          <button
            onClick={handleLogout}
            className="px-4 text-sm font-medium text-red-600 hover:underline"
          >
            Keluar dari akun
          </button>

          <p className="mt-5 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
            Data pribadimu hanya digunakan untuk kebutuhan akun dan pesanan.
          </p>
        </aside>

        {/* ---------- Kartu informasi pribadi ---------- */}
        <form
          onSubmit={simpanProfil}
          className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 sm:p-8"
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">Informasi pribadi</h2>
              <p className="mt-1 text-sm text-slate-500">
                Pastikan data di bawah ini sudah sesuai.
              </p>
            </div>
            <span className="rounded-full bg-violet-100 px-4 py-1.5 text-xs font-medium text-violet-700">
              Akun aktif
            </span>
          </div>

          <div className="my-6 border-t border-slate-100" />

          {notif && (
            <p
              className={
                "mb-5 rounded-lg px-4 py-3 text-sm " +
                (notif.jenis === "sukses"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-600")
              }
            >
              {notif.teks}
            </p>
          )}

          <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
            <label className="block text-sm font-medium">
              Nama lengkap
              <input
                name="nama"
                value={form.nama}
                onChange={ubahForm}
                required
                className={kelasInput}
              />
            </label>

            <label className="block text-sm font-medium">
              Nama panggilan
              <input
                name="panggilan"
                value={form.panggilan}
                onChange={ubahForm}
                className={kelasInput}
              />
            </label>

            <label className="block text-sm font-medium">
              Email
              <input value={pengguna.email || "-"} disabled className={kelasInput} />
              <span className="mt-1 block text-[11px] font-normal text-slate-400">
                Email digunakan untuk menerima informasi pesanan.
              </span>
            </label>

            <label className="block text-sm font-medium">
              Nomor handphone
              <input
                name="telepon"
                type="tel"
                value={form.telepon}
                onChange={ubahForm}
                placeholder="0812 3456 7890"
                pattern="[0-9+\s\-]{8,20}"
                title="Gunakan angka, 8 sampai 20 karakter"
                className={kelasInput}
              />
              <span className="mt-1 block text-[11px] font-normal text-slate-400">
                Disimpan di browser ini saja.
              </span>
            </label>

            <label className="block text-sm font-medium">
              Tanggal lahir
              <input
                name="lahir"
                type="date"
                max={hariIni}
                value={form.lahir}
                onChange={ubahForm}
                className={kelasInput}
              />
            </label>

            <label className="block text-sm font-medium">
              Jenis kelamin
              <select
                name="gender"
                value={form.gender}
                onChange={ubahForm}
                className={kelasInput}
              >
                <option value="">Pilih</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </label>
          </div>

          <div className="my-6 border-t border-slate-100" />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              Informasi pribadimu tersimpan dengan aman.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={batalkan}
                disabled={!adaPerubahan}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={menyimpan || !adaPerubahan}
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
              >
                {menyimpan ? "Menyimpan..." : "Simpan perubahan"}
              </button>
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-400">
            Email tidak dapat diubah dari halaman ini. Nama disimpan ke server, sedangkan
            nama panggilan, nomor handphone, tanggal lahir, dan jenis kelamin disimpan
            di browser ini saja.
          </p>
        </form>
      </div>
    </div>
  );
}

export default Profile;
