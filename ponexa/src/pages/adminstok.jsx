import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { useAdmin } from "../utils/useAdmin";
import { formatRupiah } from "../utils/produk";

const FORM_KOSONG = {
  name: "",
  slug: "",
  description: "",
  base_price: "",
  brand_id: "",
  warranty_info: "Garansi resmi",
  is_featured: false,
  ram_gb: "",
  chipset: "",
  battery_mah: "",
  main_camera: "",
  screen_size: "",
  color_name: "",
  storage_gb: "",
  stock: "",
  image_url: "",
};

function buatSlug(teks) {
  return teks
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function angkaAtauNull(nilai) {
  return nilai === "" || nilai === null ? null : Number(nilai);
}

// Mengubah data produk dari back-end menjadi isi formulir
function dariProdukKeForm(produk) {
  const varian = produk.variants?.[0] || {};
  const spek = produk.specs || {};
  return {
    name: produk.name ?? "",
    slug: produk.slug ?? "",
    description: produk.description ?? "",
    base_price: produk.base_price ?? "",
    brand_id: produk.brand_id ?? "",
    warranty_info: produk.warranty_info ?? "",
    is_featured: Boolean(produk.is_featured),
    ram_gb: spek.ram_gb ?? "",
    chipset: spek.chipset ?? "",
    battery_mah: spek.battery_mah ?? "",
    main_camera: spek.main_camera ?? "",
    screen_size: spek.screen_size ?? "",
    color_name: varian.color_name ?? "",
    storage_gb: varian.storage_gb ?? "",
    stock: varian.stock ?? "",
    image_url: varian.image_url ?? "",
  };
}

// Mengubah isi formulir menjadi body yang dikirim ke back-end
function dariFormKeBody(form) {
  const harga = Number(form.base_price);
  return {
    name: form.name,
    slug: form.slug || buatSlug(form.name),
    description: form.description,
    base_price: harga,
    brand_id: Number(form.brand_id),
    warranty_info: form.warranty_info,
    is_featured: form.is_featured,
    specs: {
      ram_gb: angkaAtauNull(form.ram_gb),
      chipset: form.chipset,
      battery_mah: angkaAtauNull(form.battery_mah),
      main_camera: form.main_camera,
      screen_size: form.screen_size,
    },
    variants: [
      {
        color_name: form.color_name,
        storage_gb: angkaAtauNull(form.storage_gb),
        stock: angkaAtauNull(form.stock),
        price: harga,
        image_url: form.image_url,
      },
    ],
  };
}

function pesanGalat(kesalahan, aksi) {
  const status = kesalahan.response?.status;
  if (status === 404 || status === 405) {
    return `Endpoint untuk ${aksi} belum tersedia di back-end (status ${status}). Minta tim back-end menambahkannya.`;
  }
  if (status === 401 || status === 403) {
    return "Akses ditolak. Pastikan kamu login sebagai admin.";
  }
  return kesalahan.response?.data?.message || `Gagal ${aksi}.`;
}

function Notif({ notif }) {
  if (!notif) return null;
  return (
    <p
      className={
        "mb-4 rounded-lg px-4 py-3 text-sm " +
        (notif.jenis === "sukses"
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-600")
      }
    >
      {notif.teks}
    </p>
  );
}

function Kolom({ label, children }) {
  return (
    <label className="block text-sm text-gray-600">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

const kelasInput = "w-full border rounded-lg px-3 py-2 text-gray-900";

function AdminStok() {
  const [produk, setProduk] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const adalahAdmin = useAdmin();
  const [notif, setNotif] = useState(null);

  // formTerbuka: null (tutup), "tambah", atau id produk yang diedit
  const [formTerbuka, setFormTerbuka] = useState(null);
  const [form, setForm] = useState(FORM_KOSONG);
  const [menyimpan, setMenyimpan] = useState(false);

  const muatProduk = useCallback(async () => {
    try {
      const respons = await api.get("/api/products");
      setProduk(respons.data.data);
    } catch (kesalahan) {
      console.log(kesalahan);
      setNotif({ jenis: "gagal", teks: "Data produk gagal dimuat." });
    } finally {
      setSedangMemuat(false);
    }
  }, []);

  // Data produk hanya dimuat setelah terbukti admin
  useEffect(() => {
    if (adalahAdmin) muatProduk();
  }, [adalahAdmin, muatProduk]);

  const daftarMerek = useMemo(() => {
    const peta = new Map();
    produk.forEach((p) => peta.set(p.brand_id, p.brand_name));
    return [...peta.entries()];
  }, [produk]);

  const statistik = useMemo(() => {
    const jumlah = produk.length;
    const rataRating = jumlah
      ? produk.reduce((total, p) => total + Number(p.rating_avg || 0), 0) / jumlah
      : 0;
    return {
      jumlah,
      merek: daftarMerek.length,
      rataRating: rataRating.toFixed(1),
      unggulan: produk.filter((p) => p.is_featured).length,
    };
  }, [produk, daftarMerek]);

  const ubahForm = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((lama) => ({ ...lama, [name]: type === "checkbox" ? checked : value }));
  };

  const bukaTambah = () => {
    setForm(FORM_KOSONG);
    setNotif(null);
    setFormTerbuka("tambah");
  };

  const bukaEdit = (item) => {
    setForm(dariProdukKeForm(item));
    setNotif(null);
    setFormTerbuka(item.id);
  };

  const simpanProduk = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setNotif(null);

    try {
      const body = dariFormKeBody(form);
      if (formTerbuka === "tambah") {
        await api.post("/api/products", body);
      } else {
        await api.put(`/api/products/${formTerbuka}`, body);
      }
      setFormTerbuka(null);
      setNotif({ jenis: "sukses", teks: "Produk berhasil disimpan." });
      await muatProduk();
    } catch (kesalahan) {
      console.log(kesalahan);
      setNotif({
        jenis: "gagal",
        teks: pesanGalat(kesalahan, "menyimpan produk"),
      });
    } finally {
      setMenyimpan(false);
    }
  };

  const hapusProduk = async (item) => {
    if (!window.confirm(`Hapus produk "${item.name}"?`)) return;
    setNotif(null);

    try {
      await api.delete(`/api/products/${item.id}`);
      setNotif({ jenis: "sukses", teks: "Produk berhasil dihapus." });
      await muatProduk();
    } catch (kesalahan) {
      console.log(kesalahan);
      setNotif({
        jenis: "gagal",
        teks: pesanGalat(kesalahan, "menghapus produk"),
      });
    }
  };

  if (adalahAdmin === null) {
    return <p className="px-4 py-6 sm:px-10 sm:py-10">Memeriksa akses...</p>;
  }

  // Bukan admin: tolak akses
  if (adalahAdmin === false) {
    return (
      <div className="px-4 py-6 sm:px-10 sm:py-10">
        <h1 className="text-3xl font-bold text-red-500">Akses ditolak</h1>
        <p className="mt-2 text-gray-600">
          Halaman ini hanya untuk akun admin.
        </p>
      </div>
    );
  }

  if (sedangMemuat) {
    return <p className="px-4 py-6 sm:px-10 sm:py-10">Memuat dashboard...</p>;
  }

  const kartuStatistik = [
    { judul: "Total produk", nilai: statistik.jumlah },
    { judul: "Jumlah merek", nilai: statistik.merek },
    { judul: "Rata-rata rating", nilai: statistik.rataRating },
    { judul: "Produk unggulan", nilai: statistik.unggulan },
  ];

  return (
    <div className="px-4 py-6 sm:px-10 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <Link to="/admin" className="text-sm text-purple-600 hover:underline">
            ← Kembali ke dashboard
          </Link>
          <h1 className="text-3xl font-bold text-blue-600 sm:text-4xl">Kelola Stok</h1>
        </div>
        <button
          onClick={bukaTambah}
          className="bg-purple-600 text-white px-5 py-3 rounded-lg hover:bg-purple-700 transition"
        >
          + Tambah Produk
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {kartuStatistik.map((kartu) => (
          <div key={kartu.judul} className="border rounded-xl p-4 bg-white shadow">
            <p className="text-sm text-gray-500">{kartu.judul}</p>
            <p className="text-3xl font-bold text-purple-600 mt-1">{kartu.nilai}</p>
          </div>
        ))}
      </div>

      {formTerbuka === null && <Notif notif={notif} />}

      <div className="overflow-x-auto border rounded-xl bg-white shadow">
        <table className="w-full min-w-[720px] text-sm text-left">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">Produk</th>
              <th className="p-3">Merek</th>
              <th className="p-3">Harga</th>
              <th className="p-3">Stok</th>
              <th className="p-3">Rating</th>
              <th className="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {produk.length === 0 && (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">
                  Belum ada produk.
                </td>
              </tr>
            )}
            {produk.map((item) => (
              <tr key={item.id} className="border-t">
                <td className="min-w-[220px] p-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.variants?.[0]?.image_url}
                      alt={item.name}
                      className="h-12 w-12 shrink-0 rounded bg-gray-100 object-cover"
                    />
                    <span className="font-medium">{item.name}</span>
                  </div>
                </td>
                <td className="whitespace-nowrap p-3">{item.brand_name}</td>
                <td className="whitespace-nowrap p-3">{formatRupiah(item.base_price)}</td>
                <td className="p-3">{item.variants?.[0]?.stock ?? "-"}</td>
                <td className="whitespace-nowrap p-3">⭐ {item.rating_avg}</td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button
                    onClick={() => bukaEdit(item)}
                    className="px-3 py-1 border rounded-lg mr-2 hover:bg-gray-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => hapusProduk(item)}
                    className="px-3 py-1 bg-red-500 text-white rounded-lg"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- FORMULIR TAMBAH / EDIT (MODAL) ---------- */}
      {formTerbuka !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setFormTerbuka(null)}
        >
          <form
            onSubmit={simpanProduk}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">
                {formTerbuka === "tambah" ? "Tambah Produk" : "Edit Produk"}
              </h2>
              <button
                type="button"
                onClick={() => setFormTerbuka(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <Notif notif={notif} />

            <div className="grid md:grid-cols-2 gap-4">
              <Kolom label="Nama produk">
                <input name="name" value={form.name} onChange={ubahForm} required className={kelasInput} />
              </Kolom>
              <Kolom label="Slug (kosongkan agar otomatis)">
                <input name="slug" value={form.slug} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Merek">
                <select name="brand_id" value={form.brand_id} onChange={ubahForm} required className={kelasInput}>
                  <option value="">Pilih merek</option>
                  {daftarMerek.map(([id, nama]) => (
                    <option key={id} value={id}>{nama}</option>
                  ))}
                </select>
              </Kolom>
              <Kolom label="Harga (Rp)">
                <input name="base_price" type="number" min="0" value={form.base_price} onChange={ubahForm} required className={kelasInput} />
              </Kolom>
              <Kolom label="Garansi">
                <input name="warranty_info" value={form.warranty_info} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Link gambar">
                <input name="image_url" value={form.image_url} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Warna">
                <input name="color_name" value={form.color_name} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Penyimpanan (GB)">
                <input name="storage_gb" type="number" min="0" value={form.storage_gb} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Stok (unit)">
                <input name="stock" type="number" min="0" value={form.stock} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="RAM (GB)">
                <input name="ram_gb" type="number" min="0" value={form.ram_gb} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Chipset">
                <input name="chipset" value={form.chipset} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Baterai (mAh)">
                <input name="battery_mah" type="number" min="0" value={form.battery_mah} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Kamera utama">
                <input name="main_camera" value={form.main_camera} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <Kolom label="Ukuran layar">
                <input name="screen_size" value={form.screen_size} onChange={ubahForm} className={kelasInput} />
              </Kolom>
              <label className="flex items-center gap-2 text-sm text-gray-600 mt-6">
                <input name="is_featured" type="checkbox" checked={form.is_featured} onChange={ubahForm} className="h-4 w-4 accent-purple-600" />
                Tampilkan sebagai produk unggulan
              </label>
            </div>

            <div className="mt-4">
              <Kolom label="Deskripsi">
                <textarea name="description" value={form.description} onChange={ubahForm} rows="3" className={kelasInput} />
              </Kolom>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={menyimpan}
                className="flex-1 bg-purple-600 text-white py-3 rounded-lg disabled:opacity-60"
              >
                {menyimpan ? "Menyimpan..." : "Simpan"}
              </button>
              <button
                type="button"
                onClick={() => setFormTerbuka(null)}
                className="flex-1 border py-3 rounded-lg"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminStok;
