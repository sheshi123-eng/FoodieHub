
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from app.models.database import init_app
from app.routes.auth_routes import auth_bp
from app.routes.order_routes import order_bp
from app.routes.restaurant_routes import restaurant_bp
from app.routes.restaurant_order_routes import restaurant_order_bp
from app.routes.delivery_routes import delivery_bp


def create_app():
    app = Flask(__name__)

    app.config.from_object(Config)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://127.0.0.1:5173",
                ]
            }
        },
        supports_credentials=True,
    )

    JWTManager(app)

    init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(restaurant_bp)
    app.register_blueprint(order_bp)
    app.register_blueprint(restaurant_order_bp)
    app.register_blueprint(delivery_bp)

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({
            "status": "success",
            "message": "FoodieHub API is running.",
        }), 200

    @app.cli.command("init-db")
    def init_db_command():
        from app.models.database import initialize_database

        initialize_database()
        print("FoodieHub database initialized.")

    return app
