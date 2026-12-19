import { Link } from "react-router-dom";

function Landing() {
  return (
   <section className="px-4 py-10 sm:px-10 sm:py-20">
  <div className="grid md:grid-cols-2 gap-10 items-center min-h-screen">

    <div>
      <p className="text-sm text-purple-600 font-semibold">
        YOUR PHONE, YOUR WORLD
      </p>

      <h1 className="text-4xl font-bold mt-4 sm:text-5xl md:text-6xl">
        Duniamu, dalam{" "}
        <span className="text-purple-600">
          genggaman.
        </span>
      </h1>

      <p className="mt-6 text-gray-600">
        Selamat datang di Ponexa.
        Temukan inspirasi dan pilihan smartphone
        untuk menemani setiap sisi duniamu.
      </p>

      <Link to="/login">
        <button className="mt-8 bg-black text-white px-6 py-3 rounded-lg">
          Jelajahi Ponexa →
        </button>
      </Link>
    </div>

    <div className="bg-purple-100 rounded-3xl h-[500px] flex items-center justify-center">
      Smartphone Image
    </div>

  </div>
</section>
  );
}

export default Landing;