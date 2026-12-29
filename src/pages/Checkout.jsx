
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { useCart } from "../context/useCart";
import { useOrders } from "../context/useOrders";
import localStorageService from "../services/localStorageService";

const API_BASE_URL = "http://127.0.0.1:5000/api";

const schema = yup.object({
  name: yup.string().trim().required("Full name is required"),
  phone: yup
    .string()
    .matches(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number")
    .required("Phone number is required"),
  address: yup.string().trim().required("Address is required"),
  city: yup.string().trim().required("City is required"),
  postalCode: yup
    .string()
    .matches(/^\d{6}$/, "Enter a valid 6-digit postal code")
    .required("Postal code is required"),
  instructions: yup.string(),
  paymentMethod: yup.string().required("Select a payment method"),
});

function Checkout({ onBack, onHome }) {
  const { cartItems, cartSubtotal, clearCart } = useCart();
  const { addOrder } = useOrders();

  const [order, setOrder] = useState(null);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
      instructions: "",
      paymentMethod: "COD",
    },
  });

  const selectedPayment = useWatch({
    control,
    name: "paymentMethod",
  });

  const deliveryFee = cartSubtotal >= 499 ? 0 : 30;
  const tax = Math.round(cartSubtotal * 0.05);

  const itemCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  let discount = 0;

  if (appliedPromo === "WELCOME10" && cartSubtotal >= 199) {
    discount = Math.min(Math.round(cartSubtotal * 0.1), 100);
  }

  if (appliedPromo === "SAVE50" && cartSubtotal >= 299) {
    discount = 50;
  }

  const total = Math.max(
    0,
    cartSubtotal + deliveryFee + tax - discount
  );

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();

    if (code === "WELCOME10") {
      if (cartSubtotal < 199) {
        setPromoMessage("Minimum order value is ₹199 for this offer.");
        setAppliedPromo(null);
        return;
      }

      setAppliedPromo(code);
      setPromoInput(code);
      setPromoMessage("Success! 10% discount applied.");
      return;
    }

    if (code === "SAVE50") {
      if (cartSubtotal < 299) {
        setPromoMessage("Minimum order value is ₹299 for this offer.");
        setAppliedPromo(null);
        return;
      }

      setAppliedPromo(code);
      setPromoInput(code);
      setPromoMessage("Success! ₹50 discount applied.");
      return;
    }

    setAppliedPromo(null);
    setPromoMessage("Invalid promo code. Please try again.");
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoMessage("Promo code removed.");
  };

  // Create order through Flask backend
  const onSubmit = async (data) => {
    if (!cartItems.length) return;

    setSubmitError("");

    const auth = localStorageService.getItem(
      "foodiehub_auth",
      null
    );

    const token = auth?.token;

    if (!token) {
      setSubmitError(
        "Your session has expired. Please log in again."
      );
      return;
    }

    // A single order must belong to one restaurant.
    const restaurantIds = [
      ...new Set(
        cartItems.map((item) => Number(item.restaurantId))
      ),
    ];

    if (
      restaurantIds.length !== 1 ||
      !restaurantIds[0] ||
      cartItems.some((item) => !item.id || !item.quantity)
    ) {
      setSubmitError(
        "Please check your cart. It must contain valid items from one restaurant."
      );
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customer_name: data.name,
          customer_phone: data.phone,
          delivery_address: data.address,
          city: data.city,
          postal_code: data.postalCode,
          delivery_instructions: data.instructions || "",
          payment_method: data.paymentMethod,
          promo_code: appliedPromo,
          items: cartItems.map((item) => ({
            menu_item_id: item.id,
            quantity: Number(item.quantity),
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to place your order."
        );
      }

      if (!result.order) {
        throw new Error(
          "The server returned an invalid order response."
        );
      }

      const backendOrder = result.order;

      // Convert backend response into the format used by the UI.
      const newOrder = {
        id: backendOrder.id,
        orderNumber:
          backendOrder.order_number || String(backendOrder.id),

        customer: {
          name: backendOrder.customer_name || data.name,
          phone: backendOrder.customer_phone || data.phone,
          paymentMethod:
            backendOrder.payment_method || data.paymentMethod,
          address:
            backendOrder.delivery_address || data.address,
          city: backendOrder.city || data.city,
          postalCode:
            backendOrder.postal_code || data.postalCode,
          instructions:
            backendOrder.delivery_instructions ||
            data.instructions ||
            "",
        },

        items: (backendOrder.items || []).map((item) => ({
          id: item.menu_item_id ?? item.id,
          name: item.item_name || item.name || "Menu item",
          price: Number(item.unit_price ?? item.price ?? 0),
          quantity: Number(item.quantity || 1),
          image: item.image || item.image_url || "",
          restaurantId:
            item.restaurant_id ??
            item.restaurantId ??
            backendOrder.restaurant_id ??
            restaurantIds[0],
          isAvailable: true,
        })),

        subtotal: Number(backendOrder.subtotal || 0),
        deliveryFee: Number(backendOrder.delivery_fee || 0),
        tax: Number(backendOrder.tax || 0),
        discount: Number(backendOrder.discount || 0),
        total: Number(backendOrder.total || 0),
        status: backendOrder.status || "Placed",
        createdAt:
          backendOrder.created_at || new Date().toISOString(),
      };

      // Update local order context only after backend success.
      addOrder(newOrder);
      setOrder(newOrder);

      // Clear cart only after successful order creation.
      clearCart();
    } catch (error) {
      setSubmitError(
        error.message ||
          "Unable to place your order. Please try again."
      );
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-white px-4 py-3.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 ${
      errors[field] ? "border-red-400" : "border-gray-200"
    }`;

  // Order Confirmation
  if (order) {
    return (
      <div className="min-h-[75vh] bg-[#FFFAF6] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gradient-to-br from-green-50 to-white px-6 py-10 text-center sm:px-10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl font-bold text-green-600">
              ✓
            </div>

            <p className="mt-6 text-sm font-bold uppercase tracking-widest text-green-600">
              Order confirmed
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
              Order Placed!
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Thank you for ordering with FoodieHub. Your order has been
              successfully placed.
            </p>
          </div>

          <div className="px-6 pb-8 sm:px-10">
            <div className="rounded-2xl bg-[#FFFAF6] p-5">
              <div className="flex justify-between gap-3 border-b border-gray-200 pb-4">
                <span className="text-sm text-gray-500">
                  Order ID
                </span>

                <span className="break-all text-right text-sm font-bold text-gray-900">
                  {order.orderNumber || order.id}
                </span>
              </div>

              <div className="flex justify-between py-4">
                <span className="text-sm text-gray-500">
                  Payment Method
                </span>

                <span className="text-sm font-semibold text-gray-800">
                  {order.customer.paymentMethod}
                </span>
              </div>

              <div className="flex justify-between border-t border-gray-200 py-4">
                <span className="text-sm text-gray-500">
                  Order Status
                </span>

                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                  {order.status}
                </span>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <p className="text-sm text-gray-500">
                  Delivery Address
                </p>

                <p className="mt-2 text-sm font-semibold leading-6 text-gray-800">
                  {order.customer.address}, {order.customer.city} -{" "}
                  {order.customer.postalCode}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-5">
                <span className="font-bold text-gray-800">
                  Total Payable
                </span>

                <span className="text-2xl font-extrabold text-orange-600">
                  ₹{order.total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onHome}
              className="mt-7 w-full rounded-xl bg-orange-500 px-6 py-4 font-bold text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600"
            >
              Back to Home
            </button>

            <p className="mt-4 text-center text-xs text-gray-400">
              Thank you for choosing FoodieHub!
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Empty Cart
  if (!cartItems.length) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FFFAF6] px-4 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-5xl">
          🛒
        </div>

        <h2 className="mt-6 text-2xl font-extrabold text-gray-900">
          Your cart is empty
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
          Looks like you haven't added anything yet. Explore our restaurants
          and find something delicious.
        </p>

        <button
          type="button"
          onClick={onHome}
          className="mt-7 rounded-xl bg-orange-500 px-7 py-3.5 font-bold text-white transition hover:bg-orange-600"
        >
          Explore Restaurants
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFAF6] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <button
          type="button"
          onClick={onBack}
          className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-orange-600 transition hover:text-orange-700"
        >
          <span>←</span> Back to Cart
        </button>

        <div className="mb-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
            Almost there
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Complete Your Order
          </h1>

          <p className="mt-3 text-sm text-gray-500 sm:text-base">
            Add your delivery details and get your favourite food delivered.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_390px]"
        >
          {/* Left Side */}
          <div className="space-y-6">
            {/* Delivery Details */}
            <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                  📍
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">
                    Delivery Details
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Where should we deliver your food?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Full Name
                  </label>

                  <input
                    id="name"
                    {...register("name")}
                    placeholder="Enter your full name"
                    className={inputClass("name")}
                  />

                  {errors.name && (
                    <p className="mt-2 text-xs font-medium text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    {...register("phone")}
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    className={inputClass("phone")}
                  />

                  {errors.phone && (
                    <p className="mt-2 text-xs font-medium text-red-500">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    City
                  </label>

                  <input
                    id="city"
                    {...register("city")}
                    placeholder="Your city"
                    className={inputClass("city")}
                  />

                  {errors.city && (
                    <p className="mt-2 text-xs font-medium text-red-500">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Complete Address
                  </label>

                  <textarea
                    id="address"
                    {...register("address")}
                    rows={3}
                    placeholder="House number, street, area, landmark..."
                    className={`${inputClass("address")} resize-none`}
                  />

                  {errors.address && (
                    <p className="mt-2 text-xs font-medium text-red-500">
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="postalCode"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Postal Code
                  </label>

                  <input
                    id="postalCode"
                    {...register("postalCode")}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit PIN code"
                    className={inputClass("postalCode")}
                  />

                  {errors.postalCode && (
                    <p className="mt-2 text-xs font-medium text-red-500">
                      {errors.postalCode.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="instructions"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Delivery Instructions
                    <span className="ml-2 font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    id="instructions"
                    {...register("instructions")}
                    rows={2}
                    placeholder="Any instructions for the delivery partner?"
                    className={`${inputClass("instructions")} resize-none`}
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                  💳
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">
                    Payment Method
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Choose your preferred payment option.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { value: "UPI", icon: "📱", label: "UPI" },
                  { value: "Card", icon: "💳", label: "Card" },
                  { value: "COD", icon: "💵", label: "Cash on Delivery" },
                ].map((method) => (
                  <label
                    key={method.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-all ${
                      selectedPayment === method.value
                        ? "border-orange-500 bg-orange-50 ring-2 ring-orange-100"
                        : "border-gray-200 bg-white hover:border-orange-300"
                    }`}
                  >
                    <input
                      type="radio"
                      value={method.value}
                      {...register("paymentMethod")}
                      className="h-4 w-4 accent-orange-500"
                    />

                    <span className="text-2xl">{method.icon}</span>

                    <span className="text-sm font-bold text-gray-800">
                      {method.label}
                    </span>
                  </label>
                ))}
              </div>

              {errors.paymentMethod && (
                <p className="mt-3 text-xs font-medium text-red-500">
                  {errors.paymentMethod.message}
                </p>
              )}

              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <span className="text-lg">ℹ️</span>

                <p className="text-xs leading-5 text-blue-700">
                  This is a demonstration checkout. No real payment will be
                  processed or charged.
                </p>
              </div>
            </section>
          </div>

          {/* Right Side - Order Summary */}
          <aside className="h-fit rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7 lg:sticky lg:top-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-gray-900">
                Order Summary
              </h2>

              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                {itemCount} items
              </span>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Review your order before placing it.
            </p>

            {/* Items */}
            <div className="mt-6 max-h-64 space-y-4 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-2xl">
                      🍽️
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-gray-800">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Qty: {item.quantity} × ₹{item.price}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-bold text-gray-900">
                    ₹{Number(item.price) * Number(item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="my-6 border-t border-dashed border-gray-200" />

            {/* Promo Code */}
            <div className="rounded-2xl border border-orange-100 bg-[#FFFAF6] p-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎁</span>

                <p className="text-sm font-bold text-gray-900">
                  Have a promo code?
                </p>
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  value={promoInput}
                  onChange={(event) => {
                    setPromoInput(event.target.value.toUpperCase());
                    setPromoMessage("");
                  }}
                  placeholder="Enter code"
                  disabled={Boolean(appliedPromo)}
                  className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm uppercase outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />

                {appliedPromo ? (
                  <button
                    type="button"
                    onClick={removePromo}
                    className="rounded-xl bg-gray-800 px-4 text-sm font-bold text-white transition hover:bg-gray-900"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="rounded-xl bg-orange-500 px-4 text-sm font-bold text-white transition hover:bg-orange-600"
                  >
                    Apply
                  </button>
                )}
              </div>

              <p className="mt-3 text-xs text-gray-500">
                Available codes: WELCOME10 and SAVE50
              </p>

              {promoMessage && (
                <p
                  className={`mt-2 text-xs font-semibold ${
                    appliedPromo ? "text-green-700" : "text-red-600"
                  }`}
                >
                  {promoMessage}
                </p>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Item Total</span>

                <span className="font-semibold text-gray-800">
                  ₹{cartSubtotal}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>

                <span className="font-semibold text-gray-800">
                  {deliveryFee === 0 ? (
                    <span className="font-bold text-green-600">
                      FREE
                    </span>
                  ) : (
                    `₹${deliveryFee}`
                  )}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Taxes & Charges (5%)</span>

                <span className="font-semibold text-gray-800">
                  ₹{tax}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between font-semibold text-green-600">
                  <span>Promo Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
            </div>

            <div className="my-6 border-t border-dashed border-gray-200" />

            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-gray-900">
                Total Amount
              </span>

              <span className="text-2xl font-extrabold text-orange-600">
                ₹{total}
              </span>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
              >
                {submitError}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-7 w-full rounded-2xl bg-orange-500 px-5 py-4 font-extrabold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Placing Order..."
                : `Place Order • ₹${total}`}
            </button>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
              <span>🔒</span>
              <span>
                Your order details are saved in this demo application.
              </span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
