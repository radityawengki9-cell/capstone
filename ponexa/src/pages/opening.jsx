import logo from "../assets/logo.png";
    import { Link } from "react-router-dom";

function Opening() {
  return (
    <div className="h-screen flex flex-col bg-white">
      <div className="flex justify-end p-6">
        <Link
          to="/landing"
          className="text-gray-600 hover:text-black"
        >
          Lanjut →
        </Link>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center">
        <img src={logo} alt="Ponexa" className="h-28 w-auto" />

        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
          Ponexa
        </h1>

        <p className="mt-3 text-gray-500">
          Your Phone, Your World
        </p>
      </div>
    </div>
  );
}

export default Opening;