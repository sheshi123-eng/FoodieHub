import { useState } from "react";
import { useOrders } from "../context/OrderContext";
import { useCart } from "../context/CartContext";
import { toast } from "react-toastify";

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
  const { addToCart } = useCart();

  const [selectedOrder, setSelectedOrder] = useState(null);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Placed":
        return "bg-blue-100 text-blue-700";
      case "Confirmed":
        return "bg-indigo-100 text-indigo-700";
      case "Preparing":
        return "bg-yellow-100 text-yellow-700";
      case "Ready":
        return "bg-purple-100 text-purple-700";
      case "Out for Delivery":
        return "bg-orange-100 text-orange-700";
      case "Delivered":
        return "bg-green-100 text-green-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const handleCancel = (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    cancelOrder(orderId);
    toast.success("Order cancelled successfully!");
  };

  const handleReorder = (order) => {
    let addedCount = 0;

    order.items.forEach((item) => {
      if (item.isAvailable === false) return;

      addToCart(item);
      addedCount += 1;
    });

    if (addedCount > 0) {
      toast.success("Available items added to your cart!");
      onBack();
    } else {
      toast.error("No available items to reorder.");
    }
  };

  const getProgress = (status) => {
    if (status === "Cancelled") return -1;
    return orderSteps.indexOf(status);
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">

        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-600 transition hover:text-orange-700"
        >
          ← Back to Home
        </button>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
            Your FoodieHub
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            My Orders
          </h1>

          <p className="mt-2 text-gray-500">
            Track your orders and revisit your favourite meals.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-4xl">
              📦
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              No orders yet
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Your delicious food journey starts here.
            </p>

            <button
              type="button"
              onClick={onBack}
              className="mt-6 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
            >
              Explore Restaurants
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const progress = getProgress(order.status);
              const canCancel = ["Placed", "Confirmed"].includes(
                order.status
              );

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Order ID
                      </p>

                      <h3 className="mt-1 break-all font-bold text-gray-900">
                        {order.id}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <span
                        className={`rounded-full px-4 py-2 text-xs font-bold ${getStatusColor(order.status)}`}
                      >
                        {order.status}
                      </span>

                      <p className="text-lg font-bold text-gray-900">
                        ₹{order.total}
                      </p>
                    </div>
                  </div>

                  {order.status !== "Cancelled" && (
                    <div className="border-b border-gray-100 px-5 py-6 sm:px-6">
                      <h4 className="mb-5 text-sm font-bold text-gray-800">
                        Order Progress
                      </h4>

                      <div className="flex items-start">
                        {orderSteps.map((step, index) => {
                          const completed = index <= progress;

                          return (
                            <div
                              key={step}
                              className="relative flex flex-1 flex-col items-center"
                            >
                              {index !== 0 && (
                                <div
                                  className={`absolute right-1/2 top-3 h-0.5 w-full ${
                                    index <= progress
                                      ? "bg-green-500"
                                      : "bg-gray-200"
                                  }`}
                                />
                              )}

                              <div
                                className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                                  completed
                                    ? "bg-green-500 text-white"
                                    : "border-2 border-gray-200 bg-white text-gray-400"
                                }`}
                              >
                                {completed ? "✓" : ""}
                              </div>

                              <span
                                className={`mt-2 text-center text-[9px] leading-tight sm:text-xs ${
                                  completed
                                    ? "font-semibold text-green-700"
                                    : "text-gray-400"
                                }`}
                              >
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {order.status === "Cancelled" && (
                    <div className="border-b border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700 sm:px-6">
                      This order has been cancelled.
                    </div>
                  )}

                  <div className="space-y-4 p-5 sm:px-6">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-gray-900">
                        Ordered Items
                      </h4>

                      <span className="text-xs text-gray-500">
                        {order.items.length} item(s)
                      </span>
                    </div>

                    {order.items.map((item, index) => (
                      <div
                        key={`${order.id}-${item.id}-${index}`}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-lg">
                            🍽️
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-800">
                              {item.name}
                            </p>

                            <p className="text-xs text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                          </div>
                        </div>

                        <p className="shrink-0 text-sm font-semibold">
                          ₹{item.price * item.quantity}
                        </p>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedOrder(
                          selectedOrder === order.id ? null : order.id
                        )
                      }
                      className="text-sm font-semibold text-orange-600 hover:text-orange-700"
                    >
                      {selectedOrder === order.id
                        ? "Hide Order Details ↑"
                        : "View Order Details ↓"}
                    </button>

                    {selectedOrder === order.id && (
                      <div className="space-y-3 rounded-xl bg-gray-50 p-4 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Subtotal</span>
                          <span>₹{order.subtotal ?? order.total}</span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-gray-500">Delivery Fee</span>
                          <span>₹{order.deliveryFee ?? 0}</span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-gray-500">Tax</span>
                          <span>₹{order.tax ?? 0}</span>
                        </div>

                        {order.discount > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>Discount</span>
                            <span>-₹{order.discount}</span>
                          </div>
                        )}

                        <div className="flex justify-between border-t border-gray-200 pt-3 font-bold">
                          <span>Total</span>
                          <span>₹{order.total}</span>
                        </div>

                        <div className="border-t border-gray-200 pt-3">
                          <p className="text-gray-500">Payment Method</p>
                          <p className="mt-1 font-medium">
                            {order.customer?.paymentMethod}
                          </p>
                        </div>

                        <div className="border-t border-gray-200 pt-3">
                          <p className="text-gray-500">Delivery Address</p>
                          <p className="mt-1 font-medium">
                            {order.customer?.address},{" "}
                            {order.customer?.city} -{" "}
                            {order.customer?.postalCode}
                          </p>
                        </div>

                        {order.customer?.instructions && (
                          <div>
                            <p className="text-gray-500">
                              Delivery Instructions
                            </p>
                            <p className="mt-1 font-medium">
                              {order.customer.instructions}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancel(order.id)}
                          className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          Cancel Order
                        </button>
                      )}

                      {order.status === "Delivered" && (
                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                        >
                          ↻ Reorder
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
