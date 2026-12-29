
const API_BASE_URL = "http://127.0.0.1:5000/api";

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export async function getRestaurants(filters = {}) {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.location) params.set("location", filters.location);
  if (filters.category) params.set("category", filters.category);

  const query = params.toString();
  const url = `${API_BASE_URL}/restaurants${query ? `?${query}` : ""}`;

  const response = await fetch(url);
  const data = await handleResponse(response);

  return data.restaurants;
}

export async function getRestaurantById(restaurantId) {
  const response = await fetch(
    `${API_BASE_URL}/restaurants/${restaurantId}`
  );

  const data = await handleResponse(response);

  return data.restaurant;
}

export async function getRestaurantMenu(restaurantId, filters = {}) {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);

  const query = params.toString();

  const url =
    `${API_BASE_URL}/restaurants/${restaurantId}/menu` +
    (query ? `?${query}` : "");

  const response = await fetch(url);
  const data = await handleResponse(response);

  return data.menuItems;
}
