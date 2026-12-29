
import {
  useCallback,
  useEffect,
  useReducer,
  useState,
} from "react";

import localStorageService from "../services/localStorageService";
import { OrderContext } from "./orderContext.js";
import { useAuth } from "./useAuth";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:5000/api";

const ORDER_STORAGE_KEY = "foodiehub_orders";

const initialState = {
  orders: [],
};

function normalizeOrder(order) {
  return {
    id: order.id,
    orderNumber:
      order.orderNumber ||
      order.order_number ||
      String(order.id),
    status: order.status || "Placed",
    createdAt: order.createdAt || order.created_at,
    subtotal: Number(order.subtotal || 0),
    deliveryFee: Number(
      order.deliveryFee ?? order.delivery_fee ?? 0
    ),
    tax: Number(order.tax || 0),
    discount: Number(order.discount || 0),
    total: Number(order.total || 0),

    customer: {
      name:
        order.customer?.name ||
        order.customer_name ||
        "",
      phone:
        order.customer?.phone ||
        order.customer_phone ||
        "",
      paymentMethod:
        order.customer?.paymentMethod ||
        order.payment_method ||
        "",
      address:
        order.customer?.address ||
        order.delivery_address ||
        "",
      city:
        order.customer?.city ||
        order.city ||
        "",
      postalCode:
        order.customer?.postalCode ||
        order.postal_code ||
        "",
      instructions:
        order.customer?.instructions ||
        order.delivery_instructions ||
        "",
    },

    items: (order.items || []).map((item) => ({
      id: item.menu_item_id ?? item.id,
      name: item.item_name || item.name || "",
      price: Number(
        item.unit_price ?? item.price ?? 0
      ),
      quantity: Number(item.quantity || 1),
      image: item.image || item.image_url || "",
      restaurantId:
        item.restaurant_id ??
        item.restaurantId ??
        order.restaurant_id ??
        order.restaurantId,
      isAvailable:
        item.is_available ??
        item.isAvailable ??
        true,
    })),
  };
}

function orderReducer(state, action) {
  switch (action.type) {
    case "SET_ORDERS":
      return {
        ...state,
        orders: action.payload,
      };

    case "ADD_ORDER":
      return {
        ...state,
        orders: [
          action.payload,
          ...state.orders.filter(
            (order) => order.id !== action.payload.id
          ),
        ],
      };

    case "UPDATE_ORDER_STATUS":
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.id === action.payload.orderId
            ? {
                ...order,
                status: action.payload.status,
                deliveredAt:
                  action.payload.status === "Delivered"
                    ? new Date().toISOString()
                    : null,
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
                deliveredAt: null,
              }
            : order
        ),
      };

    default:
      return state;
  }
}

export function OrderProvider({ children }) {
  const { token, isAuthenticated, loading: authLoading } =
    useAuth();

  const [state, dispatch] = useReducer(
    orderReducer,
    initialState
  );

  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  // Fetch orders belonging to the authenticated customer.
  const fetchOrders = useCallback(async () => {
    if (!token || !isAuthenticated) {
      dispatch({
        type: "SET_ORDERS",
        payload: [],
      });
      return;
    }

    setLoadingOrders(true);
    setOrdersError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/orders`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load your orders."
        );
      }

      const backendOrders = Array.isArray(data.orders)
        ? data.orders.map(normalizeOrder)
        : [];

      dispatch({
        type: "SET_ORDERS",
        payload: backendOrders,
      });
    } catch (error) {
      setOrdersError(
        error.message || "Unable to connect to the server."
      );
    } finally {
      setLoadingOrders(false);
    }
  }, [token, isAuthenticated]);

  // Wait for saved-session validation before loading orders.
  // Also refetch automatically when the user logs in or logs out.
  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated || !token) {
      dispatch({
        type: "SET_ORDERS",
        payload: [],
      });
      setOrdersError("");
      setLoadingOrders(false);
      return;
    }

    fetchOrders();
  }, [
    authLoading,
    isAuthenticated,
    token,
    fetchOrders,
  ]);

  // Persist the current order list locally.
  useEffect(() => {
    localStorageService.setItem(
      ORDER_STORAGE_KEY,
      state.orders
    );
  }, [state.orders]);

  const addOrder = useCallback((order) => {
    dispatch({
      type: "ADD_ORDER",
      payload: normalizeOrder(order),
    });
  }, []);

  const updateOrderStatus = useCallback(
    (orderId, status) => {
      dispatch({
        type: "UPDATE_ORDER_STATUS",
        payload: {
          orderId,
          status,
        },
      });
    },
    []
  );

  const cancelOrder = useCallback((orderId) => {
    dispatch({
      type: "CANCEL_ORDER",
      payload: orderId,
    });
  }, []);

  return (
    <OrderContext.Provider
      value={{
        orders: state.orders,
        addOrder,
        updateOrderStatus,
        cancelOrder,
        fetchOrders,
        refreshOrders: fetchOrders,
        loadingOrders,
        ordersError,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}
