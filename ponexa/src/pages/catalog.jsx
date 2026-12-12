import ProductCard from "../components/productcart";
import products from "../Data/product";
import { useState } from "react";



function Catalog() {
    const [search,setSearch]=useState("");
    const [category, setCategory] = useState("All");

      const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

       const matchesCategory =
         category === "All" ||
         product.category === category;

       return matchesSearch && matchesCategory;
});
      

  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold mb-3">
        Catalog Smartphone
      </h1>

      <p className="text-gray-600 mb-6">
        Temukan smartphone terbaik sesuai kebutuhanmu.
      </p>

      <div className="flex gap-4 mb-6">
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
          <option value="Android">Android</option>
          <option value="iOS">iOS</option>
        </select>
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
      price={product.price}
      image={product.image} 
      rating={product.rating}
      />
   ))}
      </div>
    </div>
  );
}

export default Catalog;