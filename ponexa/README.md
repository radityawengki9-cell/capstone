import products from "../Data/product";

function Compare() {
  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold text-blue-600 mb-6">
        Compare Products
      </h1>

      <div className="grid grid-cols-2 gap-6">
        {products.slice(0, 6).map((product) => (
          <div
            key={product.id}
            className="border p-4 rounded-lg shadow hover:shadow-xl transition duration-300"
          >
            <img
              src={product.image}
              alt={product.name}
              className="h-40 w-full object-cover rounded-lg mb-4"
            />

            <h2 className="text-xl font-semibold">
              {product.name}
            </h2>

            <p>{product.price}</p>

            <p>RAM: {product.ram}</p>

            <p>Storage: {product.storage}</p>

            <p>⭐ {product.rating}</p>

            <p>Kategori: {product.category}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Compare;