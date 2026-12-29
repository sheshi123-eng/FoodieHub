
import { useState } from "react";
import {
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import ContentStudio from "./pages/ContentStudio";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import DeliveryDashboard from "./pages/DeliveryDashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";
import { useCart } from "./context/useCart";
import { useAuth } from "./context/useAuth";

function AuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFFAF6]">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
        <p className="mt-4 text-sm font-medium text-gray-600">
          Verifying your session...
        </p>
      </div>
    </div>
  );
}

function CustomerLayout() {
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userName = user?.firstName || user?.username || "Guest";
  const initials = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const closeMenus = () => {
    setProfileOpen(false);
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? "bg-orange-50 text-orange-600"
        : "text-gray-600 hover:bg-gray-50 hover:text-orange-600"
    }`;

  return (
    <div className="min-h-screen bg-[#FFFAF6]">
      <nav className="sticky top-0 z-50 border-b border-orange-100/70 bg-white/95 shadow-[0_4px_24px_rgba(40,30,20,0.04)] backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              closeMenus();
              navigate("/");
            }}
            className="group flex shrink-0 items-center gap-3 text-left"
            aria-label="FoodieHub home"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-xl font-black text-white shadow-lg shadow-orange-200 transition-transform duration-200 group-hover:rotate-[-5deg] group-hover:scale-105">
              F
            </span>

            <span className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-gray-900 sm:text-2xl">
                Foodie<span className="text-orange-500">Hub</span>
              </span>
              <span className="hidden text-[9px] font-bold tracking-[0.23em] text-gray-400 sm:block">
                GOOD FOOD, GOOD MOOD
              </span>
            </span>
          </button>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-2 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/orders" className={navLinkClass}>
              My Orders
            </NavLink>
          </div>

          {/* Desktop actions */}
          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="group relative flex items-center gap-2.5 rounded-full border border-orange-100 bg-orange-50/70 px-4 py-2.5 text-sm font-bold text-gray-800 transition-all hover:border-orange-200 hover:bg-orange-100"
            >
              <svg
                className="h-5 w-5 text-orange-600 transition-transform group-hover:-translate-y-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              <span>View Cart</span>

              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-orange-500 px-1.5 text-xs font-extrabold text-white">
                {cartCount}
              </span>
            </button>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((previous) => !previous)}
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
                className="flex items-center gap-2.5 rounded-full border border-gray-100 bg-white py-1.5 pl-2 pr-3 transition-all hover:border-orange-200 hover:bg-orange-50/40"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-sm font-extrabold text-white shadow-sm">
                  {initials}
                </span>

                <span className="max-w-[110px] text-left">
                  <span className="block text-[10px] font-medium text-gray-400">
                    Welcome back
                  </span>
                  <span className="block truncate text-sm font-bold text-gray-800">
                    {userName}
                  </span>
                </span>

                <svg
                  className={`h-4 w-4 text-gray-400 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl shadow-gray-200/60">
                  <div className="border-b border-gray-100 bg-[#FFFAF6] px-5 py-4">
                    <p className="text-xs font-medium text-gray-400">
                      Signed in as
                    </p>
                    <p className="mt-1 truncate text-sm font-bold text-gray-900">
                      {userName}
                    </p>

                    {user?.email && (
                      <p className="mt-1 truncate text-xs text-gray-500">
                        {user.email}
                      </p>
                    )}
                  </div>

                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => {
                        closeMenus();
                        navigate("/profile");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                    >
                      <span className="text-lg">👤</span>
                      My Profile
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        closeMenus();
                        navigate("/orders");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                    >
                      <span className="text-lg">📦</span>
                      My Orders
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        closeMenus();
                        navigate("/cart");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
                    >
                      <span className="text-lg">🛍️</span>
                      View Cart
                    </button>

                    <div className="my-2 border-t border-gray-100" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-500 transition hover:bg-red-50"
                    >
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <path d="M16 17l5-5-5-5" />
                        <path d="M21 12H9" />
                      </svg>
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => {
                closeMenus();
                navigate("/cart");
              }}
              aria-label={`View cart, ${cartCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((previous) => !previous)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:bg-gray-50"
            >
              {mobileMenuOpen ? (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="border-t border-gray-100 bg-white px-5 pb-5 pt-3 md:hidden">
            <div className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                onClick={closeMenus}
                className={navLinkClass}
              >
                Home
              </NavLink>

              <NavLink
                to="/orders"
                onClick={closeMenus}
                className={navLinkClass}
              >
                My Orders
              </NavLink>

              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  navigate("/cart");
                }}
                className="flex items-center justify-between rounded-full px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-600"
              >
                <span>View Cart</span>
                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-600">
                  {cartCount} items
                </span>
              </button>

              <div className="my-2 border-t border-gray-100" />

              <div className="flex items-center gap-3 px-4 py-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 font-bold text-white">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Welcome back</p>
                  <p className="truncate text-sm font-bold text-gray-900">
                    {userName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  navigate("/profile");
                }}
                className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-gray-700 transition hover:bg-orange-50 hover:text-orange-600"
              >
                👤 My Profile
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-500 transition hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </nav>

      <Outlet />

      <Footer />
    </div>
  );
}

function App() {
  const { isAuthenticated, user, loading } = useAuth();
  const navigate = useNavigate();

  const getRoleHome = (role) => {
    if (role === "restaurant") return "/restaurant/dashboard";
    if (role === "delivery") return "/delivery/dashboard";
    return "/";
  };

  const handleLoginSuccess = (role) => {
    navigate(getRoleHome(role), { replace: true });
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={
          loading ? (
            <AuthLoading />
          ) : isAuthenticated && user ? (
            <Navigate to={getRoleHome(user.role)} replace />
          ) : (
            <Login onLoginSuccess={handleLoginSuccess} />
          )
        }
      />

      <Route element={<ProtectedRoute allowedRole="customer" />}>
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<Home />} />

          <Route
            path="/cart"
            element={
              <Cart
                onBack={() => navigate("/")}
                onCheckout={() => navigate("/checkout")}
              />
            }
          />

          <Route
            path="/checkout"
            element={
              <Checkout
                onBack={() => navigate("/cart")}
                onHome={() => navigate("/")}
              />
            }
          />

          <Route
            path="/orders"
            element={<Orders onBack={() => navigate("/")} />}
          />

          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRole="restaurant" />}>
        <Route
          path="/restaurant/dashboard"
          element={<RestaurantDashboard />}
        />

        <Route
          path="/restaurant/content"
          element={
            <div className="min-h-screen bg-[#FFFAF6]">
              <ContentStudio />
              <Footer />
            </div>
          }
        />
      </Route>

      <Route element={<ProtectedRoute allowedRole="delivery" />}>
        <Route
          path="/delivery/dashboard"
          element={<DeliveryDashboard />}
        />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={
              loading
                ? "/login"
                : isAuthenticated && user
                  ? getRoleHome(user.role)
                  : "/login"
            }
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
