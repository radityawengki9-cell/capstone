import { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import { petakanProduk } from "../utils/produk";
 
/* ============================================================
   KONSTANTA & FUNGSI BANTU
   ============================================================ */
 
const JUMLAH_SLOT = 3;
 
// Daftar baris spesifikasi, dikelompokkan per bagian (sesuai desain).
// `kunci`  : nama properti di data produk (opsional, jika tidak ada tampil "-")
// `sorot`  : true => nilai tertinggi antar perangkat diberi highlight hijau
const BAGIAN_SPEK = [
  {
    judul: "Layar",
    baris: [
      { label: "Ukuran layar", kunci: "ukuranLayar" },
      { label: "Teknologi panel", kunci: "teknologiPanel" },
      { label: "Refresh rate", kunci: "refreshRate", sorot: true },
    ],
  },
  {
    judul: "Performa & penyimpanan",
    baris: [
      { label: "Chipset", kunci: "chipset" },
      { label: "RAM", kunci: "ram", sorot: true },
      { label: "Penyimpanan dipilih", kunci: "storage", sorot: true },
    ],
  },
  {
    judul: "Kamera belakang",
    baris: [
      { label: "Kamera utama", kunci: "kameraUtama", sorot: true },
      { label: "Ultrawide", kunci: "ultrawide", sorot: true },
      { label: "Telefoto optik", kunci: "telefoto", sorot: true },
    ],
  },
  {
    judul: "Baterai & pengisian",
    baris: [
      { label: "Kapasitas baterai", kunci: "baterai", sorot: true },
      { label: "Pengisian kabel maks.", kunci: "pengisian", sorot: true },
    ],
  },
  {
    judul: "Umum",
    baris: [
      { label: "Rating", kunci: "rating", sorot: true },
      { label: "Kategori", kunci: "category" },
    ],
  },
];
 
// Mengambil angka terbesar dari sebuah nilai (mis. "1–120 Hz" => 120,
// "Rp5.499.000" => 5499000, "4.000 mAh" => 4000). Mengembalikan null jika tidak ada angka.
function ambilAngka(nilai) {
  if (nilai === null || nilai === undefined) return null;
  if (typeof nilai === "number") return nilai;
 
  const teks = String(nilai)
    .replace(/\.(?=\d{3}(\D|$))/g, "") // hapus pemisah ribuan
    .replace(/,/g, "."); // koma desimal => titik
 
  const hasil = teks.match(/\d+(?:\.\d+)?/g);
  if (!hasil) return null;
  return Math.max(...hasil.map(Number));
}
 
function formatRupiah(nilai) {
  const angka = ambilAngka(nilai);
  if (angka === null) return "-";
  return "Rp" + angka.toLocaleString("id-ID");
}
 
// Brand diambil dari properti `brand`; jika tidak ada, pakai kata pertama nama produk.
function ambilBrand(produk) {
  if (produk.brand) return produk.brand;
  return String(produk.name || "Lainnya").split(" ")[0];
}
 
function ambilNilai(produk, kunci) {
  if (!produk) return "-";
  const nilai = produk[kunci];
  if (nilai === undefined || nilai === null || nilai === "") return "-";
  return String(nilai);
}
 
/* ============================================================
   KOMPONEN KECIL
   ============================================================ */
 
function KartuKosong({ onCari }) {
  return (
    <div className="flex flex-col rounded-2xl border border-dashed border-gray-300 bg-white p-4">
      <button
        onClick={onCari}
        className="flex aspect-square w-full items-center justify-center rounded-3xl bg-violet-50 text-5xl font-light text-gray-700 transition hover:bg-violet-100"
        aria-label="Tambah perangkat"
      >
        +
      </button>
      <div className="mt-auto pt-6">
        <button
          onClick={onCari}
          className="w-full rounded-lg border border-gray-300 py-2 text-xs font-medium hover:bg-gray-50"
        >
          Cari Perangkat
        </button>
      </div>
    </div>
  );
}
 
function KartuProduk({ produk, utama, onGanti, onHapus }) {
  const hargaNormal = produk.hargaAsli ?? produk.originalPrice;
 
  return (
    <div className="flex flex-col rounded-2xl border border-gray-200 bg-white p-4">
      <div className="mb-2 flex items-start justify-between">
        <span className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
          {ambilBrand(produk)}
        </span>
        <button
          onClick={onHapus}
          className="text-gray-400 hover:text-gray-700"
          aria-label={`Hapus ${produk.name}`}
        >
          ✕
        </button>
      </div>
 
      {produk.label && (
        <span className="mb-2 w-fit rounded bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-700">
          {produk.label}
        </span>
      )}
 
      <div className="mb-4 flex h-36 items-center justify-center rounded-lg bg-gray-100">
        <img
          src={produk.image}
          alt={produk.name}
          className="h-full w-full rounded-lg object-contain"
        />
      </div>
 
      <h3 className="text-sm font-bold">{produk.name}</h3>
      <p className="text-[11px] text-gray-500">
        {[produk.ram, produk.storage].filter(Boolean).join("/")}
        {produk.warna ? ` · ${produk.warna}` : ""}
      </p>
 
      {hargaNormal && (
        <p className="mt-1 text-[11px] text-gray-400 line-through">
          {formatRupiah(hargaNormal)}
        </p>
      )}
      <p className="text-base font-bold">{formatRupiah(produk.price)}</p>
 
      {produk.keunggulan && (
        <p className="mt-2 rounded bg-gray-100 px-2 py-1 text-[10px] text-gray-600">
          {produk.keunggulan}
        </p>
      )}
 
      <button
        onClick={onGanti}
        className={
          "mt-4 w-full rounded-lg py-2 text-xs font-medium transition " +
          (utama
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "border border-gray-300 hover:bg-gray-50")
        }
      >
        Ganti perangkat
      </button>
    </div>
  );
}
 
/* ============================================================
   KOMPONEN UTAMA
   ============================================================ */
 
function Compare() {
  // Slot perangkat yang dibandingkan: berisi id produk atau null
  const [products, setProducts] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanKesalahan, setPesanKesalahan] = useState("");
  const [slot, setSlot] = useState(Array(JUMLAH_SLOT).fill(null));
 
  // Slot yang sedang memilih perangkat (null = pemilih tertutup)
  const [slotAktif, setSlotAktif] = useState(null);
 
  // Daftar brand & penyimpanan dihitung dari data
  const daftarBrand = useMemo(() => {
    const hitung = {};
    products.forEach((p) => {
      const b = ambilBrand(p);
      hitung[b] = (hitung[b] || 0) + 1;
    });
    return hitung;
  }, [products]);
 
  const daftarPenyimpanan = useMemo(
    () => [...new Set(products.map((p) => p.storage).filter(Boolean))],
    [products]
  );
 
  // State filter
  const [brandDipilih, setBrandDipilih] = useState([]);
  const [hargaMin, setHargaMin] = useState("");
  const [hargaMaks, setHargaMaks] = useState("");
  const [penyimpanan, setPenyimpanan] = useState("Semua");

  // Ambil data produk dari back-end
  useEffect(() => {
    const ambilProduk = async () => {
      try {
        const respons = await api.get("/api/products");
        const daftar = respons.data.data.map(petakanProduk);
        setProducts(daftar);

        const awal = daftar.slice(0, JUMLAH_SLOT).map((p) => p.id);
        while (awal.length < JUMLAH_SLOT) awal.push(null);
        setSlot(awal);

        setBrandDipilih([...new Set(daftar.map((p) => ambilBrand(p)))]);
      } catch (kesalahan) {
        console.log(kesalahan);
        setPesanKesalahan("Data produk gagal dimuat, coba lagi nanti.");
      } finally {
        setSedangMemuat(false);
      }
    };
    ambilProduk();
  }, []);
 
  const resetFilter = () => {
    setBrandDipilih(Object.keys(daftarBrand));
    setHargaMin("");
    setHargaMaks("");
    setPenyimpanan("Semua");
  };
 
  const ubahBrand = (brand) => {
    setBrandDipilih((lama) =>
      lama.includes(brand) ? lama.filter((b) => b !== brand) : [...lama, brand]
    );
  };
 
  // Produk yang lolos filter (dipakai pada pemilih perangkat)
  const produkTerfilter = useMemo(() => {
    const min = ambilAngka(hargaMin);
    const maks = ambilAngka(hargaMaks);
 
    return products.filter((p) => {
      const harga = ambilAngka(p.price);
      if (!brandDipilih.includes(ambilBrand(p))) return false;
      if (min !== null && harga !== null && harga < min) return false;
      if (maks !== null && harga !== null && harga > maks) return false;
      if (penyimpanan !== "Semua" && p.storage !== penyimpanan) return false;
      return true;
    });
  }, [products, brandDipilih, hargaMin, hargaMaks, penyimpanan]);
 
  // Objek produk pada tiap slot
  const perangkat = slot.map((id) => products.find((p) => p.id === id) || null);
 
  const pilihPerangkat = (id) => {
    setSlot((lama) => lama.map((s, i) => (i === slotAktif ? id : s)));
    setSlotAktif(null);
  };
 
  const hapusSlot = (indeks) => {
    setSlot((lama) => lama.map((s, i) => (i === indeks ? null : s)));
  };
 
  // Menentukan sel mana yang bernilai tertinggi pada satu baris
  const cariTertinggi = (kunci) => {
    const angka = perangkat.map((p) => (p ? ambilAngka(p[kunci]) : null));
    const valid = angka.filter((a) => a !== null);
    if (valid.length < 2) return [];
    const maks = Math.max(...valid);
    if (valid.every((a) => a === maks)) return []; // semua sama, tidak perlu sorotan
    return angka.map((a) => a === maks);
  };
 
  if (sedangMemuat) {
    return <p className="px-10 py-10">Memuat data perbandingan...</p>;
  }
  if (pesanKesalahan) {
    return <p className="px-10 py-10 text-red-500">{pesanKesalahan}</p>;
  }

  const kelasKolom = "grid grid-cols-[minmax(84px,1.1fr)_repeat(3,minmax(0,1fr))]";
 
  return (
    <div className="min-h-screen bg-white px-6 py-8 lg:px-10">
      {/* ---------- BARIS ATAS: JUDUL + KARTU PERANGKAT ---------- */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="pr-4">
          <h1 className="text-3xl font-bold leading-tight">
            Tiga kandidat.
            <br />
            Satu pilihan.
          </h1>
          <p className="mt-4 text-xs text-gray-500">
            Lihat yang benar-benar penting, dari performa hingga daya tahan.
            Tanpa bolak-balik tab.
          </p>
 
          <button
            onClick={() => navigator.clipboard?.writeText(window.location.href)}
            className="mt-6 flex w-full items-center justify-between rounded-lg border border-gray-300 px-3 py-2 text-xs hover:bg-gray-50"
          >
            Bagikan perbandingan <span>↗</span>
          </button>
 
          <div className="mt-10">
            <p className="text-xs font-semibold text-violet-700">
              Pilih dengan lebih yakin
            </p>
            <p className="mt-2 text-[11px] text-gray-500">
              Angka tertinggi belum tentu paling cocok. Sesuaikan dengan
              kebutuhan dan anggaranmu.
            </p>
          </div>
        </div>
 
        {perangkat.map((produk, i) =>
          produk ? (
            <KartuProduk
              key={produk.id}
              produk={produk}
              utama={i === slotAktif}
              onGanti={() => setSlotAktif(i)}
              onHapus={() => hapusSlot(i)}
            />
          ) : (
            <KartuKosong key={`kosong-${i}`} onCari={() => setSlotAktif(i)} />
          )
        )}
      </div>
 
      {/* ---------- TABEL SPESIFIKASI + FILTER ---------- */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_240px]">
        {/* Tabel spesifikasi */}
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <div className="min-w-[440px]">
          <div className={`${kelasKolom} border-b border-gray-200 text-xs font-semibold`}>
            <div className="p-2 sm:p-4">Spesifikasi</div>
            {perangkat.map((p, i) => (
              <div key={i} className="break-words border-l border-gray-200 p-2 sm:p-4">
                {p ? p.name : "—"}
              </div>
            ))}
          </div>
 
          {BAGIAN_SPEK.map((bagian) => (
            <div key={bagian.judul}>
              <div className="bg-slate-100 px-4 py-2 text-[11px] font-semibold text-slate-600">
                {bagian.judul}
              </div>
 
              {bagian.baris.map((baris) => {
                const tertinggi = baris.sorot ? cariTertinggi(baris.kunci) : [];
                return (
                  <div
                    key={baris.kunci}
                    className={`${kelasKolom} border-b border-gray-100 text-xs`}
                  >
                    <div className="p-2 text-gray-500 sm:p-4">{baris.label}</div>
                    {perangkat.map((p, i) => (
                      <div key={i} className="min-w-0 border-l border-gray-100 p-1 sm:p-2">
                        <div
                          className={
                            "break-words rounded px-1.5 py-2 sm:px-2 " +
                            (tertinggi[i]
                              ? "bg-emerald-50 font-medium text-emerald-800"
                              : "")
                          }
                        >
                          {ambilNilai(p, baris.kunci)}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
          </div>
        </div>
 
        {/* Panel filter */}
        <aside className="h-fit rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Filter</h2>
            <button
              onClick={resetFilter}
              className="text-xs font-medium text-violet-700 hover:underline"
            >
              Reset
            </button>
          </div>
 
          <h3 className="mt-5 text-xs font-semibold">Merek</h3>
          <div className="mt-3 space-y-2">
            {Object.entries(daftarBrand).map(([brand, jumlah]) => (
              <label key={brand} className="flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={brandDipilih.includes(brand)}
                  onChange={() => ubahBrand(brand)}
                  className="h-4 w-4 accent-violet-600"
                />
                <span className="flex-1">{brand}</span>
                <span className="text-gray-400">{jumlah}</span>
              </label>
            ))}
          </div>
 
          <hr className="my-5" />
 
          <h3 className="text-xs font-semibold">Rentang harga</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="text-[10px] text-gray-500">
              Minimum
              <input
                type="number"
                min="0"
                value={hargaMin}
                onChange={(e) => setHargaMin(e.target.value)}
                placeholder="Rp0"
                className="mt-1 w-full rounded border border-gray-300 px-2 py-1.5 text-xs text-gray-900"
              />
            </label>
            <label className="text-[10px] text-gray-500">
              Maksimum
              <input
                type="number"
                min="0"
                value={hargaMaks}
                onChange={(e) => setHargaMaks(e.target.value)}
                placeholder="Rp15.000.000"
                className="mt-1 w-full rounded border border-gray-300 px-2 py-1.5 text-xs text-gray-900"
              />
            </label>
          </div>
 
          <hr className="my-5" />
 
          <h3 className="text-xs font-semibold">Penyimpanan</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {["Semua", ...daftarPenyimpanan].map((opsi) => (
              <button
                key={opsi}
                onClick={() => setPenyimpanan(opsi)}
                className={
                  "rounded px-3 py-1.5 text-[11px] font-medium transition " +
                  (penyimpanan === opsi
                    ? "bg-violet-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200")
                }
              >
                {opsi}
              </button>
            ))}
          </div>
 
          <div className="mt-6 rounded-lg bg-violet-50 p-3">
            <p className="text-xs font-semibold">Belanja tanpa ragu.</p>
            <p className="mt-1 text-[10px] text-gray-500">
              100% original & garansi resmi.
            </p>
          </div>
        </aside>
      </div>
 
      {/* ---------- PEMILIH PERANGKAT (MODAL) ---------- */}
      {slotAktif !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSlotAktif(null)}
        >
          <div
            className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Pilih perangkat</h2>
              <button
                onClick={() => setSlotAktif(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
 
            {produkTerfilter.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                Tidak ada perangkat yang sesuai filter. Coba reset filter.
              </p>
            ) : (
              <ul className="space-y-2">
                {produkTerfilter.map((p) => {
                  const sudahDipilih = slot.includes(p.id) && slot[slotAktif] !== p.id;
                  return (
                    <li key={p.id}>
                      <button
                        disabled={sudahDipilih}
                        onClick={() => pilihPerangkat(p.id)}
                        className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-2 text-left transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-12 w-12 rounded object-cover"
                        />
                        <span className="flex-1">
                          <span className="block text-sm font-medium">{p.name}</span>
                          <span className="block text-xs text-gray-500">
                            {formatRupiah(p.price)}
                          </span>
                        </span>
                        {sudahDipilih && (
                          <span className="text-[10px] text-gray-500">Sudah dipilih</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
 
export default Compare;
 