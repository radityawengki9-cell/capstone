import logo from "../assets/logo.png";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

function Login() {

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");


  const navigate = useNavigate();

   const handleLogin = async (e) => {
      e.preventDefault();
      setError("");

      try {
        const response = await axios.post(
          "https://capstone-ponexa-backend.vercel.app/api/auth/login",
          {
            email,
            password,
          }
        );

        console.log(response.data);

        // Simpan token jika back-end mengirimkannya
        const token = response.data?.token || response.data?.data?.token;
        if (token) {
          localStorage.setItem("token", token);
        } else {
          console.warn("Token tidak ditemukan pada respons login");
        }
        localStorage.setItem("statusLogin", "true");

        navigate("/home");
      } catch (error) {
        console.log(error);
        setError("Email atau password salah");
      }
    };

  return (
    <div className="grid md:grid-cols-2 min-h-screen">
      
      {/* Kiri */}
      <div className="bg-purple-600 text-white p-6 sm:p-12 flex flex-col justify-center">
        <div className="mb-8 flex items-center gap-3">
          <img src={logo} alt="Ponexa" className="h-12 w-auto rounded-xl bg-white p-1.5" />
          <h1 className="text-3xl font-bold">Ponexa</h1>
        </div>

        <h2 className="text-3xl font-bold leading-tight sm:text-5xl">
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
            Selamat datang kembali
          </h1>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
          
           <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border p-3 rounded-lg"
            />
           
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border p-3 rounded-lg"
            />

            <button
              type="submit"
              className="bg-purple-600 text-white p-3 rounded-lg"
            >
              Login
            </button>
            
             {error && (
              <p className="text-red-500 text-sm">
                {error}
              </p>
            )}

            <p className="text-center mt-4">
              Belum punya akun?{" "}
              <Link
                to="/register"
                className="text-purple-600 font-semibold hover:underline"
              >
                Register
              </Link>
            </p>

          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;