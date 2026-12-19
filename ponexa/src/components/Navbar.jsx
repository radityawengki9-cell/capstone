import { Link, useLocation } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/cartcontext";
import { ThemeContext } from "../context/ThemeContext";
import logo from "../assets/logo.png";

// Ikon garis sederhana, warnanya mengikuti warna teks (mendukung mode gelap)
const IKON = {
  keranjang: (
    <>
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </>
  ),
  hati: (
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  ),
  pengguna: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
};

function Ikon({ nama }) {
  return (
    <svg
      width="22"
      height="22"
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

function Navbar() {

  const { darkMode, setDarkMode } = useContext(ThemeContext);
  const { cart } = useContext(CartContext);

  const location = useLocation();

    if (
    location.pathname === "/" ||
    location.pathname === "/landing" ||
    location.pathname === "/login" ||
    location.pathname === "/register"
    ) {
      return null;
    }

    // Tautan berbentuk ikon di sisi kanan Navbar
    const menuIkon = [
      { ke: "/cart", label: "Keranjang", ikon: "keranjang", jumlah: cart.length },
      { ke: "/favorit", label: "Favorit", ikon: "hati" },
      { ke: "/profile", label: "Profil", ikon: "pengguna" },
    ];

    return (
      <nav className={`px-4 py-3 sm:px-8 sm:py-4 shadow-sm ${darkMode ? "bg-gray-900 text-white" : "bg-white text-black"}`}>
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link to="/home" className="flex shrink-0 items-center gap-2">
            <img
              src={logo}
              alt="Ponexa"
              className={`h-8 w-auto sm:h-10 ${darkMode ? "rounded-lg bg-white p-1" : ""}`}
            />
            <span className="text-xl font-bold text-purple-600 sm:text-2xl">Ponexa</span>
          </Link>
          
          {/* Menu */}
          <div className="hidden md:flex gap-8 font-medium">
            <Link to="/home" className={`hover:text-purple-600 ${darkMode ? "text-white" : "text-black"}`}>
              Home
            </Link>

            <Link to="/catalog" className={`hover:text-purple-600 ${darkMode ? "text-white" : "text-black"}`}>
              Catalog
            </Link>
          </div>

          {/* Ikon Keranjang, Favorit, Profil + Mode gelap */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">

            {menuIkon.map((item) => (
              <Link
                key={item.ke}
                to={item.ke}
                title={item.label}
                aria-label={item.label}
                className={`relative rounded-lg p-1.5 transition sm:p-2 hover:text-purple-600 ${
                  darkMode ? "hover:bg-gray-800" : "hover:bg-purple-50"
                } ${location.pathname === item.ke ? "text-purple-600" : ""}`}
              >
                <Ikon nama={item.ikon} />

                {item.jumlah > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-purple-600 px-1 text-[10px] font-bold text-white">
                    {item.jumlah}
                  </span>
                )}
              </Link>
            ))}

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="ml-1 rounded-lg border px-2.5 py-1.5 sm:ml-2 sm:px-3 sm:py-2"
            >
              {darkMode ? "☀️" : "🌙"}
            </button>

          </div>

        </div>

        {/* Menu untuk layar kecil (menu utama disembunyikan di HP) */}
        <div className="mt-3 flex gap-6 text-sm font-medium md:hidden">
          <Link to="/home" className="hover:text-purple-600">Home</Link>
          <Link to="/catalog" className="hover:text-purple-600">Catalog</Link>
        </div>
      </nav>
    );
}

export default Navbar;
