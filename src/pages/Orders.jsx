
import { useState } from "react";
import { toast } from "react-toastify";
import { useOrders } from "../context/useOrders";
import { useCart } from "../context/useCart";

const orderSteps = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Ready",
  "Out for Delivery",
  "Delivered",
];

function Orders({ onBack }) {
  const { orders, cancelOrder } = useOrders();
  const { addToCart, cartItems, clearCart } = useCart();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [pendingReorder, setPendingReorder] = useState(null);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const getStatusStyle = (status) => {
    switch (status) {
      case "Placed":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Confirmed":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "Preparing":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Ready":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "Out for Delivery":
        return "bg-orange-50 text-orange-700 border-orange-100";
      case "Delivered":
        return "bg-green-50 text-green-700 border-green-100";
      case "Cancelled":
        return "bg-red-50 text-red-700 border-red-100";
      default:
        return "bg-gray-50 text-gray-600 border-gray-200";
    }
  };

  const getProgress = (status) => {
    if (status === "Cancelled") return -1;
    return orderSteps.indexOf(status);
  };

  const handleCancel = (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    cancelOrder(orderId);
    toast.success("Order cancelled successfully!");
  };

  const addOrderItemsToCart = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];
    let addedCount = 0;

    items.forEach((item) => {
      if (item.isAvailable === false) return;

      const quantity = Math.max(1, Number(item.quantity) || 1);

      for (let i = 0; i < quantity; i += 1) {
        const result = addToCart(item);

        if (result === true) {
          addedCount += 1;
        } else {
          break;
        }
      }
    });

    if (addedCount > 0) {
      toast.success("Available items added to your cart!");
      setPendingReorder(null);
      onBack();
    } else {
      toast.error("No available items could be added to your cart.");
    }
  };

  const handleReorder = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];

    const availableItems = items.filter(
      (item) => item.isAvailable !== false
    );

    if (availableItems.length === 0) {
      toast.error("No available items to reorder.");
      return;
    }

    const orderRestaurantId = availableItems[0].restaurantId;

    const hasDifferentRestaurant = cartItems.some(
      (item) => item.restaurantId !== orderRestaurantId
    );

    if (hasDifferentRestaurant) {
      setPendingReorder(order);
      return;
    }

    addOrderItemsToCart(order);
  };

  const handleConfirmReorder = () => {
    if (!pendingReorder) return;

    clearCart();
    addOrderItemsToCart(pendingReorder);
  };

  return (
    <div className="min-h-screen bg-[#FFFAF6] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={onBack}
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-orange-600 transition hover:text-orange-700"
        >
          <span>←</span>
          Back to Home
        </button>

        {/* Page heading */}
        <div className="mb-9">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-orange-700">
            <span>🍽️</span>
            Your FoodieHub
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            My Orders
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500 sm:text-base">
            Keep track of your orders and enjoy your favourite meals again.
          </p>

          {orders.length > 0 && (
            <p className="mt-4 text-sm font-semibold text-gray-600">
              {orders.length} {orders.length === 1 ? "order" : "orders"} placed
            </p>
          )}
        </div>

        {/* Empty state */}
        {orders.length === 0 ? (
          <div className="rounded-3xl border border-orange-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-50 text-5xl">
              📦
            </div>

            <h2 className="mt-6 text-2xl font-extrabold text-gray-900">
              No orders yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              You haven't placed any orders yet. Explore restaurants and find
              something delicious to enjoy.
            </p>

            <button
              type="button"
              onClick={onBack}
              className="mt-7 rounded-xl bg-orange-500 px-7 py-3 font-bold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md"
            >
              Explore Restaurants
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : [];
              const progress = getProgress(order.status);

              const canCancel = ["Placed", "Confirmed"].includes(
                order.status
              );

              const isExpanded = selectedOrder === order.id;

              const itemCount = items.reduce(
                (total, item) =>
                  total + (Number(item.quantity) || 1),
                0
              );

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-3xl border border-orange-100/80 bg-white shadow-sm transition duration-200 hover:shadow-md"
                >
                  {/* Order header */}
                  <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        Order ID
                      </p>

                      <h3 className="mt-1 break-all text-base font-extrabold text-gray-900">
                        {order.id}
                      </h3>

                      <p className="mt-1.5 flex items-center gap-2 text-sm text-gray-500">
                        <span>📅</span>
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <span
                        className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-bold ${getStatusStyle(order.status)}`}
                      >
                        {order.status}
                      </span>

                      <div className="text-right">
                        <p className="text-xs text-gray-400">Order Total</p>
                        <p className="mt-0.5 text-xl font-extrabold text-gray-900">
                          {formatPrice(order.total)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Order progress */}
                  {order.status !== "Cancelled" && (
                    <div className="border-b border-gray-100 px-5 py-6 sm:px-7">
                      <div className="mb-5 flex items-center justify-between">
                        <h4 className="text-sm font-bold text-gray-900">
                          Order Tracking
                        </h4>

                        <span className="text-xs font-semibold text-green-600">
                          {order.status === "Delivered"
                            ? "Order completed"
                            : "In progress"}
                        </span>
                      </div>

                      <div className="overflow-x-auto pb-2">
                        <div className="flex min-w-[570px] items-start">
                          {orderSteps.map((step, index) => {
                            const completed = index <= progress;
                            const active = index === progress;

                            return (
                              <div
                                key={step}
                                className="relative flex flex-1 flex-col items-center"
                              >
                                {index !== 0 && (
                                  <div
                                    className={`absolute right-1/2 top-3.5 h-0.5 w-full ${
                                      index <= progress
                                        ? "bg-green-500"
                                        : "bg-gray-200"
                                    }`}
                                  />
                                )}

                                <div
                                  className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                                    completed
                                      ? "bg-green-500 text-white"
                                      : "border-2 border-gray-200 bg-white text-gray-300"
                                  } ${
                                    active ? "ring-4 ring-green-100" : ""
                                  }`}
                                >
                                  {completed ? "✓" : ""}
                                </div>

                                <span
                                  className={`mt-3 max-w-[90px] text-center text-[10px] leading-4 sm:text-xs ${
                                    completed
                                      ? "font-bold text-green-700"
                                      : "font-medium text-gray-400"
                                  }`}
                                >
                                  {step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Cancelled notice */}
                  {order.status === "Cancelled" && (
                    <div className="flex items-center gap-3 border-b border-red-100 bg-red-50 px-5 py-4 sm:px-7">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-lg">
                        ✕
                      </span>

                      <div>
                        <p className="text-sm font-bold text-red-700">
                          Order cancelled
                        </p>
                        <p className="mt-0.5 text-xs text-red-600">
                          This order is no longer being processed.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Ordered items */}
                  <div className="p-5 sm:p-7">
                    <div className="mb-5 flex items-center justify-between">
                      <h4 className="font-bold text-gray-900">
                        Ordered Items
                      </h4>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                      </span>
                    </div>

                    {items.length === 0 ? (
                      <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                        Item details are unavailable for this order.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {items.map((item, index) => (
                          <div
                            key={`${order.id}-${item.id || item.name || "item"}-${index}`}
                            className="flex items-center justify-between gap-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-50">
                                {item.image || item.imageUrl ? (
                                  <img
                                    src={item.image || item.imageUrl}
                                    alt={item.name || "Food item"}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span className="text-2xl">🍽️</span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-gray-800">
                                  {item.name || "Food item"}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  {formatPrice(item.price)} × {item.quantity || 1}
                                </p>
                              </div>
                            </div>

                            <p className="shrink-0 text-sm font-bold text-gray-900">
                              {formatPrice(
                                Number(item.price) *
                                  Number(item.quantity || 1)
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* View details */}
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedOrder(isExpanded ? null : order.id)
                      }
                      aria-expanded={isExpanded}
                      className="mt-6 flex w-full items-center justify-between border-t border-gray-100 pt-5 text-sm font-bold text-orange-600 transition hover:text-orange-700"
                    >
                      <span>
                        {isExpanded ? "Hide Order Details" : "View Order Details"}
                      </span>

                      <span>{isExpanded ? "↑" : "↓"}</span>
                    </button>

                    {/* Expanded order details */}
                    {isExpanded && (
                      <div className="mt-4 space-y-4 rounded-2xl border border-gray-100 bg-[#FFFAF6] p-4 sm:p-5">
                        <h5 className="font-bold text-gray-900">
                          Payment Summary
                        </h5>

                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between gap-3">
                            <span className="text-gray-500">Subtotal</span>
                            <span className="font-medium text-gray-800">
                              {formatPrice(order.subtotal ?? order.total)}
                            </span>
                          </div>

                          <div className="flex justify-between gap-3">
                            <span className="text-gray-500">Delivery Fee</span>
                            <span className="font-medium text-gray-800">
                              {formatPrice(order.deliveryFee)}
                            </span>
                          </div>

                          <div className="flex justify-between gap-3">
                            <span className="text-gray-500">Tax</span>
                            <span className="font-medium text-gray-800">
                              {formatPrice(order.tax)}
                            </span>
                          </div>

                          {Number(order.discount) > 0 && (
                            <div className="flex justify-between gap-3 text-green-600">
                              <span>Discount</span>
                              <span className="font-semibold">
                                -{formatPrice(order.discount)}
                              </span>
                            </div>
                          )}

                          <div className="flex justify-between gap-3 border-t border-gray-200 pt-3 font-extrabold text-gray-900">
                            <span>Order Total</span>
                            <span>{formatPrice(order.total)}</span>
                          </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                            Payment Method
                          </p>
                          <p className="mt-1.5 text-sm font-semibold text-gray-800">
                            {order.customer?.paymentMethod || "Not available"}
                          </p>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                            Delivery Address
                          </p>

                          <p className="mt-1.5 text-sm font-semibold leading-6 text-gray-800">
                            {[
                              order.customer?.address,
                              order.customer?.city,
                              order.customer?.postalCode,
                            ]
                              .filter(Boolean)
                              .join(", ") || "Address not available"}
                          </p>
                        </div>

                        {order.customer?.instructions && (
                          <div className="border-t border-gray-200 pt-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                              Delivery Instructions
                            </p>
                            <p className="mt-1.5 text-sm leading-6 text-gray-700">
                              {order.customer.instructions}
                            </p>
                          </div>
                        )}

                        {order.paymentStatus && (
                          <div className="border-t border-gray-200 pt-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                              Payment Status
                            </p>
                            <p className="mt-1.5 text-sm font-semibold text-gray-800">
                              {order.paymentStatus}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    {(canCancel || order.status === "Delivered") && (
                      <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => handleCancel(order.id)}
                            className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
                          >
                            Cancel Order
                          </button>
                        )}

                        {order.status === "Delivered" && (
                          <button
                            type="button"
                            onClick={() => handleReorder(order)}
                            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md"
                          >
                            <span>↻</span>
                            Reorder
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Demo information */}
        <div className="mt-6 rounded-2xl border border-orange-100 bg-orange-50 p-5">
          <div className="flex gap-3">
            <span className="text-xl">ℹ️</span>

            <div>
              <h4 className="text-sm font-bold text-orange-900">
                Order management information
              </h4>

              <p className="mt-1 text-xs leading-6 text-orange-800">
                Orders are created and retrieved through the backend.
                Order cancellation in this portfolio demonstration updates
                the local browser state only and is not persisted to the
                backend. Payment processing is simulated; no actual payment
                is collected.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reorder confirmation modal */}
      {pendingReorder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reorder-dialog-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-3xl">
              🛒
            </div>

            <h3
              id="reorder-dialog-title"
              className="mt-5 text-center text-xl font-extrabold text-gray-900"
            >
              Replace your current cart?
            </h3>

            <p className="mt-3 text-center text-sm leading-6 text-gray-500">
              Your cart contains items from another restaurant. Starting this
              reorder will remove your existing cart items and add the items
              from this order instead.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleConfirmReorder}
                className="w-full rounded-xl bg-orange-500 px-5 py-3 font-bold text-white transition hover:bg-orange-600"
              >
                Replace Cart & Reorder
              </button>

              <button
                type="button"
                onClick={() => setPendingReorder(null)}
                className="w-full rounded-xl border border-gray-200 px-5 py-3 font-bold text-gray-700 transition hover:bg-gray-50"
              >
                Keep Existing Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
