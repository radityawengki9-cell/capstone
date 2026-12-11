import { Link } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/cartcontext";

function Navbar() {
  const { cart } = useContext(CartContext);


  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-3xl font-bold text-blue-600">PONEXA</Link>

       <div className="flex gap-6 font-medium">
            <Link
              to="/"
              className="hover:text-blue-600 transition"
            >
              Landing
            </Link>

            <Link
              to="/home"
              className="hover:text-blue-600 transition"  >
              Home
            </Link>

            <Link
              to="/catalog"
              className="hover:text-blue-600 transition"
            >
              Catalog
            </Link>

            <Link
              to="/compare"
              className="hover:text-blue-600 transition"
            >
              Compare
            </Link>

            <Link
              to="/cart"
              className="hover:text-blue-600 transition"
            >
              Cart ({cart.length})
            </Link>

            <Link
              to="/login"
              className="hover:text-blue-600 transition"
            >
              Login
            </Link>

            <Link
              to="/profile"
              className="hover:text-blue-600 transition"
            >
              Profile
            </Link>
          </div>
      </div>
    </nav>
  );
}

export default Navbar;