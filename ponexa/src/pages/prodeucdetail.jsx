import { useParams } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/cartcontext";
import axios from "axios";
import { petakanProduk } from "../utils/produk";
import { useEffect, useState } from "react";

function ProductDetail() {
  const [product, setProduct] = useState(null);
  const { id } = useParams();
  const { tambahKeKeranjang } = useContext(CartContext);
  const [menambah, setMenambah] = useState(false);
  const [pesan, setPesan] = useState("");

  useEffect(() => {
      axios
        .get(
          `https://capstone-ponexa-backend.vercel.app/api/products/${id}`
        )
        .then((response) => {
          setProduct(response.data.data);
          console.log(response.data.data);
        })
        .catch((error) => {
          console.log(error);
        });
    }, [id]);
      const addToCart = async () => {
      setMenambah(true);
      await tambahKeKeranjang(petakanProduk(product));
      setMenambah(false);
      setPesan("Produk ditambahkan ke keranjang.");
      };

      if (!product) {
      return <h1>Loading...</h1>;
    }

  return (
  <div className="px-4 py-6 sm:px-10 sm:py-10">
    <div className="grid md:grid-cols-2 gap-6 md:gap-10 items-center">
    <div>
    <img
      src={product.variants?.[0]?.image_url}
      alt={product.name}
      className="w-full max-w-xs rounded-lg mb-6"
    />
    </div>

    <div>

    <h1 className="text-3xl font-bold text-blue-600 sm:text-4xl">
      {product.name}
    </h1>

    <p className="mt-4 text-yellow-500">
      ⭐ {product.rating_avg}
    </p>

    <h2 className="mt-6 text-2xl font-semibold">
     Rp {Number(product.base_price).toLocaleString("id-ID")}
    </h2>

    <p className="mt-4 text-gray-600">
      {product.description}
    </p>

    <p className="text-sm text-gray-500 mt-2">
      {product.brand_name}
    </p>

    <p>
      RAM: {product.specs?.ram_gb} GB
    </p>

    <p>
      Storage:
      {" "}
      {product.variants?.[0]?.storage_gb
        ? `${product.variants[0].storage_gb} GB`
        : "-"}
    </p>

    <p>
      Chipset: {product.specs?.chipset}
    </p>

    <p>
      Baterai: {product.specs?.battery_mah} mAh
    </p>

    <p>
      Review: {product.review_count}
    </p>

    <p>
      Garansi: {product.warranty_info}
    </p>

      <button
        onClick={addToCart}
        disabled={menambah}
        className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg disabled:opacity-60"
      >
        {menambah ? "Menambahkan..." : "Tambah ke Keranjang"}
      </button>

      {pesan && <p className="mt-3 text-green-600">{pesan}</p>}

      </div>
    </div>
  </div>
);
}

export default ProductDetail;

      

