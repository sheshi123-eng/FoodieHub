
import { useState } from "react";

import restaurants from "../data/restaurants";

import RestaurantList from "../components/restaurant/RestaurantList";
import RestaurantDetails from "../components/restaurant/RestaurantDetails";
import { getContentItems } from "../services/contentService";

function Home() {
  const [search, setSearch] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [minRating, setMinRating] = useState("0");
  const [sortBy, setSortBy] = useState("recommended");

  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  const publishedContent = getContentItems().filter((item) => item.status === "published");

  const categories = [
    { name: "All", icon: "🍽️" },
    { name: "Biryani", icon: "🍛" },
    { name: "Pizza", icon: "🍕" },
    { name: "Burgers", icon: "🍔" },
    { name: "South Indian", icon: "🥞" },
    { name: "Desserts", icon: "🍰" },
    { name: "BBQ", icon: "🍗" },
    { name: "Chinese", icon: "🥡" },
    { name: "Italian", icon: "🍝" },
    { name: "Bakery", icon: "🧁" },
  ];

  const locations = [
    ...new Set(restaurants.map((restaurant) => restaurant.location)),
  ].sort();

  // Filter restaurants
  const filteredRestaurants = restaurants.filter((restaurant) => {
    const searchTerm = search.toLowerCase().trim();

    const searchMatch =
      restaurant.name.toLowerCase().includes(searchTerm) ||
      restaurant.cuisine.some((item) =>
        item.toLowerCase().includes(searchTerm)
      ) ||
      restaurant.location.toLowerCase().includes(searchTerm);

    const cuisineMatch =
      selectedCuisine === "All" ||
      restaurant.cuisine.includes(selectedCuisine);

    const locationMatch =
      selectedLocation === "All" ||
      restaurant.location === selectedLocation;

    const ratingMatch =
      restaurant.rating >= Number(minRating);

    return (
      searchMatch &&
      cuisineMatch &&
      locationMatch &&
      ratingMatch
    );
  });

  // Sort restaurants
  const sortedRestaurants = [...filteredRestaurants].sort((a, b) => {
    switch (sortBy) {
      case "rating":
        return b.rating - a.rating;

      case "deliveryTime":
        return a.deliveryTime - b.deliveryTime;

      case "price":
        return a.priceForTwo - b.priceForTwo;

      default:
        return a.id - b.id;
    }
  });

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setSelectedCuisine("All");
    setSelectedLocation("All");
    setMinRating("0");
    setSortBy("recommended");
  };

  const hasActiveFilters =
    search !== "" ||
    selectedCuisine !== "All" ||
    selectedLocation !== "All" ||
    minRating !== "0" ||
    sortBy !== "recommended";

  return (
    <div className="min-h-screen bg-[#fffaf5]">

      {!selectedRestaurant ? (
        <>
          {/* Hero Section */}
          <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-orange-100 to-amber-50">

            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl" />

            <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-amber-200/40 blur-3xl" />

            <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 md:py-20">

              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-sm font-semibold text-orange-700 shadow-sm">
                  ✨ Your cravings, our priority
                </span>

                <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                  Good food.
                  <br />
                  Great mood.
                  <br />

                  <span className="text-orange-500">
                    Delivered.
                  </span>
                </h1>

                <p className="mt-5 max-w-lg text-base leading-7 text-gray-600 sm:text-lg">
                  Discover amazing restaurants, explore delicious menus,
                  and get your favourite meals delivered right to your door.
                </p>

                <div className="mt-7 flex flex-wrap gap-5 text-sm font-medium text-gray-700">
                  <span>⚡ Quick delivery</span>
                  <span>🍽️ 20 Restaurants</span>
                  <span>🎁 Exciting offers</span>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-lg">
                <div className="absolute -inset-4 rounded-[2rem] bg-orange-200/40 blur-2xl" />

                <div className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1547592180-85f173990554?w=900"
                    alt="Delicious Indian food"
                    className="h-72 w-full object-cover sm:h-96"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-gray-500">
                          TODAY'S CRAVING
                        </p>
                        <h3 className="mt-1 text-lg font-bold text-gray-900">
                          Delicious moments
                        </h3>
                      </div>

                      <span className="rounded-xl bg-orange-100 px-3 py-2 text-xl">
                        🍜
                      </span>
                    </div>
                  </div>
                </div>

                <div className="absolute -left-5 top-8 rounded-2xl bg-white px-4 py-3 shadow-xl">
                  <p className="text-sm font-bold text-gray-900">
                    ⭐ 4.8/5
                  </p>
                  <p className="text-xs text-gray-500">
                    Food lovers' choice
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Search Section */}
          <section className="relative z-10 mx-auto -mt-5 max-w-5xl px-5 sm:px-8">

            <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-xl shadow-orange-900/5 sm:p-4">

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

                <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                  <span className="text-2xl">🔎</span>

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.currentTarget.blur();
                      }
                    }}
                    placeholder="Search restaurants, cuisines or areas..."
                    className="w-full min-w-0 bg-transparent py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 sm:text-base"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="rounded-full px-2 py-1 text-sm text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      aria-label="Clear search"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => document.getElementById("restaurants-section")?.scrollIntoView({ behavior: "smooth" })}
                  className="rounded-xl bg-orange-500 px-8 py-3.5 font-semibold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600"
                >
                  Find Food
                </button>
              </div>
            </div>
          </section>

          {/* Published website content */}
          {publishedContent.length > 0 && (
            <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">From FoodieHub</p>
                  <h2 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">Latest updates</h2>
                </div>
                <span className="text-xs font-medium text-gray-400">{publishedContent.length} updates</span>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {publishedContent.slice(0, 2).map((item) => (
                  <article key={item.id} className="flex min-h-32 overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
                    {item.imageUrl && <img src={item.imageUrl} alt="" className="hidden w-32 shrink-0 object-cover sm:block" />}
                    <div className="p-5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-orange-500">{item.category}</span>
                      <h3 className="mt-1 font-bold text-gray-900">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-gray-500">{item.excerpt}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Categories */}
          <section className="mx-auto max-w-7xl px-5 pt-14 sm:px-8">

            <div className="mb-6 flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
                  Explore
                </p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                  What are you craving?
                </h2>
              </div>

              <span className="hidden text-sm text-gray-500 sm:block">
                Choose your favourite
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-10">

              {categories.map((category) => (
                <button
                  key={category.name}
                  onClick={() => setSelectedCuisine(category.name)}
                  className={`group flex flex-col items-center gap-3 rounded-2xl border p-4 transition duration-200 hover:-translate-y-1 hover:shadow-md ${
                    selectedCuisine === category.name
                      ? "border-orange-400 bg-orange-50 shadow-md shadow-orange-100"
                      : "border-gray-100 bg-white hover:border-orange-200"
                  }`}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-3xl transition group-hover:scale-110">
                    {category.icon}
                  </span>

                  <span className={`text-center text-xs font-semibold sm:text-sm ${
                    selectedCuisine === category.name
                      ? "text-orange-600"
                      : "text-gray-700"
                  }`}>
                    {category.name}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Restaurant Filters */}
          <section
            id="restaurants-section"
            className="mx-auto max-w-7xl px-5 pt-14 sm:px-8"
          >

            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
                Discover deliciousness
              </p>

              <h2 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                Restaurants near you
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Explore our collection of restaurants and find your next favourite meal.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">

              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">⚙️</span>
                  <h3 className="font-bold text-gray-800">
                    Refine your search
                  </h3>
                </div>

                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm font-semibold text-orange-600 hover:text-orange-700"
                  >
                    Clear all ✕
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                    📍 Location
                  </span>

                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                  >
                    <option value="All">All Locations</option>

                    {locations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                    ⭐ Minimum Rating
                  </span>

                  <select
                    value={minRating}
                    onChange={(e) => setMinRating(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                  >
                    <option value="0">All Ratings</option>
                    <option value="4">4.0+ Rating</option>
                    <option value="4.5">4.5+ Rating</option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                    ↕ Sort By
                  </span>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="rating">Highest Rating</option>
                    <option value="deliveryTime">Fastest Delivery</option>
                    <option value="price">Lowest Price</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-gray-900">
                {selectedCuisine === "All"
                  ? "All Restaurants"
                  : `${selectedCuisine} Restaurants`}
              </h3>

              <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
                {sortedRestaurants.length} restaurants found
              </span>
            </div>

          </section>

          {/* Restaurant List */}
          <div className="mx-auto max-w-7xl px-5 pb-16 pt-5 sm:px-8">
            <RestaurantList
              restaurants={sortedRestaurants}
              onSelectRestaurant={setSelectedRestaurant}
            />
          </div>

          {/* Promotional Banner */}
          <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 to-red-500 p-7 text-white shadow-xl sm:p-10">

              <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/10" />

              <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <span className="text-sm font-semibold uppercase tracking-widest text-orange-100">
                    FoodieHub Specials
                  </span>

                  <h2 className="mt-2 text-2xl font-extrabold sm:text-4xl">
                    Good food deserves great offers!
                  </h2>

                  <p className="mt-3 text-sm text-orange-50 sm:text-base">
                    Explore restaurant offers and discover your next favourite meal.
                  </p>
                </div>

                <button
                  onClick={clearFilters}
                  className="shrink-0 rounded-xl bg-white px-6 py-3 font-bold text-orange-600 shadow-lg transition hover:bg-orange-50"
                >
                  Explore Restaurants →
                </button>
              </div>
            </div>
          </section>
        </>
      ) : (
        <RestaurantDetails
          restaurant={selectedRestaurant}
          onBack={() => setSelectedRestaurant(null)}
        />
      )}
    </div>
  );
}

export default Home;
