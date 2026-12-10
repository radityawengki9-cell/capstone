import { Link } from "react-router-dom";

function Landing() {
  return (
    <section className="px-10 py-20 text-center">
      <h1 className="text-5xl font-bold text-blue-600">
        Welcome to Ponexa
      </h1>

      <p className="mt-4 text-gray-600 text-lg">
        Find, compare, and buy the best gadgets
        for your needs.
      </p>

      <Link to="/catalog">
         <button className="mt-8 px-6 py-3 bg-blue-600 text-white rounded-lg">
           Explore Products
         </button>
      </Link>

      <div className="grid grid-cols-3 gap-6 mt-16">
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold">
            Smart Comparison
          </h2>

          <p className="mt-2 text-gray-600">
            Compare products easily.
          </p>
        </div>

        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold">
            Latest Gadgets
          </h2>

          <p className="mt-2 text-gray-600">
            Discover new technology.
          </p>
        </div>

        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold">
            Best Deals
          </h2>

          <p className="mt-2 text-gray-600">
            Get products at great prices.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Landing;