import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import { keluar } from "../utils/auth";
import { useAdmin } from "../utils/useAdmin";
import { formatRupiah } from "../utils/produk";
import {
  BATAS_STOK_MENIPIS,
  buatPesananContoh,
  daftarStokMenipis,
  deretHarian,
  formatPersen,
  formatTanggalPendek,
  hitungPeriode,
  hitungSumbuY,
  infoStatus,
  labelPeriode,
  normalisasiPesanan,
  persenPerubahan,
  produkTerlaris,
  ringkasan,
  saring,
  totalStok,
} from "../utils/dataadmin";

/* ---------------- Komponen kecil ---------------- */

const IKON = {
  kalender: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  unduh: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M7 10l5 5 5-5M12 15V3" />
    </>
  ),
  pengguna: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  dompet: (
    <>
      <rect x="1" y="4" width="22" height="16" rx="2" />
      <path d="M1 10h22" />
    </>
  ),
  tas: (
    <>
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
    </>
  ),
  ponsel: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 18h.01" />
    </>
  ),
  peringatan: (
    <>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  hati: (
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  ),
  kotak: (
    <>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
    </>
  ),
};

function Ikon({ nama, ukuran = 16 }) {
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {IKON[nama]}
    </svg>
  );
}

function Kartu({ children, className = "" }) {
  return (
    <div className={`border border-slate-200 rounded-xl bg-white p-5 ${className}`}>
      {children}
    </div>
  );
}

function Perubahan({ nilai, gelap = false }) {
  if (nilai === null) {
    return (
      <p className={`mt-1 text-xs ${gelap ? "text-purple-200" : "text-slate-400"}`}>
        Belum ada pembanding
      </p>
    );
  }
  const naik = nilai >= 0;
  const warna = gelap
    ? naik ? "text-green-300" : "text-red-300"
    : naik ? "text-green-600" : "text-red-500";

  return (
    <p className={`mt-1 text-xs ${warna}`}>
      {naik ? "↗" : "↘"} {formatPersen(nilai)}{" "}
      <span className={gelap ? "text-purple-200" : "text-slate-400"}>vs. periode lalu</span>
    </p>
  );
}

function KartuAngka({ judul, nilai, ikon, children }) {
  return (
    <Kartu>
      <div className="flex items-start justify-between">
        <p className="text-sm text-slate-500">{judul}</p>
        <span className="rounded-lg bg-purple-50 p-2 text-purple-600">
          <Ikon nama={ikon} ukuran={14} />
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold">{nilai}</p>
      {children}
    </Kartu>
  );
}

function BarisProduk({ gambar, nama, varian, lencana, kelasLencana }) {
  return (
    <li className="flex items-center gap-3">
      <img src={gambar} alt={nama} className="h-9 w-9 rounded-lg bg-slate-100 object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{nama}</p>
        <p className="truncate text-xs text-slate-400">{varian || "-"}</p>
      </div>
      <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${kelasLencana}`}>
        {lencana}
      </span>
    </li>
  );
}

function GrafikTren({ data }) {
  const lebarSvg = 640;
  const tinggiSvg = 220;
  const kiri = 64;
  const kanan = 16;
  const padAtas = 16;
  const padBawah = 30;
  const lebar = lebarSvg - kiri - kanan;
  const tinggi = tinggiSvg - padAtas - padBawah;

  const maks = Math.max(...data.map((d) => d.nilai), 0);
  const { langkah, puncak, jumlah } = hitungSumbuY(maks);

  const x = (i) => kiri + (data.length === 1 ? lebar / 2 : (i * lebar) / (data.length - 1));
  const y = (nilai) => padAtas + tinggi - (nilai / puncak) * tinggi;

  const garis = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(d.nilai)}`).join(" ");
  const area = `${garis} L${x(data.length - 1)},${padAtas + tinggi} L${x(0)},${padAtas + tinggi} Z`;
  const selang = Math.ceil(data.length / 7);

  return (
    <svg viewBox={`0 0 ${lebarSvg} ${tinggiSvg}`} className="h-auto w-full" role="img" aria-label="Grafik tren penjualan">
      {Array.from({ length: jumlah + 1 }, (_, t) => (
        <g key={t}>
          <line x1={kiri} x2={lebarSvg - kanan} y1={y(t * langkah)} y2={y(t * langkah)} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x={kiri - 8} y={y(t * langkah) + 3} textAnchor="end" fontSize="10" fill="#94a3b8">
            {`Rp${(t * langkah) / 1e6} jt`}
          </text>
        </g>
      ))}

      <path d={area} fill="#ede9fe" opacity="0.7" />
      <path d={garis} fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinejoin="round" />

      {data.map((d, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(d.nilai)} r={data.length > 10 ? 2.5 : 3.5} fill="#fff" stroke="#7c3aed" strokeWidth="2">
            <title>{`${d.tanggal}: ${formatRupiah(d.nilai)}`}</title>
          </circle>
          {i % selang === 0 && (
            <text x={x(i)} y={tinggiSvg - 8} textAnchor="middle" fontSize="10" fill="#94a3b8">
              {d.tanggal}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

/* ---------------- Halaman utama ---------------- */

function Admin() {
  const adalahAdmin = useAdmin();
  const navigate = useNavigate();

  const [produk, setProduk] = useState([]);
  const [pesananAsli, setPesananAsli] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [hari, setHari] = useState(7);
  const [semuaPesanan, setSemuaPesanan] = useState(false);
  const [sekarang] = useState(() => Date.now());

  // Ambil produk dan pesanan setelah terbukti admin
  useEffect(() => {
    if (!adalahAdmin) return;

    const ambilData = async () => {
      try {
        const respons = await api.get("/api/products");
        setProduk(respons.data.data);
      } catch (kesalahan) {
        console.log(kesalahan);
      }

      try {
        const respons = await api.get("/api/orders");
        setPesananAsli(normalisasiPesanan(respons));
      } catch (kesalahan) {
        console.warn("GET /api/orders gagal:", kesalahan.response?.status, kesalahan.response?.data);
      }

      setMemuat(false);
    };

    ambilData();
  }, [adalahAdmin]);

  // Jika pesanan dari back-end kosong, tampilkan data contoh
  const pakaiContoh = !memuat && pesananAsli.length === 0;

  const semua = useMemo(
    () => (pakaiContoh ? buatPesananContoh(produk, sekarang) : pesananAsli),
    [pakaiContoh, produk, pesananAsli, sekarang]
  );

  const data = useMemo(() => {
    const { mulai, akhir, mulaiLalu } = hitungPeriode(sekarang, hari);
    const periode = saring(semua, mulai, akhir);
    const urut = [...periode].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

    return {
      periode: urut,
      ringkas: ringkasan(periode),
      lalu: ringkasan(saring(semua, mulaiLalu, mulai)),
      tren: deretHarian(semua, mulai, hari),
      terlaris: produkTerlaris(periode, produk),
    };
  }, [semua, hari, sekarang, produk]);

  const stokMenipis = useMemo(() => daftarStokMenipis(produk), [produk]);

  const handleLogout = async () => {
    await keluar();
    navigate("/login");
  };

  const unduhLaporan = () => {
    const judul = ["Pesanan", "Pelanggan", "Produk", "Tanggal", "Jumlah", "Total", "Status"];
    const baris = data.periode.map((p) => [
      p.id,
      p.pelanggan,
      p.produk,
      formatTanggalPendek(p.tanggal),
      p.unit,
      p.total,
      infoStatus(p.status).label,
    ]);
    const csv = [judul, ...baris]
      .map((b) => b.map((sel) => `"${String(sel).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const alamat = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = alamat;
    tautan.download = `laporan-ponexa-${pakaiContoh ? "contoh-" : ""}${hari}-hari.csv`;
    tautan.click();
    URL.revokeObjectURL(alamat);
  };

  if (adalahAdmin === null) {
    return <p className="px-10 py-10">Memeriksa akses...</p>;
  }

  if (adalahAdmin === false) {
    return (
      <div className="px-10 py-10">
        <h1 className="text-3xl font-bold text-red-500">Akses ditolak</h1>
        <p className="mt-2 text-gray-600">Halaman ini hanya untuk akun admin.</p>
        <Link to="/home" className="mt-4 inline-block text-purple-600">← Kembali ke beranda</Link>
      </div>
    );
  }

  if (memuat) {
    return <p className="px-10 py-10">Memuat dashboard...</p>;
  }

  const { ringkas, lalu } = data;
  const barisPesanan = semuaPesanan ? data.periode.slice(0, 20) : data.periode.slice(0, 4);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-6xl px-8 py-6">
        {/* ---------- Header ---------- */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-purple-100 p-2 text-purple-600">
              <Ikon nama="ponsel" ukuran={18} />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight">Ponexa</p>
              <p className="text-[10px] font-semibold tracking-widest text-slate-400">ADMIN TOKO</p>
            </div>
          </div>

          <nav className="hidden gap-8 text-sm font-medium text-purple-600 md:flex">
            <a href="#ringkasan" className="hover:underline">Ringkasan</a>
            <a href="#pesanan" className="hover:underline">Pesanan</a>
            <a href="#produk" className="hover:underline">Produk</a>
          </nav>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold tracking-wider text-slate-500">ADMIN</span>
            <span className="rounded-lg bg-purple-50 p-2 text-purple-600">
              <Ikon nama="pengguna" ukuran={18} />
            </span>
          </div>
        </header>

        {/* ---------- Ringkasan ---------- */}
        <section id="ringkasan" className="scroll-mt-6">
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <Ikon nama="kalender" ukuran={14} />
              <select
                value={hari}
                onChange={(e) => setHari(Number(e.target.value))}
                className="bg-transparent outline-none"
              >
                <option value={7}>7 hari · {labelPeriode(sekarang, 7)}</option>
                <option value={30}>30 hari · {labelPeriode(sekarang, 30)}</option>
              </select>
            </label>

            <button
              onClick={unduhLaporan}
              className="flex items-center gap-2 rounded-lg bg-purple-700 px-4 py-2 text-sm font-medium text-white hover:bg-purple-800"
            >
              <Ikon nama="unduh" ukuran={14} />
              Unduh laporan
            </button>
          </div>

          {pakaiContoh && (
            <p className="mt-3 text-xs text-amber-600">
              Data pesanan dari /api/orders belum tersedia (kosong atau belum bisa diakses),
              jadi grafik dan tabel pesanan memakai data contoh.
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-purple-900 p-5 text-white">
              <div className="flex items-start justify-between">
                <p className="text-sm text-purple-200">Pendapatan bersih</p>
                <span className="rounded-lg bg-white/10 p-2">
                  <Ikon nama="dompet" ukuran={14} />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold">{formatRupiah(ringkas.pendapatan)}</p>
              <Perubahan gelap nilai={persenPerubahan(ringkas.pendapatan, lalu.pendapatan)} />
            </div>

            <KartuAngka judul="Pesanan masuk" nilai={ringkas.pesanan} ikon="tas">
              <Perubahan nilai={persenPerubahan(ringkas.pesanan, lalu.pesanan)} />
            </KartuAngka>

            <KartuAngka judul="Unit terjual" nilai={ringkas.unit} ikon="ponsel">
              <Perubahan nilai={persenPerubahan(ringkas.unit, lalu.unit)} />
            </KartuAngka>

            <KartuAngka judul="Produk stok menipis" nilai={stokMenipis.length} ikon="peringatan">
              <p className="mt-1 text-xs">
                {stokMenipis.length > 0 ? (
                  <span className="font-medium text-orange-500">Perlu restok</span>
                ) : (
                  <span className="font-medium text-green-600">Stok aman</span>
                )}{" "}
                <span className="text-slate-400">· ≤ {BATAS_STOK_MENIPIS} unit per produk</span>
              </p>
            </KartuAngka>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <Kartu className="lg:col-span-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">Tren penjualan</p>
                  <p className="text-xs text-slate-400">Pendapatan bersih per hari</p>
                </div>
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-purple-600" />
                  Pendapatan
                </span>
              </div>
              <div className="mt-4">
                <GrafikTren data={data.tren} />
              </div>
            </Kartu>

            <Kartu>
              <div className="flex items-start justify-between">
                <p className="font-semibold">Stok menipis</p>
                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-600">
                  {stokMenipis.length} produk
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Varian dengan stok {BATAS_STOK_MENIPIS} unit atau kurang.
              </p>

              {stokMenipis.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">Semua stok masih aman.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {stokMenipis.slice(0, 4).map((item) => (
                    <BarisProduk
                      key={`${item.nama}-${item.varian}`}
                      gambar={item.gambar}
                      nama={item.nama}
                      varian={item.varian}
                      lencana={`${item.stok} unit`}
                      kelasLencana="bg-orange-50 text-orange-600"
                    />
                  ))}
                </ul>
              )}

              <Link to="/admin/stok" className="mt-5 inline-block text-sm font-medium text-purple-600 hover:underline">
                Kelola stok →
              </Link>
            </Kartu>
          </div>
        </section>

        {/* ---------- Pesanan ---------- */}
        <section id="pesanan" className="mt-14 scroll-mt-6">
          <h2 className="text-3xl font-bold">Pesanan</h2>

          <Kartu className="mt-6 !p-0">
            <div className="flex items-start justify-between p-5">
              <div>
                <p className="font-semibold">Pesanan terbaru</p>
                <p className="text-xs text-slate-400">
                  {semuaPesanan ? "Pesanan dalam periode ini." : "Empat pesanan terakhir dalam periode ini."}
                </p>
              </div>
              <button
                onClick={() => setSemuaPesanan(!semuaPesanan)}
                className="text-sm font-medium text-purple-600 hover:underline"
              >
                {semuaPesanan ? "Ringkas ←" : "Semua pesanan →"}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Pesanan</th>
                    <th className="px-5 py-3 font-medium">Pelanggan</th>
                    <th className="px-5 py-3 font-medium">Produk</th>
                    <th className="px-5 py-3 font-medium">Tanggal</th>
                    <th className="px-5 py-3 font-medium">Total</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {barisPesanan.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-5 py-8 text-center text-slate-400">
                        Belum ada pesanan pada periode ini.
                      </td>
                    </tr>
                  )}
                  {barisPesanan.map((p, i) => {
                    const status = infoStatus(p.status);
                    return (
                      <tr key={`${p.id}-${i}`} className="border-t border-slate-100">
                        <td className="px-5 py-3 font-semibold text-purple-700">{p.id}</td>
                        <td className="px-5 py-3">{p.pelanggan}</td>
                        <td className="px-5 py-3">{p.produk}</td>
                        <td className="whitespace-nowrap px-5 py-3 text-slate-500">{formatTanggalPendek(p.tanggal)}</td>
                        <td className="whitespace-nowrap px-5 py-3 font-semibold">{formatRupiah(p.total)}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${status.kelas}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${status.titik}`} />
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
              <span>Menampilkan {barisPesanan.length} dari {data.periode.length} pesanan</span>
              {pakaiContoh && <span>Data contoh</span>}
            </div>
          </Kartu>
        </section>

        {/* ---------- Produk ---------- */}
        <section id="produk" className="mt-14 scroll-mt-6">
          <h2 className="text-3xl font-bold">Produk</h2>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="flex flex-wrap items-center gap-8 lg:col-span-2">
              {[
                { nilai: produk.length, label: "Produk tersimpan", ikon: "hati", warna: "bg-indigo-100 text-indigo-600" },
                { nilai: totalStok(produk), label: "Total stok", ikon: "kotak", warna: "bg-emerald-100 text-emerald-600" },
                { nilai: ringkas.unit, label: `Terjual (${hari} hari)`, ikon: "tas", warna: "bg-pink-100 text-pink-600" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className={`rounded-full p-3 ${item.warna}`}>
                    <Ikon nama={item.ikon} ukuran={18} />
                  </span>
                  <div>
                    <p className="text-2xl font-bold leading-tight">{item.nilai}</p>
                    <p className="text-xs text-slate-500">{item.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <Kartu>
              <div className="flex items-start justify-between">
                <p className="font-semibold">Terlaris</p>
                <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-600">
                  {data.terlaris.length} produk
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">Varian dengan penjualan tertinggi.</p>

              {data.terlaris.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">Belum ada penjualan pada periode ini.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {data.terlaris.map((item) => (
                    <BarisProduk
                      key={item.nama}
                      gambar={item.gambar}
                      nama={item.nama}
                      varian={item.varian}
                      lencana={`${item.unit} unit`}
                      kelasLencana="bg-purple-50 text-purple-700"
                    />
                  ))}
                </ul>
              )}

              <Link to="/admin/stok" className="mt-5 inline-block text-sm font-medium text-purple-600 hover:underline">
                Kelola stok →
              </Link>
            </Kartu>
          </div>
        </section>

        {/* ---------- Kaki halaman ---------- */}
        <footer className="mt-16 space-y-1 pb-6 text-sm">
          <Link to="/home" className="block text-slate-700 hover:underline">Kembali</Link>
          <button onClick={handleLogout} className="block text-red-600 hover:underline">
            Keluar dari akun
          </button>
        </footer>
      </div>
    </div>
  );
}

export default Admin;
