import localStorageService from "./localStorageService";

const CONTENT_STORAGE_KEY = "foodiehub_content_items";

const starterContent = [
  {
    id: "content-welcome",
    title: "Welcome to FoodieHub",
    slug: "welcome-to-foodiehub",
    category: "Announcement",
    excerpt: "Discover local favourites, delicious meals and exciting offers on FoodieHub.",
    body: "Explore restaurants, browse menus and order your favourite meals with FoodieHub.",
    imageUrl: "https://images.unsplash.com/photo-1547592180-85f173990554?w=900",
    status: "published",
    seoTitle: "Welcome to FoodieHub | Discover great food",
    seoDescription: "Explore restaurants, discover delicious meals and find exciting offers on FoodieHub.",
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: "2026-12-01T09:00:00.000Z",
  },
];

export function getContentItems() {
  const saved = localStorageService.getItem(CONTENT_STORAGE_KEY, null);
  return Array.isArray(saved) ? saved : starterContent;
}

export function saveContentItems(items) {
  return localStorageService.setItem(CONTENT_STORAGE_KEY, items);
}

export function createContentSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
