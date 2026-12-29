
import { useCart } from "../context/useCart";

function Cart({ onBack, onCheckout }) {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const FREE_DELIVERY_LIMIT = 499;
  const deliveryFee = cartSubtotal >= FREE_DELIVERY_LIMIT ? 0 : 30;
  const tax = Math.round(cartSubtotal * 0.05);
  const total = cartSubtotal + deliveryFee + tax;

  const remainingForFreeDelivery = Math.max(
    FREE_DELIVERY_LIMIT - cartSubtotal,
    0
  );

  const deliveryProgress = Math.min(
    (cartSubtotal / FREE_DELIVERY_LIMIT) * 100,
    100
  );

  const handleClearCart = () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove all items from your cart?"
    );

    if (confirmed) {
      clearCart();
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFAF6] pb-16">
      {/* Page Header */}
      <section className="border-b border-orange-100/70 bg-gradient-to-br from-[#FFF5EC] via-[#FFFAF6] to-white">
        <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 lg:px-10">
          <button
            type="button"
            onClick={onBack}
            className="group mb-7 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-orange-600"
          >
            <span className="transition-transform group-hover:-translate-x-1">
              ←
            </span>
            Continue Shopping
          </button>

          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-orange-600 shadow-sm">
                <span>🛍️</span>
                Your food selection
              </div>

              <h1 className="text-3xl font-black tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
                My Cart
                <span className="text-orange-500">.</span>
              </h1>

              <p className="mt-3 text-sm text-gray-500 sm:text-base">
                {cartCount} {cartCount === 1 ? "item" : "items"} in your cart.
                Almost time to enjoy something delicious!
              </p>
            </div>

            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={handleClearCart}
                className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-white px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:border-red-200 hover:bg-red-50"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                </svg>
                Clear Cart
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Cart Content */}
      <main className="mx-auto max-w-[1400px] px-5 pt-8 sm:px-8 lg:px-10">
        {cartItems.length === 0 ? (
          /* Empty Cart */
          <section className="mx-auto max-w-2xl rounded-[28px] border border-orange-100 bg-white px-6 py-16 text-center shadow-[0_10px_40px_rgba(40,30,20,0.04)] sm:px-12">
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-orange-50 text-6xl">
              🛒
            </div>

            <h2 className="mt-7 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Your cart is feeling lonely!
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              Looks like you haven't added anything yet. Discover amazing
              restaurants and find something delicious to enjoy.
            </p>

            <button
              type="button"
              onClick={onBack}
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:bg-orange-600"
            >
              Explore Restaurants
              <span>→</span>
            </button>

            <p className="mt-6 text-xs text-gray-400">
              Your next favourite meal is just a few clicks away.
            </p>
          </section>
        ) : (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-3 lg:gap-8">
            {/* Left: Cart Items */}
            <section className="space-y-5 lg:col-span-2">
              {/* Section Heading */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">
                    Your Order
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Review your selected dishes
                  </p>
                </div>

                <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600">
                  {cartItems.length} {cartItems.length === 1 ? "dish" : "dishes"}
                </span>
              </div>

              {/* Individual Items */}
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <article
                    key={item.id}
                    className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_3px_16px_rgba(40,30,20,0.035)] transition duration-200 hover:border-orange-100 hover:shadow-[0_8px_28px_rgba(40,30,20,0.07)] sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row">
                      {/* Food Image */}
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="h-44 w-full rounded-xl object-cover sm:h-32 sm:w-36"
                        />
                      ) : (
                        <div className="flex h-36 w-full items-center justify-center rounded-xl bg-orange-50 text-5xl sm:h-32 sm:w-36">
                          🍽️
                        </div>
                      )}

                      {/* Item Information */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-orange-500">
                            {item.category || "Food"}
                          </span>

                          <h3 className="mt-1 text-lg font-extrabold text-gray-900">
                            {item.name}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            ₹{item.price} per item
                          </p>
                        </div>

                        {/* Quantity and Remove */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-xl border border-orange-100 bg-orange-50/50 p-1">
                            <button
                              type="button"
                              onClick={() => decreaseQuantity(item.id)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-lg font-bold text-orange-600 transition hover:bg-white hover:shadow-sm"
                            >
                              −
                            </button>

                            <span className="min-w-9 text-center text-sm font-extrabold text-gray-900">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() => increaseQuantity(item.id)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-lg font-bold text-orange-600 transition hover:bg-white hover:shadow-sm"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 transition hover:text-red-500"
                          >
                            <svg
                              className="h-4 w-4"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                            </svg>
                            Remove
                          </button>
                        </div>
                      </div>

                      {/* Item Price */}
                      <div className="flex items-center justify-between border-t border-gray-100 pt-3 sm:min-w-24 sm:flex-col sm:items-end sm:justify-start sm:border-0 sm:pt-1">
                        <span className="text-xs text-gray-400 sm:mb-2">
                          Item total
                        </span>

                        <span className="text-xl font-extrabold text-gray-900">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Free Delivery Progress */}
              <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl">
                    🚚
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-extrabold text-gray-900">
                      {deliveryFee === 0
                        ? "Congratulations! Free delivery unlocked."
                        : `You're ₹${remainingForFreeDelivery} away from free delivery!`}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {deliveryFee === 0
                        ? "Enjoy free delivery on this order."
                        : "Add a little more to your order and save on delivery charges."}
                    </p>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-orange-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-500"
                        style={{ width: `${deliveryProgress}%` }}
                      />
                    </div>

                    <div className="mt-2 flex justify-between text-[10px] font-semibold text-gray-400">
                      <span>₹0</span>
                      <span>₹499 for free delivery</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shopping Reminder */}
              <button
                type="button"
                onClick={onBack}
                className="group inline-flex items-center gap-2 py-2 text-sm font-bold text-orange-600 transition hover:text-orange-700"
              >
                <span className="transition-transform group-hover:-translate-x-1">
                  ←
                </span>
                Add more delicious food
              </button>
            </section>

            {/* Right: Bill Summary */}
            <aside className="lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_8px_35px_rgba(40,30,20,0.055)]">
                {/* Summary Header */}
                <div className="border-b border-gray-100 px-6 py-5">
                  <h2 className="text-xl font-extrabold text-gray-900">
                    Bill Details
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Your payment breakdown
                  </p>
                </div>

                <div className="p-6">
                  {/* Price Breakdown */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-500">
                        Item Total ({cartCount} items)
                      </span>
                      <span className="font-bold text-gray-900">
                        ₹{cartSubtotal}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-500">Delivery Fee</span>
                      <span
                        className={
                          deliveryFee === 0
                            ? "font-bold text-emerald-600"
                            : "font-bold text-gray-900"
                        }
                      >
                        {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-500">
                        Taxes & Charges (5%)
                      </span>
                      <span className="font-bold text-gray-900">
                        ₹{tax}
                      </span>
                    </div>
                  </div>

                  {/* Free Delivery Note */}
                  {deliveryFee === 0 && (
                    <div className="mt-5 rounded-xl bg-emerald-50 px-3 py-3 text-xs font-semibold text-emerald-700">
                      ✓ You're saving ₹30 on delivery!
                    </div>
                  )}

                  {/* Total */}
                  <div className="my-6 border-t border-dashed border-gray-200" />

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-gray-700">
                        Total Amount
                      </p>
                      <p className="mt-1 text-[11px] text-gray-400">
                        Inclusive of applicable charges
                      </p>
                    </div>

                    <span className="text-2xl font-black text-orange-600">
                      ₹{total}
                    </span>
                  </div>

                  {/* Checkout */}
                  <button
                    type="button"
                    onClick={onCheckout}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-100 transition duration-200 hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-orange-200"
                  >
                    Proceed to Checkout
                    <span className="text-lg">→</span>
                  </button>

                  {/* Trust Information */}
                  <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
                    <svg
                      className="h-4 w-4 text-emerald-600"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="4" y="10" width="16" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                    Secure checkout experience
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="mt-4 rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
                <div className="flex gap-3">
                  <span className="text-xl">❤️</span>
                  <div>
                    <p className="text-xs font-extrabold text-gray-800">
                      Made for food lovers
                    </p>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      Fresh choices, delicious meals and a better food
                      experience with FoodieHub.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

export default Cart;
