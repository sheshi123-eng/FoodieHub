import { useCart } from "../context/CartContext";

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

  const deliveryFee = cartSubtotal >= 499 ? 0 : 30;
  const tax = Math.round(cartSubtotal * 0.05);
  const total = cartSubtotal + deliveryFee + tax;

  return (
    <div className="min-h-screen bg-[#fffaf5]">

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        <button
          onClick={onBack}
          className="text-orange-600 font-semibold hover:text-orange-700 transition mb-6"
        >
          ← Continue Shopping
        </button>

        <div className="flex flex-wrap justify-between items-end gap-4">
          <div>
            <p className="text-orange-600 text-sm font-semibold">
              YOUR ORDER
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-1">
              My Cart
            </h1>

            <p className="text-gray-500 mt-2">
              {cartCount} {cartCount === 1 ? "item" : "items"} ready for checkout
            </p>
          </div>

          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="text-red-500 text-sm font-semibold hover:text-red-700 transition"
            >
              🗑 Clear Cart
            </button>
          )}
        </div>
      </div>

      {/* Cart Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">

        {cartItems.length === 0 ? (

          /* Empty Cart */
          <div className="bg-white rounded-3xl border border-orange-100 shadow-sm p-10 sm:p-16 text-center">

            <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mx-auto text-5xl">
              🛒
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mt-6">
              Your cart is empty
            </h2>

            <p className="text-gray-500 mt-3 max-w-md mx-auto">
              Your next delicious meal is waiting. Explore our restaurants
              and add your favorite dishes.
            </p>

            <button
              onClick={onBack}
              className="mt-7 bg-orange-500 text-white px-7 py-3 rounded-xl font-semibold hover:bg-orange-600 transition shadow-md shadow-orange-100"
            >
              Explore Restaurants →
            </button>
          </div>

        ) : (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">

            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">

              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h2 className="font-bold text-lg text-gray-900">
                  Order Items
                </h2>

                <p className="text-gray-500 text-sm mt-1">
                  Review your selected dishes
                </p>
              </div>

              {cartItems.map((item) => (

                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
                >

                  {/* Food Image */}
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full sm:w-32 h-36 sm:h-32 object-cover rounded-xl"
                  />

                  {/* Item Details */}
                  <div className="flex-1 min-w-0">

                    <span className="text-xs text-orange-600 font-semibold uppercase">
                      {item.category}
                    </span>

                    <h3 className="font-bold text-lg text-gray-900 mt-1">
                      {item.name}
                    </h3>

                    <p className="text-gray-500 text-sm mt-2">
                      ₹{item.price} per item
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-4">

                      <div className="flex items-center border border-orange-200 rounded-xl overflow-hidden">

                        <button
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-9 h-9 text-orange-600 font-bold hover:bg-orange-50 transition"
                        >
                          −
                        </button>

                        <span className="w-9 text-center font-bold text-gray-800">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => increaseQuantity(item.id)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-9 h-9 text-orange-600 font-bold hover:bg-orange-50 transition"
                        >
                          +
                        </button>

                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 text-sm font-medium hover:text-red-700 transition"
                      >
                        Remove
                      </button>

                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="flex sm:flex-col justify-between sm:justify-start items-center sm:items-end gap-4">

                    <p className="text-lg font-bold text-gray-900">
                      ₹{item.price * item.quantity}
                    </p>

                    <span className="text-xs text-gray-400">
                      Item total
                    </span>

                  </div>

                </div>
              ))}

              {/* Delivery Message */}
              <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 flex gap-3">
                <span className="text-xl">🚚</span>

                <div>
                  <p className="font-semibold text-gray-800 text-sm">
                    {cartSubtotal >= 499
                      ? "You've unlocked free delivery!"
                      : `Add ₹${499 - cartSubtotal} more for free delivery`}
                  </p>

                  <p className="text-gray-500 text-xs mt-1">
                    Free delivery on orders of ₹499 or more.
                  </p>
                </div>
              </div>

            </div>

            {/* Price Summary */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-fit lg:sticky lg:top-6">

              <h2 className="text-xl font-bold text-gray-900">
                Bill Details
              </h2>

              <p className="text-gray-500 text-sm mt-1 mb-6">
                Here's your order breakdown
              </p>

              <div className="space-y-4 text-sm">

                <div className="flex justify-between text-gray-600">
                  <span>Item Total ({cartCount} items)</span>
                  <span className="font-medium text-gray-900">
                    ₹{cartSubtotal}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className={deliveryFee === 0 ? "text-green-600 font-semibold" : "text-gray-900"}>
                    {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Taxes & Charges (5%)</span>
                  <span className="text-gray-900">
                    ₹{tax}
                  </span>
                </div>

              </div>

              <div className="border-t border-dashed border-gray-200 mt-6 pt-5">

                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">
                    Total Amount
                  </span>

                  <span className="text-2xl font-bold text-orange-600">
                    ₹{total}
                  </span>
                </div>

              </div>

              <button
                onClick={onCheckout}
                className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold mt-7 hover:bg-orange-600 transition shadow-md shadow-orange-100"
              >
                Proceed to Checkout →
              </button>

              <div className="flex justify-center items-center gap-2 text-xs text-gray-400 mt-4">
                <span>🔒</span>
                Secure checkout experience
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default Cart;
