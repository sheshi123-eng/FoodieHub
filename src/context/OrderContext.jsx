
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from "react";

import localStorageService from "../services/localStorageService";

const OrderContext = createContext();

const ORDER_STORAGE_KEY = "foodiehub_orders";

// Load saved orders
function getInitialOrders() {
  const savedOrders = localStorageService.getItem(
    ORDER_STORAGE_KEY,
    []
  );

  return Array.isArray(savedOrders) ? savedOrders : [];
}

// Initial State
const initialState = {
  orders: getInitialOrders(),
};

// Order Reducer
function orderReducer(state, action) {
  switch (action.type) {
    case "ADD_ORDER":
      return {
        ...state,
        orders: [action.payload, ...state.orders],
      };

    case "UPDATE_ORDER_STATUS":
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.id === action.payload.orderId
            ? {
                ...order,
                status: action.payload.status,
              }
            : order
        ),
      };

    case "CANCEL_ORDER":
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.id === action.payload
            ? {
                ...order,
                status: "Cancelled",
              }
            : order
        ),
      };

    default:
      return state;
  }
}

// Order Provider
export function OrderProvider({ children }) {
  const [state, dispatch] = useReducer(
    orderReducer,
    initialState
  );

  // Persist orders
  useEffect(() => {
    localStorageService.setItem(
      ORDER_STORAGE_KEY,
      state.orders
    );
  }, [state.orders]);

  // Add new order
  const addOrder = (order) => {
    dispatch({
      type: "ADD_ORDER",
      payload: order,
    });
  };

  // Update order status
  const updateOrderStatus = (orderId, status) => {
    dispatch({
      type: "UPDATE_ORDER_STATUS",
      payload: {
        orderId,
        status,
      },
    });
  };

  // Cancel order
  const cancelOrder = (orderId) => {
    dispatch({
      type: "CANCEL_ORDER",
      payload: orderId,
    });
  };

  return (
    <OrderContext.Provider
      value={{
        orders: state.orders,
        addOrder,
        updateOrderStatus,
        cancelOrder,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

// Custom Hook
export function useOrders() {
  return useContext(OrderContext);
}