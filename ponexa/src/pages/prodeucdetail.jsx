import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/cartcontext";
import products from "../Data/product";

function ProductDetail() {
  const { id } = useParams();
  const { cart, setCart } = useContext(CartContext);

  const product = products.find(
    (item) => item.id === Number(id)
  );

  const addToCart = () => {
  setCart([...cart, product]);
  };

  return (
  <div className="px-10 py-10">
    <div className="grid md:grid-cols-2 gap-10 items-center">
    <div>
    <img
      src={product.image}
      alt={product.name}
      className="w-64 rounded-lg mb-6"
    />
    </div>

    <div>

    <h1 className="text-4xl font-bold text-blue-600">
      {product.name}
    </h1>

    <p className="mt-4 text-yellow-500">
      ⭐ {product.rating}
    </p>

    <h2 className="mt-6 text-2xl font-semibold">
      {product.price}
    </h2>

    <p className="mt-4 text-gray-600">
      {product.description}
    </p>

    <p className="mt-4">
      Kategori: {product.category}
    </p>

    <p>
      RAM: {product.ram}
    </p>

    <p>
      Storage: {product.storage}
    </p>

      <button onClick={addToCart} className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg">
        Tambah ke Keranjang
      </button>

      </div>
    </div>
  </div>
);
}

export default ProductDetail;

      

