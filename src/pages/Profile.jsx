
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { useAuth } from "../context/useAuth";
import { useOrders } from "../context/useOrders";
import localStorageService from "../services/localStorageService";

function Profile() {
  const { user, updateUser, logout } = useAuth();
  const { orders } = useOrders();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
  });

  const userName = user?.firstName || user?.username || "User";
  const initials = `${user?.firstName?.charAt(0) || ""}${user?.lastName?.charAt(0) || ""}`.toUpperCase() || userName.charAt(0).toUpperCase();

  const role = localStorageService.getItem("foodiehub_role", "customer");

  const roleLabel = {
    customer: "Customer",
    restaurant: "Restaurant Admin",
    delivery: "Delivery Partner",
  };

  const deliveredOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  );

  const activeOrders = orders.filter(
    (order) =>
      !["delivered", "cancelled"].includes(order.status?.toLowerCase())
  );

  const totalSpent = deliveredOrders.reduce(
    (total, order) => total + Number(order.total || 0),
    0
  );

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveProfile = (event) => {
    event.preventDefault();

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    const email = formData.email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (typeof updateUser !== "function") {
      toast.error("Profile update is not available. Check AuthContext.");
      return;
    }

    setSaving(true);

    try {
      updateUser({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email,
      });

      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
    });

    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    localStorageService.removeItem("foodiehub_role");
    toast.success("You have been logged out.");
    navigate("/login", { replace: true });
  };

  return (
    <main className="min-h-screen bg-[#FFFAF6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page heading */}
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-500">
            Your Account
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Manage your personal information and track your FoodieHub activity.
          </p>
        </div>

        {/* Profile header */}
        <section className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
          <div className="h-32 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 sm:h-40" />

          <div className="px-5 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white bg-orange-100 text-3xl font-black text-orange-600 shadow-lg sm:h-28 sm:w-28">
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt={userName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                <div className="pb-1">
                  <h2 className="text-xl font-extrabold text-gray-900 sm:text-2xl">
                    {user?.firstName} {user?.lastName}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    @{user?.username}
                  </p>

                  <span className="mt-2 inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
                    {roleLabel[role] || "Customer"}
                  </span>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                >
                  <span>✏️</span>
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Orders",
              value: orders.length,
              icon: "📦",
              color: "bg-orange-50 text-orange-600",
            },
            {
              label: "Delivered",
              value: deliveredOrders.length,
              icon: "✅",
              color: "bg-green-50 text-green-600",
            },
            {
              label: "Active Orders",
              value: activeOrders.length,
              icon: "🚚",
              color: "bg-blue-50 text-blue-600",
            },
            {
              label: "Total Spent",
              value: `₹${totalSpent.toFixed(2)}`,
              icon: "💰",
              color: "bg-purple-50 text-purple-600",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-orange-100/70 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-500">
                  {stat.label}
                </p>

                <span className={`rounded-xl p-3 text-xl ${stat.color}`}>
                  {stat.icon}
                </span>
              </div>

              <p className="mt-4 text-2xl font-black text-gray-900">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Main content */}
        <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr]">

          {/* Personal information */}
          <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900">
                  Personal Information
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Your account details and contact information.
                </p>
              </div>

              <span className="rounded-xl bg-orange-50 p-3 text-xl">
                👤
              </span>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-7">
              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    First Name
                  </label>

                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:opacity-80"
                    placeholder="First name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Last Name
                  </label>

                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:opacity-80"
                    placeholder="Last name"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:opacity-80"
                    placeholder="Email address"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Username
                  </label>

                  <input
                    type="text"
                    value={user?.username || ""}
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
                  />

                  <p className="mt-2 text-xs text-gray-400">
                    Your username cannot be changed.
                  </p>
                </div>
              </div>

              {isEditing && (
                <div className="mt-7 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </form>
          </section>

          {/* Account actions */}
          <div className="space-y-6">

            {/* Account details */}
            <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900">
                Account Overview
              </h2>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Account type</span>
                  <span className="text-sm font-bold text-gray-800">
                    {roleLabel[role] || "Customer"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Username</span>
                  <span className="max-w-[150px] truncate text-sm font-bold text-gray-800">
                    {user?.username || "—"}
                  </span>
                </div>

                <div className="h-px bg-gray-100" />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Account status</span>
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-600">
                    Active
                  </span>
                </div>
              </div>
            </section>

            {/* Quick actions */}
            <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900">
                Quick Actions
              </h2>

              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => navigate("/orders")}
                  className="flex w-full items-center justify-between rounded-2xl border border-gray-100 p-4 text-left transition hover:border-orange-200 hover:bg-orange-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-orange-100 p-3 text-lg">
                      📦
                    </span>

                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        My Orders
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        View your order history
                      </p>
                    </div>
                  </div>

                  <span className="text-gray-400">→</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/cart")}
                  className="flex w-full items-center justify-between rounded-2xl border border-gray-100 p-4 text-left transition hover:border-orange-200 hover:bg-orange-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-orange-100 p-3 text-lg">
                      🛍️
                    </span>

                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        Shopping Cart
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Review your selected items
                      </p>
                    </div>
                  </div>

                  <span className="text-gray-400">→</span>
                </button>
              </div>
            </section>

            {/* Logout */}
            <section className="rounded-3xl border border-red-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900">
                Sign Out
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Sign out of your FoodieHub account on this device.
              </p>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100"
              >
                <span>↪</span>
                Logout
              </button>
            </section>
          </div>
        </div>

        {/* Footer note */}
        <p className="mt-8 text-center text-xs text-gray-400">
          FoodieHub account information is stored locally in this portfolio demo.
        </p>
      </div>
    </main>
  );
}

export default Profile;
