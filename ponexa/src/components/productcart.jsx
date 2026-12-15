import { Link } from "react-router-dom";
import { useFavorit } from "../utils/favorit";

function ProductCard({ id, name, price, image, rating }) {
  const { apakahFavorit, toggleFavorit } = useFavorit();
  const favorit = apakahFavorit(id);

  return (
    <div className="relative border rounded-xl p-4 shadow hover:shadow-2xl hover:-translate-y-1 transition duration-300 bg-white">
      <button
        onClick={() => toggleFavorit({ id, name, price, image, rating })}
        aria-label={favorit ? "Hapus dari favorit" : "Tambah ke favorit"}
        className="absolute top-6 right-6 bg-white/90 rounded-full w-9 h-9 flex items-center justify-center shadow"
      >
        {favorit ? "❤️" : "🤍"}
      </button>

      <img src={image} alt={name} className="h-40 w-full object-cover rounded-lg mb-4" />

      <h2 className="text-xl font-semibold">
        {name}
      </h2>

      <p className="text-purple-600 font-bold mt-2">
        {price}
      </p>

      <p className="text-yellow-500 mt-2">
        ⭐ {rating}
      </p>

      <Link to={`/product-detail/${id}`}>
        <button className="w-full mt-4 bg-purple-600 text-white py-2 rounded-lg">
          Lihat Detail
        </button>
      </Link>
    </div>
  );
}

export default ProductCard;
