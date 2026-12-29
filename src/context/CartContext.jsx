
import {
  useEffect,
  useReducer,
} from "react";

import localStorageService from "../services/localStorageService";
import { CartContext } from "./cartContext.js";

const CART_STORAGE_KEY = "foodiehub_cart";

// Get saved cart from Local Storage
function getInitialCart() {
  const savedCart = localStorageService.getItem(
    CART_STORAGE_KEY,
    []
  );

  return Array.isArray(savedCart) ? savedCart : [];
}

const initialState = {
  items: getInitialCart(),
};

// Cart Reducer
function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id
      );

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }

      return {
        ...state,
        items: [
          ...state.items,
          { ...action.payload, quantity: 1 },
        ],
      };
    }

    case "REPLACE_CART_WITH_ITEM":
      return {
        ...state,
        items: [
          { ...action.payload, quantity: 1 },
        ],
      };

    case "INCREASE_QUANTITY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      };

    case "DECREASE_QUANTITY":
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.id === action.payload
              ? { ...item, quantity: item.quantity - 1 }
              : item
          )
          .filter((item) => item.quantity > 0),
      };

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter(
          (item) => item.id !== action.payload
        ),
      };

    case "CLEAR_CART":
      return {
        ...state,
        items: [],
      };

    default:
      return state;
  }
}

// Cart Provider
export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(
    cartReducer,
    initialState
  );

  // Persist cart in Local Storage
  useEffect(() => {
    localStorageService.setItem(
      CART_STORAGE_KEY,
      state.items
    );
  }, [state.items]);

  // Add item to cart
  const addToCart = (item) => {
    if (item.isAvailable === false) {
      return false;
    }

    const hasDifferentRestaurant = state.items.some(
      (cartItem) =>
        cartItem.restaurantId !== item.restaurantId
    );

    if (hasDifferentRestaurant) {
      return "requires-confirmation";
    }

    dispatch({
      type: "ADD_ITEM",
      payload: item,
    });

    return true;
  };

  // Replace existing cart with an item from another restaurant
  const replaceCartWithItem = (item) => {
    if (item.isAvailable === false) {
      return false;
    }

    dispatch({
      type: "REPLACE_CART_WITH_ITEM",
      payload: item,
    });

    return true;
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    dispatch({
      type: "INCREASE_QUANTITY",
      payload: id,
    });
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    dispatch({
      type: "DECREASE_QUANTITY",
      payload: id,
    });
  };

  // Remove item
  const removeItem = (id) => {
    dispatch({
      type: "REMOVE_ITEM",
      payload: id,
    });
  };

  // Clear cart
  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  // Calculate cart count
  const cartCount = state.items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate subtotal
  const cartSubtotal = state.items.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems: state.items,
        cartCount,
        cartSubtotal,
        addToCart,
        replaceCartWithItem,
        increaseQuantity,
        decreaseQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
