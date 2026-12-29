
import sqlite3
from pathlib import Path

from flask import current_app, g


def get_db():
    """
    Get the current application's SQLite connection.
    Reuse the connection during the current request.
    """

    if "db" not in g:
        database_path = current_app.config["DATABASE_PATH"]

        connection = sqlite3.connect(
            database_path,
            timeout=10
        )

        connection.row_factory = sqlite3.Row

        # Enable foreign-key constraints
        connection.execute("PRAGMA foreign_keys = ON")

        # Wait briefly if another connection is writing
        connection.execute("PRAGMA busy_timeout = 10000")

        g.db = connection

    return g.db


def close_db(error=None):
    """
    Close the database connection after the request.
    """

    database = g.pop("db", None)

    if database is not None:
        database.close()


def init_app(app):
    """
    Register database cleanup with Flask.
    """

    app.teardown_appcontext(close_db)


def initialize_database(app):
    """
    Create the database and initialize all tables
    using schema.sql.
    """

    database_path = Path(app.config["DATABASE_PATH"])

    # Ensure the database directory exists
    database_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    schema_path = Path(__file__).with_name("schema.sql")

    if not schema_path.exists():
        raise FileNotFoundError(
            f"Database schema not found: {schema_path}"
        )

    connection = sqlite3.connect(database_path)

    try:
        connection.execute("PRAGMA foreign_keys = ON")

        schema = schema_path.read_text(encoding="utf-8")

        connection.executescript(schema)

        connection.commit()

        print("FoodieHub database initialized successfully.")

    except sqlite3.Error:
        connection.rollback()
        raise

    finally:
        connection.close()
