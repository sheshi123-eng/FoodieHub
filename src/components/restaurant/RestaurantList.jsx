
import RestaurantCard from "./RestaurantCard";

function RestaurantList({ restaurants, onSelectRestaurant }) {
  return (
    <section className="w-full pb-12">
      {restaurants.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {restaurants.map((restaurant) => (
            <button
              key={restaurant.id}
              type="button"
              onClick={() => onSelectRestaurant(restaurant)}
              aria-label={`View ${restaurant.name} menu`}
              className="min-w-0 rounded-3xl text-left outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
            >
              <RestaurantCard restaurant={restaurant} />
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
          <span className="text-5xl">🍽️</span>
          <h3 className="mt-5 text-xl font-extrabold text-gray-900">
            No restaurants found
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            We couldn't find any restaurants matching your search.
            Try changing your filters or searching for another cuisine.
          </p>
        </div>
      )}
    </section>
  );
}

export default RestaurantList;
