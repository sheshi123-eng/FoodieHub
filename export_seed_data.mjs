import fs from "node:fs";
import restaurants from "./src/data/restaurants.js";
import menuItems from "./src/data/menu.js";

const seedData = {
  restaurants,
  menuItems,
};

fs.writeFileSync(
  "./backend/seed_data.json",
  JSON.stringify(seedData, null, 2),
  "utf8"
);

console.log("FoodieHub seed data exported successfully.");
console.log(`Restaurants: ${restaurants.length}`);
console.log(`Menu items: ${menuItems.length}`);