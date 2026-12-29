import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import Footer from "../components/Footer";
import { useAuth } from "../context/useAuth";
import localStorageService from "../services/localStorageService";

const BASE_EARNING = 30;

const INCENTIVE_MILESTONES = [
  { deliveries: 5, bonus: 30 },
  { deliveries: 10, bonus: 70 },
  { deliveries: 15, bonus: 130 },
];

const DISMISSED_NOTIFICATIONS_KEY =
  "foodiehub_dismissed_delivery_notifications";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api";

// =========================================================
// ORDER NORMALIZATION
// =========================================================

function normalizeDeliveryOrder(order) {
  const customer = order.customer || {};

  const firstName =
    customer.first_name ||
    customer.firstName ||
    order.customer_first_name ||
    "";

  const lastName =
    customer.last_name ||
    customer.lastName ||
    order.customer_last_name ||
    "";

  const customerName =
    customer.name ||
    order.customer_name ||
    [firstName, lastName].filter(Boolean).join(" ") ||
    "Customer";

  const items = Array.isArray(order.items)
    ? order.items.map((item) => ({
        ...item,
        id: item.id || item.menu_item_id || item.order_item_id,
        name: item.name || item.item_name || "Food item",
        quantity: Number(item.quantity) || 1,
        restaurantName:
          item.restaurantName ||
          item.restaurant_name ||
          order.restaurant_name,
      }))
    : [];

  return {
    ...order,
    id: order.id,
    displayId: order.order_number || order.id,
    status: order.status || order.order_status || "Ready",
    total: Number(order.total ?? order.total_amount ?? 0),
    createdAt: order.createdAt || order.created_at || null,
    deliveredAt: order.deliveredAt || order.delivered_at || null,

    restaurant_name:
      order.restaurant_name ||
      order.restaurant?.name ||
      "FoodieHub Restaurant",

    customer: {
      ...customer,
      name: customerName,
      phone:
        customer.phone ||
        order.customer_phone ||
        order.delivery_phone ||
        "",
      address:
        customer.address ||
        order.delivery_address ||
        order.address ||
        "",
      city:
        customer.city ||
        order.delivery_city ||
        order.city ||
        "",
      state:
        customer.state ||
        order.delivery_state ||
        order.state ||
        "",
      postalCode:
        customer.postalCode ||
        customer.postal_code ||
        order.delivery_postal_code ||
        order.postal_code ||
        "",
    },

    items,
  };
}

function extractOrders(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.orders)) return payload.orders;
  if (Array.isArray(payload?.data?.orders)) return payload.data.orders;
  if (Array.isArray(payload?.data)) return payload.data;

  return [];
}

// =========================================================
// DATE HELPERS
// =========================================================

function getDeliveryDate(order) {
  const date = new Date(order.deliveredAt || order.createdAt);

  return Number.isNaN(date.getTime()) ? null : date;
}

function isSameDay(date, reference) {
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
}

function getWeekStart(date) {
  const start = new Date(date);
  const day = start.getDay();

  start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
  start.setHours(0, 0, 0, 0);

  return start;
}

// =========================================================
// DELIVERY DASHBOARD
// =========================================================

function DeliveryDashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [apiError, setApiError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [isOnline, setIsOnline] = useState(true);
  const [acceptTarget, setAcceptTarget] = useState(null);
  const [pickupTarget, setPickupTarget] = useState(null);
  const [deliveryTarget, setDeliveryTarget] = useState(null);
  const [activeTab, setActiveTab] = useState("Active");

  const [dismissedReadyOrderIds, setDismissedReadyOrderIds] =
    useState(() =>
      localStorageService.getItem(
        DISMISSED_NOTIFICATIONS_KEY,
        []
      )
    );

  // =======================================================
  // FETCH DELIVERY ORDERS FROM BACKEND
  // =======================================================

  const loadOrders = useCallback(
    async ({ silent = false } = {}) => {
      if (!token) {
        setOrders([]);
        setApiError(
          "Your login session is missing. Please log in again."
        );
        setIsLoadingOrders(false);
        return;
      }

      if (!silent) {
        setIsLoadingOrders(true);
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/delivery/orders`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            payload.message ||
              payload.error ||
              "Unable to load delivery orders."
          );
        }

        const fetchedOrders = extractOrders(payload).map(
          normalizeDeliveryOrder
        );

        setOrders(fetchedOrders);
        setApiError("");
      } catch (error) {
        setApiError(
          error.message || "Unable to load delivery orders."
        );

        if (!silent) {
          toast.error(
            error.message || "Unable to load delivery orders."
          );
        }
      } finally {
        setIsLoadingOrders(false);
      }
    },
    [token]
  );

  // Initial fetch and automatic refresh every 10 seconds.
  useEffect(() => {
    loadOrders();

    const intervalId = window.setInterval(() => {
      loadOrders({ silent: true });
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, [loadOrders]);

  // =======================================================
  // LOGOUT
  // =======================================================

  const handleLogout = () => {
    logout();
    localStorageService.removeItem("foodiehub_role");

    navigate("/login", { replace: true });
  };

  // =======================================================
  // ORDER FILTERING
  // =======================================================

  const activeOrders = orders.filter((order) =>
    ["Ready", "Accepted", "Out for Delivery"].includes(
      order.status
    )
  );

  const readyOrders = activeOrders.filter(
    (order) => order.status === "Ready"
  );

  const acceptedOrders = activeOrders.filter(
    (order) => order.status === "Accepted"
  );

  const ongoingOrders = activeOrders.filter(
    (order) => order.status === "Out for Delivery"
  );

  const completedOrders = orders
    .filter((order) => order.status === "Delivered")
    .map((order) => ({
      ...order,
      earningDate: getDeliveryDate(order),
    }))
    .sort(
      (a, b) =>
        (a.earningDate?.getTime() || 0) -
        (b.earningDate?.getTime() || 0)
    );

  const displayedOrders =
    activeTab === "Active" ? activeOrders : completedOrders;

  // =======================================================
  // EARNINGS AND MILESTONES
  // =======================================================

  const earnedMilestones = INCENTIVE_MILESTONES.filter(
    (milestone) =>
      completedOrders.length >= milestone.deliveries
  ).map((milestone) => {
    const milestoneOrder =
      completedOrders[milestone.deliveries - 1];

    return {
      ...milestone,
      earnedAt: milestoneOrder?.earningDate || null,
      orderId: milestoneOrder?.id,
    };
  });

  const totalBaseEarnings =
    completedOrders.length * BASE_EARNING;

  const totalIncentives = earnedMilestones.reduce(
    (total, milestone) => total + milestone.bonus,
    0
  );

  const totalEarnings =
    totalBaseEarnings + totalIncentives;

  const now = new Date();

  const todayOrders = completedOrders.filter(
    (order) =>
      order.earningDate &&
      isSameDay(order.earningDate, now)
  );

  const todayIncentives = earnedMilestones
    .filter(
      (milestone) =>
        milestone.earnedAt &&
        isSameDay(milestone.earnedAt, now)
    )
    .reduce(
      (total, milestone) => total + milestone.bonus,
      0
    );

  const todayEarnings =
    todayOrders.length * BASE_EARNING + todayIncentives;

  const weekStart = getWeekStart(now);

  const weeklyOrders = completedOrders.filter(
    (order) =>
      order.earningDate &&
      order.earningDate >= weekStart &&
      order.earningDate <= now
  );

  const weeklyIncentives = earnedMilestones
    .filter(
      (milestone) =>
        milestone.earnedAt &&
        milestone.earnedAt >= weekStart &&
        milestone.earnedAt <= now
    )
    .reduce(
      (total, milestone) => total + milestone.bonus,
      0
    );

  const weeklyEarnings =
    weeklyOrders.length * BASE_EARNING + weeklyIncentives;

  const nextMilestone = INCENTIVE_MILESTONES.find(
    (milestone) =>
      completedOrders.length < milestone.deliveries
  );

  const previousMilestone = nextMilestone
    ? INCENTIVE_MILESTONES[
        INCENTIVE_MILESTONES.indexOf(nextMilestone) - 1
      ]
    : INCENTIVE_MILESTONES[
        INCENTIVE_MILESTONES.length - 1
      ];

  const progressStart = previousMilestone?.deliveries || 0;

  const progress = nextMilestone
    ? Math.min(
        100,
        ((completedOrders.length - progressStart) /
          (nextMilestone.deliveries - progressStart)) *
          100
      )
    : 100;

  // =======================================================
  // FORMATTING HELPERS
  // =======================================================

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getCustomerName = (order) =>
    order.customer?.name ||
    [
      order.customer?.firstName,
      order.customer?.lastName,
    ]
      .filter(Boolean)
      .join(" ") ||
    "Customer";

  const getCustomerAddress = (order) => {
    const customer = order.customer || {};

    return [
      customer.address,
      customer.city,
      customer.state,
      customer.postalCode,
    ]
      .filter(Boolean)
      .join(", ") || "Delivery address not provided";
  };

  const getRestaurantName = (order) =>
    order.restaurant_name ||
    order.items?.[0]?.restaurantName ||
    order.items?.[0]?.restaurant ||
    "FoodieHub Restaurant";

  // =======================================================
  // NEW ORDER NOTIFICATION
  // =======================================================

  const pendingNotificationOrder = isOnline
    ? readyOrders.find(
        (order) =>
          !dismissedReadyOrderIds.includes(order.id)
      )
    : null;

  const dismissReadyNotification = (orderId) => {
    const updatedIds = [
      ...dismissedReadyOrderIds,
      orderId,
    ];

    setDismissedReadyOrderIds(updatedIds);

    localStorageService.setItem(
      DISMISSED_NOTIFICATIONS_KEY,
      updatedIds
    );
  };

  const handleNotificationAccept = (order) => {
    dismissReadyNotification(order.id);
    setAcceptTarget(order);
  };

  const handleNotificationReject = (order) => {
    dismissReadyNotification(order.id);
    toast.info("Order notification dismissed.");
  };

  // =======================================================
  // UPDATE DELIVERY STATUS THROUGH BACKEND
  // =======================================================

  const updateDeliveryStatus = async (
    order,
    status,
    successMessage
  ) => {
    if (!order?.id || !token) return false;

    setUpdatingOrderId(order.id);

    try {
      const response = await fetch(
        `${API_BASE_URL}/delivery/orders/${order.id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          payload.message ||
            payload.error ||
            "Unable to update delivery status."
        );
      }

      await loadOrders({ silent: true });

      toast.success(successMessage);
      return true;
    } catch (error) {
      toast.error(
        error.message || "Unable to update delivery status."
      );

      return false;
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // =======================================================
  // DELIVERY ACTION HANDLERS
  // =======================================================

  const handleAcceptConfirmation = async () => {
    if (!acceptTarget) return;

    const succeeded = await updateDeliveryStatus(
      acceptTarget,
      "Accepted",
      "Delivery accepted successfully!"
    );

    if (succeeded) {
      setAcceptTarget(null);
    }
  };

  const handlePickupConfirmation = async () => {
    if (!pickupTarget) return;

    const succeeded = await updateDeliveryStatus(
      pickupTarget,
      "Picked Up",
      "Order picked up. Happy delivering!"
    );

    if (succeeded) {
      setPickupTarget(null);
    }
  };

  const handleDeliveryConfirmation = async () => {
    if (!deliveryTarget) return;

    const succeeded = await updateDeliveryStatus(
      deliveryTarget,
      "Delivered",
      "Delivery completed successfully!"
    );

    if (succeeded) {
      setDeliveryTarget(null);
    }
  };

  // =======================================================
  // STATUS STYLES
  // =======================================================

  const getStatusStyle = (status) => {
    const styles = {
      Ready: "bg-orange-50 text-orange-700",
      Accepted: "bg-indigo-50 text-indigo-700",
      "Out for Delivery": "bg-blue-50 text-blue-700",
      Delivered: "bg-emerald-50 text-emerald-700",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
  };

  // =======================================================
  // UI
  // =======================================================

  return (
    <div className="min-h-screen bg-[#FFFAF6] text-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-30 border-b border-orange-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-xl font-black text-white shadow-lg shadow-orange-200">
              F
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                Foodie<span className="text-orange-500">Hub</span>
              </h1>

              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Delivery Partner
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800">
                {user?.firstName ||
                  user?.username ||
                  "Delivery Partner"}
              </p>

              <p className="text-xs text-slate-400">
                Delivery account
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-red-100 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome section */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-orange-500">
              Delivery workspace
            </p>

            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back,{" "}
              {user?.firstName ||
                user?.username ||
                "Partner"}!
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage your pickups, track deliveries and monitor
              your earnings.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setIsOnline((previous) => !previous)
            }
            aria-pressed={isOnline}
            className={`flex items-center gap-3 rounded-2xl border px-5 py-3 text-left transition ${
              isOnline
                ? "border-emerald-200 bg-emerald-50"
                : "border-slate-200 bg-white"
            }`}
          >
            <span
              className={`h-3 w-3 rounded-full ${
                isOnline
                  ? "bg-emerald-500"
                  : "bg-slate-400"
              }`}
            />

            <span>
              <span
                className={`block text-sm font-bold ${
                  isOnline
                    ? "text-emerald-700"
                    : "text-slate-700"
                }`}
              >
                {isOnline ? "You're Online" : "You're Offline"}
              </span>

              <span className="block text-xs text-slate-500">
                Click to change availability
              </span>
            </span>
          </button>
        </section>

        {/* Delivery statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DeliveryStat
            title="Assigned Orders"
            value={activeOrders.length}
            description="All active delivery tasks"
            icon="📦"
            color="orange"
          />

          <DeliveryStat
            title="Ready for Pickup"
            value={readyOrders.length}
            description="Waiting at restaurants"
            icon="🛍️"
            color="amber"
          />

          <DeliveryStat
            title="Accepted Orders"
            value={acceptedOrders.length}
            description="Accepted, awaiting pickup"
            icon="🤝"
            color="purple"
          />

          <DeliveryStat
            title="On the Way"
            value={ongoingOrders.length}
            description="Currently being delivered"
            icon="🛵"
            color="blue"
          />
        </section>

        {/* Earnings overview */}
        <section className="mb-8">
          <div className="mb-5">
            <p className="text-sm font-semibold text-orange-500">
              Your earnings
            </p>

            <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
              Earnings Overview
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Track your delivery income and milestone rewards.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <EarningCard
              title="Total Earnings"
              amount={totalEarnings}
              description="Lifetime earnings and bonuses"
              icon="💰"
              highlight
            />

            <EarningCard
              title="Today's Earnings"
              amount={todayEarnings}
              description="Earned from today's deliveries"
              icon="📅"
            />

            <EarningCard
              title="This Week"
              amount={weeklyEarnings}
              description="Monday to Sunday"
              icon="📈"
            />

            <EarningCard
              title="Base Earnings"
              amount={totalBaseEarnings}
              description={`₹${BASE_EARNING} per completed delivery`}
              icon="🛵"
            />
          </div>

          {/* Incentive progress */}
          <div className="mt-5 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-orange-600">
                  <span className="mr-2">🏆</span>
                  Delivery Incentive Program
                </p>

                <h4 className="mt-2 text-lg font-extrabold text-slate-900">
                  {nextMilestone
                    ? `${
                        nextMilestone.deliveries -
                        completedOrders.length
                      } more deliveries to unlock your next bonus`
                    : "All current incentive milestones completed!"}
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  {nextMilestone
                    ? `Complete ${nextMilestone.deliveries} deliveries to earn an additional ${formatCurrency(
                        nextMilestone.bonus
                      )}.`
                    : "Keep delivering! More incentive milestones can be added later."}
                </p>
              </div>

              <div className="rounded-xl bg-orange-50 px-5 py-3 text-center">
                <p className="text-xs font-semibold text-orange-600">
                  Next bonus
                </p>

                <p className="text-2xl font-extrabold text-orange-700">
                  {nextMilestone
                    ? formatCurrency(nextMilestone.bonus)
                    : "Completed"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex justify-between text-xs font-semibold text-slate-500">
                <span>
                  {completedOrders.length} completed deliveries
                </span>

                <span>
                  {nextMilestone
                    ? `${nextMilestone.deliveries} deliveries`
                    : "15 deliveries"}
                </span>
              </div>

              <div
                className="h-3 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Incentive milestone progress"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {INCENTIVE_MILESTONES.map((milestone) => {
                const achieved =
                  completedOrders.length >= milestone.deliveries;

                return (
                  <div
                    key={milestone.deliveries}
                    className={`rounded-xl border p-4 ${
                      achieved
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-slate-100 bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-800">
                        {milestone.deliveries} Deliveries
                      </p>

                      <span className="text-lg">
                        {achieved ? "✓" : "🎯"}
                      </span>
                    </div>

                    <p
                      className={`mt-2 text-xl font-extrabold ${
                        achieved
                          ? "text-emerald-700"
                          : "text-orange-600"
                      }`}
                    >
                      +{formatCurrency(milestone.bonus)}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {achieved
                        ? "Bonus unlocked"
                        : "Bonus to unlock"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Earnings breakdown */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h4 className="text-base font-extrabold text-slate-900">
              Earnings Breakdown
            </h4>

            <div className="mt-4 space-y-4">
              <EarningRow
                label={`Base earnings (${completedOrders.length} deliveries × ₹${BASE_EARNING})`}
                amount={totalBaseEarnings}
              />

              <EarningRow
                label="Milestone incentives"
                amount={totalIncentives}
              />

              <div className="border-t border-slate-100 pt-4">
                <EarningRow
                  label="Total earnings"
                  amount={totalEarnings}
                  strong
                />
              </div>
            </div>
          </div>

          {/* Milestone history */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h4 className="text-base font-extrabold text-slate-900">
              Incentive Reward History
            </h4>

            {earnedMilestones.length === 0 ? (
              <div className="py-7 text-center">
                <p className="text-3xl">🏆</p>

                <p className="mt-2 text-sm font-bold text-slate-700">
                  Your first reward is waiting!
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Complete 5 successful deliveries to unlock your
                  first bonus.
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {earnedMilestones.map((milestone) => (
                  <div
                    key={milestone.deliveries}
                    className="flex items-center justify-between gap-3 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg">
                        🏆
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {milestone.deliveries}-delivery milestone
                        </p>

                        <p className="text-xs text-slate-500">
                          {formatDate(milestone.earnedAt)}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm font-extrabold text-emerald-700">
                      +{formatCurrency(milestone.bonus)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Delivery management */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Delivery Management
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                View and manage your delivery tasks.
              </p>
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1">
              {["Active", "Completed"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    activeTab === tab
                      ? "bg-white text-orange-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => loadOrders()}
              disabled={isLoadingOrders}
              className="rounded-xl border border-orange-200 px-4 py-2 text-sm font-bold text-orange-600 transition hover:bg-orange-50 disabled:cursor-wait disabled:opacity-60"
            >
              {isLoadingOrders
                ? "Refreshing..."
                : "Refresh Orders"}
            </button>
          </div>

          {apiError && (
            <div className="mx-5 mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6">
              {apiError}
            </div>
          )}

          {displayedOrders.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
                {activeTab === "Active" ? "🛵" : "📦"}
              </div>

              <h4 className="mt-4 text-lg font-bold text-slate-800">
                {activeTab === "Active"
                  ? "No active deliveries"
                  : "No completed deliveries yet"}
              </h4>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {isLoadingOrders
                  ? "Connecting to the FoodieHub delivery service."
                  : activeTab === "Active"
                    ? "Orders assigned to your delivery account will appear here when they are ready for pickup."
                    : "Your successfully completed deliveries will appear here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {displayedOrders.map((order) => (
                <article
                  key={order.displayId || order.id}
                  className="p-5 transition hover:bg-[#FFFAF6]/50 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900">
                          {order.displayId || order.id}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <p className="mt-3 text-sm font-bold text-slate-800">
                        {getCustomerName(order)}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {getRestaurantName(order)}
                      </p>

                      <div className="mt-4 rounded-xl bg-slate-50 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Delivery address
                        </p>

                        <p className="mt-2 text-sm leading-6 text-slate-700">
                          {getCustomerAddress(order)}
                        </p>

                        {order.customer?.phone && (
                          <p className="mt-2 text-sm font-semibold text-slate-600">
                            Phone: {order.customer.phone}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                        <span>
                          {order.items?.length || 0} item(s)
                        </span>

                        <span>
                          Ordered: {formatDate(order.createdAt)}
                        </span>

                        <span className="font-bold text-slate-800">
                          {formatCurrency(order.total)}
                        </span>

                        {order.status === "Delivered" && (
                          <span className="font-bold text-emerald-700">
                            Delivery earning:{" "}
                            {formatCurrency(BASE_EARNING)}
                          </span>
                        )}
                      </div>

                      {order.items?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {order.items.map((item, index) => (
                            <span
                              key={`${item.id || item.name}-${index}`}
                              className="rounded-lg border border-slate-100 bg-white px-3 py-2 text-xs text-slate-600"
                            >
                              {item.name || "Food item"} ×{" "}
                              {item.quantity || 1}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Delivery actions */}
                    <div className="flex shrink-0 flex-col gap-2 lg:w-48">
                      {order.status === "Ready" && (
                        <button
                          type="button"
                          disabled={
                            !isOnline ||
                            updatingOrderId === order.id
                          }
                          onClick={() => setAcceptTarget(order)}
                          className="rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          {updatingOrderId === order.id
                            ? "Updating..."
                            : "Accept Delivery"}
                        </button>
                      )}

                      {order.status === "Accepted" && (
                        <button
                          type="button"
                          disabled={
                            !isOnline ||
                            updatingOrderId === order.id
                          }
                          onClick={() => setPickupTarget(order)}
                          className="rounded-xl bg-indigo-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          {updatingOrderId === order.id
                            ? "Updating..."
                            : "Confirm Pickup"}
                        </button>
                      )}

                      {order.status === "Out for Delivery" && (
                        <button
                          type="button"
                          disabled={
                            !isOnline ||
                            updatingOrderId === order.id
                          }
                          onClick={() => setDeliveryTarget(order)}
                          className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          {updatingOrderId === order.id
                            ? "Updating..."
                            : "Mark Delivered"}
                        </button>
                      )}

                      {order.status === "Delivered" && (
                        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-bold text-emerald-700">
                          ✓ Delivered
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Demo information */}
        <div className="mt-6 rounded-2xl border border-orange-100 bg-orange-50 p-5">
          <div className="flex gap-3">
            <span className="text-xl">ℹ️</span>

            <div>
              <h4 className="text-sm font-bold text-orange-900">
                Delivery earnings information
              </h4>

              <p className="mt-1 text-xs leading-6 text-orange-800">
                This portfolio demonstration calculates ₹30 for
                every completed delivery. Additional milestone
                bonuses are awarded at 5, 10 and 15 lifetime
                completed deliveries. Earnings are calculated
                from completed orders returned by the backend.
                The per-delivery rate and milestone bonuses are
                demonstration values, not actual payouts.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* New order notification popup */}
      {pendingNotificationOrder && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="new-delivery-title"
          >
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-7 text-center text-white">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl">
                🛵
              </div>

              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-orange-100">
                New delivery request
              </p>

              <h3
                id="new-delivery-title"
                className="mt-2 text-2xl font-extrabold"
              >
                New Order Available!
              </h3>

              <p className="mt-1 text-sm text-orange-100">
                A restaurant has prepared an order for pickup.
              </p>
            </div>

            <div className="p-6">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-400">
                    ORDER ID
                  </span>

                  <span className="text-sm font-extrabold text-slate-900">
                    {pendingNotificationOrder.displayId ||
                      pendingNotificationOrder.id}
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-400">
                    RESTAURANT
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {getRestaurantName(pendingNotificationOrder)}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-400">
                    CUSTOMER
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {getCustomerName(pendingNotificationOrder)}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-400">
                    DELIVERY ADDRESS
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {getCustomerAddress(pendingNotificationOrder)}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
                  <span className="text-sm text-slate-500">
                    Order value
                  </span>

                  <span className="text-lg font-extrabold text-slate-900">
                    {formatCurrency(pendingNotificationOrder.total)}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    handleNotificationReject(
                      pendingNotificationOrder
                    )
                  }
                  className="rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  Dismiss
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleNotificationAccept(
                      pendingNotificationOrder
                    )
                  }
                  className="rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
                >
                  Accept Delivery
                </button>
              </div>

              <p className="mt-4 text-center text-xs text-slate-400">
                Choose an action to close this notification.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Accept delivery confirmation */}
      {acceptTarget && (
        <ConfirmationModal
          icon="🛵"
          title="Accept this delivery?"
          description={
            <>
              Are you sure you want to accept order{" "}
              <strong className="text-slate-800">
                {acceptTarget.displayId || acceptTarget.id}
              </strong>
              ? You will be responsible for picking it up and
              delivering it to the customer.
            </>
          }
          cancelLabel="Not Now"
          confirmLabel="Accept Delivery"
          confirmColor="bg-orange-500 hover:bg-orange-600"
          onCancel={() => setAcceptTarget(null)}
          onConfirm={handleAcceptConfirmation}
        />
      )}

      {/* Pickup confirmation */}
      {pickupTarget && (
        <ConfirmationModal
          icon="📦"
          title="Confirm order pickup?"
          description={
            <>
              Confirm that you have collected order{" "}
              <strong className="text-slate-800">
                {pickupTarget.displayId || pickupTarget.id}
              </strong>{" "}
              from the restaurant and are ready to deliver it.
            </>
          }
          cancelLabel="Go Back"
          confirmLabel="Confirm Pickup"
          confirmColor="bg-indigo-500 hover:bg-indigo-600"
          onCancel={() => setPickupTarget(null)}
          onConfirm={handlePickupConfirmation}
        />
      )}

      {/* Delivery completion confirmation */}
      {deliveryTarget && (
        <ConfirmationModal
          icon="✓"
          title="Complete delivery?"
          description={
            <>
              Confirm that order{" "}
              <strong className="text-slate-800">
                {deliveryTarget.displayId || deliveryTarget.id}
              </strong>{" "}
              has been successfully delivered to the customer.
            </>
          }
          cancelLabel="Cancel"
          confirmLabel="Confirm Delivery"
          confirmColor="bg-emerald-500 hover:bg-emerald-600"
          onCancel={() => setDeliveryTarget(null)}
          onConfirm={handleDeliveryConfirmation}
        />
      )}
    </div>
  );
}

// =========================================================
// EARNING CARD
// =========================================================

function EarningCard({
  title,
  amount,
  description,
  icon,
  highlight = false,
}) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
        highlight
          ? "border-orange-200 bg-orange-50"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">
          {title}
        </p>

        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
        {new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(amount)}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

// =========================================================
// EARNING ROW
// =========================================================

function EarningRow({ label, amount, strong = false }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p
        className={`text-sm ${
          strong
            ? "font-extrabold text-slate-900"
            : "text-slate-500"
        }`}
      >
        {label}
      </p>

      <p
        className={`shrink-0 ${
          strong
            ? "text-lg font-extrabold text-emerald-700"
            : "text-sm font-bold text-slate-800"
        }`}
      >
        {new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(amount)}
      </p>
    </div>
  );
}

// =========================================================
// CONFIRMATION MODAL
// =========================================================

function ConfirmationModal({
  icon,
  title,
  description,
  cancelLabel,
  confirmLabel,
  confirmColor,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delivery-confirm-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-2xl">
          {icon}
        </div>

        <h3
          id="delivery-confirm-title"
          className="mt-4 text-center text-xl font-bold text-slate-900"
        >
          {title}
        </h3>

        <p className="mt-2 text-center text-sm leading-6 text-slate-500">
          {description}
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold text-white transition ${confirmColor}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// =========================================================
// DELIVERY STAT CARD
// =========================================================

function DeliveryStat({
  title,
  value,
  description,
  icon,
  color,
}) {
  const styles = {
    orange: "bg-orange-50 text-orange-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    purple: "bg-indigo-50 text-indigo-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">
          {title}
        </p>

        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${styles[color]}`}
        >
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

export default DeliveryDashboard;