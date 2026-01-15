import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <section className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
      <div className="max-w-md w-full text-center bg-white rounded-2xl shadow-sm p-8">
        <img
          src="/notfound.png"
          alt="Page not found"
          className="mx-auto mb-6 max-h-52 object-contain"
        />

        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Page Not Found
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          The page you’re looking for doesn’t exist or has been moved.
        </p>

        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-md"
        >
          Return to Home
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
