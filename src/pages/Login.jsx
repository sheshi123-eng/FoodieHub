
import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuth } from "../context/useAuth";

const loginSchema = yup.object({
  email: yup
    .string()
    .email("Enter a valid email address")
    .required("Email address is required"),
  password: yup.string().required("Password is required"),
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
  });

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password);

    if (result.success) {
      onLoginSuccess(result.user.role);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:ring-4 ${
      hasError
        ? "border-red-300 focus:border-red-400 focus:ring-red-50"
        : "border-gray-200 focus:border-orange-400 focus:ring-orange-50"
    }`;

  return (
    <div className="min-h-screen bg-[#FFFAF6] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-orange-100/80 bg-white shadow-xl shadow-orange-100/40 md:grid-cols-2">

          {/* Left promotional section */}
          <div className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-500 via-orange-500 to-orange-600 p-10 text-white md:flex lg:p-14">
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-white/10" />
            <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-orange-400/30 blur-2xl" />

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-lg">
                  🍴
                </div>

                <span className="text-2xl font-extrabold tracking-tight">
                  FoodieHub
                </span>
              </div>

              <div className="mt-24">
                <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-50">
                  Delicious moments start here
                </span>

                <h1 className="mt-7 max-w-md text-4xl font-extrabold leading-tight tracking-tight lg:text-5xl">
                  Good food.
                  <br />
                  Great moments.
                  <br />
                  Delivered.
                </h1>

                <p className="mt-6 max-w-md text-base leading-8 text-orange-50/90">
                  Discover amazing restaurants, explore delicious menus, and
                  get your favourite meals delivered right to your doorstep.
                </p>
              </div>
            </div>

            <div className="relative z-10 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-xl">
                  🛵
                </div>

                <div>
                  <p className="font-bold">Your food journey begins here</p>
                  <p className="mt-1 text-xs text-orange-100">
                    Explore. Order. Enjoy.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Login section */}
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
            {/* Mobile brand */}
            <div className="mb-10 flex items-center gap-3 md:hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                🍴
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-gray-900">
                Foodie<span className="text-orange-500">Hub</span>
              </span>
            </div>

            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-wider text-orange-500">
                Welcome back
              </p>

              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Enter your credentials to continue exploring FoodieHub.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </span>

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email address"
                    aria-invalid={Boolean(errors.email)}
                    {...register("email")}
                    className={`${inputClass(errors.email)} pl-12`}
                  />
                </div>

                {errors.email && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Password
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={Boolean(errors.password)}
                    {...register("password")}
                    className={`${inputClass(errors.password)} pl-12 pr-20`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-orange-600 transition hover:text-orange-700"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Authentication error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
                >
                  <span className="text-lg">!</span>
                  <p>{error}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-4 text-sm font-bold text-white shadow-md shadow-orange-200/60 transition duration-200 hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <span>→</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-400">
              <span>🔒</span>
              Powered by FoodieHub Secure Authentication
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
