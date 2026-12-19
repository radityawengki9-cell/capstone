import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/api";
import { petakanProduk, formatRupiah } from "../utils/produk";
import ProductCard from "../components/productcart";


function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api
      .get("/api/products")
      .then((respons) => setProducts(respons.data.data.map(petakanProduk)))
      .catch((kesalahan) => console.log(kesalahan));
  }, []);

  const favoriteProducts = [...products]
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, 4);
  return (
    <div className="px-4 py-6 sm:px-10 sm:py-10">

      {/* Hero Banner */}
      <div className="bg-purple-100 rounded-3xl p-6 md:p-10 grid gap-8 md:grid-cols-2 items-center">
        <div>
          <p className="text-purple-600 font-semibold">
            SMARTPHONE COLLECTION
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mt-4">
            Upgrade Your
            Smartphone Today
          </h1>

          <p className="mt-4 text-gray-600">
            Temukan smartphone terbaik
            dengan harga terbaik.
          </p>

          <Link to="/catalog">
            <button className="mt-6 bg-purple-600 text-white px-6 py-3 rounded-lg">
              Jelajahi Pilihan →
            </button>
          </Link>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-xs h-56 md:h-72 bg-white rounded-3xl flex items-center justify-center">
            Smartphone Image
          </div>
        </div>
      </div>

      <div className="mt-16">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-6">
          <h2 className="text-2xl md:text-3xl font-bold">
            Favorit untuk keseharianmu
          </h2>

          <Link
            to="/catalog"
            className="text-purple-600 font-semibold"
          >
            Lihat semua →
          </Link>
        </div>

        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {favoriteProducts.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              price={formatRupiah(product.price)}
              image={product.image}
              rating={product.rating}
            />
          ))}
        </div>
      </div>

      <div className="bg-black text-white rounded-3xl mt-16 p-6 md:p-10">
        <h2 className="text-3xl md:text-4xl font-bold">
          Bandingkan HP Yang
          Ingin Kamu Beli
        </h2>

        <p className="mt-4 text-gray-300">
          Bandingkan spesifikasi, harga,
          dan rating produk dengan mudah.
        </p>

        <Link to="/compare">
          <button className="mt-6 bg-purple-600 px-6 py-3 rounded-lg">
            Mulai Membandingkan →
          </button>
        </Link>
      </div>

      <div className="mt-16">
          <h2 className="text-3xl font-bold mb-2">
            Belanja nyaman, tanpa ragu.
          </h2>

          <p className="text-gray-600 mb-8">
            Nikmati manfaat yang dirancang untuk pengalaman terbaik.
          </p>

          <div className="grid md:grid-cols-2 gap-6">

            <div className="border rounded-xl p-6">
              <h3 className="font-bold">
                Garansi Resmi Indonesia
              </h3>
              <p className="text-gray-600 mt-2">
                product 100% original dengan garansi resmi dari masing masing brand.
              </p>
            </div>

            <div className="border rounded-xl p-6">
              <h3 className="font-bold">
                Pengiriman aman
              </h3>
              <p className="text-gray-600 mt-2">
                Pesanan dikirim dengan aman.
              </p>
            </div>

            <div className="border rounded-xl p-6">
              <h3 className="font-bold">
                Pembayaran fleksibel
              </h3>
              <p className="text-gray-600 mt-2">
                Berbagai metode pembayaran.
              </p>
            </div>

            <div className="border rounded-xl p-6">
              <h3 className="font-bold">
                Bantuan dari ahliny
              </h3>
              <p className="text-gray-600 mt-2">
                Dukungan untuk menentukan pilihan.
              </p>
            </div>

          </div>
        </div>

     <div className="mt-16">
              <p className="text-gray-500 mb-6">
                Merek smartphone terpercaya
              </p>

              <div className="flex justify-between items-center flex-wrap gap-6">

                <Link
                  to="/catalog"
                  className="text-2xl font-semibold text-gray-500 hover:text-purple-600 transition"
                >
                  Apple
                </Link>

                <Link
                  to="/catalog"
                  className="text-2xl font-semibold text-gray-500 hover:text-purple-600 transition"
                >
                  Samsung
                </Link>

                <Link
                  to="/catalog"
                  className="text-2xl font-semibold text-gray-500 hover:text-purple-600 transition"
                >
                  Xiaomi
                </Link>

                <Link
                  to="/catalog"
                  className="text-2xl font-semibold text-gray-500 hover:text-purple-600 transition"
                >
                  Oppo
                </Link>

                <Link
                  to="/catalog"
                  className="text-2xl font-semibold text-gray-500 hover:text-purple-600 transition"
                >
                  Vivo
                </Link>

              </div>
            </div>
       

    

          

        

    </div>
  );
}

export default Home;