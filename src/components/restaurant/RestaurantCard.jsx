
function RestaurantCard({ restaurant }) {
  return (
    <div
      className={`group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
        !restaurant.isOpen ? "opacity-85" : ""
      }`}
    >
      {/* Restaurant Image */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            !restaurant.isOpen ? "grayscale-[35%]" : ""
          }`}
        />

        {/* Image Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Offer Badge */}
        {restaurant.offer && (
          <span className="absolute bottom-4 left-4 bg-orange-500 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-md">
            ✨ {restaurant.offer}
          </span>
        )}

        {/* Rating */}
        <span className="absolute top-4 right-4 bg-white text-gray-800 text-sm font-bold px-3 py-2 rounded-xl shadow-md">
          <span className="text-green-600">★</span>{" "}
          {restaurant.rating}
        </span>

        {/* Closed Overlay */}
        {!restaurant.isOpen && (
          <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
            <span className="bg-white text-gray-800 font-bold text-sm px-5 py-3 rounded-xl shadow-lg">
              Currently Closed
            </span>
          </div>
        )}
      </div>

      {/* Restaurant Details */}
      <div className="p-5">
        <div className="flex justify-between items-start gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-gray-900 truncate group-hover:text-orange-600 transition-colors">
              {restaurant.name}
            </h3>

            <p className="text-gray-500 text-sm mt-1 line-clamp-1">
              {restaurant.cuisine.join(" • ")}
            </p>
          </div>

          <span
            className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${
              restaurant.isOpen
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {restaurant.isOpen ? "● Open" : "● Closed"}
          </span>
        </div>

        {/* Location */}
        <p className="text-gray-500 text-sm mt-3 flex items-center gap-2">
          <span>📍</span>
          {restaurant.location}
        </p>

        {/* Delivery Information */}
        <div className="grid grid-cols-2 gap-3 mt-5 py-4 border-t border-b border-gray-100">
          <div>
            <p className="text-xs text-gray-400 mb-1">
              Delivery Time
            </p>
            <p className="text-sm font-semibold text-gray-800">
              🕒 {restaurant.deliveryTime} min
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-1">
              Cost for Two
            </p>
            <p className="text-sm font-semibold text-gray-800">
              ₹{restaurant.priceForTwo}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center mt-4">
          <div>
            <p className="text-xs text-gray-400">
              Delivery Fee
            </p>
            <p className="text-sm font-bold text-gray-800">
              {restaurant.deliveryFee === 0
                ? "FREE"
                : `₹${restaurant.deliveryFee}`}
            </p>
          </div>

          <span
            className={`text-sm font-semibold ${
              restaurant.isOpen
                ? "text-orange-600"
                : "text-gray-400"
            }`}
          >
            {restaurant.isOpen
              ? "View Menu →"
              : "Unavailable"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default RestaurantCard;
