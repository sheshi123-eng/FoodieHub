
import { useEffect, useRef, useState } from "react";
import menuItems from "../data/menu";
import RestaurantList from "../components/restaurant/RestaurantList";
import RestaurantDetails from "../components/restaurant/RestaurantDetails";
import { getRestaurants } from "../services/restaurantService";
import { getContentItems } from "../services/contentService";

function Home() {
  const [search, setSearch] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [minRating, setMinRating] = useState("0");
  const [sortBy, setSortBy] = useState("recommended");
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categoryScrollRef = useRef(null);

  // Load restaurants from Flask backend
  useEffect(() => {
    let isMounted = true;

    async function loadRestaurants() {
      try {
        setLoading(true);
        setError("");

        const data = await getRestaurants();

        if (isMounted) {
          setRestaurants(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Unable to load restaurants. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadRestaurants();

    return () => {
      isMounted = false;
    };
  }, []);

  const publishedContent = getContentItems().filter(
    (item) => item.status === "published"
  );

  const categoryImages = {
    All: "https://images.unsplash.com/photo-1547592180-85f173990554?w=500&q=85",
    Biryani: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=500&q=85",
    Burgers: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=85",
    Burger: "https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=500&q=85",
    Pizza: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=85",
    Shawarma: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=500&q=85",
    Dosa: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=500&q=85",
    Idli: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&q=85",
    Poori: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=500&q=85",
    Cakes: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=85",
    Cake: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500&q=85",
    Desserts: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500&q=85",
    "Ice Cream": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=500&q=85",
    Milkshakes: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&q=85",
    Salads: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&q=85",
    Salad: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&q=85",
    Noodles: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&q=85",
    Chinese: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500&q=85",
    Momos: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&q=85",
    Pasta: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=500&q=85",
    Italian: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500&q=85",
    "North Indian": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&q=85",
    "South Indian": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500&q=85",
    BBQ: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500&q=85",
    Bakery: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&q=85",
    Rolls: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500&q=85",
    Seafood: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=500&q=85",
    Beverages: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=500&q=85",
    Rice: "https://images.unsplash.com/photo-1516684732162-798a0062be99?w=500&q=85",
    Chicken: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=500&q=85",
    Grill: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500&q=85",
  };

  const preferredCategoryOrder = [
    "Biryani", "Burgers", "Burger", "Pizza", "Shawarma",
    "North Indian", "South Indian", "Dosa", "Idli", "Poori",
    "Cakes", "Cake", "Desserts", "Ice Cream", "Milkshakes",
    "Salads", "Salad", "Noodles", "Chinese", "Momos",
    "Pasta", "Italian", "BBQ", "Bakery", "Rolls",
    "Seafood", "Beverages", "Rice", "Chicken", "Grill",
  ];

  const availableCategories = [
    ...new Set(menuItems.map((item) => item.category).filter(Boolean)),
  ];

  const categories = [
    "All",
    ...availableCategories.sort((a, b) => {
      const indexA = preferredCategoryOrder.indexOf(a);
      const indexB = preferredCategoryOrder.indexOf(b);

      if (indexA === -1 && indexB === -1) return a.localeCompare(b);
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;

      return indexA - indexB;
    }),
  ];

  const locations = [
    ...new Set(restaurants.map((restaurant) => restaurant.location)),
  ].sort();

  const scrollCategories = (direction) => {
    categoryScrollRef.current?.scrollBy({
      left: direction * 450,
      behavior: "smooth",
    });
  };

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const searchTerm = search.toLowerCase().trim();

    const restaurantMenu = menuItems.filter(
      (item) => Number(item.restaurantId) === Number(restaurant.id)
    );

    const searchMatch =
      searchTerm === "" ||
      restaurant.name.toLowerCase().includes(searchTerm) ||
      restaurant.cuisine.some((item) =>
        item.toLowerCase().includes(searchTerm)
      ) ||
      restaurant.location.toLowerCase().includes(searchTerm) ||
      restaurantMenu.some((item) =>
        [item.name, item.category, item.description].some((value) =>
          value?.toLowerCase().includes(searchTerm)
        )
      );

    const cuisineMatch =
      selectedCuisine === "All" ||
      restaurantMenu.some((item) => item.category === selectedCuisine);

    const locationMatch =
      selectedLocation === "All" ||
      restaurant.location === selectedLocation;

    const ratingMatch = restaurant.rating >= Number(minRating);

    return searchMatch && cuisineMatch && locationMatch && ratingMatch;
  });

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

  if (selectedRestaurant) {
    return (
      <RestaurantDetails
        restaurant={selectedRestaurant}
        onBack={() => setSelectedRestaurant(null)}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf5]">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#fff0e5]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-[1600px] items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2 lg:px-12 lg:py-24">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-700 shadow-sm">
              <span>✦</span>
              Good food, good mood
            </span>

            <h1 className="mt-7 text-5xl font-black leading-[1.08] tracking-tight text-gray-950 sm:text-6xl lg:text-7xl">
              Discover food
              <br />
              that makes you
              <br />
              <span className="text-orange-500">happy.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-gray-600 sm:text-lg">
              Explore the best restaurants around you. From everyday
              favourites to exciting new flavours, your next delicious
              experience is just a few clicks away.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  document.getElementById("restaurants-section")?.scrollIntoView({ behavior: "smooth" })
                }
                className="rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-600"
              >
                Explore Restaurants →
              </button>

              <button
                type="button"
                onClick={() =>
                  document.getElementById("categories-section")?.scrollIntoView({ behavior: "smooth" })
                }
                className="rounded-xl border border-orange-200 bg-white px-7 py-3.5 text-sm font-bold text-gray-800 transition hover:border-orange-400 hover:bg-orange-50"
              >
                Browse Categories
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-7 border-t border-orange-200/70 pt-6">
              <div>
                <p className="text-2xl font-black text-gray-900">{restaurants.length}+</p>
                <p className="mt-1 text-xs font-medium text-gray-500">Restaurants</p>
              </div>
              <div>
                <p className="text-2xl font-black text-gray-900">{menuItems.length}+</p>
                <p className="mt-1 text-xs font-medium text-gray-500">Food choices</p>
              </div>
              <div>
                <p className="text-2xl font-black text-gray-900">{availableCategories.length}+</p>
                <p className="mt-1 text-xs font-medium text-gray-500">Food categories</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-orange-300/30 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border-[6px] border-white shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&q=85"
                alt="A delicious selection of food"
                className="h-[330px] w-full object-cover sm:h-[440px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                <span className="rounded-full bg-orange-500 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white">
                  Made for food lovers
                </span>
                <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
                  Every bite tells a story.
                </h2>
                <p className="mt-2 text-sm text-white/80">
                  Find your next favourite meal today.
                </p>
              </div>
            </div>
            <div className="absolute -left-3 top-8 rounded-2xl bg-white p-4 shadow-xl sm:-left-7">
              <p className="text-sm font-black text-gray-900">⭐ FoodieHub</p>
              <p className="mt-1 text-xs text-gray-500">Your food destination</p>
            </div>
            <div className="absolute -bottom-5 right-4 rounded-2xl border border-orange-100 bg-white px-5 py-3 shadow-xl sm:right-8">
              <p className="text-xs font-semibold text-gray-400">YOUR NEXT CRAVING</p>
              <p className="mt-1 font-extrabold text-orange-600">Deliciousness awaits 🍜</p>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH BAR */}
      <section className="relative z-10 mx-auto -mt-2 max-w-5xl px-5 pt-7 sm:px-8">
        <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-xl shadow-gray-900/5 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
              <span className="text-xl">🔎</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                placeholder="Search restaurants, dishes, cuisines or areas..."
                aria-label="Search restaurants and dishes"
                className="w-full bg-transparent py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 sm:text-base"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="rounded-full px-2 py-1 text-sm text-gray-400 hover:bg-gray-100"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                document.getElementById("restaurants-section")?.scrollIntoView({ behavior: "smooth" })
              }
              className="rounded-xl bg-orange-500 px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600"
            >
              Find Food →
            </button>
          </div>
        </div>
      </section>

      {/* PUBLISHED CONTENT */}
      {publishedContent.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pt-14 sm:px-8 lg:px-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-500">From FoodieHub</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-900 sm:text-3xl">Latest updates</h2>
            </div>
            <span className="text-xs font-medium text-gray-400">{publishedContent.length} updates</span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {publishedContent.slice(0, 2).map((item) => (
              <article
                key={item.id}
                className="group flex min-h-36 overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {item.imageUrl && (
                  <img src={item.imageUrl} alt="" loading="lazy" className="hidden w-36 shrink-0 object-cover sm:block" />
                )}
                <div className="p-5 sm:p-6">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500">{item.category}</span>
                  <h3 className="mt-2 font-extrabold text-gray-900 transition group-hover:text-orange-600">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">{item.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* FOOD CATEGORIES */}
      <section
        id="categories-section"
        className="mx-auto max-w-[1600px] px-5 pt-16 sm:px-8 lg:px-12"
      >
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
              Explore our menu
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-900 sm:text-3xl">
              What's on your mind?
            </h2>
          </div>

          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollCategories(-1)}
              aria-label="Scroll categories left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-lg font-bold text-gray-700 shadow-sm transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollCategories(1)}
              aria-label="Scroll categories right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-lg font-bold text-gray-700 shadow-sm transition hover:border-orange-400 hover:bg-orange-50 hover:text-orange-600"
            >
              →
            </button>
          </div>
        </div>

        <div
          ref={categoryScrollRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 pb-5 sm:gap-7 sm:px-2"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {categories.map((category) => {
            const isSelected = selectedCuisine === category;
            const image = categoryImages[category];

            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCuisine(category);
                  document.getElementById("restaurants-section")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                aria-pressed={isSelected}
                className="group flex w-[100px] shrink-0 snap-start flex-col items-center gap-2 rounded-xl text-center outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-4 sm:w-[115px]"
              >
                <div
                  className={`h-[88px] w-[88px] overflow-hidden rounded-full bg-orange-50 transition-all duration-200 sm:h-[104px] sm:w-[104px] ${
                    isSelected
                      ? "ring-4 ring-orange-400 ring-offset-2"
                      : "group-hover:scale-105 group-hover:ring-2 group-hover:ring-orange-200"
                  }`}
                >
                  {image ? (
                    <img
                      src={image}
                      alt={category === "All" ? "All food" : category}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-3xl">
                      🍽️
                    </div>
                  )}
                </div>

                <span
                  className={`text-xs font-bold leading-5 sm:text-sm ${
                    isSelected
                      ? "text-orange-600"
                      : "text-gray-700 group-hover:text-orange-600"
                  }`}
                >
                  {category === "All" ? "All Food" : category}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* RESTAURANTS */}
      <section
        id="restaurants-section"
        className="w-full px-5 pb-2 pt-16 sm:px-8 lg:px-10 2xl:px-14"
      >
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-500">
            Find your favourite
          </p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-900 sm:text-3xl">
            Restaurants near you
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Discover great food, explore local restaurants and find your next favourite meal.
          </p>
        </div>

        {/* FILTER BAR */}
        <div className="rounded-2xl border border-orange-100/80 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                  📍
                </span>
                Location
              </div>

              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                aria-label="Filter by location"
                className="min-w-[190px] rounded-xl border border-gray-200 bg-[#fffaf6] px-4 py-3 text-sm font-semibold text-gray-700 outline-none transition hover:border-orange-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              >
                <option value="All">All Locations</option>
                {locations.map((location) => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-bold uppercase tracking-wider text-gray-400">
                Filters
              </span>

              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                aria-label="Filter by minimum rating"
                className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-700 outline-none transition hover:border-orange-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              >
                <option value="0">All Ratings</option>
                <option value="4">⭐ 4.0+ Rating</option>
                <option value="4.5">⭐ 4.5+ Rating</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort restaurants"
                className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-700 outline-none transition hover:border-orange-300 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              >
                <option value="recommended">Recommended</option>
                <option value="rating">Highest Rating</option>
                <option value="deliveryTime">Fastest Delivery</option>
                <option value="price">Lowest Price</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl px-3 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-50"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-black text-gray-900">
              {selectedCuisine === "All" ? "All Restaurants" : `${selectedCuisine} Restaurants`}
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Handpicked places for your next meal
            </p>
          </div>

          <span className="rounded-full bg-orange-50 px-4 py-2 text-xs font-bold text-orange-700">
            {loading ? "Loading..." : `${sortedRestaurants.length} restaurants found`}
          </span>
        </div>

        <div className="pt-6">
          {loading && (
            <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
              <p className="font-medium text-gray-600">Loading restaurants...</p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
              <div className="mb-4 text-4xl">⚠️</div>
              <h3 className="text-xl font-bold text-gray-800">
                Unable to load restaurants
              </h3>
              <p className="mt-2 text-sm text-gray-500">{error}</p>
              <button
                type="button"
                onClick={async () => {
                  try {
                    setLoading(true);
                    setError("");
                    const data = await getRestaurants();
                    setRestaurants(data);
                  } catch (err) {
                    setError(err.message || "Unable to load restaurants.");
                  } finally {
                    setLoading(false);
                  }
                }}
                className="mt-5 rounded-xl bg-orange-500 px-6 py-3 font-bold text-white transition hover:bg-orange-600"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && (
            <RestaurantList
              restaurants={sortedRestaurants}
              onSelectRestaurant={setSelectedRestaurant}
            />
          )}
        </div>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="w-full px-5 pb-16 pt-4 sm:px-8 lg:px-10 2xl:px-14">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-orange-500 via-orange-500 to-red-500 p-7 text-white shadow-xl shadow-orange-900/10 sm:p-11">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

          <div className="relative flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-orange-100">
                FoodieHub Specials
              </span>
              <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
                Great food.
                <br className="sm:hidden" /> Even better moments.
              </h2>
              <p className="mt-3 text-sm leading-7 text-orange-50 sm:text-base">
                Explore our restaurant collection and discover delicious meals waiting for you.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                clearFilters();
                document.getElementById("restaurants-section")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="shrink-0 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-orange-600 shadow-lg transition hover:-translate-y-0.5 hover:bg-orange-50"
            >
              Explore Restaurants →
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
