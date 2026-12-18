
import { Navigate, Outlet, Route, Routes, useNavigate } from "react-router-dom";

import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Login from "./pages/Login";
import ContentStudio from "./pages/ContentStudio";
import { useOrders } from "./context/OrderContext";
import { getContentItems } from "./services/contentService";

import ProtectedRoute from "./components/ProtectedRoute";

import { useCart } from "./context/CartContext";
import { useAuth } from "./context/AuthContext";
import localStorageService from "./services/localStorageService";

// Customer layout
function CustomerLayout() {
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    localStorageService.removeItem("foodiehub_role");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={() => navigate("/")}
            className="text-xl sm:text-2xl font-bold text-orange-600"
          >
            🍴 FoodieHub
          </button>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              onClick={() => navigate("/orders")}
              className="text-gray-700 font-medium text-sm sm:text-base"
            >
              My Orders
            </button>

            <button
              onClick={() => navigate("/cart")}
              className="bg-orange-500 text-white px-3 sm:px-5 py-2 rounded-lg hover:bg-orange-600 text-sm sm:text-base"
            >
              Cart ({cartCount})
            </button>

            <div className="hidden md:block text-sm text-gray-600">
              Hi, {user?.firstName || user?.username}
            </div>

            <button
              onClick={handleLogout}
              className="border border-red-500 text-red-500 px-3 py-2 rounded-lg hover:bg-red-50 text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <Outlet />
    </div>
  );
}

// Restaurant dashboard
function RestaurantDashboard() {
  const { user, logout } = useAuth();
  const { orders } = useOrders();
  const navigate = useNavigate();
  const contentItems = getContentItems();
  const publishedCount = contentItems.filter((item) => item.status === "published").length;
  const draftCount = contentItems.filter((item) => item.status === "draft").length;

  const handleLogout = () => {
    logout();
    localStorageService.removeItem("foodiehub_role");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <nav className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <button onClick={() => navigate("/")} className="text-xl font-extrabold text-orange-600">🍴 FoodieHub</button>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:block">Welcome, {user?.firstName || user?.username}</span>
            <button onClick={handleLogout} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Logout</button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-orange-500">Restaurant workspace</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Admin dashboard</h1>
            <p className="mt-2 text-sm text-slate-500">Manage restaurant operations and keep your customer-facing content up to date.</p>
          </div>
          <button onClick={() => navigate("/restaurant/content")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600">Manage website content <span>→</span></button>
        </div>

        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total orders", value: orders.length, note: "Orders recorded in this browser" },
            { label: "Content items", value: contentItems.length, note: "Website announcements and updates" },
            { label: "Published content", value: publishedCount, note: "Visible in the customer experience" },
            { label: "Drafts", value: draftCount, note: "Waiting for review or publishing" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-400">{stat.note}</p>
            </div>
          ))}
        </section>

        <section className="mt-7 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div><p className="text-sm font-semibold text-orange-500">Content operations</p><h2 className="mt-1 text-xl font-bold text-slate-900">Content Studio</h2><p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">Create announcements, update website copy, manage featured images and control publishing status from one place.</p></div>
              <span className="rounded-xl bg-orange-50 p-3 text-2xl">✍️</span>
            </div>
            <button onClick={() => navigate("/restaurant/content")} className="mt-6 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800">Open Content Studio →</button>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Quick checklist</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Before publishing</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex gap-2"><span className="text-emerald-600">✓</span> Check title and spelling</li>
              <li className="flex gap-2"><span className="text-emerald-600">✓</span> Use relevant, optimized imagery</li>
              <li className="flex gap-2"><span className="text-emerald-600">✓</span> Add search metadata</li>
              <li className="flex gap-2"><span className="text-emerald-600">✓</span> Preview before publishing</li>
            </ul>
          </div>
        </section>
        <p className="mt-6 text-xs text-slate-400">Portfolio demo: dashboard data and content are stored locally in the browser, not in a production database.</p>
      </main>
    </div>
  );
}

// Delivery dashboard
function DeliveryDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    localStorageService.removeItem("foodiehub_role");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-orange-600">
          🍴 FoodieHub
        </h1>

        <button
          onClick={handleLogout}
          className="border border-red-500 text-red-500 px-4 py-2 rounded-lg"
        >
          Logout
        </button>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <h2 className="text-3xl font-bold text-gray-800">
          Delivery Partner Dashboard
        </h2>

        <p className="text-gray-500 mt-2">
          Welcome, {user?.firstName || user?.username}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-8">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-semibold text-gray-600">Assigned Orders</h3>
            <p className="text-3xl font-bold text-orange-600 mt-3">0</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-semibold text-gray-600">
              Completed Deliveries
            </h3>
            <p className="text-3xl font-bold text-green-600 mt-3">0</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-semibold text-gray-600">Availability</h3>
            <p className="text-xl font-bold text-green-600 mt-3">Online</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-8 mt-8 shadow-sm">
          <h3 className="text-xl font-bold">Delivery Management</h3>
          <p className="text-gray-500 mt-2">
            Assigned orders, customer details and delivery status
            management will be implemented here.
          </p>
        </div>
      </main>
    </div>
  );
}

function App() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const savedRole = localStorageService.getItem(
    "foodiehub_role",
    "customer"
  );

  const getRoleHome = (role) => {
    if (role === "restaurant") return "/restaurant/dashboard";
    if (role === "delivery") return "/delivery/dashboard";
    return "/";
  };

  const handleLoginSuccess = (role) => {
    localStorageService.setItem("foodiehub_role", role);
    navigate(getRoleHome(role), { replace: true });
  };

  return (
    <Routes>
      {/* Login */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={getRoleHome(savedRole)} replace />
          ) : (
            <Login onLoginSuccess={handleLoginSuccess} />
          )
        }
      />

      {/* Customer routes */}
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
        </Route>
      </Route>

      {/* Restaurant route */}
      <Route element={<ProtectedRoute allowedRole="restaurant" />}>
        <Route
          path="/restaurant/dashboard"
          element={<RestaurantDashboard />}
        />
        <Route
          path="/restaurant/content"
          element={<ContentStudio />}
        />
      </Route>

      {/* Delivery route */}
      <Route element={<ProtectedRoute allowedRole="delivery" />}>
        <Route
          path="/delivery/dashboard"
          element={<DeliveryDashboard />}
        />
      </Route>

      {/* Unknown routes */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? getRoleHome(savedRole) : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
