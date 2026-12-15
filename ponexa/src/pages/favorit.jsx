import { Link } from "react-router-dom";
import ProductCard from "../components/productcart";
import { useFavorit } from "../utils/favorit";

function Favorit() {
  const { daftar } = useFavorit();

  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold text-blue-600 mb-6">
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
        <div className="grid md:grid-cols-4 gap-6">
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
