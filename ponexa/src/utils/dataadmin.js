// Fungsi bantu untuk dashboard admin: pesanan, periode, ringkasan, dan data contoh.

export const HARI = 24 * 60 * 60 * 1000;
export const BATAS_STOK_MENIPIS = 5;

/* ---------------- Status pesanan ---------------- */

const INFO_STATUS = {
  pending: { label: "Menunggu bayar", kelas: "bg-orange-50 text-orange-600", titik: "bg-orange-400" },
  processing: { label: "Diproses", kelas: "bg-violet-50 text-violet-700", titik: "bg-violet-500" },
  shipped: { label: "Dikirim", kelas: "bg-blue-50 text-blue-700", titik: "bg-blue-500" },
  completed: { label: "Selesai", kelas: "bg-green-50 text-green-700", titik: "bg-green-500" },
  cancelled: { label: "Dibatalkan", kelas: "bg-red-50 text-red-600", titik: "bg-red-400" },
};

const ALIAS_STATUS = {
  unpaid: "pending",
  menunggu: "pending",
  paid: "processing",
  diproses: "processing",
  dikirim: "shipped",
  selesai: "completed",
  delivered: "completed",
  done: "completed",
  canceled: "cancelled",
  dibatalkan: "cancelled",
};

export function kunciStatus(status) {
  const kecil = String(status || "").toLowerCase();
  return ALIAS_STATUS[kecil] || kecil || "processing";
}

export function infoStatus(status) {
  const kunci = kunciStatus(status);
  return (
    INFO_STATUS[kunci] || {
      label: kunci.charAt(0).toUpperCase() + kunci.slice(1),
      kelas: "bg-slate-100 text-slate-600",
      titik: "bg-slate-400",
    }
  );
}

/* ---------------- Pesanan dari back-end ---------------- */

// Mengubah respons GET /api/orders menjadi bentuk yang seragam.
// Dibuat toleran karena bentuk datanya belum dipastikan.
export function normalisasiPesanan(respons) {
  const isi = respons?.data;
  const daftar = Array.isArray(isi) ? isi : isi?.data ?? isi?.orders ?? [];
  if (!Array.isArray(daftar)) return [];

  return daftar
    .map((p, indeks) => {
      const daftarItem = p.items || p.order_items || [];
      const item = daftarItem[0] || {};
      const unit =
        daftarItem.reduce((total, i) => total + Number(i.quantity ?? i.qty ?? 1), 0) || 1;

      return {
        id: p.order_number || p.code || p.id || indeks + 1,
        pelanggan: p.customer_name || p.user_name || p.user?.name || p.customer?.name || "-",
        produk: item.product_name || item.name || item.product?.name || p.product_name || "-",
        tanggal: p.created_at || p.createdAt || p.date,
        total: Number(p.total_price ?? p.total_amount ?? p.total ?? p.grand_total ?? 0),
        status: String(p.status || "").toLowerCase(),
        unit,
      };
    })
    .filter((p) => p.tanggal && !Number.isNaN(new Date(p.tanggal).getTime()));
}

/* ---------------- Data contoh ---------------- */

const PELANGGAN = ["Nadia Putri", "Rizky Pratama", "Ayu Lestari", "Dimas Saputra", "Salsa Rahma", "Fajar Nugroho"];
const URUTAN_STATUS = ["processing", "shipped", "completed", "pending", "completed", "completed"];

// Membuat pesanan contoh dari produk asli, selalu sama setiap kali dibuka
export function buatPesananContoh(daftarProduk, sekarang) {
  if (!daftarProduk.length) return [];

  return Array.from({ length: 120 }, (_, i) => {
    const produk = daftarProduk[(i * 3 + 1) % daftarProduk.length];
    const harga = Number(produk.variants?.[0]?.price ?? produk.base_price);
    const unit = i % 5 === 0 ? 2 : 1;
    const hariLalu = Math.floor((i * 58) / 120);
    const jamLalu = (i * 7) % 12;

    return {
      id: `#PX-${1048 - i}`,
      pelanggan: PELANGGAN[i % PELANGGAN.length],
      produk: produk.name,
      tanggal: new Date(sekarang - hariLalu * HARI - jamLalu * 3600000).toISOString(),
      total: harga * unit,
      status: URUTAN_STATUS[i % URUTAN_STATUS.length],
      unit,
    };
  });
}

/* ---------------- Periode dan ringkasan ---------------- */

export function hitungPeriode(sekarang, hari) {
  const hariIni = new Date(sekarang);
  hariIni.setHours(0, 0, 0, 0);
  const akhir = hariIni.getTime() + HARI;
  const mulai = akhir - hari * HARI;
  return { mulai, akhir, mulaiLalu: mulai - hari * HARI };
}

export function labelPeriode(sekarang, hari) {
  const akhir = new Date(sekarang);
  akhir.setHours(0, 0, 0, 0);
  const mulai = new Date(akhir.getTime() - (hari - 1) * HARI);
  const format = (d) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  return `${format(mulai)} – ${format(akhir)} ${akhir.getFullYear()}`;
}

export function saring(pesanan, mulai, akhir) {
  return pesanan.filter((p) => {
    const waktu = new Date(p.tanggal).getTime();
    return waktu >= mulai && waktu < akhir;
  });
}

export function ringkasan(daftar) {
  const aktif = daftar.filter((p) => kunciStatus(p.status) !== "cancelled");
  return {
    pendapatan: aktif.reduce((total, p) => total + p.total, 0),
    pesanan: daftar.length,
    unit: aktif.reduce((total, p) => total + p.unit, 0),
  };
}

export function persenPerubahan(sekarang, sebelumnya) {
  if (!sebelumnya) return null;
  return ((sekarang - sebelumnya) / sebelumnya) * 100;
}

export function formatPersen(nilai) {
  const tanda = nilai >= 0 ? "+" : "";
  return `${tanda}${nilai.toFixed(1).replace(".", ",")}%`;
}

export function formatTanggalPendek(tanggal) {
  return new Date(tanggal).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Pendapatan per hari untuk grafik tren
export function deretHarian(daftar, mulai, hari) {
  const aktif = daftar.filter((p) => kunciStatus(p.status) !== "cancelled");

  return Array.from({ length: hari }, (_, i) => {
    const awal = mulai + i * HARI;
    const nilai = aktif
      .filter((p) => {
        const waktu = new Date(p.tanggal).getTime();
        return waktu >= awal && waktu < awal + HARI;
      })
      .reduce((total, p) => total + p.total, 0);

    return {
      nilai,
      tanggal: new Date(awal).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
    };
  });
}

// Sumbu Y grafik dalam kelipatan juta rupiah
export function hitungSumbuY(maks) {
  const kandidat = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000].map((x) => x * 1e6);
  const langkah = kandidat.find((k) => k * 4 >= maks) || kandidat[kandidat.length - 1];
  const jumlah = Math.max(1, Math.ceil(maks / langkah));
  return { langkah, puncak: langkah * jumlah, jumlah };
}

/* ---------------- Produk dan stok ---------------- */

export function labelVarian(varian) {
  if (!varian) return "";
  return [varian.storage_gb ? `${varian.storage_gb} GB` : "", varian.color_name]
    .filter(Boolean)
    .join(" · ");
}

export function daftarStokMenipis(daftarProduk) {
  return daftarProduk
    .flatMap((p) =>
      (p.variants || []).map((v) => ({
        nama: p.name,
        varian: labelVarian(v),
        gambar: v.image_url,
        stok: Number(v.stock ?? 0),
      }))
    )
    .filter((item) => item.stok <= BATAS_STOK_MENIPIS)
    .sort((a, b) => a.stok - b.stok);
}

export function totalStok(daftarProduk) {
  return daftarProduk.reduce(
    (total, p) =>
      total + (p.variants || []).reduce((sub, v) => sub + Number(v.stock ?? 0), 0),
    0
  );
}

export function produkTerlaris(pesanan, daftarProduk, jumlah = 3) {
  const peta = new Map();
  pesanan
    .filter((p) => kunciStatus(p.status) !== "cancelled")
    .forEach((p) => peta.set(p.produk, (peta.get(p.produk) || 0) + p.unit));

  return [...peta.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, jumlah)
    .map(([nama, unit]) => {
      const produk = daftarProduk.find((p) => p.name === nama);
      const varian = produk?.variants?.[0];
      return { nama, unit, varian: labelVarian(varian), gambar: varian?.image_url };
    });
}
