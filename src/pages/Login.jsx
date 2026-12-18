
import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { useAuth } from "../context/AuthContext";

const loginSchema = yup.object({
  username: yup.string().required("Username is required"),
  password: yup.string().required("Password is required"),
  role: yup.string().required("Please select a role"),
});

function Login({ onLoginSuccess }) {
  const { login, loading, error } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      role: "customer",
    },
  });

  const onSubmit = async (data) => {
    const result = await login(data.username, data.password);

    if (result.success) {
      onLoginSuccess(data.role);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">

        {/* Left Section */}
        <div className="hidden md:flex bg-orange-500 text-white p-12 flex-col justify-between">
          <div>
            <h1 className="text-4xl font-bold">
              🍴 FoodieHub
            </h1>

            <h2 className="text-3xl font-bold mt-16 leading-snug">
              Good Food Brings People Together
            </h2>

            <p className="mt-5 text-orange-50 text-lg">
              Discover delicious food, explore restaurants,
              and enjoy convenient food delivery.
            </p>
          </div>

          <p className="text-orange-100 text-sm">
            Your favourite meals, just a few clicks away.
          </p>
        </div>

        {/* Right Section */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="md:hidden text-3xl font-bold text-orange-600 mb-8">
            🍴 FoodieHub
          </div>

          <h2 className="text-3xl font-bold text-gray-900">
            Welcome Back!
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Login to continue to your account.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Select Your Role
              </label>

              <select
                {...register("role")}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-orange-400"
              >
                <option value="customer">Customer</option>
                <option value="restaurant">Restaurant Admin</option>
                <option value="delivery">Delivery Partner</option>
              </select>

              {errors.role && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Username
              </label>

              <input
                {...register("username")}
                placeholder="Enter username"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-400"
              />

              {errors.username && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.username.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-20 outline-none focus:ring-2 focus:ring-orange-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-orange-600 font-medium"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {errors.password && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* API Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-6 bg-orange-50 rounded-xl p-4">
            <p className="font-semibold text-gray-700 text-sm">
              Demo Credentials
            </p>

            <p className="text-sm text-gray-600 mt-2">
              Username: emilys
            </p>

            <p className="text-sm text-gray-600">
              Password: emilyspass
            </p>

            <p className="text-xs text-gray-500 mt-2">
              Use these credentials for all three demo roles.
            </p>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            Powered by DummyJSON Authentication API
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;