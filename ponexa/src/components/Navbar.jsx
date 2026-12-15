import { Link } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/cartcontext";
import { useLocation, useNavigate } from "react-router-dom";
import { sudahLogin, keluar } from "../utils/auth";
import { ThemeContext } from "../context/ThemeContext";


function Navbar() {

  const { darkMode, setDarkMode } = useContext(ThemeContext);
  const { cart } = useContext(CartContext);

  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await keluar();
    navigate("/login");
  };

    if (
    location.pathname === "/" ||
    location.pathname === "/landing" ||
    location.pathname === "/login" ||
    location.pathname === "/register"
    ) {
      return null;
    }
    
    return (
      <nav className={`px-8 py-4 shadow-sm ${darkMode ? "bg-gray-900 text-white" : "bg-white text-black"}`}>
        <div className="flex items-center justify-between">

          {/* Logo */}
          <h1 className="text-2xl font-bold text-purple-600">
            Ponexa
          </h1>
          
          {/* Menu */}
          <div className="hidden md:flex gap-8 font-medium">
            <Link to="/home" className={`hover:text-purple-600 ${darkMode ? "text-white" : "text-black"}`}>
              Home
            </Link>

            <Link to="/catalog" className={`hover:text-purple-600 ${darkMode ? "text-white" : "text-black"}`}>
              Catalog
            </Link>

           

            
          </div>

          {/* Search + Menu */}
          <div className="flex items-center gap-4">

            

            <Link
              to="/cart"
              className="hover:text-purple-600"
            >
              Cart ({cart.length})
            </Link>
            <Link to="/favorit" className={`hover:text-purple-600 ${darkMode ? "text-white" : "text-black"}`}>
              Favorit
            </Link>

            <Link
              to="/profile"
              className="hover:text-purple-600"
            >
              Profile
            </Link>

          

            <button
            onClick={() => setDarkMode(!darkMode)}
            className="border px-3 py-2 rounded-lg"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          </div>

        </div>
      </nav>
    );

  
}

export default Navbar;