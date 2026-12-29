
from app.models.database import get_db


def serialize_restaurant(restaurant):
    return {
        "id": restaurant["id"],
        "name": restaurant["name"],
        "cuisine": restaurant["cuisine"].split(",") if restaurant["cuisine"] else [],
        "rating": restaurant["rating"],
        "deliveryTime": restaurant["delivery_time"],
        "priceForTwo": restaurant["price_for_two"],
        "deliveryFee": restaurant["delivery_fee"],
        "offer": restaurant["offer"],
        "location": restaurant["location"],
        "isOpen": bool(restaurant["is_open"]),
        "image": restaurant["image"],
    }


def get_restaurants(search=None, location=None, category=None):
    database = get_db()

    query = """
        SELECT
            r.*,
            GROUP_CONCAT(DISTINCT rc.cuisine) AS cuisine
        FROM restaurants r
        LEFT JOIN restaurant_cuisines rc
            ON r.id = rc.restaurant_id
        WHERE 1 = 1
    """

    parameters = []

    if search:
        search_term = f"%{search.strip()}%"
        query += """
            AND (
                r.name LIKE ?
                OR r.location LIKE ?
                OR EXISTS (
                    SELECT 1
                    FROM restaurant_cuisines rc2
                    WHERE rc2.restaurant_id = r.id
                    AND rc2.cuisine LIKE ?
                )
                OR EXISTS (
                    SELECT 1
                    FROM menu_items mi
                    WHERE mi.restaurant_id = r.id
                    AND mi.name LIKE ?
                )
            )
        """
        parameters.extend([search_term] * 4)

    if location:
        query += " AND r.location LIKE ?"
        parameters.append(f"%{location.strip()}%")

    if category:
        query += """
            AND EXISTS (
                SELECT 1
                FROM restaurant_cuisines rc3
                WHERE rc3.restaurant_id = r.id
                AND rc3.cuisine LIKE ?
            )
        """
        parameters.append(f"%{category.strip()}%")

    query += """
        GROUP BY r.id
        ORDER BY r.rating DESC, r.name ASC
    """

    rows = database.execute(query, parameters).fetchall()

    return [serialize_restaurant(row) for row in rows]


def get_restaurant_by_id(restaurant_id):
    database = get_db()

    row = database.execute(
        """
        SELECT
            r.*,
            GROUP_CONCAT(DISTINCT rc.cuisine) AS cuisine
        FROM restaurants r
        LEFT JOIN restaurant_cuisines rc
            ON r.id = rc.restaurant_id
        WHERE r.id = ?
        GROUP BY r.id
        """,
        (restaurant_id,)
    ).fetchone()

    if row is None:
        return None

    return serialize_restaurant(row)


def get_menu_items(restaurant_id, search=None, category=None):
    database = get_db()

    query = """
        SELECT
            id,
            restaurant_id,
            name,
            description,
            price,
            category,
            is_veg,
            is_available,
            image
        FROM menu_items
        WHERE restaurant_id = ?
    """

    parameters = [restaurant_id]

    if search:
        query += " AND (name LIKE ? OR description LIKE ?)"
        search_term = f"%{search.strip()}%"
        parameters.extend([search_term, search_term])

    if category:
        query += " AND category LIKE ?"
        parameters.append(f"%{category.strip()}%")

    query += " ORDER BY category ASC, name ASC"

    rows = database.execute(query, parameters).fetchall()

    return [
        {
            "id": row["id"],
            "restaurantId": row["restaurant_id"],
            "name": row["name"],
            "description": row["description"],
            "price": row["price"],
            "category": row["category"],
            "isVeg": bool(row["is_veg"]),
            "isAvailable": bool(row["is_available"]),
            "image": row["image"],
        }
        for row in rows
    ]
