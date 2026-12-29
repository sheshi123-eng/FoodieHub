
from app.models.database import get_db
from app import create_app


app = create_app()

with app.app_context():
    db = get_db()

    promos = [
        ("WELCOME10", "percentage", 10, 199, 100),
        ("SAVE50", "fixed", 50, 299, 50),
    ]

    for promo in promos:
        db.execute(
            """
            INSERT OR IGNORE INTO promo_codes (
                code,
                discount_type,
                discount_value,
                minimum_order,
                maximum_discount,
                is_active
            )
            VALUES (?, ?, ?, ?, ?, 1)
            """,
            promo
        )

    db.commit()

    print("Promo codes configured successfully.")

    rows = db.execute(
        """
        SELECT code, discount_type, discount_value,
               minimum_order, maximum_discount
        FROM promo_codes
        WHERE code IN ('WELCOME10', 'SAVE50')
        ORDER BY code
        """
    ).fetchall()

    for row in rows:
        print(dict(row))
