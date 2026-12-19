import { Link } from "react-router-dom";
import ProductCard from "../components/productcart";
import { useFavorit } from "../utils/favorit";

function Favorit() {
  const { daftar } = useFavorit();

  return (
    <div className="px-4 py-6 sm:px-10 sm:py-10">
      <h1 className="text-3xl font-bold text-blue-600 mb-6 sm:text-4xl">
        Produk Favorit
      </h1>

      {daftar.length === 0 ? (
        <p>
          Belum ada produk favorit.{" "}
          <Link to="/catalog" className="text-purple-600 font-semibold">
            Jelajahi katalog →
          </Link>
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {daftar.map((produk) => (
            <ProductCard
              key={produk.id}
              id={produk.id}
              name={produk.name}
              price={produk.price}
              image={produk.image}
              rating={produk.rating}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Favorit;
