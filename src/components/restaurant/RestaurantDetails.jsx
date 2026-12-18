import { toast } from "react-toastify";
import { useState } from "react";
import { useCart } from "../../context/CartContext";
import menuItems from "../../data/menu";

function RestaurantDetails({ restaurant, onBack }) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const { addToCart, cartItems, cartCount, cartSubtotal } = useCart();

  const restaurantMenu = menuItems.filter(
    (item) => item.restaurantId === restaurant.id
  );

  const categories = [
    "All",
    ...new Set(restaurantMenu.map((item) => item.category)),
  ];

  const filteredMenu = restaurantMenu.filter(
    (item) =>
      selectedCategory === "All" ||
      item.category === selectedCategory
  );

  const handleAddToCart = (item) => {
    if (!restaurant.isOpen) {
      toast.error("This restaurant is currently closed.");
      return;
    }

    if (!item.isAvailable) {
      toast.error("This item is currently unavailable.");
      return;
    }

    addToCart(item);

    toast.success(`${item.name} added to cart!`, {
      position: "top-right",
      autoClose: 2500,
    });
  };

  return (
    <div className="min-h-screen bg-[#fffaf5] pb-24">

      {/* Back Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <button
          onClick={onBack}
          className="text-orange-600 font-semibold hover:text-orange-700 transition"
        >
          ← Back to Restaurants
        </button>
      </div>

      {/* Restaurant Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-orange-100">

          <div className="relative h-64 sm:h-80">
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

            <div className="absolute bottom-5 left-5 sm:left-8 text-white">
              <span className="bg-orange-500 text-xs font-bold px-3 py-1.5 rounded-full">
                {restaurant.offer || "Freshly prepared"}
              </span>

              <h1 className="text-3xl sm:text-4xl font-bold mt-3">
                {restaurant.name}
              </h1>

              <p className="text-white/85 mt-2">
                {restaurant.cuisine.join(" • ")}
              </p>
            </div>

            <span
              className={`absolute top-5 right-5 px-4 py-2 rounded-full text-sm font-bold ${
                restaurant.isOpen
                  ? "bg-green-500 text-white"
                  : "bg-red-500 text-white"
              }`}
            >
              {restaurant.isOpen ? "● Open Now" : "● Currently Closed"}
            </span>
          </div>

          {/* Restaurant Information */}
          <div className="p-5 sm:p-8">

            <div className="flex flex-wrap gap-3 sm:gap-6">

              <div className="bg-green-50 rounded-xl px-4 py-3">
                <p className="text-xs text-gray-500">Rating</p>
                <p className="font-bold text-green-700">
                  ★ {restaurant.rating}
                </p>
              </div>

              <div className="bg-orange-50 rounded-xl px-4 py-3">
                <p className="text-xs text-gray-500">Delivery Time</p>
                <p className="font-bold text-gray-800">
                  🕒 {restaurant.deliveryTime} min
                </p>
              </div>

              <div className="bg-orange-50 rounded-xl px-4 py-3">
                <p className="text-xs text-gray-500">Cost for Two</p>
                <p className="font-bold text-gray-800">
                  ₹{restaurant.priceForTwo}
                </p>
              </div>

              <div className="bg-orange-50 rounded-xl px-4 py-3">
                <p className="text-xs text-gray-500">Delivery Fee</p>
                <p className="font-bold text-gray-800">
                  {restaurant.deliveryFee === 0
                    ? "FREE"
                    : `₹${restaurant.deliveryFee}`}
                </p>
              </div>
            </div>

            <p className="text-gray-500 text-sm mt-5">
              📍 {restaurant.location}
            </p>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">

        <div className="mb-6">
          <p className="text-orange-600 text-sm font-semibold">
            OUR MENU
          </p>

          <h2 className="text-3xl font-bold text-gray-900 mt-1">
            Explore Menu
          </h2>

          <p className="text-gray-500 text-sm mt-2">
            Discover delicious dishes prepared just for you.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex gap-3 overflow-x-auto pb-4 mb-5">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold border transition-all ${
                selectedCategory === category
                  ? "bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-100"
                  : "bg-white text-gray-600 border-gray-200 hover:border-orange-400 hover:text-orange-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Menu Count */}
        <p className="text-sm text-gray-500 mb-4">
          Showing {filteredMenu.length} delicious items
        </p>

        {/* Menu Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {filteredMenu.map((item) => {
            const cartItem = cartItems.find(
              (cartItem) => cartItem.id === item.id
            );

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 p-4 sm:p-5 flex gap-4"
              >
                {/* Food Details */}
                <div className="flex-1 min-w-0">

                  {/* Veg / Non-Veg */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 border-2 rounded-sm flex items-center justify-center ${
                        item.isVeg
                          ? "border-green-600"
                          : "border-red-600"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.isVeg ? "bg-green-600" : "bg-red-600"
                        }`}
                      />
                    </span>

                    <span className="text-xs text-gray-500">
                      {item.isVeg ? "VEG" : "NON-VEG"}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mt-3">
                    {item.name}
                  </h3>

                  <p className="text-lg font-bold text-gray-800 mt-2">
                    ₹{item.price}
                  </p>

                  <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                    {item.description}
                  </p>

                  {/* Availability */}
                  {!item.isAvailable && (
                    <span className="inline-block mt-4 bg-red-50 text-red-600 text-xs font-semibold px-3 py-2 rounded-lg">
                      Currently Unavailable
                    </span>
                  )}

                  {item.isAvailable && !restaurant.isOpen && (
                    <span className="inline-block mt-4 bg-gray-100 text-gray-500 text-xs font-semibold px-3 py-2 rounded-lg">
                      Restaurant Closed
                    </span>
                  )}

                  {/* Add Button */}
                  {item.isAvailable && restaurant.isOpen && (
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="mt-4 px-5 py-2 rounded-xl border border-orange-500 text-orange-600 font-bold text-sm hover:bg-orange-500 hover:text-white transition-all"
                    >
                      {cartItem
                        ? `+ Add More (${cartItem.quantity})`
                        : "+ Add"}
                    </button>
                  )}
                </div>

                {/* Food Image */}
                <div className="relative shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className={`w-28 h-28 sm:w-36 sm:h-36 object-cover rounded-xl ${
                      !item.isAvailable ? "grayscale opacity-60" : ""
                    }`}
                  />

                  {item.isVeg && (
                    <span className="absolute top-2 right-2 bg-white rounded-full px-2 py-1 text-xs shadow-sm">
                      🌱
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredMenu.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <div className="text-5xl mb-4">🍽️</div>

            <h3 className="text-xl font-bold text-gray-800">
              No dishes found
            </h3>

            <p className="text-gray-500 mt-2">
              Try selecting another menu category.
            </p>
          </div>
        )}
      </section>

      {/* Floating Cart Summary */}
      {cartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-3xl mx-auto">
          <div className="bg-gray-900 text-white rounded-2xl shadow-2xl px-5 py-4 flex justify-between items-center">

            <div>
              <p className="font-bold">
                {cartCount} {cartCount === 1 ? "item" : "items"} in cart
              </p>

              <p className="text-gray-300 text-sm">
                ₹{cartSubtotal} subtotal
              </p>
            </div>

            <button
              onClick={onBack}
              className="bg-orange-500 hover:bg-orange-600 px-5 py-3 rounded-xl font-bold text-sm transition"
            >
              View Cart ↑
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RestaurantDetails;
