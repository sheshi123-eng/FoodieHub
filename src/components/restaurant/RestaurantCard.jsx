
function RestaurantCard({ restaurant }) {
  return (
    <article
      className={`group h-full overflow-hidden rounded-3xl border border-gray-100 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-100 hover:shadow-xl hover:shadow-orange-900/10 ${
        !restaurant.isOpen ? "opacity-90" : ""
      }`}
    >
      {/* Restaurant Image */}
      <div className="relative h-56 overflow-hidden bg-orange-50">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 ${
            !restaurant.isOpen ? "grayscale-[25%]" : ""
          }`}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Offer */}
        {restaurant.offer && (
          <span className="absolute bottom-4 left-4 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white shadow-lg">
            ✨ {restaurant.offer}
          </span>
        )}

        {/* Rating */}
        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-sm font-bold text-gray-900 shadow-md">
          <span className="text-emerald-600">★</span>
          {restaurant.rating}
        </span>

        {/* Closed Overlay */}
        {!restaurant.isOpen && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-gray-800 shadow-xl">
              Currently Closed
            </span>
          </div>
        )}
      </div>

      {/* Restaurant Information */}
      <div className="flex h-[calc(100%-14rem)] flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-extrabold tracking-tight text-gray-900 transition-colors group-hover:text-orange-600 sm:text-xl">
              {restaurant.name}
            </h3>

            <p className="mt-1.5 line-clamp-1 text-sm text-gray-500">
              {restaurant.cuisine.join(" · ")}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              restaurant.isOpen
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {restaurant.isOpen ? "● Open" : "● Closed"}
          </span>
        </div>

        <p className="mt-4 flex items-center gap-2 text-sm text-gray-500">
          <span className="text-orange-500">📍</span>
          <span className="truncate">{restaurant.location}</span>
        </p>

        {/* Delivery Information */}
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-gray-50 p-4">
          <div>
            <p className="text-xs font-medium text-gray-400">
              DELIVERY TIME
            </p>
            <p className="mt-1.5 text-sm font-bold text-gray-800">
              🕒 {restaurant.deliveryTime} min
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400">
              COST FOR TWO
            </p>
            <p className="mt-1.5 text-sm font-bold text-gray-800">
              ₹{restaurant.priceForTwo}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <div>
            <p className="text-xs text-gray-400">Delivery fee</p>
            <p className="mt-1 text-sm font-extrabold text-gray-900">
              {restaurant.deliveryFee === 0
                ? "FREE"
                : `₹${restaurant.deliveryFee}`}
            </p>
          </div>

          <span
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
              restaurant.isOpen
                ? "bg-orange-50 text-orange-600 group-hover:bg-orange-500 group-hover:text-white"
                : "bg-gray-100 text-gray-400"
            }`}
          >
            {restaurant.isOpen ? "View Menu →" : "Unavailable"}
          </span>
        </div>
      </div>
    </article>
  );
}

export default RestaurantCard;
