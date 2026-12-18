
import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useCart } from "../context/CartContext";
import { useOrders } from "../context/OrderContext";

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

  const {
    register,
    handleSubmit,
    watch,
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

  const deliveryFee = cartSubtotal >= 499 ? 0 : 30;
  const tax = Math.round(cartSubtotal * 0.05);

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

  const selectedPayment = watch("paymentMethod");

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();

    if (code === "WELCOME10") {
      if (cartSubtotal < 199) {
        setPromoMessage("Minimum order value is ₹199 for this offer.");
        setAppliedPromo(null);
        return;
      }

      setAppliedPromo(code);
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

  const onSubmit = (data) => {
    if (!cartItems.length) return;

    const newOrder = {
      id: `ORD${Date.now()}`,
      customer: data,
      items: cartItems,
      subtotal: cartSubtotal,
      deliveryFee,
      tax,
      discount,
      promoCode: appliedPromo,
      total,
      status: "Placed",
      createdAt: new Date().toISOString(),
    };

    addOrder(newOrder);
    setOrder(newOrder);
    clearCart();
  };

  const inputClass = (field) =>
    `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 ${
      errors[field] ? "border-red-400" : "border-gray-200"
    }`;

  if (order) {
    return (
      <div className="min-h-screen bg-orange-50 px-4 py-10">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
            ✓
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Order Placed!
          </h1>

          <p className="mt-3 text-gray-500">
            Thank you for ordering with FoodieHub.
          </p>

          <div className="mt-8 rounded-2xl bg-gray-50 p-5 text-left">
            <div className="flex justify-between gap-3 border-b border-gray-200 pb-4">
              <span className="text-sm text-gray-500">Order ID</span>
              <span className="break-all text-right font-semibold">
                {order.id}
              </span>
            </div>

            <div className="flex justify-between py-4">
              <span className="text-sm text-gray-500">Payment</span>
              <span className="font-medium">
                {order.customer.paymentMethod}
              </span>
            </div>

            <div className="flex justify-between border-t border-gray-200 py-4">
              <span className="text-sm text-gray-500">Status</span>
              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                {order.status}
              </span>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <p className="text-sm text-gray-500">Delivery address</p>
              <p className="mt-1 font-medium">
                {order.customer.address}, {order.customer.city} -{" "}
                {order.customer.postalCode}
              </p>
            </div>

            <div className="mt-4 flex justify-between border-t border-gray-200 pt-4">
              <span className="font-semibold">Total paid / payable</span>
              <span className="text-xl font-bold text-orange-600">
                ₹{order.total}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onHome}
            className="mt-8 w-full rounded-xl bg-orange-500 px-6 py-3.5 font-semibold text-white transition hover:bg-orange-600"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="text-6xl">🛒</div>
        <h2 className="mt-5 text-2xl font-bold">Your cart is empty</h2>
        <p className="mt-2 text-gray-500">
          Add some delicious food before checking out.
        </p>

        <button
          type="button"
          onClick={onHome}
          className="mt-6 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Explore Restaurants
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 text-sm font-medium text-orange-600 hover:text-orange-700"
        >
          ← Back to Cart
        </button>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
            Almost there
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Checkout
          </h1>
          <p className="mt-2 text-gray-500">
            Add your delivery details and place your order.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid gap-6 lg:grid-cols-[1fr_380px]"
        >
          <div className="space-y-6">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-xl">
                  📍
                </div>
                <div>
                  <h2 className="text-lg font-bold">Delivery Details</h2>
                  <p className="text-sm text-gray-500">
                    Where should we deliver your food?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="mb-2 block text-sm font-medium">
                    Full Name
                  </label>
                  <input
                    id="name"
                    {...register("name")}
                    placeholder="Enter your full name"
                    className={inputClass("name")}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="mb-2 block text-sm font-medium">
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
                    <p className="mt-1 text-xs text-red-500">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="city" className="mb-2 block text-sm font-medium">
                    City
                  </label>
                  <input
                    id="city"
                    {...register("city")}
                    placeholder="Your city"
                    className={inputClass("city")}
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="address" className="mb-2 block text-sm font-medium">
                    Complete Address
                  </label>
                  <textarea
                    id="address"
                    {...register("address")}
                    rows={3}
                    placeholder="House number, street, area, landmark..."
                    className={inputClass("address")}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="postalCode" className="mb-2 block text-sm font-medium">
                    Postal Code
                  </label>
                  <input
                    id="postalCode"
                    {...register("postalCode")}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit postal code"
                    className={inputClass("postalCode")}
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.postalCode.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="instructions" className="mb-2 block text-sm font-medium">
                    Delivery Instructions (Optional)
                  </label>
                  <textarea
                    id="instructions"
                    {...register("instructions")}
                    rows={2}
                    placeholder="Any instructions for the delivery partner?"
                    className={inputClass("instructions")}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-xl">
                  💳
                </div>
                <div>
                  <h2 className="text-lg font-bold">Payment Method</h2>
                  <p className="text-sm text-gray-500">
                    Choose how you want to pay.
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
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      selectedPayment === method.value
                        ? "border-orange-500 bg-orange-50 ring-1 ring-orange-500"
                        : "border-gray-200 hover:border-orange-300"
                    }`}
                  >
                    <input
                      type="radio"
                      value={method.value}
                      {...register("paymentMethod")}
                      className="accent-orange-500"
                    />
                    <span className="text-xl">{method.icon}</span>
                    <span className="text-sm font-semibold">
                      {method.label}
                    </span>
                  </label>
                ))}
              </div>

              {errors.paymentMethod && (
                <p className="mt-2 text-xs text-red-500">
                  {errors.paymentMethod.message}
                </p>
              )}

              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-xs text-blue-700">
                Demo payment only. No real money will be charged.
              </p>
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <p className="mt-1 text-sm text-gray-500">
              {cartItems.length} item(s) in your order
            </p>

            <div className="mt-5 max-h-56 space-y-4 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-gray-800">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="my-5 border-t border-dashed border-gray-200" />

            <div className="rounded-xl bg-orange-50 p-4">
              <p className="text-sm font-semibold">Have a promo code?</p>

              <div className="mt-3 flex gap-2">
                <input
                  value={promoInput}
                  onChange={(event) => setPromoInput(event.target.value)}
                  placeholder="Enter code"
                  disabled={Boolean(appliedPromo)}
                  className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm uppercase outline-none focus:border-orange-500"
                />

                {appliedPromo ? (
                  <button
                    type="button"
                    onClick={removePromo}
                    className="rounded-lg bg-gray-800 px-3 text-sm font-semibold text-white"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white hover:bg-orange-600"
                  >
                    Apply
                  </button>
                )}
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Try WELCOME10 or SAVE50
              </p>

              {promoMessage && (
                <p
                  className={`mt-2 text-xs ${
                    appliedPromo ? "text-green-700" : "text-red-600"
                  }`}
                >
                  {promoMessage}
                </p>
              )}
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Item Total</span>
                <span>₹{cartSubtotal}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Taxes (5%)</span>
                <span>₹{tax}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between font-medium text-green-600">
                  <span>Promo Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
            </div>

            <div className="my-5 border-t border-dashed border-gray-200" />

            <div className="flex items-center justify-between">
              <span className="font-bold">Total Amount</span>
              <span className="text-2xl font-bold text-orange-600">
                ₹{total}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 w-full rounded-xl bg-orange-500 px-5 py-4 font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Placing Order..." : `Place Order • ₹${total}`}
            </button>

            <p className="mt-3 text-center text-xs text-gray-400">
              Your order details are saved in this demo application.
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
