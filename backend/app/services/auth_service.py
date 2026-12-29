import sqlite3

from app.models.database import get_db
from app.utils.security import hash_password, verify_password


VALID_ROLES = {"customer", "restaurant", "delivery"}


def create_user(first_name, last_name, email, phone, password, role="customer"):
    """Create a new user account."""

    database = get_db()

    first_name = first_name.strip()
    last_name = last_name.strip()
    email = email.strip().lower()
    phone = phone.strip()

    if role not in VALID_ROLES:
        raise ValueError("Invalid user role.")

    password_hash = hash_password(password)

    try:
        cursor = database.execute(
            """
            INSERT INTO users (
                first_name,
                last_name,
                email,
                phone,
                password_hash,
                role
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                first_name,
                last_name,
                email,
                phone,
                password_hash,
                role
            )
        )

        database.commit()

        user = database.execute(
            """
            SELECT id, first_name, last_name, email, phone, role, created_at
            FROM users
            WHERE id = ?
            """,
            (cursor.lastrowid,)
        ).fetchone()

        return user

    except sqlite3.IntegrityError:
        database.rollback()
        raise ValueError("Email or phone number is already registered.")


def authenticate_user(email, password):
    """Authenticate a user using email and password."""

    database = get_db()

    user = database.execute(
        """
        SELECT *
        FROM users
        WHERE email = ? AND is_active = 1
        """,
        (email.strip().lower(),)
    ).fetchone()

    if user is None:
        return None

    if not verify_password(password, user["password_hash"]):
        return None

    return user


def get_user_by_id(user_id):
    """Retrieve an active user by ID."""

    database = get_db()

    return database.execute(
        """
        SELECT id, first_name, last_name, email, phone, role, is_active, created_at
        FROM users
        WHERE id = ? AND is_active = 1
        """,
        (user_id,)
    ).fetchone()