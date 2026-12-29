
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/useAuth";
import { getContentItems } from "../services/contentService";
import localStorageService from "../services/localStorageService";
import Footer from "../components/Footer";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api";

const DISMISSED_NOTIFICATIONS_KEY =
  "foodiehub_dismissed_restaurant_notifications";

function normalizeOrder(order) {
  return {
    ...order,
    id: order.id,
    displayId: order.order_number || `#${order.id}`,
    status: order.status || "Unknown",
    total: Number(order.total || 0),
    createdAt: order.created_at || order.createdAt,
    restaurantName: order.restaurant_name || "Not specified",
    restaurantId: order.restaurant_id,
    customer: {
      name: order.customer_name || order.customer?.name || "Customer",
      phone: order.customer_phone || order.customer?.phone || "No phone provided",
      email: order.customer_email || order.customer?.email || "",
    },
    items: (order.items || []).map((item) => ({
      ...item,
      id: item.id || item.menu_item_id,
      name: item.item_name || item.name || "Menu item",
      price: Number(item.unit_price ?? item.price ?? 0),
      quantity: Number(item.quantity || 1),
      image: item.image || item.image_url || "",
    })),
  };
}

function RestaurantDashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [loadError, setLoadError] = useState("");

  const [activeFilter, setActiveFilter] = useState("All");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [acceptTarget, setAcceptTarget] = useState(null);

  const [dismissedOrderIds, setDismissedOrderIds] = useState(() => {
    const saved = localStorageService.getItem(
      DISMISSED_NOTIFICATIONS_KEY,
      []
    );

    return Array.isArray(saved) ? saved : [];
  });

  const contentItems = getContentItems();

  const publishedCount = contentItems.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = contentItems.filter(
    (item) => item.status === "draft"
  ).length;

  const requestHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // Load all orders available to the authenticated restaurant account.
  const loadOrders = useCallback(async (showRefresh = false) => {
    if (!token) {
      setLoading(false);
      setLoadError("Your session has expired. Please log in again.");
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setLoadError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/restaurant/orders`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load restaurant orders."
        );
      }

      const receivedOrders = Array.isArray(data.orders)
        ? data.orders
        : [];

      setOrders(receivedOrders.map(normalizeOrder));
    } catch (error) {
      setLoadError(error.message || "Unable to load orders.");
      toast.error(error.message || "Unable to load orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Send status changes to the backend.
  const updateBackendOrderStatus = async (order, status) => {
    if (!token) {
      toast.error("Please log in again.");
      return false;
    }

    setUpdatingOrderId(order.id);

    try {
      const response = await fetch(
        `${API_BASE_URL}/restaurant/orders/${order.id}/status`,
        {
          method: "PATCH",
          headers: requestHeaders,
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update order status."
        );
      }

      // Use the updated backend order as the source of truth.
      if (data.order) {
        const updatedOrder = normalizeOrder(data.order);

        setOrders((previousOrders) =>
          previousOrders.map((item) =>
            item.id === order.id ? updatedOrder : item
          )
        );
      } else {
        await loadOrders(true);
      }

      return true;
    } catch (error) {
      toast.error(error.message || "Order update failed.");
      return false;
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const activeOrders = orders.filter(
    (order) =>
      !["Delivered", "Cancelled", "Rejected"].includes(order.status)
  );

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  );

  const newOrders = orders.filter(
    (order) => order.status === "Placed"
  );

  const preparingOrders = orders.filter(
    (order) => order.status === "Preparing"
  );

  const readyOrders = orders.filter(
    (order) => order.status === "Ready"
  );

  const pendingNotificationOrder = newOrders.find(
    (order) => !dismissedOrderIds.includes(order.id)
  );

  const dismissNotification = (orderId) => {
    setDismissedOrderIds((previousIds) => {
      const updatedIds = previousIds.includes(orderId)
        ? previousIds
        : [...previousIds, orderId];

      localStorageService.setItem(
        DISMISSED_NOTIFICATIONS_KEY,
        updatedIds
      );

      return updatedIds;
    });
  };

  const totalRevenue = deliveredOrders.reduce(
    (total, order) => total + Number(order.total || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusStyle = (status) => {
    const styles = {
      Placed: "bg-blue-50 text-blue-700",
      Confirmed: "bg-indigo-50 text-indigo-700",
      Preparing: "bg-amber-50 text-amber-700",
      Ready: "bg-purple-50 text-purple-700",
      Accepted: "bg-indigo-50 text-indigo-700",
      "Out for Delivery": "bg-orange-50 text-orange-700",
      Delivered: "bg-emerald-50 text-emerald-700",
      Cancelled: "bg-red-50 text-red-700",
      Rejected: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
  };

  const handleLogout = () => {
    logout();
    localStorageService.removeItem("foodiehub_role");
    navigate("/login", { replace: true });
  };

  const handleAcceptOrder = (order) => {
    setAcceptTarget(order);
  };

  const handleNotificationAccept = (order) => {
    dismissNotification(order.id);
    setAcceptTarget(order);
  };

  const confirmAcceptOrder = async () => {
    if (!acceptTarget) return;

    const success = await updateBackendOrderStatus(
      acceptTarget,
      "Confirmed"
    );

    if (success) {
      toast.success(`Order ${acceptTarget.displayId} accepted.`);
      setAcceptTarget(null);
    }
  };

  const handleStartPreparing = async (order) => {
    const success = await updateBackendOrderStatus(
      order,
      "Preparing"
    );

    if (success) {
      toast.success("Order moved to preparation.");
    }
  };

  const handleMarkReady = async (order) => {
    const success = await updateBackendOrderStatus(order, "Ready");

    if (success) {
      toast.success("Order is ready for delivery pickup.");
    }
  };

  const handleNotificationReject = (order) => {
    dismissNotification(order.id);
    setRejectTarget(order);
  };

  const handleRejectOrder = async () => {
    if (!rejectTarget) return;

    const success = await updateBackendOrderStatus(
      rejectTarget,
      "Rejected"
    );

    if (success) {
      toast.success("Order rejected successfully.");
      setRejectTarget(null);
    }
  };

  const filters = [
    "All",
    "Placed",
    "Confirmed",
    "Preparing",
    "Ready",
    "Accepted",
    "Out for Delivery",
    "Delivered",
    "Rejected",
    "Cancelled",
  ];

  const filteredOrders = orders.filter((order) => {
    if (activeFilter === "All") return true;
    return order.status === activeFilter;
  });

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      note: "All recorded orders",
      icon: "📦",
      iconStyle: "bg-orange-50 text-orange-600",
    },
    {
      label: "New Orders",
      value: newOrders.length,
      note: "Awaiting your response",
      icon: "🔔",
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      label: "Preparing",
      value: preparingOrders.length,
      note: "Currently being prepared",
      icon: "🍳",
      iconStyle: "bg-amber-50 text-amber-600",
    },
    {
      label: "Ready for Pickup",
      value: readyOrders.length,
      note: "Waiting for delivery partner",
      icon: "🛵",
      iconStyle: "bg-purple-50 text-purple-600",
    },
    {
      label: "Delivered Orders",
      value: deliveredOrders.length,
      note: "Successfully completed",
      icon: "✓",
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Revenue",
      value: formatCurrency(totalRevenue),
      note: "From delivered orders",
      icon: "₹",
      iconStyle: "bg-orange-50 text-orange-600",
    },
  ];

  const getOrderAction = (order) => {
    const isUpdating = updatingOrderId === order.id;

    switch (order.status) {
      case "Placed":
        return (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleAcceptOrder(order)}
              className="rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Accept Order
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => setRejectTarget(order)}
              className="rounded-lg border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              Reject
            </button>
          </div>
        );

      case "Confirmed":
        return (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => handleStartPreparing(order)}
            className="rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-amber-600 disabled:opacity-50"
          >
            {isUpdating ? "Updating..." : "Start Preparing"}
          </button>
        );

      case "Preparing":
        return (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => handleMarkReady(order)}
            className="rounded-lg bg-purple-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-purple-700 disabled:opacity-50"
          >
            {isUpdating ? "Updating..." : "Mark Ready for Pickup"}
          </button>
        );

      case "Ready":
        return (
          <span className="text-xs font-bold text-purple-600">
            Waiting for delivery partner
          </span>
        );

      case "Accepted":
        return (
          <span className="text-xs font-bold text-indigo-600">
            Accepted by delivery partner
          </span>
        );

      case "Out for Delivery":
        return (
          <span className="text-xs font-bold text-orange-600">
            Out for delivery
          </span>
        );

      case "Delivered":
        return (
          <span className="text-xs font-bold text-emerald-600">
            Order completed
          </span>
        );

      case "Rejected":
        return (
          <span className="text-xs font-bold text-red-600">
            Order rejected
          </span>
        );

      case "Cancelled":
        return (
          <span className="text-xs font-bold text-red-600">
            Order cancelled
          </span>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFAF6]">
      {/* Navigation */}
      <nav className="border-b border-orange-100 bg-white">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <button
            type="button"
            onClick={() => navigate("/restaurant/dashboard")}
            className="flex items-center gap-3"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-xl font-black text-white shadow-lg shadow-orange-200">
              F
            </span>

            <span className="text-xl font-black tracking-tight text-gray-900">
              Foodie<span className="text-orange-500">Hub</span>
            </span>
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs text-gray-400">
                Central restaurant workspace
              </p>
              <p className="text-sm font-bold text-gray-800">
                {user?.firstName ||
                  user?.first_name ||
                  user?.username ||
                  "Admin"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">
        {/* Heading */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-500">
              Restaurant workspace
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">
              Dashboard Overview
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
              Manage incoming orders across restaurants, prepare meals,
              coordinate pickups and monitor restaurant activity.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadOrders(true)}
              className="rounded-xl border border-orange-200 bg-white px-5 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-50 disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "↻ Refresh Orders"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/restaurant/content")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200/60 transition hover:-translate-y-0.5 hover:bg-orange-600"
            >
              Open Content Studio →
            </button>
          </div>
        </section>

        {/* Statistics */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-orange-100/70 bg-white p-5 shadow-[0_4px_20px_rgba(40,30,20,0.035)] transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-500">
                  {stat.label}
                </p>

                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${stat.iconStyle}`}
                >
                  {stat.icon}
                </span>
              </div>

              <p className="mt-4 text-3xl font-black tracking-tight text-gray-900">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-gray-400">{stat.note}</p>
            </div>
          ))}
        </section>

        {/* Order Management */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-orange-100/70 bg-white shadow-[0_4px_20px_rgba(40,30,20,0.035)]">
          <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900">
                  Order Management
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Manage orders from all restaurants through the central workspace.
                </p>
              </div>

              <span className="w-fit rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600">
                {activeOrders.length} active orders
              </span>
            </div>

            {/* Filters */}
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => {
                const count =
                  filter === "All"
                    ? orders.length
                    : orders.filter(
                        (order) => order.status === filter
                      ).length;

                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                      activeFilter === filter
                        ? "bg-orange-500 text-white shadow-md shadow-orange-200"
                        : "border border-gray-200 bg-white text-gray-600 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600"
                    }`}
                  >
                    {filter} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
              <p className="mt-4 text-sm font-semibold text-gray-600">
                Loading restaurant orders...
              </p>
            </div>
          ) : loadError ? (
            <div className="px-5 py-16 text-center">
              <span className="text-4xl">⚠️</span>
              <h3 className="mt-4 text-lg font-bold text-gray-800">
                Unable to load orders
              </h3>
              <p className="mt-2 text-sm text-red-500">{loadError}</p>
              <button
                type="button"
                onClick={() => loadOrders(true)}
                className="mt-5 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600"
              >
                Try Again
              </button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <span className="text-4xl">📦</span>
              <h3 className="mt-4 text-lg font-bold text-gray-800">
                No orders found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Orders matching this status will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className="p-5 transition hover:bg-orange-50/20 sm:p-6"
                >
                  {/* Order header */}
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-gray-900">
                          {order.displayId}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status || "Unknown"}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-gray-400">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <p className="text-lg font-black text-gray-900">
                      {formatCurrency(order.total)}
                    </p>
                  </div>

                  {/* Customer and restaurant details */}
                  <div className="mt-5 grid gap-4 rounded-xl bg-[#FFFAF6] p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        Customer
                      </p>
                      <p className="mt-1 text-sm font-bold text-gray-800">
                        {order.customer?.name || "Customer"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.customer?.phone || "No phone provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        Restaurant
                      </p>
                      <p className="mt-1 text-sm font-bold text-gray-800">
                        {order.restaurantName}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.items?.length || 0} item types
                      </p>
                    </div>
                  </div>

                  {/* Ordered items */}
                  <div className="mt-5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-gray-400">
                      Order Items
                    </p>

                    <div className="mt-3 space-y-3">
                      {(order.items || []).map((item, index) => (
                        <div
                          key={`${order.id}-${item.id || index}`}
                          className="flex items-center justify-between gap-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-12 w-12 shrink-0 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl">
                                🍽️
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-gray-800">
                                {item.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                Quantity: {item.quantity}
                              </p>
                            </div>
                          </div>

                          <p className="shrink-0 text-sm font-bold text-gray-800">
                            {formatCurrency(
                              item.price * item.quantity
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
                    <p className="text-xs text-gray-400">
                      {order.status === "Placed"
                        ? "This order needs your response."
                        : order.status === "Ready"
                          ? "The delivery partner can now collect this order."
                          : "Order progress is updated in your workspace."}
                    </p>

                    <div>{getOrderAction(order)}</div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Content Management */}
        <section className="mt-7 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-orange-100/70 bg-white p-6 shadow-[0_4px_20px_rgba(40,30,20,0.035)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-orange-500">
                  Content operations
                </p>

                <h2 className="mt-2 text-xl font-extrabold text-gray-900">
                  Content Studio
                </h2>

                <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
                  Create announcements, manage featured content, update
                  website copy and control publishing status.
                </p>
              </div>

              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-2xl">
                ✍️
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FFFAF6] p-4">
                <p className="text-xs font-semibold text-gray-500">
                  Published content
                </p>
                <p className="mt-2 text-2xl font-black text-emerald-600">
                  {publishedCount}
                </p>
              </div>

              <div className="rounded-xl bg-[#FFFAF6] p-4">
                <p className="text-xs font-semibold text-gray-500">
                  Draft content
                </p>
                <p className="mt-2 text-2xl font-black text-orange-600">
                  {draftCount}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/restaurant/content")}
              className="mt-5 rounded-xl bg-gray-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              Manage Website Content →
            </button>
          </div>

          <div className="rounded-2xl border border-orange-100/70 bg-white p-6 shadow-[0_4px_20px_rgba(40,30,20,0.035)]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-gray-400">
              Workspace guide
            </p>

            <h2 className="mt-2 text-xl font-extrabold text-gray-900">
              Order Workflow
            </h2>

            <div className="mt-5 space-y-4">
              {[
                ["1", "Accept or reject", "Respond to newly placed orders."],
                ["2", "Prepare food", "Move accepted orders into preparation."],
                ["3", "Mark ready", "Notify the delivery workflow that food is ready."],
                ["4", "Delivery", "The delivery partner collects and delivers the order."],
              ].map(([number, title, description]) => (
                <div key={number} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-sm font-black text-orange-600">
                    {number}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-gray-800">
                      {title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <p className="mt-6 text-xs leading-5 text-gray-400">
          Portfolio demo: restaurant orders and status changes are retrieved
          from and saved to the FoodieHub backend.
        </p>
      </main>

      {/* New order notification popup */}
      {pendingNotificationOrder && !loading && !loadError && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-gray-950/60 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="new-order-notification-title"
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-6 text-white">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider">
                  New order received
                </span>
                <span className="text-3xl">🔔</span>
              </div>

              <h2
                id="new-order-notification-title"
                className="mt-4 text-2xl font-black"
              >
                Incoming Order!
              </h2>

              <p className="mt-1 text-sm text-orange-50">
                A customer has placed a new order. Please respond.
              </p>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Order ID
                  </p>
                  <p className="mt-1 text-lg font-black text-gray-900">
                    {pendingNotificationOrder.displayId}
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                  Placed
                </span>
              </div>

              <div className="mt-5 rounded-2xl bg-[#FFFAF6] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Restaurant
                </p>
                <p className="mt-1 text-sm font-bold text-gray-900">
                  {pendingNotificationOrder.restaurantName}
                </p>

                <div className="my-4 border-t border-orange-100" />

                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Customer
                </p>
                <p className="mt-1 text-sm font-bold text-gray-900">
                  {pendingNotificationOrder.customer?.name || "Customer"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {pendingNotificationOrder.customer?.phone ||
                    "No phone provided"}
                </p>

                <div className="my-4 border-t border-orange-100" />

                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Ordered items
                </p>

                <div className="mt-2 space-y-2">
                  {(pendingNotificationOrder.items || []).map(
                    (item, index) => (
                      <div
                        key={`${pendingNotificationOrder.id}-${item.id || index}`}
                        className="flex items-center justify-between gap-3"
                      >
                        <p className="min-w-0 truncate text-sm font-semibold text-gray-700">
                          {item.name} × {item.quantity}
                        </p>
                        <p className="shrink-0 text-sm font-bold text-gray-800">
                          {formatCurrency(
                            item.price * item.quantity
                          )}
                        </p>
                      </div>
                    )
                  )}
                </div>

                <div className="my-4 border-t border-orange-100" />

                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-600">
                    Order total
                  </span>
                  <span className="text-xl font-black text-orange-600">
                    {formatCurrency(pendingNotificationOrder.total)}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    handleNotificationReject(pendingNotificationOrder)
                  }
                  className="rounded-xl border border-red-200 px-4 py-3.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  Reject Order
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleNotificationAccept(pendingNotificationOrder)
                  }
                  className="rounded-xl bg-emerald-500 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-600"
                >
                  Accept Order
                </button>
              </div>

              <p className="mt-4 text-center text-xs text-gray-400">
                Choose an action to dismiss this notification.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Accept confirmation modal */}
      {acceptTarget && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setAcceptTarget(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="accept-order-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-2xl">
              ✓
            </div>

            <h2
              id="accept-order-title"
              className="mt-5 text-xl font-black text-gray-900"
            >
              Accept this order?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to accept order{" "}
              <span className="font-bold text-gray-800">
                {acceptTarget.displayId}
              </span>
              ? This will confirm the order so you can begin processing it.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={updatingOrderId === acceptTarget.id}
                onClick={() => setAcceptTarget(null)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Go Back
              </button>

              <button
                type="button"
                disabled={updatingOrderId === acceptTarget.id}
                onClick={confirmAcceptOrder}
                className="flex-1 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
              >
                {updatingOrderId === acceptTarget.id
                  ? "Updating..."
                  : "Accept Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject confirmation modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setRejectTarget(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reject-order-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl">
              ⚠️
            </div>

            <h2
              id="reject-order-title"
              className="mt-5 text-xl font-black text-gray-900"
            >
              Reject this order?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to reject order{" "}
              <span className="font-bold text-gray-800">
                {rejectTarget.displayId}
              </span>
              ? This will mark the order as rejected.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                disabled={updatingOrderId === rejectTarget.id}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Order
              </button>

              <button
                type="button"
                onClick={handleRejectOrder}
                disabled={updatingOrderId === rejectTarget.id}
                className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {updatingOrderId === rejectTarget.id
                  ? "Updating..."
                  : "Reject Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default RestaurantDashboard;
