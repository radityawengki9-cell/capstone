import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="bg-white shadow-md">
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
              Cart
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