import { useContext } from "react";
import { CartContext } from "../context/cartcontext";
import { formatRupiah } from "../utils/produk";


function Cart() {
  const { cart, setCart } = useContext(CartContext);

  const removeFromCart = (index) => {
  setCart(cart.filter((_, i) => i !== index));
  };

  const totalHarga = cart.reduce(
    (jumlah, produk) => jumlah + Number(produk.price || 0),
    0
  );

  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold text-blue-600 mb-6">
        Shopping Cart
      </h1>

      {cart.length > 0 && (
        <p className="mb-6 text-xl font-semibold">
          Total harga: {formatRupiah(totalHarga)}
        </p>
      )}

      {cart.length === 0 ? (
        <p>Keranjang masih kosong.</p>
      ) : (
        cart.map((product, index) => (
          <div
            key={index}
            className="border p-4 rounded-lg mb-4"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-32 h-32 object-cover rounded-lg mb-3"
            />

            <h2 className="text-xl font-semibold">
              {product.name}
            </h2>

            <p className="mb-6">
              Total Produk: {cart.length}
            </p>

            <p>{formatRupiah(product.price)}</p>  
            
            <p>Kategori: {product.category}</p>

            <p>RAM: {product.ram}</p>

            <p>Storage: {product.storage}</p>

            <p>⭐ {product.rating}</p>

            <button onClick={() => removeFromCart(index)} className="mt-3 bg-red-500 text-white px-4 py-2 rounded">
              Hapus
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default Cart;