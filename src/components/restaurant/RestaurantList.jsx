import RestaurantCard from "./RestaurantCard";

function RestaurantList({
  restaurants,
  onSelectRestaurant,
}) {
  return (
    <section className="max-w-7xl mx-auto px-6 pb-16">

      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h3 className="text-2xl font-bold">
            Restaurants Near You
          </h3>

          <span className="text-gray-500 text-sm">
            {restaurants.length} restaurants found
          </span>
        </div>
      </div>

      {restaurants.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {restaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              onClick={() => onSelectRestaurant(restaurant)}
              className="cursor-pointer"
            >
              <RestaurantCard restaurant={restaurant} />
            </div>
          ))}

        </div>
      ) : (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <h3 className="text-xl font-semibold text-gray-700">
            No restaurants found
          </h3>

          <p className="text-gray-500 mt-2">
            Try searching with a different name or cuisine.
          </p>
        </div>
      )}

    </section>
  );
}

export default RestaurantList;