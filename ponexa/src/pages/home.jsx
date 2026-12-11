import {Link} from "react-router-dom";



function Home() {
  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold text-blue-600">
        Home
      </h1>

      <p className="mt-4 text-gray-600">
        Welcome back to Ponexa.
      </p>

      <Link to="/catalog">
        <button className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg">
          Browse Products
        </button>
      </Link>
    </div>
  );
}

export default Home;