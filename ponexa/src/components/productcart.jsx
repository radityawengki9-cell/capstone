import { Link } from "react-router-dom";


function ProductCard({ id,name, price,image,rating }) {
  return (
    <div className="border rounded-xl p-4 shadow hover:shadow-xl transition duration-300">
      <img src={image} alt={name} className="h-40 w-full object-cover rounded-lg mb-4" />

      <h2 className="text-xl font-semibold">
        {name}
      </h2>

      <p className="text-blue-600 font-bold mt-2">
        {price}
      </p>

      <p className="text-yellow-500 mt-2">
         ⭐ {rating}
      </p>


     <Link to={`/product-detail/${id}`}>
      <button className="w-full mt-4 bg-blue-600 text-white py-2 rounded-lg">
        Lihat Detail
      </button> 
    </Link>
    </div>
  );
}

export default ProductCard;
