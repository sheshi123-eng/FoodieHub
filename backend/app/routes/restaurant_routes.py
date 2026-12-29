
from flask import Blueprint, jsonify, request

from app.services.restaurant_service import (
    get_restaurants,
    get_restaurant_by_id,
    get_menu_items,
)


restaurant_bp = Blueprint(
    "restaurants",
    __name__,
    url_prefix="/api/restaurants"
)


@restaurant_bp.route("", methods=["GET"])
def restaurants_list():
    restaurants = get_restaurants(
        search=request.args.get("search"),
        location=request.args.get("location"),
        category=request.args.get("category"),
    )

    return jsonify({
        "success": True,
        "count": len(restaurants),
        "restaurants": restaurants,
    }), 200


@restaurant_bp.route("/<int:restaurant_id>", methods=["GET"])
def restaurant_detail(restaurant_id):
    restaurant = get_restaurant_by_id(restaurant_id)

    if restaurant is None:
        return jsonify({
            "success": False,
            "message": "Restaurant not found.",
        }), 404

    return jsonify({
        "success": True,
        "restaurant": restaurant,
    }), 200


@restaurant_bp.route("/<int:restaurant_id>/menu", methods=["GET"])
def restaurant_menu(restaurant_id):
    restaurant = get_restaurant_by_id(restaurant_id)

    if restaurant is None:
        return jsonify({
            "success": False,
            "message": "Restaurant not found.",
        }), 404

    menu_items = get_menu_items(
        restaurant_id=restaurant_id,
        search=request.args.get("search"),
        category=request.args.get("category"),
    )

    return jsonify({
        "success": True,
        "restaurantId": restaurant_id,
        "count": len(menu_items),
        "menuItems": menu_items,
    }), 200
