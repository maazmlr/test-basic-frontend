import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Home: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="text-center">
      <h2 className="text-3xl font-extrabold text-gray-900">
        Welcome, {user?.name}!
      </h2>
      <p className="mt-2 text-sm text-gray-600">You are logged in.</p>
      <Link
        to="/tasks"
        className="mt-4 inline-block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Go to Task Lists
      </Link>
    </div>
  );
};

export default Home;
