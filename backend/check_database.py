import sqlite3

conn = sqlite3.connect("instance/foodiehub.db")

tables = [
    "users",
    "restaurants",
    "restaurant_cuisines",
    "menu_items"
]

for table in tables:
    count = conn.execute(
        f"SELECT COUNT(*) FROM {table}"
    ).fetchone()[0]

    print(f"{table}: {count} rows")

print("\nRestaurant samples:")
print(
    conn.execute(
        "SELECT id, name, admin_user_id FROM restaurants LIMIT 5"
    ).fetchall()
)

print("\nMenu samples:")
print(
    conn.execute(
        "SELECT id, restaurant_id, name, price FROM menu_items LIMIT 5"
    ).fetchall()
)

conn.close()