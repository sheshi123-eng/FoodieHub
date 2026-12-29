
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.order_service import (
    get_restaurant_orders,
    update_restaurant_order_status,
)

restaurant_order_bp = Blueprint(
    "restaurant_orders",
    __name__,
    url_prefix="/api/restaurant/orders",
)


def get_current_user_id():
    try:
        return int(get_jwt_identity())
    except (TypeError, ValueError):
        return None


@restaurant_order_bp.route("", methods=["GET"])
@jwt_required()
def list_restaurant_orders():
    user_id = get_current_user_id()

    if user_id is None:
        return jsonify({"message": "Invalid user session."}), 401

    try:
        orders = get_restaurant_orders(user_id)
        return jsonify({"orders": orders}), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 403

    except Exception:
        return jsonify({
            "message": "Unable to retrieve restaurant orders."
        }), 500


@restaurant_order_bp.route("/<int:order_id>/status", methods=["PATCH"])
@jwt_required()
def update_order_status(order_id):
    user_id = get_current_user_id()

    if user_id is None:
        return jsonify({"message": "Invalid user session."}), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid request body."}), 400

    new_status = data.get("status")

    if not isinstance(new_status, str) or not new_status.strip():
        return jsonify({"message": "Order status is required."}), 400

    try:
        order = update_restaurant_order_status(
            user_id,
            order_id,
            new_status.strip(),
        )

        return jsonify({
            "message": "Order status updated successfully.",
            "order": order,
        }), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    except Exception:
        return jsonify({
            "message": "Unable to update order status."
        }), 500
