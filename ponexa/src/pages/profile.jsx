function Profile() {
  return (
    <div className="px-10 py-10">
      <h1 className="text-4xl font-bold text-blue-600 mb-6">
        My Profile
      </h1>

      <div className="border rounded-lg p-6 shadow-md max-w-md">
        <img
          src="https://via.placeholder.com/150"
          alt="Profile"
          className="w-32 h-32 rounded-full mx-auto mb-4"
        />

        <h2 className="text-2xl font-semibold text-center">
          cs
        </h2>

        <p className="text-center text-gray-600">
          cs@gmail.com
        </p>

        <p className="mt-2">
          Joined: December 2026
        </p>

        <p className="mt-4">
          Role: Customer
        </p>

        <button className="w-full mt-6 bg-blue-600 text-white py-2 rounded-lg">
          Edit Profile
        </button>
      </div>
    </div>
  );
}

export default Profile;