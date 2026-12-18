import logo from "../assets/logo.png";
/* ============================================================
   DATA FOOTER
   (Jika memakai react-router, ganti <a href> menjadi <Link to>)
   ============================================================ */
import { useLocation } from "react-router-dom";

const KOLOM_LINK = [
  {
    judul: "Jelajahi",
    tautan: [
      { label: "Semua HP", href: "/katalog" },
      { label: "Masuk pilihan", href: "/katalog?urut=pilihan" },
      { label: "Promo terbaru", href: "/promo" },
      { label: "Aksesori", href: "/aksesori" },
    ],
  },
  {
    judul: "Layanan pelanggan",
    tautan: [
      { label: "Pusat bantuan", href: "/bantuan" },
      { label: "Lacak pesanan", href: "/lacak-pesanan" },
      { label: "Pengiriman & retur", href: "/pengiriman-retur" },
      { label: "Garansi produk", href: "/garansi" },
    ],
  },
  {
    judul: "Tentang kami",
    tautan: [
      { label: "Tentang Ponexa", href: "/tentang" },
      { label: "Hubungi kami", href: "/kontak" },
      { label: "Tulisan terbaru", href: "/blog" },
      { label: "Pusat berita", href: "/berita" },
    ],
  },
];

const METODE_PEMBAYARAN = ["BCA", "Mandiri", "QRIS", "GoPay"];

const TAUTAN_BAWAH = [
  { label: "Kebijakan privasi", href: "/privasi" },
  { label: "Syarat & ketentuan", href: "/syarat-ketentuan" },
];

/* ============================================================
   KOMPONEN FOOTER
   ============================================================ */

function Footer() {

const location = useLocation();

if (
  location.pathname === "/" ||
  location.pathname === "/landing" ||
  location.pathname === "/login" ||
  location.pathname === "/register"
) {
  return null;
}




  const tahun = new Date().getFullYear();

  return (
    <footer className="bg-[#1f1b2e] text-gray-400">
      <div className="mx-auto max-w-7xl px-6 pb-6 pt-12 lg:px-10">
        {/* ---------- BAGIAN ATAS: MEREK + KOLOM TAUTAN ---------- */}
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          {/* Merek */}
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Ponexa" className="h-10 w-auto rounded-lg bg-white p-1" />
              <h2 className="text-xl font-bold text-white">Ponexa</h2>
            </div>
            <p className="mt-1 text-xs text-gray-300">Your Phone, Your World</p>
            <p className="mt-4 max-w-xs text-xs leading-relaxed">
              Tampilan perangkat yang tepat untuk cerita, karya, dan
              keseharianmu.
            </p>
            <p className="mt-6 text-xs text-gray-500">Terbuat dengan sayang.</p>
          </div>

          {/* Kolom tautan */}
          {KOLOM_LINK.map((kolom) => (
            <nav key={kolom.judul} aria-label={kolom.judul}>
              <h3 className="text-xs font-semibold text-white">{kolom.judul}</h3>
              <ul className="mt-4 space-y-3">
                {kolom.tautan.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-xs transition hover:text-white"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* ---------- PEMBAYARAN ---------- */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[11px] text-gray-500">Pembayaran mudah & aman</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {METODE_PEMBAYARAN.map((metode) => (
                <span
                  key={metode}
                  className="rounded bg-white/10 px-3 py-1 text-[10px] font-semibold text-gray-200"
                >
                  {metode}
                </span>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-gray-500 md:max-w-xs md:text-right">
            Selalu siap menemani. Pilihanmu, kami bantu dengan sepenuh hati.
          </p>
        </div>

        {/* ---------- BARIS PALING BAWAH ---------- */}
        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 text-[11px] text-gray-500 md:flex-row md:items-center md:justify-between">
          <p>© {tahun} Ponexa. Seluruh hak dilindungi.</p>

          <ul className="flex gap-5">
            {TAUTAN_BAWAH.map((item) => (
              <li key={item.label}>
                <a href={item.href} className="transition hover:text-white">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default Footer;