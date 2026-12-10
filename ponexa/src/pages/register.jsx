function Register() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-full max-w-md p-6 border rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-center mb-6">
          Register
        </h1>

        <form className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Username"
            className="border p-3 rounded"
          />

          <input
            type="email"
            placeholder="Email"
            className="border p-3 rounded"
          />

          <input
            type="password"
            placeholder="Password"
            className="border p-3 rounded"
          />

          <button
            type="submit"
            className="bg-blue-600 text-white p-3 rounded"
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;