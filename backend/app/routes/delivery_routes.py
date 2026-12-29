
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.order_service import (
    get_delivery_orders,
    update_delivery_order_status,
)

delivery_bp = Blueprint(
    "delivery",
    __name__,
    url_prefix="/api/delivery",
)


def get_current_user_id():
    try:
        return int(get_jwt_identity())
    except (TypeError, ValueError):
        return None


@delivery_bp.route("/orders", methods=["GET"])
@jwt_required()
def list_delivery_orders():
    user_id = get_current_user_id()

    if user_id is None:
        return jsonify({"message": "Invalid user session."}), 401

    try:
        orders = get_delivery_orders(user_id)
        return jsonify({"orders": orders}), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 403

    except Exception:
        return jsonify({
            "message": "Unable to retrieve delivery orders."
        }), 500


@delivery_bp.route("/orders/<int:order_id>/status", methods=["PATCH"])
@jwt_required()
def update_delivery_status(order_id):
    user_id = get_current_user_id()

    if user_id is None:
        return jsonify({"message": "Invalid user session."}), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid request body."}), 400

    new_status = data.get("status")

    if not isinstance(new_status, str) or not new_status.strip():
        return jsonify({"message": "Delivery status is required."}), 400

    try:
        order = update_delivery_order_status(
            user_id,
            order_id,
            new_status.strip(),
        )

        return jsonify({
            "message": "Delivery status updated successfully.",
            "order": order,
        }), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    except Exception:
        return jsonify({
            "message": "Unable to update delivery status."
        }), 500
