
import uuid
from decimal import Decimal, ROUND_HALF_UP

from app.models.database import get_db


# =========================================================
# CENTRAL ADMIN CONFIGURATION
# =========================================================

# Existing Demo account identified in your database.
# Only this account can manage orders across all restaurants.
CENTRAL_RESTAURANT_ADMIN_IDS = {3}


def _is_central_admin(user_id):
    return user_id in CENTRAL_RESTAURANT_ADMIN_IDS


# =========================================================
# COMMON HELPERS
# =========================================================

def money(value):
    return Decimal(str(value)).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )


def serialize_order(order, items=None):
    result = dict(order)

    if items is not None:
        result["items"] = [dict(item) for item in items]

    return result


def _get_items(order_id):
    return get_db().execute(
        """
        SELECT *
        FROM order_items
        WHERE order_id = ?
        ORDER BY id
        """,
        (order_id,)
    ).fetchall()


def _serialize_orders(rows):
    results = []

    for order in rows:
        results.append(
            serialize_order(order, _get_items(order["id"]))
        )

    return results


def _get_active_user(user_id, role):
    return get_db().execute(
        """
        SELECT id, role
        FROM users
        WHERE id = ?
          AND role = ?
          AND is_active = 1
        """,
        (user_id, role)
    ).fetchone()


def _get_restaurant_id(user_id):
    restaurant = get_db().execute(
        """
        SELECT id
        FROM restaurants
        WHERE admin_user_id = ?
        """,
        (user_id,)
    ).fetchone()

    return restaurant["id"] if restaurant else None


def _get_single_delivery_partner(db):
    partners = db.execute(
        """
        SELECT id
        FROM users
        WHERE role = 'delivery'
          AND is_active = 1
        ORDER BY id
        LIMIT 2
        """
    ).fetchall()

    if len(partners) > 1:
        raise ValueError(
            "FoodieHub currently supports only one active delivery partner."
        )

    return partners[0]["id"] if partners else None


def _assign_ready_orders(db, partner_id):
    if partner_id is None:
        return

    db.execute(
        """
        UPDATE delivery_assignments
        SET delivery_partner_id = ?,
            assigned_at = CURRENT_TIMESTAMP
        WHERE status = 'Pending'
          AND delivery_partner_id IS NULL
          AND order_id IN (
              SELECT id
              FROM orders
              WHERE status = 'Ready'
          )
        """,
        (partner_id,)
    )


def _get_order_with_items(order_id):
    db = get_db()

    order = db.execute(
        """
        SELECT o.*, r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r ON r.id = o.restaurant_id
        WHERE o.id = ?
        """,
        (order_id,)
    ).fetchone()

    if order is None:
        return None

    return serialize_order(order, _get_items(order_id))


# =========================================================
# CUSTOMER: CREATE ORDER
# =========================================================

def create_order(customer_id, data):
    if not isinstance(data, dict):
        raise ValueError("Invalid order details.")

    items = data.get("items")
    customer_name = data.get("customer_name")
    customer_phone = data.get("customer_phone")
    address = data.get("delivery_address")
    city = data.get("city")
    postal_code = data.get("postal_code")
    payment_method = data.get("payment_method")
    instructions = data.get("delivery_instructions", "")
    promo_code = data.get("promo_code")

    if not isinstance(items, list) or not items:
        raise ValueError("Your cart is empty.")

    if len(items) > 50:
        raise ValueError("Too many items in one order.")

    required_text = [
        customer_name,
        customer_phone,
        address,
        city,
        postal_code,
        payment_method
    ]

    if not all(isinstance(value, str) for value in required_text):
        raise ValueError("Please enter valid checkout details.")

    customer_name = customer_name.strip()
    customer_phone = customer_phone.strip()
    address = address.strip()
    city = city.strip()
    postal_code = postal_code.strip()
    payment_method = payment_method.strip()

    if not all([
        customer_name,
        customer_phone,
        address,
        city,
        postal_code
    ]):
        raise ValueError("All delivery details are required.")

    if len(customer_name) > 100:
        raise ValueError("Name is too long.")

    if not (
        len(customer_phone) == 10
        and customer_phone.isdigit()
        and customer_phone[0] in "6789"
    ):
        raise ValueError("Enter a valid 10-digit phone number.")

    if len(address) > 300 or len(city) > 100 or len(postal_code) != 6:
        raise ValueError("Invalid delivery address details.")

    if not postal_code.isdigit():
        raise ValueError("Enter a valid 6-digit postal code.")

    if not isinstance(instructions, str) or len(instructions) > 500:
        raise ValueError("Invalid delivery instructions.")

    if payment_method not in ("UPI", "Card", "COD"):
        raise ValueError("Invalid payment method.")

    db = get_db()

    try:
        db.execute("BEGIN IMMEDIATE")

        customer = _get_active_user(customer_id, "customer")

        if customer is None:
            raise ValueError("Active customer account not found.")

        normalized_items = {}

        for item in items:
            if not isinstance(item, dict):
                raise ValueError("Invalid cart item.")

            raw_item_id = item.get("menu_item_id")
            raw_quantity = item.get("quantity")

            if isinstance(raw_item_id, bool) or isinstance(raw_quantity, bool):
                raise ValueError("Invalid menu item or quantity.")

            if not isinstance(raw_item_id, (int, str)):
                raise ValueError("Invalid menu item or quantity.")

            if not isinstance(raw_quantity, (int, str)):
                raise ValueError("Invalid menu item or quantity.")

            try:
                if isinstance(raw_item_id, str) and not raw_item_id.isdigit():
                    raise ValueError

                if isinstance(raw_quantity, str) and not raw_quantity.isdigit():
                    raise ValueError

                item_id = int(raw_item_id)
                quantity = int(raw_quantity)

            except (TypeError, ValueError):
                raise ValueError("Invalid menu item or quantity.")

            if item_id <= 0 or quantity <= 0 or quantity > 50:
                raise ValueError("Invalid item quantity.")

            normalized_items[item_id] = (
                normalized_items.get(item_id, 0) + quantity
            )

            if normalized_items[item_id] > 50:
                raise ValueError("Maximum quantity per item is 50.")

        menu_ids = list(normalized_items.keys())
        placeholders = ",".join("?" for _ in menu_ids)

        menu_rows = db.execute(
            f"""
            SELECT id, restaurant_id, name, price, is_available
            FROM menu_items
            WHERE id IN ({placeholders})
            """,
            menu_ids
        ).fetchall()

        if len(menu_rows) != len(menu_ids):
            raise ValueError("One or more menu items no longer exist.")

        restaurant_ids = {
            row["restaurant_id"] for row in menu_rows
        }

        if len(restaurant_ids) != 1:
            raise ValueError(
                "Please order from one restaurant at a time."
            )

        restaurant_id = restaurant_ids.pop()

        restaurant = db.execute(
            """
            SELECT id, is_open
            FROM restaurants
            WHERE id = ?
            """,
            (restaurant_id,)
        ).fetchone()

        if restaurant is None or not restaurant["is_open"]:
            raise ValueError("Restaurant is currently unavailable.")

        order_items = []
        subtotal = Decimal("0.00")

        for menu_item in menu_rows:
            if not menu_item["is_available"]:
                raise ValueError(
                    f"{menu_item['name']} is currently unavailable."
                )

            quantity = normalized_items[menu_item["id"]]
            unit_price = money(menu_item["price"])
            item_total = money(unit_price * quantity)

            subtotal += item_total

            order_items.append({
                "menu_item_id": menu_item["id"],
                "item_name": menu_item["name"],
                "unit_price": float(unit_price),
                "quantity": quantity,
                "item_total": float(item_total)
            })

        subtotal = money(subtotal)

        delivery_fee = (
            Decimal("0.00")
            if subtotal >= Decimal("499.00")
            else Decimal("30.00")
        )

        tax = money(subtotal * Decimal("0.05"))
        discount = Decimal("0.00")

        if promo_code:
            if not isinstance(promo_code, str):
                raise ValueError("Invalid promo code.")

            promo_code = promo_code.strip().upper()

            if len(promo_code) > 50:
                raise ValueError("Invalid promo code.")

            promo = db.execute(
                """
                SELECT *
                FROM promo_codes
                WHERE UPPER(code) = ?
                  AND is_active = 1
                  AND (
                      expires_at IS NULL
                      OR expires_at > CURRENT_TIMESTAMP
                  )
                """,
                (promo_code,)
            ).fetchone()

            if promo is None:
                raise ValueError("Invalid or expired promo code.")

            if subtotal < money(promo["minimum_order"]):
                raise ValueError(
                    "Minimum order amount not reached for this promo."
                )

            if promo["discount_type"] == "percentage":
                discount = money(
                    subtotal
                    * Decimal(str(promo["discount_value"]))
                    / Decimal("100")
                )
            else:
                discount = money(promo["discount_value"])

            if promo["maximum_discount"] is not None:
                discount = min(
                    discount,
                    money(promo["maximum_discount"])
                )

            discount = min(discount, subtotal)

        total = money(
            subtotal + delivery_fee + tax - discount
        )

        order_number = "FH-" + uuid.uuid4().hex[:12].upper()

        cursor = db.execute(
            """
            INSERT INTO orders (
                order_number,
                customer_id,
                restaurant_id,
                customer_name,
                customer_phone,
                delivery_address,
                city,
                postal_code,
                delivery_instructions,
                subtotal,
                delivery_fee,
                tax,
                discount,
                total,
                promo_code,
                payment_method,
                payment_status,
                status
            )
            VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
                ?, 'Pending', 'Placed'
            )
            """,
            (
                order_number,
                customer_id,
                restaurant_id,
                customer_name,
                customer_phone,
                address,
                city,
                postal_code,
                instructions.strip(),
                float(subtotal),
                float(delivery_fee),
                float(tax),
                float(discount),
                float(total),
                promo_code,
                payment_method
            )
        )

        order_id = cursor.lastrowid

        for item in order_items:
            db.execute(
                """
                INSERT INTO order_items (
                    order_id,
                    menu_item_id,
                    item_name,
                    unit_price,
                    quantity,
                    item_total
                )
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    order_id,
                    item["menu_item_id"],
                    item["item_name"],
                    item["unit_price"],
                    item["quantity"],
                    item["item_total"]
                )
            )

        db.execute(
            """
            INSERT INTO delivery_assignments (order_id, status)
            VALUES (?, 'Pending')
            """,
            (order_id,)
        )

        db.commit()

        return _get_order_with_items(order_id)

    except Exception:
        db.rollback()
        raise


# =========================================================
# CUSTOMER: ORDER HISTORY AND DETAILS
# =========================================================

def get_customer_orders(customer_id):
    db = get_db()

    orders = db.execute(
        """
        SELECT o.*, r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r ON r.id = o.restaurant_id
        WHERE o.customer_id = ?
        ORDER BY o.created_at DESC, o.id DESC
        """,
        (customer_id,)
    ).fetchall()

    return _serialize_orders(orders)


def get_customer_order(customer_id, order_id):
    db = get_db()

    order = db.execute(
        """
        SELECT o.*, r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r ON r.id = o.restaurant_id
        WHERE o.id = ?
          AND o.customer_id = ?
        """,
        (order_id, customer_id)
    ).fetchone()

    if order is None:
        return None

    return serialize_order(order, _get_items(order_id))


def cancel_customer_order(customer_id, order_id):
    db = get_db()

    try:
        db.execute("BEGIN IMMEDIATE")

        order = db.execute(
            """
            SELECT id, status
            FROM orders
            WHERE id = ?
              AND customer_id = ?
            """,
            (order_id, customer_id)
        ).fetchone()

        if order is None:
            raise ValueError("Order not found.")

        if order["status"] != "Placed":
            raise ValueError(
                "Only orders that have not yet been accepted can be cancelled."
            )

        db.execute(
            """
            UPDATE orders
            SET status = 'Cancelled',
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (order_id,)
        )

        db.execute(
            """
            UPDATE delivery_assignments
            SET status = 'Rejected'
            WHERE order_id = ?
              AND status = 'Pending'
            """,
            (order_id,)
        )

        db.commit()

        return _get_order_with_items(order_id)

    except Exception:
        db.rollback()
        raise


# =========================================================
# RESTAURANT / CENTRAL ADMIN: ORDER MANAGEMENT
# =========================================================

def get_restaurant_orders(user_id):
    db = get_db()

    user = _get_active_user(user_id, "restaurant")

    if user is None:
        raise ValueError("Active restaurant account required.")

    # Central administrator can view orders from every restaurant.
    if _is_central_admin(user_id):
        orders = db.execute(
            """
            SELECT
                o.*,
                r.name AS restaurant_name
            FROM orders o
            JOIN restaurants r ON r.id = o.restaurant_id
            ORDER BY o.created_at DESC, o.id DESC
            """
        ).fetchall()

        return _serialize_orders(orders)

    # Normal restaurant accounts can only view their own orders.
    restaurant_id = _get_restaurant_id(user_id)

    if restaurant_id is None:
        raise ValueError("No restaurant is linked to this account.")

    orders = db.execute(
        """
        SELECT
            o.*,
            r.name AS restaurant_name
        FROM orders o
        JOIN restaurants r ON r.id = o.restaurant_id
        WHERE o.restaurant_id = ?
        ORDER BY o.created_at DESC, o.id DESC
        """,
        (restaurant_id,)
    ).fetchall()

    return _serialize_orders(orders)


def update_restaurant_order_status(user_id, order_id, new_status):
    allowed_statuses = {
        "Confirmed",
        "Preparing",
        "Ready",
        "Rejected"
    }

    if new_status not in allowed_statuses:
        raise ValueError("Invalid restaurant order status.")

    db = get_db()

    try:
        db.execute("BEGIN IMMEDIATE")

        user = _get_active_user(user_id, "restaurant")

        if user is None:
            raise ValueError("Active restaurant account required.")

        central_admin = _is_central_admin(user_id)

        if central_admin:
            # Central administrator can update orders across all restaurants.
            order = db.execute(
                """
                SELECT id, restaurant_id, status
                FROM orders
                WHERE id = ?
                """,
                (order_id,)
            ).fetchone()

        else:
            # Normal restaurant accounts remain restricted to their restaurant.
            restaurant_id = _get_restaurant_id(user_id)

            if restaurant_id is None:
                raise ValueError("No restaurant is linked to this account.")

            order = db.execute(
                """
                SELECT id, restaurant_id, status
                FROM orders
                WHERE id = ?
                  AND restaurant_id = ?
                """,
                (order_id, restaurant_id)
            ).fetchone()

        if order is None:
            raise ValueError("Order not found.")

        current_status = order["status"]
        restaurant_id = order["restaurant_id"]

        transitions = {
            "Placed": ("Confirmed", "Rejected"),
            "Confirmed": ("Preparing",),
            "Preparing": ("Ready",)
        }

        if new_status not in transitions.get(current_status, ()):
            raise ValueError(
                f"Cannot change an order from {current_status} to {new_status}."
            )

        db.execute(
            """
            UPDATE orders
            SET status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (new_status, order_id)
        )

        if new_status == "Ready":
            partner_id = _get_single_delivery_partner(db)

            if partner_id is not None:
                db.execute(
                    """
                    UPDATE delivery_assignments
                    SET delivery_partner_id = ?,
                        assigned_at = CURRENT_TIMESTAMP
                    WHERE order_id = ?
                      AND delivery_partner_id IS NULL
                      AND status = 'Pending'
                    """,
                    (partner_id, order_id)
                )

        if new_status == "Rejected":
            db.execute(
                """
                UPDATE delivery_assignments
                SET status = 'Rejected'
                WHERE order_id = ?
                  AND status = 'Pending'
                """,
                (order_id,)
            )

        db.commit()

        return _get_order_with_items(order_id)

    except Exception:
        db.rollback()
        raise


# =========================================================
# DELIVERY PARTNER: ASSIGNED ORDERS
# =========================================================

def get_delivery_orders(user_id):
    db = get_db()

    if _get_active_user(user_id, "delivery") is None:
        raise ValueError("Active delivery partner account required.")

    try:
        db.execute("BEGIN IMMEDIATE")

        partner_id = _get_single_delivery_partner(db)

        if partner_id is None or partner_id != user_id:
            raise ValueError("Delivery partner account is unavailable.")

        _assign_ready_orders(db, partner_id)

        db.commit()

    except Exception:
        db.rollback()
        raise

    orders = db.execute(
        """
        SELECT
            o.*,
            r.name AS restaurant_name,
            da.status AS delivery_status,
            da.assigned_at,
            da.accepted_at,
            da.picked_up_at,
            da.delivered_at
        FROM delivery_assignments da
        JOIN orders o ON o.id = da.order_id
        JOIN restaurants r ON r.id = o.restaurant_id
        WHERE da.delivery_partner_id = ?
          AND da.status IN ('Pending', 'Accepted', 'Picked Up', 'Delivered')
        ORDER BY
            CASE
                WHEN da.status = 'Pending' THEN 0
                WHEN da.status = 'Accepted' THEN 1
                WHEN da.status = 'Picked Up' THEN 2
                ELSE 3
            END,
            o.created_at DESC
        """,
        (user_id,)
    ).fetchall()

    return _serialize_orders(orders)


def update_delivery_order_status(user_id, order_id, new_status):
    allowed_statuses = {
        "Accepted",
        "Picked Up",
        "Delivered"
    }

    if new_status not in allowed_statuses:
        raise ValueError("Invalid delivery status.")

    db = get_db()

    try:
        db.execute("BEGIN IMMEDIATE")

        if _get_active_user(user_id, "delivery") is None:
            raise ValueError("Active delivery partner account required.")

        partner_id = _get_single_delivery_partner(db)

        if partner_id is None or partner_id != user_id:
            raise ValueError("Delivery partner account is unavailable.")

        assignment = db.execute(
            """
            SELECT
                da.order_id,
                da.status AS delivery_status,
                o.status AS order_status
            FROM delivery_assignments da
            JOIN orders o ON o.id = da.order_id
            WHERE da.order_id = ?
              AND da.delivery_partner_id = ?
            """,
            (order_id, user_id)
        ).fetchone()

        if assignment is None:
            raise ValueError("Delivery assignment not found.")

        transitions = {
            "Pending": ("Accepted", "Ready"),
            "Accepted": ("Picked Up", "Accepted"),
            "Picked Up": ("Delivered", "Out for Delivery")
        }

        current_delivery_status = assignment["delivery_status"]
        current_order_status = assignment["order_status"]

        expected = transitions.get(current_delivery_status)

        if expected is None or new_status != expected[0]:
            raise ValueError(
                f"Cannot change delivery status from "
                f"{current_delivery_status} to {new_status}."
            )

        if current_order_status != expected[1]:
            raise ValueError(
                "The order is not in the correct state for this delivery action."
            )

        if new_status == "Accepted":
            db.execute(
                """
                UPDATE delivery_assignments
                SET status = 'Accepted',
                    accepted_at = CURRENT_TIMESTAMP
                WHERE order_id = ?
                """,
                (order_id,)
            )

            next_order_status = "Accepted"

        elif new_status == "Picked Up":
            db.execute(
                """
                UPDATE delivery_assignments
                SET status = 'Picked Up',
                    picked_up_at = CURRENT_TIMESTAMP
                WHERE order_id = ?
                """,
                (order_id,)
            )

            next_order_status = "Out for Delivery"

        else:
            db.execute(
                """
                UPDATE delivery_assignments
                SET status = 'Delivered',
                    delivered_at = CURRENT_TIMESTAMP
                WHERE order_id = ?
                """,
                (order_id,)
            )

            next_order_status = "Delivered"

        db.execute(
            """
            UPDATE orders
            SET status = ?,
                updated_at = CURRENT_TIMESTAMP,
                delivered_at = CASE
                    WHEN ? = 'Delivered' THEN CURRENT_TIMESTAMP
                    ELSE delivered_at
                END
            WHERE id = ?
            """,
            (next_order_status, next_order_status, order_id)
        )

        db.commit()

        return _get_order_with_items(order_id)

    except Exception:
        db.rollback()
        raise
