
import json
import sqlite3
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BACKEND_DIR / "instance" / "foodiehub.db"
SEED_FILE = BACKEND_DIR / "seed_data.json"


def seed_database():
    if not SEED_FILE.exists():
        raise FileNotFoundError(f"Seed file not found: {SEED_FILE}")

    if not DATABASE_PATH.exists():
        raise FileNotFoundError(f"Database not found: {DATABASE_PATH}")

    with SEED_FILE.open("r", encoding="utf-8") as file:
        data = json.load(file)

    restaurants = data.get("restaurants", [])
    menu_items = data.get("menuItems", [])

    if len(restaurants) != 30 or len(menu_items) != 450:
        raise ValueError(
            f"Unexpected seed data: {len(restaurants)} restaurants, "
            f"{len(menu_items)} menu items."
        )

    restaurant_ids = {restaurant["id"] for restaurant in restaurants}

    if len(restaurant_ids) != len(restaurants):
        raise ValueError("Duplicate restaurant IDs found.")

    menu_ids = [item["id"] for item in menu_items]

    if len(set(menu_ids)) != len(menu_ids):
        raise ValueError("Duplicate menu item IDs found.")

    for item in menu_items:
        if item["restaurantId"] not in restaurant_ids:
            raise ValueError(
                f"Menu item {item['id']} references an unknown restaurant."
            )

    connection = sqlite3.connect(DATABASE_PATH, timeout=10)

    try:
        connection.execute("PRAGMA foreign_keys = ON")

        # Preserve existing users and all other database records.
        # Existing restaurant/menu records are never overwritten.
        with connection:
            restaurant_inserted = 0
            cuisine_inserted = 0
            menu_inserted = 0

            for restaurant in restaurants:
                cursor = connection.execute(
                    """
                    INSERT OR IGNORE INTO restaurants (
                        id, admin_user_id, name, rating,
                        delivery_time, price_for_two, delivery_fee,
                        offer, location, is_open, image
                    )
                    VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        restaurant["id"],
                        restaurant["name"],
                        restaurant["rating"],
                        restaurant["deliveryTime"],
                        restaurant["priceForTwo"],
                        restaurant["deliveryFee"],
                        restaurant["offer"],
                        restaurant["location"],
                        int(restaurant["isOpen"]),
                        restaurant["image"],
                    )
                )

                restaurant_inserted += cursor.rowcount

                for cuisine in restaurant.get("cuisine", []):
                    cursor = connection.execute(
                        """
                        INSERT OR IGNORE INTO restaurant_cuisines (
                            restaurant_id, cuisine
                        )
                        VALUES (?, ?)
                        """,
                        (restaurant["id"], cuisine)
                    )

                    cuisine_inserted += cursor.rowcount

            for item in menu_items:
                cursor = connection.execute(
                    """
                    INSERT OR IGNORE INTO menu_items (
                        id, restaurant_id, name, description,
                        price, category, is_veg, is_available, image
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item["id"],
                        item["restaurantId"],
                        item["name"],
                        item["description"],
                        item["price"],
                        item["category"],
                        int(item["isVeg"]),
                        int(item["isAvailable"]),
                        item["image"],
                    )
                )

                menu_inserted += cursor.rowcount

        print("\nFoodieHub database seeding completed.")
        print(f"Restaurants inserted: {restaurant_inserted}")
        print(f"Cuisines inserted: {cuisine_inserted}")
        print(f"Menu items inserted: {menu_inserted}")

        user_count = connection.execute(
            "SELECT COUNT(*) FROM users"
        ).fetchone()[0]

        restaurant_count = connection.execute(
            "SELECT COUNT(*) FROM restaurants"
        ).fetchone()[0]

        menu_count = connection.execute(
            "SELECT COUNT(*) FROM menu_items"
        ).fetchone()[0]

        print("\nCurrent database totals:")
        print(f"Users: {user_count}")
        print(f"Restaurants: {restaurant_count}")
        print(f"Menu items: {menu_count}")

    finally:
        connection.close()


if __name__ == "__main__":
    seed_database()
