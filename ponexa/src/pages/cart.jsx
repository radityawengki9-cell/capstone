function Cart() {
  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold text-blue-600">
        Shopping Cart
      </h1>

      <div className="mt-6 border p-4 rounded-lg">
        <h2 className="text-xl font-semibold">
          Samsung S25
        </h2>

        <p>Rp 15.000.000</p>
      </div>

      <button className="mt-6 bg-green-600 text-white px-6 py-3 rounded-lg">
        Checkout
      </button>
    </div>
  );
}

export default Cart;