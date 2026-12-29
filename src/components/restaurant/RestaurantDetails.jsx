
import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/useCart";
import { getRestaurantMenu } from "../../services/restaurantService";

function RestaurantDetails({ restaurant, onBack }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [pendingItem, setPendingItem] = useState(null);
  const [restaurantMenu, setRestaurantMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const {
    addToCart,
    replaceCartWithItem,
    cartItems,
    cartCount,
    cartSubtotal,
  } = useCart();

  // Fetch restaurant menu from Flask backend
  useEffect(() => {
    let isMounted = true;

    async function loadMenu() {
      try {
        setLoading(true);
        setError("");

        const menu = await getRestaurantMenu(restaurant.id);

        if (isMounted) {
          setRestaurantMenu(menu);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Unable to load the restaurant menu."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadMenu();

    return () => {
      isMounted = false;
    };
  }, [restaurant.id]);

  const categories = [
    "All",
    ...new Set(restaurantMenu.map((item) => item.category)),
  ];

  const filteredMenu = restaurantMenu.filter(
    (item) =>
      selectedCategory === "All" ||
      item.category === selectedCategory
  );

  // Add item to cart
  const handleAddToCart = (item) => {
    if (!restaurant.isOpen) {
      toast.error("This restaurant is currently closed.");
      return;
    }

    if (!item.isAvailable) {
      toast.error("This item is currently unavailable.");
      return;
    }

    const result = addToCart(item);

    if (result === "requires-confirmation") {
      setPendingItem(item);
      return;
    }

    if (result) {
      toast.success(`${item.name} added to cart!`, {
        position: "top-right",
        autoClose: 2500,
      });
    }
  };

  // Confirm switching restaurants
  const handleConfirmSwitch = () => {
    if (!pendingItem) return;

    const result = replaceCartWithItem(pendingItem);

    if (result) {
      toast.success(
        `${pendingItem.name} added! Your cart has been updated.`,
        {
          position: "top-right",
          autoClose: 2500,
        }
      );

      setPendingItem(null);
    }
  };

  // Cancel restaurant switch
  const handleCancelSwitch = () => {
    setPendingItem(null);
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
              {restaurant.isOpen
                ? "● Open Now"
                : "● Currently Closed"}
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

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <div className="animate-spin h-10 w-10 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-600 font-medium">
              Loading delicious dishes...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-white rounded-2xl p-10 text-center border border-red-100">
            <div className="text-4xl mb-4">⚠️</div>

            <h3 className="text-xl font-bold text-gray-800">
              Unable to load menu
            </h3>

            <p className="text-gray-500 mt-2">
              {error}
            </p>

            <button
              onClick={() => {
                setSelectedCategory("All");
                setError("");
                setLoading(true);

                getRestaurantMenu(restaurant.id)
                  .then(setRestaurantMenu)
                  .catch((err) => {
                    setError(err.message || "Unable to load menu.");
                  })
                  .finally(() => setLoading(false));
              }}
              className="mt-5 px-6 py-3 rounded-xl bg-orange-500 text-white font-bold hover:bg-orange-600 transition"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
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
                              item.isVeg
                                ? "bg-green-600"
                                : "bg-red-600"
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
                          !item.isAvailable
                            ? "grayscale opacity-60"
                            : ""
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
          </>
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
              onClick={() => navigate("/cart")}
              className="bg-orange-500 hover:bg-orange-600 px-5 py-3 rounded-xl font-bold text-sm transition"
            >
              View Cart ↑
            </button>
          </div>
        </div>
      )}

      {/* Switch Restaurant Confirmation Dialog */}
      {pendingItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="switch-cart-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl">
              🛒
            </div>

            <h2
              id="switch-cart-title"
              className="mt-5 text-center text-2xl font-extrabold text-gray-900"
            >
              Replace your cart?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-gray-500">
              Your cart already contains items from another restaurant.
              Adding{" "}
              <strong className="text-gray-800">
                {pendingItem.name}
              </strong>{" "}
              from{" "}
              <strong className="text-gray-800">
                {restaurant.name}
              </strong>{" "}
              will remove your existing cart items.
            </p>

            <div className="mt-6 rounded-2xl border border-orange-100 bg-orange-50 p-4">
              <p className="text-sm font-semibold text-gray-800">
                Your new cart will contain:
              </p>

              <div className="mt-3 flex items-center gap-3">
                <img
                  src={pendingItem.image}
                  alt={pendingItem.name}
                  className="h-14 w-14 rounded-xl object-cover"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-gray-900">
                    {pendingItem.name}
                  </p>
                  <p className="text-sm font-semibold text-orange-600">
                    ₹{pendingItem.price}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleCancelSwitch}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50"
              >
                Keep Existing Cart
              </button>

              <button
                type="button"
                onClick={handleConfirmSwitch}
                className="flex-1 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600"
              >
                Start New Cart
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default RestaurantDetails;
