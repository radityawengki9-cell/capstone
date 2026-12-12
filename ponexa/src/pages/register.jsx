import { Link } from "react-router-dom";

function Login() {
  return (
    <div className="grid md:grid-cols-2 min-h-screen">
      
      {/* Kiri */}
      <div className="bg-purple-600 text-white p-12 flex flex-col justify-center">
        <h1 className="text-3xl font-bold mb-8">
          Ponexa
        </h1>

        <h2 className="text-5xl font-bold leading-tight">
          Temukan gadget
          <br />
          yang tepat
          <br />
          untukmu.
        </h2>

        <p className="mt-6 text-purple-100">
          Mulai penjelajahan bersama Ponexa.
          Lebih mudah memilih, lebih nyaman berbelanja.
        </p>

        <div className="mt-10 space-y-4">
          <p>✅ Pilihan yang sesuai denganmu</p>
          <p>✅ Katalog produk lengkap</p>
          <p>✅ Bandingkan spesifikasi dengan mudah</p>
        </div>
      </div>

      {/* Kanan */}
      <div className="flex justify-center items-center bg-white">
        <div className="w-full max-w-md p-8">
          
          <p className="text-purple-600 font-semibold mb-2">
            AKUN PONEXA
          </p>

          <h1 className="text-3xl font-bold mb-6">
            Buat Akun Baru 
          </h1>

          <form className="flex flex-col gap-4">
            
            <input
              type="text"
              placeholder="Nama Lengkap"
              className="border p-3 rounded-lg"
            />
            
            <input
              type="email"
              placeholder="Email"
              className="border p-3 rounded-lg"
            />

            <input
              type="password"
              placeholder="Password"
              className="border p-3 rounded-lg"
            />

            <button
              type="submit"
              className="bg-purple-600 text-white p-3 rounded-lg"
            >
              Register
            </button>

            <p className="text-center mt-4">
              Sudah punya akun?{" "}
              <Link
                to="/register"
                className="text-purple-600 font-semibold hover:underline"
              >
                Login
              </Link>
            </p>

          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;