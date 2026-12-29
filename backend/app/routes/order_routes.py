
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.order_service import (
    cancel_customer_order,
    create_order,
    get_customer_order,
    get_customer_orders,
)

order_bp = Blueprint("orders", __name__, url_prefix="/api/orders")


def get_current_customer_id():
    try:
        user_id = int(get_jwt_identity())
    except (TypeError, ValueError):
        return None

    return user_id


@order_bp.route("", methods=["POST"])
@jwt_required()
def place_order():
    customer_id = get_current_customer_id()

    if customer_id is None:
        return jsonify({"message": "Invalid user session."}), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid request body."}), 400

    try:
        order = create_order(customer_id, data)
        return jsonify({
            "message": "Order placed successfully.",
            "order": order,
        }), 201

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    except Exception:
        return jsonify({"message": "Unable to place order."}), 500


@order_bp.route("", methods=["GET"])
@jwt_required()
def list_orders():
    customer_id = get_current_customer_id()

    if customer_id is None:
        return jsonify({"message": "Invalid user session."}), 401

    try:
        orders = get_customer_orders(customer_id)
        return jsonify({"orders": orders}), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 403

    except Exception:
        return jsonify({"message": "Unable to retrieve orders."}), 500


@order_bp.route("/<int:order_id>", methods=["GET"])
@jwt_required()
def order_details(order_id):
    customer_id = get_current_customer_id()

    if customer_id is None:
        return jsonify({"message": "Invalid user session."}), 401

    try:
        order = get_customer_order(customer_id, order_id)

        if order is None:
            return jsonify({"message": "Order not found."}), 404

        return jsonify({"order": order}), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 403

    except Exception:
        return jsonify({"message": "Unable to retrieve order."}), 500


@order_bp.route("/<int:order_id>/cancel", methods=["PATCH"])
@jwt_required()
def cancel_order(order_id):
    customer_id = get_current_customer_id()

    if customer_id is None:
        return jsonify({"message": "Invalid user session."}), 401

    try:
        order = cancel_customer_order(customer_id, order_id)

        if order is None:
            return jsonify({"message": "Order not found."}), 404

        return jsonify({
            "message": "Order cancelled successfully.",
            "order": order,
        }), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    except Exception:
        return jsonify({"message": "Unable to cancel order."}), 500
