import ProductCard from "../components/productcart";
import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";



function Catalog() {
    const [search,setSearch]=useState("");
    const [category, setCategory] = useState("All");
    const [products, setProducts] = useState([]);

    useEffect(() => {
  axios
    .get("https://capstone-ponexa-backend.vercel.app/api/products")
    .then((response) => {
      setProducts(response.data.data);
      console.log(response.data);
    })
    .catch((error) => {
      console.log(error);
    });
}, []);

      const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesBrand =
        category === "All" ||
        product.brand_name === category;

      return matchesSearch && matchesBrand;
});
      

  return (
    <div className="px-10 py-10">
      <h1 className="text-5xl font-bold mb-3">
        Temukan Smartphone Pilihanmu
      </h1>

      <p className="text-gray-600 mb-8">
        Bandingkan, cari, dan pilih smartphone terbaik sesuai kebutuhanmu.
      </p>

      <div className="bg-white shadow rounded-xl p-4 mb-8 flex gap-4">
        <input
          type="text"
          placeholder="Cari produk..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-3 rounded-lg flex-1"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-3 rounded-lg"
        >
          <option value="All">All</option>
          <option value="Apple">Apple</option>
          <option value="Samsung">Samsung</option>
          <option value="Xiaomi">Xiaomi</option>
          <option value="OPPO">Oppo</option>
        </select>
        <Link
          to="/compare"
          className="bg-purple-600 text-white px-5 py-3 rounded-lg whitespace-nowrap hover:bg-purple-700 transition"
        >
          Bandingkan →
        </Link>
      </div>

      <p className="mb-6 text-gray-600">
        Ditemukan {filteredProducts.length} produk
      </p>

      {filteredProducts.length === 0 && (
     <p className="text-red-500 mb-4">
      Produk tidak ditemukan
    </p>
    )}


     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredProducts.map((product) => (
     <ProductCard
        key={product.id}
        id={product.id}
        name={product.name}
        image={product.variants?.[0]?.image_url}
        price={`Rp ${Number(product.base_price).toLocaleString("id-ID")}`}
        rating={product.rating_avg}
      />
   ))}
      </div>
    </div>
  );
}

export default Catalog;